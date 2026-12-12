"""Fixtures for the Home Assistant tests of the OpenUI integration."""

from __future__ import annotations

import pytest
from homeassistant.core import HomeAssistant

pytest_plugins = "pytest_homeassistant_custom_component"


@pytest.fixture(autouse=True)
def auto_enable_custom_integrations(enable_custom_integrations):
    """Let Home Assistant load custom_components/openui."""
    yield


@pytest.fixture
def no_frontend(hass: HomeAssistant):
    """The frontend and history components need packages a test run does not have; the
    integration only uses add_extra_js_url and the static path from them, so mark them loaded."""
    for dep in ("frontend", "history", "recorder"):
        hass.config.components.add(dep)
    yield
