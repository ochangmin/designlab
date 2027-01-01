#!/usr/bin/env bash
#
# Run the migrations in supabase/migrations against a throwaway Postgres and
# then try to break the policies they install.
#
# Why this exists: every rule that decides who may read a design, an image or
# another member's profile lives in SQL, and SQL is the one part of this
# project that `tsc` and `vitest` cannot look at. Two bugs that stopped share
# links working were found by running these files and by nothing else.
#
# What it is not: a Supabase project. The `auth` and `storage` schemas here are
# stand-ins (00_prelude.sql), written to the documented behaviour of GoTrue and
# storage-api. The migrations themselves are applied verbatim, and the policy
# expressions, triggers, constraints and grants under test are the real ones.
#
#   bash supabase/tests/run.sh        # needs Docker and nothing else
#
set -euo pipefail

IMAGE="${POSTGRES_IMAGE:-postgres:16-alpine}"
NAME="supabase-policy-tests-$$"
HERE="$(cd "$(dirname "$0")" && pwd)"
MIGRATIONS="$HERE/../migrations"

# Only ever removes the container this run started.
cleanup() { docker rm -f "$NAME" >/dev/null 2>&1 || true; }
trap cleanup EXIT

psql_in() { docker exec -i "$NAME" psql -U postgres -d probe "$@"; }

echo "==> starting $IMAGE as $NAME"
docker run -d --name "$NAME" \
  -e POSTGRES_PASSWORD=probe -e POSTGRES_DB=probe \
  --tmpfs /var/lib/postgresql/data:rw,size=512m \
  "$IMAGE" -c fsync=off -c full_page_writes=off >/dev/null

for _ in $(seq 1 60); do
  docker exec "$NAME" pg_isready -U postgres -d probe >/dev/null 2>&1 && break
  sleep 1
done
docker exec "$NAME" pg_isready -U postgres -d probe >/dev/null

echo "==> stand-in auth and storage schemas"
psql_in -v ON_ERROR_STOP=1 -q < "$HERE/00_prelude.sql" 2>&1 | grep -v '^NOTICE' || true

echo "==> applying migrations"
for f in "$MIGRATIONS"/*.sql; do
  echo "    $(basename "$f")"
  psql_in -v ON_ERROR_STOP=1 -q < "$f" 2>&1 | grep -v '^NOTICE' || true
done

# The header of every migration claims running it twice is safe. Check it.
echo "==> applying them a second time (they claim to be idempotent)"
for f in "$MIGRATIONS"/*.sql; do
  if ! psql_in -v ON_ERROR_STOP=1 -q < "$f" >/dev/null 2>&1; then
    echo "FAILED: $(basename "$f") is not idempotent"
    exit 1
  fi
done

echo "==> fixtures"
psql_in -v ON_ERROR_STOP=1 -q < "$HERE/10_fixtures.sql"

echo "==> probing"
OUT="$(mktemp)"
psql_in -tA -F'|' -q < "$HERE/20_policies.sql" 2>&1 | tee "$OUT"
psql_in -tA -F'|' -q < "$HERE/30_storage.sql"  2>&1 | tee -a "$OUT"

echo

# Counting PASS lines is not enough on its own. A probe whose statement errors
# unexpectedly prints no verdict at all, so it leaves the run quieter rather
# than redder — which is how the first version of this gate called a run clean
# while the share-link policies were refusing every anon read. So: the number
# of verdicts has to match the number of assertions the SQL actually contains,
# every refusal has to have been refused, and no other statement may error.
declared=$(cat "$HERE/20_policies.sql" "$HERE/30_storage.sql" | grep -c "else .FAIL.")
passed=$(grep -c '|PASS$' "$OUT" || true)
failed=$(grep -c '|FAIL$' "$OUT" || true)
ran=$((passed + failed))

problems=$(awk '
  /EXPECT ERROR/           { pending = 1; label = $0; next }
  /^ERROR:/                {
                             if (pending) { pending = 0 }
                             else { print "    errored unexpectedly: " $0 }
                             next
                           }
  NF && pending            { print "    was NOT refused:" substr(label, 4); pending = 0 }
  END { if (pending) print "    was NOT refused:" substr(label, 4) }
' "$OUT")

echo "assertions in the SQL: $declared"
echo "verdicts returned:     $ran  (passed $passed, failed $failed)"
echo "refusals expected:     $(grep -c 'EXPECT ERROR' "$OUT" || true)"

bad=0
[ "$failed" != "0" ] && bad=1
[ "$ran" != "$declared" ] && { echo "$((declared - ran)) assertion(s) returned no verdict at all"; bad=1; }
[ -n "$problems" ] && { echo "$problems"; bad=1; }

if [ "$bad" != "0" ]; then
  echo "POLICY TESTS FAILED"
  exit 1
fi

echo "POLICY TESTS PASSED"
