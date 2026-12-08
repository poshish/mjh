#!/usr/bin/env bash
# Serve My Jazz Hands on http://localhost:8080 (Web MIDI needs localhost or https).
cd "$(dirname "$0")" || exit 1
PORT="${1:-8080}"
(sleep 1 && (open "http://localhost:$PORT" 2>/dev/null || xdg-open "http://localhost:$PORT" 2>/dev/null)) &
exec python3 -m http.server "$PORT"
