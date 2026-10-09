#!/bin/sh
# Runs each time the container starts (nginx images run every script in
# /docker-entrypoint.d). Writes the file the "Deployment check" panel reads.
cat > /usr/share/nginx/html/server-info.json <<JSON
{"hostname":"$(hostname)","started":"$(date -u +%Y-%m-%dT%H:%M:%SZ)"}
JSON
