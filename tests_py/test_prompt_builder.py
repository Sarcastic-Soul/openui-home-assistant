from conftest import load

pb = load("prompt_builder")

ENTITIES = [
    {"entity_id": "light.kitchen", "name": "Kitchen", "area": "Kitchen", "state": "on", "details": "brightness 40%"},
    {"entity_id": "sensor.out", "name": "Outside", "area": None, "state": "12", "details": ""},
    {"entity_id": "light.bed", "name": "Bed", "area": "Bedroom", "state": "off", "details": ""},
]


def test_home_context_lists_areas_and_entities_sorted_by_area():
    text = pb.format_home_context(ENTITIES, ["Bedroom", "Kitchen"], 10)
    assert "Areas, name (area id): Bedroom, Kitchen" in text
    lines = [l for l in text.splitlines() if l.startswith(("light.", "sensor."))]
    assert lines == [
        "light.bed | Bed | Bedroom | off",
        "light.kitchen | Kitchen | Kitchen | on | brightness 40%",
        "sensor.out | Outside | - | 12",
    ]


def test_home_context_caps_entities():
    text = pb.format_home_context(ENTITIES, [], 1)
    assert "... and 2 more" in text


def test_build_messages_plain_and_edit():
    plain = pb.build_messages("SYSTEM", "HOME", "movie night")
    assert plain[0] == {"role": "system", "content": "SYSTEM\n\nHOME"}
    assert plain[1] == {"role": "user", "content": "movie night"}
    edit = pb.build_messages("SYSTEM", "HOME", "add the kitchen", 'root = Panel("x", [])\n')
    assert 'root = Panel("x", [])' in edit[1]["content"]
    assert edit[1]["content"].endswith("add the kitchen")
    assert "only the changed or new statements" in edit[1]["content"]


def test_chunk_text_round_trips():
    text = "root = Panel(\"Movie night\", [a, b])\na = Text(\"x\")\n"
    pieces = pb.chunk_text(text, 7)
    assert "".join(pieces) == text and all(len(p) <= 7 for p in pieces)
    assert pb.chunk_text("") == [""]
