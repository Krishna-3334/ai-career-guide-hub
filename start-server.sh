#!/bin/bash
cd "$(dirname "$0")"
PORT=8080
echo "Starting AI Career Guide Hub at http://localhost:$PORT"
echo "Press Ctrl+C to stop."
python3 -m http.server "$PORT"
