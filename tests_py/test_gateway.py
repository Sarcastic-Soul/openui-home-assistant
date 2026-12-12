import asyncio
import json
import sys
import types

import pytest

from conftest import load

gateway = load("gateway")


def sse(*chunks):
    return [f"data: {json.dumps(c)}" for c in chunks] + ["data: [DONE]"]


def test_deltas_from_sse_yields_content_in_order():
    lines = [": keep-alive", ""] + sse(
        {"choices": [{"delta": {"role": "assistant"}}]},
        {"choices": [{"delta": {"content": "root = "}}]},
        {"choices": [{"delta": {"content": "Panel(\"Hi\", [])"}}]},
    )
    assert list(gateway.deltas_from_sse(lines)) == ["root = ", 'Panel("Hi", [])']


def test_deltas_stop_at_done_and_skip_bad_json():
    lines = ["data: {not json", 'data: {"choices":[{"delta":{"content":"a"}}]}', "data: [DONE]", 'data: {"choices":[{"delta":{"content":"b"}}]}']
    assert list(gateway.deltas_from_sse(lines)) == ["a"]


def test_error_chunk_keeps_message_type_and_code():
    lines = sse({"error": {"message": "Free model allowance used up. Resets at 00:00 UTC.", "type": "promotion_blocked", "code": 429}})
    with pytest.raises(gateway.GatewayError) as err:
        list(gateway.deltas_from_sse(lines))
    assert err.value.as_event() == {
        "type": "error",
        "message": "Free model allowance used up. Resets at 00:00 UTC.",
        "error_type": "promotion_blocked",
        "code": 429,
    }


def test_error_from_payload_without_error_object_uses_status():
    e = gateway.error_from_payload(None, 503)
    assert e.code == 503 and "503" in e.message


class FakeContent:
    def __init__(self, pieces):
        self.pieces = pieces

    async def iter_any(self):
        for p in self.pieces:
            yield p


class FakeResponse:
    def __init__(self, status, pieces=(), payload=None):
        self.status = status
        self.content = FakeContent([p.encode() for p in pieces])
        self.payload = payload

    async def json(self, content_type=None):
        return self.payload

    async def __aenter__(self):
        return self

    async def __aexit__(self, *exc):
        return False


class FakeSession:
    def __init__(self, response):
        self.response = response
        self.request = None

    def post(self, url, json=None, headers=None, timeout=None):
        self.request = {"url": url, "json": json, "headers": headers}
        return self.response


def run(coro):
    return asyncio.new_event_loop().run_until_complete(coro)


async def collect(session):
    out = []
    async for d in gateway.stream_chat(session, base_url="https://gw.example/v1/", api_key="k", model="m", messages=[{"role": "user", "content": "hi"}]):
        out.append(d)
    return out


# stream_chat only needs aiohttp.ClientTimeout; a stand-in keeps these tests free of aiohttp
if "aiohttp" not in sys.modules:
    sys.modules["aiohttp"] = types.SimpleNamespace(ClientTimeout=lambda total=None: total)


def test_stream_chat_reassembles_lines_split_across_network_chunks():
    body = 'data: {"choices":[{"delta":{"content":"root = Pa"}}]}\n\ndata: {"choices":[{"del' + 'ta":{"content":"nel()"}}]}\n\ndata: [DONE]\n'
    pieces = [body[i : i + 7] for i in range(0, len(body), 7)]
    session = FakeSession(FakeResponse(200, pieces))
    assert "".join(run(collect(session))) == "root = Panel()"
    assert session.request["url"] == "https://gw.example/v1/chat/completions"
    assert session.request["json"]["stream"] is True
    assert session.request["headers"]["Authorization"] == "Bearer k"


def test_stream_chat_http_error_becomes_gateway_error():
    session = FakeSession(FakeResponse(401, payload={"error": {"message": "Invalid API key", "type": "invalid_api_key"}}))
    with pytest.raises(gateway.GatewayError) as err:
        run(collect(session))
    assert err.value.code == 401 and err.value.error_type == "invalid_api_key"


def test_multibyte_characters_split_across_chunks_survive():
    """A chunk boundary inside "°", "é" or an emoji must not turn it into U+FFFD."""
    payload = 'data: {"choices":[{"delta":{"content":"21 °C, café 🎬"}}]}\n\ndata: [DONE]\n'.encode()
    # Split every 1-3 bytes, so every multi-byte character is cut somewhere
    pieces, i, step = [], 0, 1
    while i < len(payload):
        pieces.append(payload[i : i + step])
        i += step
        step = step % 3 + 1

    async def chunks():
        for p in pieces:
            yield p

    async def run():
        return [d async for d in gateway.deltas_from_chunks(chunks())]

    out = asyncio.run(run())
    assert "".join(out) == "21 °C, café 🎬"
    assert "�" not in "".join(out)
