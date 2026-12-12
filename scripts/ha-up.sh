#!/usr/bin/env bash
# Start the local Home Assistant test instance (container openui-home-assistant-ha, port 8124).
# OPENUI_LIVE=1 also passes THESYS_API_KEY into the container, so the integration can reach
# OpenUI Gateway: from the environment if it is set, else from this project's .env (gitignored,
# see .env.example), or from the file named by OPENUI_ENV_FILE. The key is never printed.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
NAME=openui-home-assistant-ha
CONF="$ROOT/.ha-config"
mkdir -p "$CONF/dashboards"
cp "$ROOT/ha-dev/configuration.yaml" "$CONF/configuration.yaml"
cp "$ROOT/ha-dev/dashboards/openui.yaml" "$CONF/dashboards/openui.yaml"
docker rm -f "$NAME" >/dev/null 2>&1 || true
ENVARGS=()
if [[ "${OPENUI_LIVE:-0}" == "1" ]]; then
  if [[ -z "${THESYS_API_KEY:-}" ]]; then
    ENV_FILE="${OPENUI_ENV_FILE:-$ROOT/.env}"
    if [[ -f "$ENV_FILE" ]]; then
      THESYS_API_KEY="$(grep -E '^THESYS_API_KEY=' "$ENV_FILE" | head -1 | cut -d= -f2- | tr -d '"'"'"'')"
    fi
  fi
  if [[ -z "${THESYS_API_KEY:-}" ]]; then
    echo "OPENUI_LIVE=1 needs THESYS_API_KEY: set it in the environment or in .env (see .env.example)." >&2
    exit 1
  fi
  export THESYS_API_KEY
  ENVARGS=(-e THESYS_API_KEY)
fi
docker run -d --name "$NAME" \
  --memory 700m \
  -p 8124:8123 \
  -e TZ=UTC \
  "${ENVARGS[@]}" \
  -v "$CONF:/config" \
  -v "$ROOT/custom_components/openui:/config/custom_components/openui:ro" \
  ghcr.io/home-assistant/home-assistant:stable >/dev/null
echo "Waiting for Home Assistant on http://localhost:8124 ..."
for _ in $(seq 1 120); do
  if curl -fsS -o /dev/null http://localhost:8124/manifest.json 2>/dev/null; then
    echo "Home Assistant is up."
    exit 0
  fi
  sleep 2
done
echo "Home Assistant did not start in time; see: docker logs $NAME" >&2
exit 1
