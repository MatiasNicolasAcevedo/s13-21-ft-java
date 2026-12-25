#!/usr/bin/env bash
# Gate rápido del proyecto: build (con clean) + lint + tests de cada parte.
# Uso: ./scripts/verify.sh [--server | --client]
# Sale con código != 0 si algo falla. Detalle en .verify-logs/ (ignorado por git).
set -uo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
LOGS="$ROOT/.verify-logs"
mkdir -p "$LOGS"

RUN_SERVER=1
RUN_CLIENT=1
case "${1:-}" in
  --server) RUN_CLIENT=0 ;;
  --client) RUN_SERVER=0 ;;
  "") ;;
  *) echo "Uso: $0 [--server | --client]" >&2; exit 2 ;;
esac

FAIL=0
SUMMARY=()

verify_server() {
  local log="$LOGS/server.log" jdk status tests cov
  echo "▶ server: corriendo ./mvnw -B clean verify (log: .verify-logs/server.log)"
  jdk="$(java -version 2>&1 | awk -F'"' '/version/ {print $2; exit}')"
  if ! docker info >/dev/null 2>&1; then
    SUMMARY+=("server: ❌ Docker no responde: los tests levantan su propio PostgreSQL"); FAIL=1; return
  fi
  (cd "$ROOT/Walam" && ./mvnw -B clean verify) >"$log" 2>&1
  status=$?
  tests="$(grep -E '^\[(INFO|ERROR|WARNING)\] Tests run:' "$log" | tail -1 | sed -E 's/.*Tests run: ([0-9]+), Failures: ([0-9]+), Errors: ([0-9]+), Skipped: ([0-9]+).*/\1 tests, \2 fallan, \3 errores, \4 omitidos/')"
  if [ $status -eq 0 ]; then
    cov="$(awk -F, 'NR>1 {m+=$8; c+=$9} END {if (m+c) printf "%.1f", 100*c/(m+c)}' "$ROOT/Walam/target/site/jacoco/jacoco.csv" 2>/dev/null)"
    SUMMARY+=("server: ✅ build ✅ tests (${tests:-0 tests}; ${cov:-?} % de líneas) [JDK $jdk]")
  else
    FAIL=1
    if grep -q 'COMPILATION ERROR\|release version\|invalid target release' "$log"; then
      SUMMARY+=("server: ❌ build [JDK $jdk] → $(grep -m1 -E 'ERROR.*(release|\.java)' "$log" | cut -c1-160)")
      echo "  Pista: el proyecto pide Java 21 o posterior (pom.xml). Probá 'sdk env install' en la raíz." >&2
    elif grep -q 'Coverage checks have not been met' "$log"; then
      SUMMARY+=("server: ❌ cobertura por debajo del umbral → $(grep -m1 'Rule violated' "$log" | cut -c1-160)")
    else
      SUMMARY+=("server: ❌ tests (${tests:-ver log}) → $(grep -m1 -E '<<< (FAILURE|ERROR)' "$log" | cut -c1-160)")
    fi
  fi
}

verify_client() {
  local dir="$ROOT/Walam_Front" parts=() ok=1
  echo "▶ client: npm ci (si hace falta) + lint + build (+ test si existe) (logs: .verify-logs/client-*.log)"
  if [ ! -d "$dir/node_modules" ] || [ "$dir/package-lock.json" -nt "$dir/node_modules/.package-lock.json" ]; then
    (cd "$dir" && npm ci --no-audit --no-fund) >"$LOGS/client-install.log" 2>&1 \
      || { SUMMARY+=("client: ❌ npm ci (ver .verify-logs/client-install.log)"); FAIL=1; return; }
  fi
  if (cd "$dir" && npm run lint) >"$LOGS/client-lint.log" 2>&1; then
    parts+=("✅ lint")
  else
    parts+=("❌ lint ($(grep -m1 -oE '[0-9]+ problems? \([0-9]+ errors?' "$LOGS/client-lint.log" || echo 'ver log')))"); ok=0
  fi
  if (cd "$dir" && npm run build) >"$LOGS/client-build.log" 2>&1; then
    parts+=("✅ build")
  else
    parts+=("❌ build ($(grep -m1 -iE 'error' "$LOGS/client-build.log" | cut -c1-120))"); ok=0
  fi
  if grep -q '"test"' "$dir/package.json"; then
    if (cd "$dir" && npm run test:coverage) >"$LOGS/client-test.log" 2>&1; then
      parts+=("✅ tests ($(grep -oE '[0-9]+ passed' "$LOGS/client-test.log" | tail -1); $(sed -nE 's/^Lines +: ([0-9.]+)%.*/\1/p' "$LOGS/client-test.log") % de líneas)")
    else
      parts+=("❌ tests o cobertura (ver .verify-logs/client-test.log)"); ok=0
    fi
  else
    parts+=("⚠️ sin tests")
  fi
  [ $ok -eq 1 ] || FAIL=1
  SUMMARY+=("client: ${parts[*]} [Node $(node -v 2>/dev/null || echo '?')]")
}

# Sin argumentos, back y front corren a la vez: son independientes y cada uno escribe sus propios logs.
if [ $RUN_SERVER -eq 1 ] && [ $RUN_CLIENT -eq 1 ]; then
  # Cada parte en su propio grupo de procesos: al cortar con Ctrl+C no queda Maven ni npm suelto.
  trap 'kill -TERM -- "-$server_pid" "-$client_pid" 2>/dev/null; exit 130' INT TERM
  set -m
  "$ROOT/scripts/verify.sh" --server >"$LOGS/summary-server.log" 2>&1 & server_pid=$!
  "$ROOT/scripts/verify.sh" --client >"$LOGS/summary-client.log" 2>&1 & client_pid=$!
  set +m
  wait "$server_pid" || FAIL=1
  wait "$client_pid" || FAIL=1
  cat "$LOGS/summary-server.log" "$LOGS/summary-client.log" | grep -v '^Resumen: \|^$'
  for part in server client; do
    SUMMARY+=("$(sed -n 's/^Resumen: //p' "$LOGS/summary-$part.log" | grep . || echo "$part: ❌ sin resultado (ver .verify-logs/summary-$part.log)")")
  done
elif [ $RUN_SERVER -eq 1 ]; then
  verify_server
else
  verify_client
fi

echo
out=""
for s in "${SUMMARY[@]}"; do out="${out:+$out · }$s"; done
echo "Resumen: $out"
exit $FAIL
