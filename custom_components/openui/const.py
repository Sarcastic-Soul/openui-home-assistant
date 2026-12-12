"""Constants for the OpenUI integration."""

from __future__ import annotations

from pathlib import Path

DOMAIN = "openui"

CONF_API_KEY = "api_key"
CONF_MODEL = "model"
CONF_BASE_URL = "base_url"
CONF_MAX_ENTITIES = "max_entities"
CONF_PROMPT_STYLE = "prompt_style"

# "home": the Home Assistant prompt (Panel root, entity cards, ha_* tools, the home list).
# "standard": react-ui's standard OpenUI prompt, unchanged (Stack root, no home context).
PROMPT_STYLES = ["home", "standard"]
DEFAULT_PROMPT_STYLE = "home"

DEFAULT_MODEL = "google/gemini-4-hydrogen-free"
DEFAULT_BASE_URL = "https://api.thesys.dev/v1"
DEFAULT_MAX_ENTITIES = 250

# Used when no key is stored in the config entry (handy for a local test container).
ENV_API_KEY = "THESYS_API_KEY"

PACKAGE_DIR = Path(__file__).parent
FRONTEND_DIR = PACKAGE_DIR / "frontend"
REPLAY_DIR = PACKAGE_DIR / "replays"
PROMPT_DIR = PACKAGE_DIR / "prompt"

STATIC_URL = "/openui_static"
CARD_FILE = "openui-card.js"
