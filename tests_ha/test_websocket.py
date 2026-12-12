"""The websocket commands, through Home Assistant's real websocket API and a test client."""

from __future__ import annotations

import os
from unittest.mock import patch

import pytest
from homeassistant.core import HomeAssistant
from homeassistant.setup import async_setup_component
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.openui import websocket
from custom_components.openui.const import CONF_API_KEY, CONF_PROMPT_STYLE, DOMAIN, ENV_API_KEY, REPLAY_DIR


@pytest.fixture
async def ws(hass: HomeAssistant, hass_ws_client, no_frontend):
    """A websocket client with the OpenUI commands registered (the integration's async_setup
    also serves the card, which needs the frontend; the commands are what is tested here)."""
    assert await async_setup_component(hass, "websocket_api", {})
    websocket.async_register(hass)
    await hass.async_block_till_done()
    return await hass_ws_client(hass)


async def collect(client, msg: dict) -> list[dict]:
    """Send a subscription and read its events until done or error."""
    await client.send_json_auto_id(msg)
    result = await client.receive_json()
    assert result["success"], result
    events = []
    while True:
        event = (await client.receive_json())["event"]
        events.append(event)
        if event["type"] in ("done", "error"):
            return events


@pytest.fixture(autouse=True)
def no_env_key():
    with patch.dict(os.environ, {}, clear=False):
        os.environ.pop(ENV_API_KEY, None)
        yield


async def test_info_without_key(hass: HomeAssistant, ws) -> None:
    await ws.send_json_auto_id({"type": "openui/info"})
    msg = await ws.receive_json()
    assert msg["success"]
    assert msg["result"]["live"] is False
    names = {p.stem for p in REPLAY_DIR.glob("*.oui")}
    assert set(msg["result"]["replays"]) == names
    assert {"movie-night", "standard", "showcase"} <= names


async def test_info_with_key(hass: HomeAssistant, ws) -> None:
    MockConfigEntry(domain=DOMAIN, data={CONF_API_KEY: "sk-test"}).add_to_hass(hass)
    await ws.send_json_auto_id({"type": "openui/info"})
    msg = await ws.receive_json()
    assert msg["result"]["live"] is True


async def test_replay_streams_the_saved_program(hass: HomeAssistant, ws) -> None:
    events = await collect(ws, {"type": "openui/generate", "replay": "movie-night-kitchen", "speed": 50})
    assert events[-1] == {"type": "done"}
    text = "".join(e["text"] for e in events if e["type"] == "delta")
    assert text == (REPLAY_DIR / "movie-night-kitchen.oui").read_text(encoding="utf-8")
    assert len(events) > 3


async def test_replay_name_cannot_leave_the_folder(hass: HomeAssistant, ws) -> None:
    events = await collect(ws, {"type": "openui/generate", "replay": "../manifest", "speed": 50})
    assert events == [{"type": "error", "message": "No replay named '../manifest'", "code": 404}]


async def test_speed_out_of_range_is_refused(hass: HomeAssistant, ws) -> None:
    await ws.send_json_auto_id({"type": "openui/generate", "replay": "movie-night", "speed": 0})
    msg = await ws.receive_json()
    assert not msg["success"]
    assert msg["error"]["code"] == "invalid_format"


async def test_live_without_key_explains(hass: HomeAssistant, ws) -> None:
    events = await collect(ws, {"type": "openui/generate", "prompt": "Movie night"})
    assert events[0]["type"] == "error"
    assert events[0]["code"] == 401
    assert "No OpenUI Gateway key" in events[0]["message"]


def fake_stream(captured: dict):
    async def stream_chat(session, **kwargs):
        captured.update(kwargs)
        for piece in ['root = Panel("Hi", ', "[t])\n", 't = Tile("light.kitchen_lights")\n']:
            yield piece

    return stream_chat


async def test_live_streams_deltas_with_home_context(hass: HomeAssistant, ws) -> None:
    MockConfigEntry(domain=DOMAIN, data={CONF_API_KEY: "sk-test"}).add_to_hass(hass)
    hass.states.async_set("light.kitchen_lights", "on", {"friendly_name": "Kitchen Lights"})
    captured: dict = {}
    with patch("custom_components.openui.websocket.stream_chat", fake_stream(captured)):
        events = await collect(ws, {"type": "openui/generate", "prompt": "Kitchen please"})
    assert [e["type"] for e in events] == ["delta", "delta", "delta", "done"]
    assert "".join(e["text"] for e in events[:-1]).startswith('root = Panel("Hi"')
    assert captured["api_key"] == "sk-test"
    system, user = captured["messages"]
    assert "Panel(" in system["content"] and "light.kitchen_lights" in system["content"]
    assert user == {"role": "user", "content": "Kitchen please"}


async def test_live_edit_sends_the_current_program(hass: HomeAssistant, ws) -> None:
    MockConfigEntry(domain=DOMAIN, data={CONF_API_KEY: "sk-test"}).add_to_hass(hass)
    captured: dict = {}
    with patch("custom_components.openui.websocket.stream_chat", fake_stream(captured)):
        await collect(ws, {"type": "openui/generate", "prompt": "Add the hall", "program": 'root = Panel("x", [])'})
    system, user = captured["messages"]
    assert "Edit Mode" in system["content"]
    assert 'root = Panel("x", [])' in user["content"]
    assert user["content"].endswith("Add the hall")


async def test_standard_prompt_style(hass: HomeAssistant, ws) -> None:
    MockConfigEntry(domain=DOMAIN, data={CONF_API_KEY: "sk-test"}, options={CONF_PROMPT_STYLE: "standard"}).add_to_hass(hass)
    hass.states.async_set("light.kitchen_lights", "on")
    captured: dict = {}
    with patch("custom_components.openui.websocket.stream_chat", fake_stream(captured)):
        await collect(ws, {"type": "openui/generate", "prompt": "A sales dashboard"})
    system = captured["messages"][0]["content"]
    assert "root = Stack(" in system
    assert "light.kitchen_lights" not in system
    assert "Panel(" not in system


async def test_gateway_error_reaches_the_card(hass: HomeAssistant, ws) -> None:
    from custom_components.openui.gateway import GatewayError

    MockConfigEntry(domain=DOMAIN, data={CONF_API_KEY: "sk-bad"}).add_to_hass(hass)

    async def refused(session, **kwargs):
        raise GatewayError("Invalid API key", "invalid_api_key", 401)
        yield  # pragma: no cover

    with patch("custom_components.openui.websocket.stream_chat", refused):
        events = await collect(ws, {"type": "openui/generate", "prompt": "x"})
    assert events == [{"type": "error", "message": "Invalid API key", "error_type": "invalid_api_key", "code": 401}]


async def test_context_lists_the_home(hass: HomeAssistant, ws) -> None:
    hass.states.async_set("light.kitchen_lights", "on", {"friendly_name": "Kitchen Lights"})
    await ws.send_json_auto_id({"type": "openui/context"})
    msg = await ws.receive_json()
    assert msg["result"]["entities"] >= 1
    assert "light.kitchen_lights" in msg["result"]["context"]
