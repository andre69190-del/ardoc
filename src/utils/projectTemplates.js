/**
 * ARDOC – Projekt-Vorlagen (Schnellstart).
 * Fertige Sätze projektspezifischer Zusatzfelder, damit man nicht „bei Null"
 * anfangen muss. Eine Vorlage setzt die konfigurierbaren Felder (custom fields).
 * Jedes Feld: { key, label, type: 'text' | 'number' }.
 */
export const PROJECT_TEMPLATES = [
  {
    id: 'survey',
    name: 'Survey / Begehung',
    desc: 'Oberflächenbegehung: Parzelle, Sichtbarkeit, Fundkonzentration.',
    fields: [
      { key: 'parzelle', label: 'Parzelle / Flur', type: 'text' },
      { key: 'sichtbarkeit', label: 'Sichtbarkeit (%)', type: 'number' },
      { key: 'fundkonzentration', label: 'Fundkonzentration', type: 'text' },
      { key: 'begehungsrichtung', label: 'Begehungsrichtung', type: 'text' },
    ],
  },
  {
    id: 'lehrgrabung',
    name: 'Lehrgrabung',
    desc: 'Universitäre Lehrgrabung: Schnitt, Planum, Quadrant, Bearbeiter:in.',
    fields: [
      { key: 'schnitt', label: 'Schnitt', type: 'text' },
      { key: 'planum', label: 'Planum', type: 'number' },
      { key: 'quadrant', label: 'Quadrant', type: 'text' },
      { key: 'bearbeiter', label: 'Bearbeiter:in', type: 'text' },
    ],
  },
  {
    id: 'notgrabung',
    name: 'Notgrabung / Baubegleitung',
    desc: 'Baubegleitende Maßnahme: Bauvorhaben, Maßnahme-Nr., Dringlichkeit.',
    fields: [
      { key: 'bauvorhaben', label: 'Bauvorhaben', type: 'text' },
      { key: 'massnahme_nr', label: 'Maßnahme-Nr.', type: 'text' },
      { key: 'befund_nr', label: 'Befund-Nr.', type: 'text' },
      { key: 'dringlichkeit', label: 'Dringlichkeit', type: 'text' },
    ],
  },
];
