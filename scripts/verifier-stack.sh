#!/usr/bin/env bash
# Vérifie que toute la pile (application + supervision) répond.
# Usage : bash scripts/verifier-stack.sh   (utilisé aussi par le CI GitHub Actions)
OK=0
KO=0

verifier() {
  local nom="$1"
  local commande="$2"
  for _ in $(seq 1 30); do
    if bash -c "$commande" >/dev/null 2>&1; then
      echo "OK  $nom"
      OK=$((OK + 1))
      return 0
    fi
    sleep 3
  done
  echo "KO  $nom"
  KO=$((KO + 1))
  return 1
}

verifier "API : /api/health (backend -> base)"        "curl -sf http://localhost:3000/api/health"
verifier "Frontend nginx : page d'accueil"            "curl -sf http://localhost:8081/"
verifier "nginx -> backend -> base : /api/products"   "curl -sf http://localhost:8081/api/products"
verifier "Backend : /metrics expose la base (1)"      "curl -sf http://localhost:3000/metrics | grep -q 'mapara_database_up 1'"
verifier "Prometheus : pret"                          "curl -sf http://localhost:9090/-/ready"
verifier "Prometheus : 2 cibles UP"                   "[ \"\$(curl -s http://localhost:9090/api/v1/targets | grep -o '\"health\":\"up\"' | wc -l)\" -ge 2 ]"
verifier "Prometheus : regles d'alerte chargees"      "curl -s http://localhost:9090/api/v1/rules | grep -q ServiceInjoignable"
verifier "Alertmanager : pret"                        "curl -sf http://localhost:9093/-/ready"
verifier "Grafana : en bonne sante"                   "curl -s http://localhost:3001/api/health | grep -Eq '\"database\": ?\"ok\"'"
verifier "Grafana : tableau de bord provisionne"      "curl -s -u admin:\${GRAFANA_PASSWORD:-admin} 'http://localhost:3001/api/search?query=MaPara' | grep -q mapara-overview"

echo "----"
echo "Resultat : $OK OK, $KO KO"
[ "$KO" -eq 0 ]
