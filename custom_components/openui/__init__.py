"""OpenUI for Home Assistant.

Serves the `custom:openui-card` dashboard card and streams OpenUI Lang answers from OpenUI
Gateway to it over Home Assistant's websocket. The Gateway key never leaves this server.
"""

from __future__ import annotations

import hashlib

from homeassistant.components.frontend import add_extra_js_url
from homeassistant.components.http import StaticPathConfig
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.typing import ConfigType

from . import websocket
from .const import CARD_FILE, DOMAIN, FRONTEND_DIR, STATIC_URL

CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)


def _card_version() -> str:
    path = FRONTEND_DIR / CARD_FILE
    if not path.is_file():
        return "missing"
    return hashlib.sha1(path.read_bytes()).hexdigest()[:10]


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    """Register the card and the websocket commands once."""
    if hass.data.get(DOMAIN, {}).get("registered"):
        return True
    await hass.http.async_register_static_paths(
        [StaticPathConfig(STATIC_URL, str(FRONTEND_DIR), cache_headers=False)]
    )
    version = await hass.async_add_executor_job(_card_version)
    # Loaded on every frontend page, so the card works without adding a dashboard resource.
    add_extra_js_url(hass, f"{STATIC_URL}/{CARD_FILE}?v={version}")
    websocket.async_register(hass)
    hass.data.setdefault(DOMAIN, {})["registered"] = True
    return True


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    return True


async def async_unload_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    return True
