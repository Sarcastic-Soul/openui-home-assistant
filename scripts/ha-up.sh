#!/usr/bin/env bash
# Start the local Home Assistant test instance (container openui-home-assistant-ha, port 8124).
# OPENUI_LIVE=1 also passes THESYS_API_KEY from burn-the-chat/app/.env into the container
# (read here without printing it), so the integration can reach OpenUI Gateway.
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
  ENV_FILE="${OPENUI_ENV_FILE:-$ROOT/../app/.env}"
  THESYS_API_KEY="$(grep -E '^THESYS_API_KEY=' "$ENV_FILE" | head -1 | cut -d= -f2- | tr -d '"'"'"'')"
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
