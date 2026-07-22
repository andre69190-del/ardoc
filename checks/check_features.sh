#!/bin/bash
# ARDOC — Feature-Verifizierung
# Prueft, ob die wichtigsten Features im Code vorhanden sind.
# (Uebernommen & angepasst aus dem GeoQuest-Projekt check_features.sh.)
cd "$(dirname "$0")/.." || exit 1

pass=0; fail=0
check() {  # check "Label" "Datei" "Suchmuster"
  if grep -rqE "$3" "$2" 2>/dev/null; then
    echo "  [OK]   $1"; pass=$((pass+1))
  else
    echo "  [FEHLT] $1"; fail=$((fail+1))
  fi
}
exists() {  # exists "Label" "Pfad"
  if [ -e "$2" ]; then echo "  [OK]   $1"; pass=$((pass+1));
  else echo "  [FEHLT] $1"; fail=$((fail+1)); fi
}

echo "============================================================"
echo " ARDOC Feature-Verifizierung"
echo "============================================================"

echo "Kernfunktionen:"
exists "Funderfassung (FindForm)"        "src/components/finds/FindForm.jsx"
exists "Grabungstagebuch"                "src/components/diary/DiaryForm.jsx"
exists "Kartenansicht"                   "src/components/finds/FindMap.jsx"
exists "PDF-Export"                      "src/components/export/PdfReport.jsx"
exists "Statistiken"                     "src/pages/StatisticsPage.jsx"

echo ""
echo "Backend & Sicherheit:"
exists "Supabase-Client"                 "src/lib/supabase.js"
check  "Row-Level-Security (Migration)"  "supabase-migration.sql" "ENABLE ROW LEVEL SECURITY"
exists "Feedback-Migration"              "supabase-feedback-migration.sql"
check  "Env-basierte Config"             "src/lib/supabase.js" "import\\.meta\\.env"

echo ""
echo "Roadmap-Features (umgesetzt):"
check  "Cloud-Sync"                      "src/lib/syncService.js" "pushFind|enableSync"
check  "Kontrollierte Vokabulare (LAD-BW)" "src/utils/constants.js" "LAD"
check  "Offline-Modus (Sync-Queue)"      "src/lib/syncService.js" "syncQueue|flushQueue"
check  "Offline-Status-Anzeige"          "src/components/shared/OfflineIndicator.jsx" "Offline"
check  "Fehler-Melde-Formular"           "src/components/future/FeedbackForm.jsx" "feedback"

echo ""
echo "PWA:"
exists "Manifest"                        "public/manifest.json"
exists "Service Worker"                  "public/sw.js"
exists "App-Icons"                       "public/icons/icon-192.png"

echo ""
echo "------------------------------------------------------------"
echo " Ergebnis: $pass OK / $fail FEHLT"
[ "$fail" -eq 0 ] && exit 0 || exit 1
