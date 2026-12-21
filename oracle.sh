#!/bin/bash
# Optionale Oracle-Datenbank fuer die SQLX-/XMLType-Aufgaben.
#   ./oracle.sh start   Docker-Container starten (beim 1. Mal ca. 1,5 GB Download) + Tabellen anlegen
#   ./oracle.sh reset   Tabellen neu anlegen
#   ./oracle.sh stop    Container anhalten
set -e
cd "$(dirname "$0")"
NAME=db2-oracle
IMAGE=gvenzl/oracle-free:slim-faststart
VENV=app/.venv

venv() {
  if [ ! -x "$VENV/bin/python" ]; then
    echo "Python-Umgebung anlegen (python-oracledb)..."
    python3 -m venv "$VENV"
    "$VENV/bin/pip" install -q oracledb
  fi
}

docker_bereit() {
  if ! docker info >/dev/null 2>&1; then
    echo "Docker Desktop starten..."
    open -a Docker
    for i in $(seq 1 60); do docker info >/dev/null 2>&1 && return; sleep 2; done
    echo "Docker startet nicht."; exit 1
  fi
}

case "$1" in
  start)
    venv
    docker_bereit
    if docker ps -a --format '{{.Names}}' | grep -qx "$NAME"; then
      docker start "$NAME" >/dev/null
    else
      docker run -d --name "$NAME" -p 127.0.0.1:1521:1521 \
        -e ORACLE_PASSWORD=oracle -e APP_USER=db2 -e APP_USER_PASSWORD=db2 "$IMAGE" >/dev/null
    fi
    echo -n "Warte auf Oracle"
    until [ "$(docker inspect -f '{{.State.Health.Status}}' "$NAME")" = "healthy" ]; do echo -n "."; sleep 3; done
    echo " bereit."
    "$VENV/bin/python" app/tools/oracle_init.py
    echo "Lernumgebung neu starten (./lernen.sh), damit SQLX ausgeführt wird."
    ;;
  reset)
    venv; "$VENV/bin/python" app/tools/oracle_init.py ;;
  stop)
    docker stop "$NAME" >/dev/null && echo "Oracle gestoppt." ;;
  *)
    echo "Verwendung: ./oracle.sh start|reset|stop"; exit 1 ;;
esac
