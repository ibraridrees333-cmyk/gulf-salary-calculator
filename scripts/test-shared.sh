#!/bin/sh
# Run the shared regression suite without installing dependencies.
set -eu
cd "$(dirname "$0")/.."
set -- tests/bahrain-overtime.test.js tests/kuwait-overtime.test.js tests/oman-overtime.test.js tests/qatar-overtime.test.js tests/saudi-overtime.test.js tests/uae-overtime.test.js tests/timesheet-draft.test.js tests/timesheet-draft-boundaries.test.js shared/timesheet-wire.test.cjs
for file do
  if [ ! -f "$file" ]; then
    printf 'Missing regression test: %s\n' "$file" >&2
    exit 1
  fi
done
exec node --test "$@"
