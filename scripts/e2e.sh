#!/usr/bin/env bash
# Pruebas de punta a punta: recorre la app real (front, back y base) en celular y escritorio, con axe.
# Uso: ./scripts/e2e.sh [opciones de Playwright]     por ejemplo: ./scripts/e2e.sh --project=celular
# Si la app ya está levantada (./scripts/dev.sh), la usa: los tests crean sus propias cuentas.
# Si no, la levanta en contenedores con una base aparte y borra todo al terminar.
# Reporte en e2e/playwright-report/; logs en .verify-logs/e2e-*.log.
set -uo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
LOGS="$ROOT/.verify-logs"
mkdir -p "$LOGS"
if [ "${1:-}" = "-h" ] || [ "${1:-}" = "--help" ]; then sed -n 2,6p "$0"; exit 0; fi

responds() { curl -fs -o /dev/null "http://localhost:8080/actuator/health" && curl -fs -o /dev/null "http://localhost:5173"; }

finish() {
  local rc=$?
  trap - EXIT
  docker compose --profile app logs --no-color >"$LOGS/e2e-app.log" 2>&1
  docker compose --profile app down -v >"$LOGS/e2e-down.log" 2>&1 || echo "⚠️  no se pudo apagar la app: ver .verify-logs/e2e-down.log"
  exit $rc
}

echo "▶ dependencias (log: .verify-logs/e2e-install.log)"
cd "$ROOT/e2e" || exit 1
npm ci --no-audit --no-fund >"$LOGS/e2e-install.log" 2>&1 || { echo "❌ npm ci"; tail -5 "$LOGS/e2e-install.log"; exit 1; }
# Con PLAYWRIGHT_BROWSERS_PATH definido, el entorno ya trae el navegador.
if [ -z "${PLAYWRIGHT_BROWSERS_PATH:-}" ]; then
  npx playwright install chromium >>"$LOGS/e2e-install.log" 2>&1 || { echo "❌ no se pudo instalar Chromium"; tail -5 "$LOGS/e2e-install.log"; exit 1; }
fi

if responds; then
  echo "▶ app: uso la que ya está en http://localhost:5173"
else
  # Proyecto y puerto propios: no toca los datos de desarrollo ni choca con su base.
  export COMPOSE_PROJECT_NAME=walam-e2e DB_PORT="${E2E_DB_PORT:-5433}"
  trap finish EXIT
  trap 'exit 130' INT TERM
  echo "▶ app: la levanto en contenedores (log: .verify-logs/e2e-up.log)"
  cd "$ROOT" || exit 1
  docker compose --profile app up -d --build --wait >"$LOGS/e2e-up.log" 2>&1 || { echo "❌ la app no levantó"; tail -15 "$LOGS/e2e-up.log"; exit 1; }
  for _ in $(seq 120); do responds && break; sleep 1; done
  responds || { echo "❌ la app no respondió en 2 minutos (ver .verify-logs/e2e-app.log)"; exit 1; }
fi
"$ROOT/scripts/seed-demo.sh" || exit 1

cd "$ROOT/e2e" || exit 1
echo "▶ playwright (reporte: e2e/playwright-report/)"
npx playwright test "$@"
