#!/bin/bash
# ARDOC — alle Qualitaets-Checks nacheinander ausfuehren.
#   ->  bash checks/run_all.sh
# Fuer die Build-abhaengigen Checks vorher:  npm run build
cd "$(dirname "$0")/.." || exit 1

rc=0
run() {
  echo ""; echo "############################################################"
  echo "# $1"
  echo "############################################################"
  shift
  "$@" || rc=1
}

run "Safety / Security"        python3 checks/safety_check.py
run "WCAG-Kontrast"            python3 checks/contrast_check.py
run "Feature-Verifizierung"    bash    checks/check_features.sh
run "Performance / Bundles"    python3 checks/perf_check.py
run "Smoke-Test (Build)"       node    checks/smoke_test.mjs

echo ""; echo "############################################################"
[ "$rc" -eq 0 ] && echo "# GESAMT: alle Checks bestanden ✓" || echo "# GESAMT: mindestens ein Check meldet Befunde (siehe oben)"
echo "############################################################"
exit $rc
