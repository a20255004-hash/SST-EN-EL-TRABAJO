#!/usr/bin/env bash
# Prueba las migraciones + seed + pruebas de RLS en un Postgres 16 local y temporal (no toca ningún proyecto real).
# Uso:  bash supabase/tests/run-local.sh            (ejecuta todo)
#       KEEP=1 bash supabase/tests/run-local.sh     (deja el clúster en marcha para inspeccionar con psql)
set -euo pipefail
cd "$(dirname "$0")/.."            # supabase/
PGBIN="${PGBIN:-/usr/lib/postgresql/16/bin}"
PORT="${PGPORT:-54329}"
DATA="${PGDATA_DIR:-/tmp/buenpie-pg}"
RUN_AS=""; [ "$(id -u)" = "0" ] && RUN_AS="runuser -u postgres --"
SQLDIR="$(pwd)"

cleanup() { if [ -z "${KEEP:-}" ]; then $RUN_AS "$PGBIN/pg_ctl" -D "$DATA" -m immediate stop >/dev/null 2>&1 || true; rm -rf "$DATA"; fi; }
trap cleanup EXIT

rm -rf "$DATA"; mkdir -p "$DATA"; [ -n "$RUN_AS" ] && chown postgres:postgres "$DATA"
$RUN_AS "$PGBIN/initdb" -D "$DATA" -U postgres --auth=trust -E UTF8 --locale=C >/dev/null
$RUN_AS "$PGBIN/pg_ctl" -D "$DATA" -o "-p $PORT -k /tmp -c listen_addresses=''" -l "$DATA/log" -w start >/dev/null

PSQL() { $RUN_AS "$PGBIN/psql" -h /tmp -p "$PORT" -U postgres -v ON_ERROR_STOP=1 -q "$@"; }
PSQL -d postgres -c "create database buenpie" >/dev/null

echo "▸ Shim de Supabase (solo local)"; PSQL -d buenpie -f "$SQLDIR/tests/00_supabase_shim.sql"
for f in "$SQLDIR"/migrations/*.sql; do echo "▸ Migración $(basename "$f")"; PSQL -d buenpie -f "$f"; done
echo "▸ Seed (datos ficticios)"; PSQL -d buenpie -f "$SQLDIR/seed.sql"
# Las pruebas *.test.sql corren dentro de una transacción que SIEMPRE se revierte (cada archivo parte del seed limpio).
for f in "$SQLDIR"/tests/[1-9]*.sql; do
  [ -e "$f" ] || continue; echo "▸ Pruebas $(basename "$f")"
  case "$f" in
    *.test.sql)
      rc=0; out=$({ echo "begin;"; cat "$f"; echo "rollback;"; } | PSQL -d buenpie 2>&1) || rc=$?
      printf '%s\n' "$out" >> "$DATA/tests.log"
      if [ "$rc" -ne 0 ]; then printf '%s\n' "$out" | grep -E "ERROR|FALLÓ|CONTEXT|DETAIL" ; echo "✘ Falló $(basename "$f")"; exit 1; fi ;;
    *)          PSQL -d buenpie -f "$f" ;;
  esac
done
PASSED=$(grep -c "NOTICE:  ok - " "$DATA/tests.log" 2>/dev/null || echo 0)
echo "▸ Comprobaciones superadas: $PASSED"
echo "✔ Todo OK"
[ -n "${KEEP:-}" ] && echo "Clúster en marcha: psql -h /tmp -p $PORT -U postgres buenpie"
