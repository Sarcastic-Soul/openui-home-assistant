"""Websocket commands the card uses.

openui/generate is a subscription: the card calls `hass.connection.subscribeMessage`, and the
answer arrives as events `{"type": "delta", "text"}`, then `{"type": "done"}` or
`{"type": "error", "message", "error_type", "code"}`. Unsubscribing cancels the model call.
"""

from __future__ import annotations

import asyncio
import logging
import os
from typing import Any

import voluptuous as vol

from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.aiohttp_client import async_get_clientsession

from .const import (
    CONF_API_KEY,
    CONF_BASE_URL,
    CONF_MAX_ENTITIES,
    CONF_MODEL,
    CONF_PROMPT_STYLE,
    DEFAULT_BASE_URL,
    DEFAULT_MAX_ENTITIES,
    DEFAULT_MODEL,
    DEFAULT_PROMPT_STYLE,
    DOMAIN,
    ENV_API_KEY,
    PROMPT_DIR,
    REPLAY_DIR,
)
from .context import collect_home
from .gateway import GatewayError, stream_chat
from .prompt_builder import build_messages, chunk_text, format_home_context

_LOGGER = logging.getLogger(__name__)


@callback
def async_register(hass: HomeAssistant) -> None:
    websocket_api.async_register_command(hass, ws_generate)
    websocket_api.async_register_command(hass, ws_info)
    websocket_api.async_register_command(hass, ws_context)


def _settings(hass: HomeAssistant) -> dict[str, Any]:
    entries = hass.config_entries.async_entries(DOMAIN)
    entry = entries[0] if entries else None
    data = dict(entry.data) if entry else {}
    options = dict(entry.options) if entry else {}
    return {
        "api_key": data.get(CONF_API_KEY) or os.environ.get(ENV_API_KEY) or "",
        "model": options.get(CONF_MODEL) or DEFAULT_MODEL,
        "base_url": options.get(CONF_BASE_URL) or DEFAULT_BASE_URL,
        "max_entities": int(options.get(CONF_MAX_ENTITIES) or DEFAULT_MAX_ENTITIES),
        "prompt_style": options.get(CONF_PROMPT_STYLE) or DEFAULT_PROMPT_STYLE,
    }


def _replay_names() -> list[str]:
    if not REPLAY_DIR.is_dir():
        return []
    return sorted(p.stem for p in REPLAY_DIR.glob("*.oui"))


def _read(path) -> str:
    return path.read_text(encoding="utf-8")


@websocket_api.websocket_command({vol.Required("type"): "openui/info"})
@websocket_api.async_response
async def ws_info(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict) -> None:
    """What the card can offer: live mode (a key is set) and the saved replays."""
    settings = _settings(hass)
    replays = await hass.async_add_executor_job(_replay_names)
    connection.send_result(
        msg["id"],
        {"live": bool(settings["api_key"]), "model": settings["model"], "replays": replays},
    )


@websocket_api.websocket_command({vol.Required("type"): "openui/context"})
@callback
def ws_context(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict) -> None:
    """The home description the model sees (for debugging the prompt)."""
    entities, areas = collect_home(hass)
    text = format_home_context(entities, areas, _settings(hass)["max_entities"])
    connection.send_result(msg["id"], {"context": text, "entities": len(entities)})


@websocket_api.websocket_command(
    {
        vol.Required("type"): "openui/generate",
        vol.Optional("prompt", default=""): str,
        vol.Optional("program"): vol.Any(str, None),
        vol.Optional("replay"): vol.Any(str, None),
        vol.Optional("speed", default=1.0): vol.All(vol.Coerce(float), vol.Range(min=0.05, max=50)),
    }
)
@callback
def ws_generate(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict) -> None:
    """Stream an OpenUI Lang answer (live from Gateway, or a saved replay)."""
    msg_id = msg["id"]

    def send(event: dict[str, Any]) -> None:
        connection.send_message(websocket_api.event_message(msg_id, event))

    async def run() -> None:
        try:
            if msg.get("replay"):
                await _replay(msg["replay"], msg["speed"], send)
            else:
                await _live(hass, msg, send)
            send({"type": "done"})
        except asyncio.CancelledError:
            raise
        except GatewayError as err:
            send(err.as_event())
        except FileNotFoundError:
            send({"type": "error", "message": f"No replay named {msg.get('replay')!r}", "code": 404})
        except Exception as err:  # noqa: BLE001 - reported to the card, never crashes HA
            _LOGGER.exception("OpenUI generate failed")
            send({"type": "error", "message": f"OpenUI generate failed: {err}"})

    # The result goes first: the task starts eagerly and may send an event before it yields
    connection.send_result(msg_id)
    task = hass.async_create_background_task(run(), f"{DOMAIN}_generate_{msg_id}")
    connection.subscriptions[msg_id] = task.cancel


async def _replay(name: str, speed: float, send) -> None:
    safe = os.path.basename(name).removesuffix(".oui")
    path = REPLAY_DIR / f"{safe}.oui"
    try:
        text = await asyncio.get_running_loop().run_in_executor(None, _read, path)
    except (FileNotFoundError, IsADirectoryError) as err:
        raise FileNotFoundError(safe) from err
    delay = 0.035 / speed
    for piece in chunk_text(text, 18):
        send({"type": "delta", "text": piece})
        await asyncio.sleep(delay)


async def _live(hass: HomeAssistant, msg: dict, send) -> None:
    settings = _settings(hass)
    if not settings["api_key"]:
        raise GatewayError(
            "No OpenUI Gateway key is set. Add one in Settings > Devices & services > OpenUI, "
            "or use a replay.",
            "invalid_api_key",
            401,
        )
    prompt = (msg.get("prompt") or "").strip()
    if not prompt:
        raise GatewayError("Ask something first.", "bad_request", 400)
    program = msg.get("program")
    if settings["prompt_style"] == "standard":
        # The standard web prompt as it is: no home list (it has no Home Assistant components)
        system_prompt = await hass.async_add_executor_job(_read, PROMPT_DIR / "system_prompt_standard.txt")
        messages = build_messages(system_prompt, "", prompt, program)
        _LOGGER.debug("OpenUI generate: standard prompt, edit=%s", bool(program))
    else:
        prompt_file = PROMPT_DIR / ("system_prompt_edit.txt" if program else "system_prompt.txt")
        system_prompt = await hass.async_add_executor_job(_read, prompt_file)
        entities, areas = collect_home(hass)
        home = format_home_context(entities, areas, settings["max_entities"])
        messages = build_messages(system_prompt, home, prompt, program)
        _LOGGER.debug("OpenUI generate: %d entities, edit=%s", len(entities), bool(program))
    async for delta in stream_chat(
        async_get_clientsession(hass),
        base_url=settings["base_url"],
        api_key=settings["api_key"],
        model=settings["model"],
        messages=messages,
    ):
        send({"type": "delta", "text": delta})
