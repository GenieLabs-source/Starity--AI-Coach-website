#!/usr/bin/env bash
# Runs every hour via launchd. Updates LOG.md with a heartbeat entry and
# syncs the session handoff line in MEMORY.md.

set -euo pipefail

PROJECT="/Users/aaic/Starity/V2"
LOG="$PROJECT/docs/LOG.md"
MEMORY="$PROJECT/docs/MEMORY.md"
DEV_LOG="$PROJECT/docs/DEV_LOG.md"
TASKS="$PROJECT/docs/TASKS.md"

NOW=$(date '+%Y-%m-%d %H:%M')
DATE=$(date '+%Y-%m-%d')

# ── 1. Append heartbeat to LOG.md ──────────────────────────────────────────
# Count active tasks (lines starting with "- [ ]")
ACTIVE=$(grep -c '^\- \[ \]' "$TASKS" 2>/dev/null || echo 0)
DONE=$(grep -c '^\| [^-]' "$TASKS" 2>/dev/null || echo 0)

# Append one line to the log table (insert after the header row)
# We add to the bottom of the table — find the last | line and append after it
ENTRY="| $NOW | Hourly heartbeat — $ACTIVE pending tasks |"

# Only append if the last log entry isn't from this exact minute (idempotent)
if ! grep -qF "$NOW" "$LOG" 2>/dev/null; then
  echo "$ENTRY" >> "$LOG"
fi

# ── 2. Update MEMORY.md session handoff line ───────────────────────────────
# Replace the "Last session:" line with today's date
sed -i '' "s/^\*\*Last session\*\*:.*/**Last session**: $DATE — Hourly sync (no manual session ended)/" "$MEMORY" 2>/dev/null || true

echo "[hourly-update] Done at $NOW — $ACTIVE tasks pending."
