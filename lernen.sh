#!/bin/bash
# Startet die DB2-Lernumgebung im Browser.
cd "$(dirname "$0")"
PY=python3
[ -x app/.venv/bin/python ] && PY=app/.venv/bin/python
exec "$PY" app/server.py "$@"
