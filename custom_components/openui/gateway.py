"""Stream a chat completion from OpenUI Gateway (OpenAI-compatible) as text deltas.

No Home Assistant imports here, so it is unit tested on its own.
"""

from __future__ import annotations

import codecs
import json
from collections.abc import AsyncIterator, Iterable
from typing import Any


class GatewayError(Exception):
    """A refusal from Gateway. `message` is shown to the user as it is."""

    def __init__(self, message: str, error_type: str | None = None, code: int | None = None):
        super().__init__(message)
        self.message = message
        self.error_type = error_type
        self.code = code

    def as_event(self) -> dict[str, Any]:
        return {"type": "error", "message": self.message, "error_type": self.error_type, "code": self.code}


def error_from_payload(payload: Any, status: int | None = None) -> GatewayError:
    """Build a GatewayError from `{"error": {...}}` (or anything else) without guessing."""
    err = payload.get("error") if isinstance(payload, dict) else None
    if isinstance(err, dict):
        code = err.get("code")
        try:
            code = int(code) if code is not None else status
        except (TypeError, ValueError):
            code = status
        return GatewayError(str(err.get("message") or "Gateway refused the request"), err.get("type"), code)
    if isinstance(err, str):
        return GatewayError(err, None, status)
    return GatewayError(f"Gateway returned HTTP {status}", None, status)


def deltas_from_sse(lines: Iterable[str]) -> Iterable[str]:
    """Turn SSE lines into content deltas. Raises GatewayError on an error chunk."""
    for raw in lines:
        line = raw.strip()
        if not line or line.startswith(":") or not line.startswith("data:"):
            continue
        data = line[5:].strip()
        if data == "[DONE]":
            return
        try:
            chunk = json.loads(data)
        except json.JSONDecodeError:
            continue
        if isinstance(chunk, dict) and "error" in chunk:
            raise error_from_payload(chunk)
        for choice in chunk.get("choices") or []:
            content = (choice.get("delta") or {}).get("content")
            if content:
                yield content


async def stream_chat(
    session: Any,
    *,
    base_url: str,
    api_key: str,
    model: str,
    messages: list[dict[str, str]],
    timeout: float = 120,
) -> AsyncIterator[str]:
    """POST /chat/completions with stream=true and yield text as it arrives."""
    import aiohttp  # imported here so the pure helpers above need no aiohttp

    url = base_url.rstrip("/") + "/chat/completions"
    headers = {"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"}
    body = {"model": model, "messages": messages, "stream": True}
    async with session.post(
        url, json=body, headers=headers, timeout=aiohttp.ClientTimeout(total=timeout)
    ) as resp:
        if resp.status >= 400:
            try:
                payload = await resp.json(content_type=None)
            except Exception:  # noqa: BLE001 - any unreadable body
                payload = None
            raise error_from_payload(payload, resp.status)
        async for delta in deltas_from_chunks(resp.content.iter_any()):
            yield delta


async def deltas_from_chunks(chunks: AsyncIterator[bytes]) -> AsyncIterator[str]:
    """Raw network chunks -> content deltas.

    A chunk can end in the middle of a multi-byte character (an emoji, "°", "é"). The incremental
    decoder keeps those bytes until the rest arrives, so nothing turns into U+FFFD.
    """
    decoder = codecs.getincrementaldecoder("utf-8")(errors="replace")
    buffer = ""
    async for piece in chunks:
        buffer += decoder.decode(piece)
        *lines, buffer = buffer.split("\n")
        for delta in deltas_from_sse(lines):
            yield delta
    buffer += decoder.decode(b"", final=True)
    if buffer:
        for delta in deltas_from_sse([buffer]):
            yield delta
