#!/usr/bin/env bash
# Deja dos cuentas de demo con un mes y medio de actividad. Solo local: con la app levantada (dev.sh lo corre solo).
# Uso: ./scripts/seed-demo.sh     → se puede repetir: no duplica nada y acerca las fechas a hoy
# Todo se crea por la API, con sus reglas. Solo el alias y las fechas van directo a la base: la API no deja elegirlos.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
DATA="$ROOT/scripts/demo-movements.tsv"
API="${API:-http://localhost:8080}"
PASS="Demo1234!"
ALIAS_demo="sofia.ledesma.eco"
ALIAS_demo2="tomas.rivas.eco"

fail() { echo "  ❌ $1" >&2; exit 1; }

sql() { (cd "$ROOT" && docker compose exec -T db psql -U walam -d walam -v ON_ERROR_STOP=1 -qtA); }

# `call` siempre se asigna a una variable: anidada en otro $(…), su error no cortaría el script.
# Un campo de texto de la respuesta: $1 = JSON, $2 = nombre.
field() { sed -n "s/.*\"$2\":\"\([^\"]*\)\".*/\1/p" <<<"$1"; }

# call MÉTODO RUTA USUARIO [CUERPO] [CLAVE] → cuerpo de la respuesta
call() {
  local answer status token="TOKEN_$3"
  answer=$(curl -s -w '\n%{http_code}' -X "$1" "$API$2" -H 'Content-Type: application/json' \
    ${!token:+-H "Authorization: Bearer ${!token}"} ${4:+-d "$4"} ${5:+-H "Idempotency-Key: $5"}) \
    || fail "La API no responde en $API"
  status=${answer##*$'\n'}
  answer=${answer%$'\n'*}
  [[ $status == 2?? ]] || fail "$1 $2 → $status $answer"
  echo "$answer"
}

# enter USUARIO NOMBRE APELLIDO DOCUMENTO NACIMIENTO
enter() {
  local created answer me alias="ALIAS_$1" credentials="{\"username\":\"$1\",\"password\":\"$PASS\",\"email\":\"$1@example.com\"}"
  created=$(curl -s -o /dev/null -w '%{http_code}' -X POST "$API/auth/register" -H 'Content-Type: application/json' -d "$credentials") \
    || fail "La API no responde en $API"
  [[ $created == 200 || $created == 409 ]] || fail "No se pudo registrar a $1 (HTTP $created)"
  answer=$(call POST /auth/login "$1" "$credentials")
  printf -v "TOKEN_$1" %s "$(field "$answer" token)"
  # Quien ya completó sus datos conserva los suyos.
  me=$(call GET /api/v1/me "$1")
  if [[ $me != *'"firstName":"'* ]]; then
    call PUT /api/v1/me "$1" "{\"firstName\":\"$2\",\"lastName\":\"$3\",\"noIdentidad\":\"$4\",\"birthday\":\"$5\",\"phone\":\"1155550100\",\"country\":\"Argentina\"}" >/dev/null
  fi
  sql <<<"update users set alias = '${!alias}' where username = '$1'"
}

sql <<<"select 1" >/dev/null || fail "La base no responde: docker compose up -d --wait"
enter demo "Sofía" "Ledesma" "30111222" "1994-05-20"
enter demo2 "Tomás" "Rivas" "31222333" "1992-09-03"

dates=""
line=0
while IFS=$'\t' read -r days time user operation amount who note; do
  [[ $days == \#* ]] && continue
  line=$((line + 1))
  key="demo-seed-$line"
  case $operation in
    top-up | withdrawal) body="{\"amount\":$amount,\"entity\":\"$who\"}" ;;
    transfer) alias="ALIAS_$who" body="{\"amount\":$amount,\"to\":\"${!alias}\",\"note\":\"$note\"}" ;;
    donation) body="{\"amount\":$amount,\"project\":\"$who\"}" ;;
    qr) body="{\"amount\":$amount,\"note\":\"$note\"}" ;;
    *) fail "Operación desconocida en $DATA: $operation" ;;
  esac
  if [[ $operation == qr ]]; then
    # Crear el cobro no lleva clave: solo se crea si todavía no se pagó.
    receipt=$(sql <<<"select m.receipt from movement m join users u on u.account = m.account where u.username = '$user' and m.idempotency_key = '$key'")
    if [[ -z $receipt ]]; then
      answer=$(call POST /api/v1/payment-requests "$who" "$body")
      code=$(field "$answer" code)
      answer=$(call POST "/api/v1/payment-requests/$code/pay" "$user" "" "$key")
      receipt=$(field "$answer" receipt)
    fi
  else
    answer=$(call POST "/api/v1/movements/$operation" "$user" "$body" "$key")
    receipt=$(field "$answer" receipt)
  fi
  dates+="update movement set created_at = ((now() at time zone 'America/Argentina/Buenos_Aires')::date - $days + time '$time') at time zone 'America/Argentina/Buenos_Aires' where receipt = '$receipt';"
done <"$DATA"
sql <<<"$dates"

call POST /api/v1/card demo >/dev/null
echo "  ✅ cuentas de demo listas: demo y demo2 / $PASS ($line operaciones)"
