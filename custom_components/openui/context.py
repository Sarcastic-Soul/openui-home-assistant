"""Describe the home (entities, areas, states) to the model."""

from __future__ import annotations

from typing import Any

from homeassistant.core import HomeAssistant, State
from homeassistant.helpers import area_registry as ar
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import entity_registry as er

# Domains that are noise for a dashboard request.
SKIP_DOMAINS = {
    "persistent_notification",
    "zone",
    "event",
    "tts",
    "stt",
    "conversation",
    "update",
    "image",
    "camera",
    "notify",
    "text",
    "date",
    "time",
    "datetime",
    "device_tracker",
    "image_processing",
}


def _details(state: State) -> str:
    a = state.attributes
    domain = state.domain
    out: list[str] = []
    if domain == "light" and a.get("brightness") is not None:
        out.append(f"brightness {round(a['brightness'] / 255 * 100)}%")
    if domain == "climate":
        if a.get("current_temperature") is not None:
            out.append(f"now {a['current_temperature']}")
        if a.get("temperature") is not None:
            out.append(f"target {a['temperature']}")
        if a.get("hvac_modes"):
            out.append("modes " + "/".join(map(str, a["hvac_modes"])))
    if domain == "media_player" and a.get("media_title"):
        out.append(f"playing {a['media_title']}")
    if domain == "cover" and a.get("current_position") is not None:
        out.append(f"position {a['current_position']}")
    if a.get("unit_of_measurement"):
        out.append(f"unit {a['unit_of_measurement']}")
    if a.get("device_class"):
        out.append(f"class {a['device_class']}")
    return ", ".join(out)


def collect_home(hass: HomeAssistant) -> tuple[list[dict[str, Any]], list[str]]:
    """Visible entities with name, area, state and a few useful details."""
    ent_reg = er.async_get(hass)
    dev_reg = dr.async_get(hass)
    area_reg = ar.async_get(hass)
    entities: list[dict[str, Any]] = []
    for state in hass.states.async_all():
        if state.domain in SKIP_DOMAINS:
            continue
        entry = ent_reg.async_get(state.entity_id)
        area_id = None
        if entry is not None:
            if entry.hidden or entry.entity_category is not None or entry.disabled:
                continue
            area_id = entry.area_id
            if area_id is None and entry.device_id:
                device = dev_reg.async_get(entry.device_id)
                area_id = device.area_id if device else None
        area = area_reg.async_get_area(area_id) if area_id else None
        entities.append(
            {
                "entity_id": state.entity_id,
                "name": state.name,
                "area": area.name if area else None,
                "state": state.state,
                "details": _details(state),
            }
        )
    areas = sorted(f"{a.name} ({a.id})" for a in area_reg.async_list_areas())
    return entities, areas
