"""Config flow for OpenUI: one entry that holds the Gateway key and model."""

from __future__ import annotations

from typing import Any

import voluptuous as vol

from homeassistant.config_entries import ConfigEntry, ConfigFlow, ConfigFlowResult, OptionsFlow
from homeassistant.core import callback
from homeassistant.helpers.selector import (
    NumberSelector,
    NumberSelectorConfig,
    SelectSelector,
    SelectSelectorConfig,
    TextSelector,
    TextSelectorConfig,
    TextSelectorType,
)

from .const import (
    CONF_API_KEY,
    CONF_MAX_ENTITIES,
    CONF_MODEL,
    CONF_PROMPT_STYLE,
    DEFAULT_MAX_ENTITIES,
    DEFAULT_MODEL,
    DEFAULT_PROMPT_STYLE,
    DOMAIN,
    PROMPT_STYLES,
)

KEY_SELECTOR = TextSelector(TextSelectorConfig(type=TextSelectorType.PASSWORD))


class OpenUIConfigFlow(ConfigFlow, domain=DOMAIN):
    """Set up OpenUI from the UI."""

    VERSION = 1

    async def async_step_user(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        if self._async_current_entries():
            return self.async_abort(reason="single_instance_allowed")
        if user_input is not None:
            return self.async_create_entry(
                title="OpenUI",
                data={CONF_API_KEY: (user_input.get(CONF_API_KEY) or "").strip()},
                options={CONF_MODEL: user_input.get(CONF_MODEL) or DEFAULT_MODEL},
            )
        schema = vol.Schema(
            {
                vol.Optional(CONF_API_KEY, default=""): KEY_SELECTOR,
                vol.Optional(CONF_MODEL, default=DEFAULT_MODEL): str,
            }
        )
        return self.async_show_form(step_id="user", data_schema=schema)

    @staticmethod
    @callback
    def async_get_options_flow(config_entry: ConfigEntry) -> OptionsFlow:
        return OpenUIOptionsFlow()


class OpenUIOptionsFlow(OptionsFlow):
    """Change the model, the key, the context size or the prompt later."""

    async def async_step_init(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        entry = self.config_entry
        if user_input is not None:
            key = (user_input.pop(CONF_API_KEY, "") or "").strip()
            if key:
                self.hass.config_entries.async_update_entry(
                    entry, data={**entry.data, CONF_API_KEY: key}
                )
            return self.async_create_entry(data=user_input)
        schema = vol.Schema(
            {
                vol.Optional(CONF_API_KEY, default=""): KEY_SELECTOR,
                vol.Optional(
                    CONF_MODEL, default=entry.options.get(CONF_MODEL, DEFAULT_MODEL)
                ): str,
                vol.Optional(
                    CONF_MAX_ENTITIES,
                    default=entry.options.get(CONF_MAX_ENTITIES, DEFAULT_MAX_ENTITIES),
                ): NumberSelector(NumberSelectorConfig(min=20, max=1000, step=10)),
                vol.Optional(
                    CONF_PROMPT_STYLE,
                    default=entry.options.get(CONF_PROMPT_STYLE, DEFAULT_PROMPT_STYLE),
                ): SelectSelector(SelectSelectorConfig(options=PROMPT_STYLES, translation_key=CONF_PROMPT_STYLE)),
            }
        )
        return self.async_show_form(step_id="init", data_schema=schema)
