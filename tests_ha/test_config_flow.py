"""The config flow and options flow, run by Home Assistant's flow manager."""

from __future__ import annotations

from unittest.mock import patch

from homeassistant import config_entries
from homeassistant.core import HomeAssistant
from homeassistant.data_entry_flow import FlowResultType
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.openui.const import (
    CONF_API_KEY,
    CONF_MAX_ENTITIES,
    CONF_MODEL,
    CONF_PROMPT_STYLE,
    DEFAULT_MODEL,
    DOMAIN,
)

SETUP = "custom_components.openui.async_setup"
SETUP_ENTRY = "custom_components.openui.async_setup_entry"


async def test_user_step_creates_entry(hass: HomeAssistant, no_frontend) -> None:
    result = await hass.config_entries.flow.async_init(DOMAIN, context={"source": config_entries.SOURCE_USER})
    assert result["type"] is FlowResultType.FORM
    assert result["step_id"] == "user"
    with patch(SETUP, return_value=True), patch(SETUP_ENTRY, return_value=True):
        result = await hass.config_entries.flow.async_configure(
            result["flow_id"], {CONF_API_KEY: "  sk-test  ", CONF_MODEL: "some/model"}
        )
        await hass.async_block_till_done()
    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert result["title"] == "OpenUI"
    assert result["data"] == {CONF_API_KEY: "sk-test"}
    assert result["options"] == {CONF_MODEL: "some/model"}


async def test_user_step_without_key_uses_defaults(hass: HomeAssistant, no_frontend) -> None:
    result = await hass.config_entries.flow.async_init(DOMAIN, context={"source": config_entries.SOURCE_USER})
    with patch(SETUP, return_value=True), patch(SETUP_ENTRY, return_value=True):
        result = await hass.config_entries.flow.async_configure(result["flow_id"], {})
        await hass.async_block_till_done()
    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert result["data"] == {CONF_API_KEY: ""}
    assert result["options"] == {CONF_MODEL: DEFAULT_MODEL}


async def test_single_instance(hass: HomeAssistant, no_frontend) -> None:
    MockConfigEntry(domain=DOMAIN, data={CONF_API_KEY: ""}).add_to_hass(hass)
    result = await hass.config_entries.flow.async_init(DOMAIN, context={"source": config_entries.SOURCE_USER})
    assert result["type"] is FlowResultType.ABORT
    assert result["reason"] == "single_instance_allowed"


async def test_options_flow_updates_key_model_and_prompt(hass: HomeAssistant, no_frontend) -> None:
    entry = MockConfigEntry(domain=DOMAIN, data={CONF_API_KEY: "old"}, options={CONF_MODEL: DEFAULT_MODEL})
    entry.add_to_hass(hass)
    with patch(SETUP, return_value=True), patch(SETUP_ENTRY, return_value=True):
        result = await hass.config_entries.options.async_init(entry.entry_id)
        assert result["type"] is FlowResultType.FORM
        assert result["step_id"] == "init"
        result = await hass.config_entries.options.async_configure(
            result["flow_id"],
            {CONF_API_KEY: "new-key", CONF_MODEL: "other/model", CONF_MAX_ENTITIES: 100, CONF_PROMPT_STYLE: "standard"},
        )
        await hass.async_block_till_done()
    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert entry.data[CONF_API_KEY] == "new-key"
    assert entry.options == {CONF_MODEL: "other/model", CONF_MAX_ENTITIES: 100, CONF_PROMPT_STYLE: "standard"}
    # The key is kept in data, never in options
    assert CONF_API_KEY not in entry.options


async def test_options_flow_keeps_key_when_left_empty(hass: HomeAssistant, no_frontend) -> None:
    entry = MockConfigEntry(domain=DOMAIN, data={CONF_API_KEY: "keep-me"}, options={})
    entry.add_to_hass(hass)
    with patch(SETUP, return_value=True), patch(SETUP_ENTRY, return_value=True):
        result = await hass.config_entries.options.async_init(entry.entry_id)
        result = await hass.config_entries.options.async_configure(
            result["flow_id"], {CONF_API_KEY: "", CONF_MODEL: DEFAULT_MODEL}
        )
        await hass.async_block_till_done()
    assert entry.data[CONF_API_KEY] == "keep-me"
