#!/usr/bin/env bash
# Fast reproducible checks. No browser/device performance measurement.
set -euo pipefail
cd "$(dirname "$0")/.."
PYTHON=${PYTHON:-python3}
for f in js/*.js sw.js; do node --check "$f"; done
node tests/test_project.cjs
node tests/test_visual.js
node tests/test_displays.js
node tests/test_kay.js
node tests/test_kay_rig.cjs
node tests/test_kay_recovery.js
"$PYTHON" tests/test_assets.py
"$PYTHON" tests/test_kay_asset.py
printf '\nFast QA complete. Optional: Canvas QA, paired deterministic baseline comparison; see docs/CONTINUIDAD.md.\n'
