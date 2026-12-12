#!/usr/bin/env bash
# Stop and remove the local Home Assistant test container (keeps .ha-config/).
docker rm -f openui-home-assistant-ha >/dev/null 2>&1 && echo "Stopped." || echo "Not running."
