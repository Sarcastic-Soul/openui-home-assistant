"""Build the model messages: the library's system prompt, the home, the request.

No Home Assistant imports here, so it is unit tested on its own.
"""

from __future__ import annotations

from typing import Any

HOME_HEADER = """## This home

Use these exact entity ids. Pick only the devices that fit the request; prefer native entity
components (Tile, Thermostat, MediaPlayer, History...) over drawing state yourself. A Tile already
shows live state and controls the device, so do not also add Query calls for the same entity.
Each line: entity_id | name | area | state | details"""


def format_entity_line(entity: dict[str, Any]) -> str:
    parts = [
        entity["entity_id"],
        entity.get("name") or "",
        entity.get("area") or "-",
        str(entity.get("state", "")),
    ]
    details = entity.get("details")
    if details:
        parts.append(details)
    return " | ".join(p.replace("\n", " ") for p in parts)


def format_home_context(entities: list[dict[str, Any]], areas: list[str], limit: int) -> str:
    """The home as compact text, areas first, capped at `limit` entities."""
    lines = [HOME_HEADER, ""]
    if areas:
        lines.append("Areas, name (area id): " + ", ".join(areas))
        lines.append("")
    shown = sorted(entities, key=lambda e: (e.get("area") or "~", e["entity_id"]))[:limit]
    lines.extend(format_entity_line(e) for e in shown)
    if len(entities) > limit:
        lines.append(f"... and {len(entities) - limit} more (use the ha_states tool to find them)")
    return "\n".join(lines)


def build_messages(
    system_prompt: str,
    home_context: str,
    user_prompt: str,
    program: str | None = None,
) -> list[dict[str, str]]:
    """Messages for one turn. With `program`, the model answers with a patch (edit mode)."""
    system = system_prompt.rstrip() + ("\n\n" + home_context if home_context else "")
    if program and program.strip():
        content = (
            "The dashboard currently shows this program:\n```openui-lang\n"
            + program.strip()
            + "\n```\n\nChange it for this request. Output only the changed or new statements.\n\n"
            + user_prompt
        )
    else:
        content = user_prompt
    return [{"role": "system", "content": system}, {"role": "user", "content": content}]


def chunk_text(text: str, size: int = 24) -> list[str]:
    """Split a saved program into stream-sized pieces for replay."""
    return [text[i : i + size] for i in range(0, len(text), size)] or [""]
