#!/usr/bin/env bash
# Génère du trafic HTTP pour alimenter les graphiques (Prometheus / Grafana).
# Usage : bash scripts/trafic.sh [URL] [DUREE_EN_SECONDES]
BASE="${1:-http://localhost:8081}"
DUREE="${2:-60}"
fin=$((SECONDS + DUREE))
n=0
while [ "$SECONDS" -lt "$fin" ]; do
  r=$((RANDOM % 10))
  if [ "$r" -lt 6 ]; then chemin="/api/products"
  elif [ "$r" -lt 9 ]; then chemin="/api/products/1"
  else chemin="/api/inexistant"
  fi
  curl -s -o /dev/null "$BASE$chemin"
  n=$((n + 1))
  sleep 0.2
done
echo "$n requetes envoyees sur $BASE"
