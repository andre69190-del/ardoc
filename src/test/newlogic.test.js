import { describe, it, expect, vi } from 'vitest';
// db (Dexie) wird in csvImport/geoExport importiert, aber von den getesteten
// reinen Funktionen nicht benutzt – daher wegmocken, damit Tests isoliert laufen.
vi.mock('../db', () => ({ default: {} }));
import { suggestEpoch } from '../lib/datingSuggest';
import { parsePeriods } from '../lib/lodService';
import { aggregate } from '../lib/aiAssistant';
import { parseCsv } from '../lib/csvImport';
import { buildFindsGeoJson } from '../lib/geoExport';
import { periodUri, materialUri } from '../lib/vocabulary';

describe('datingSuggest.suggestEpoch', () => {
  it('leitet aus dem Material ab (stärkstes Signal)', () => {
    const r = suggestEpoch({ material: 'Terra Sigillata' });
    expect(r).toEqual({ epoch: 'Römische Kaiserzeit', reason: 'material' });
  });

  it('leitet aus der Fundgattung ab, wenn kein Material passt', () => {
    const r = suggestEpoch({ findCategory: 'Figürliche Plastik' });
    expect(r?.epoch).toBe('Römische Kaiserzeit');
    expect(r?.reason).toBe('category');
  });

  it('nutzt die häufigste Epoche der Grabung als Prior (>=2)', () => {
    const finds = [
      { siteName: 'A', epoch: 'Bronzezeit' },
      { siteName: 'A', epoch: 'Bronzezeit' },
      { siteName: 'A', epoch: 'Neuzeit' },
      { siteName: 'B', epoch: 'Neolithikum' },
    ];
    const r = suggestEpoch({ material: 'Unbekannt' }, finds, 'A');
    expect(r).toEqual({ epoch: 'Bronzezeit', reason: 'site' });
  });

  it('gibt null zurück, wenn nichts passt', () => {
    expect(suggestEpoch({ material: 'Unbekannt' }, [], 'A')).toBeNull();
    expect(suggestEpoch({})).toBeNull();
  });
});

describe('lodService.parsePeriods', () => {
  const sample = {
    results: [
      {
        resource: {
          id: 'rYh7ggsMyaSj',
          names: { de: ['Bronzezeit'], en: ['Bronze Age'] },
          hasTimespan: [{ timeOriginal: 'roughly 2500 to 750 BC' }],
          regions: [{ de: 'Europa', en: 'Europe' }],
        },
      },
    ],
  };

  it('liefert normierte Felder inkl. Link', () => {
    const [p] = parsePeriods(sample);
    expect(p.nameDe).toBe('Bronzezeit');
    expect(p.nameEn).toBe('Bronze Age');
    expect(p.timespan).toBe('roughly 2500 to 750 BC');
    expect(p.region).toBe('Europa');
    expect(p.url).toBe('https://chronontology.dainst.org/period/rYh7ggsMyaSj');
  });

  it('ist robust gegen leere/fehlende Daten', () => {
    expect(parsePeriods(null)).toEqual([]);
    expect(parsePeriods({})).toEqual([]);
    expect(parsePeriods({ results: [{}] })).toHaveLength(1);
  });
});

describe('aiAssistant.aggregate', () => {
  it('verdichtet Funde zu einem Datenblock', () => {
    const finds = [
      { findType: 'Keramik', epoch: 'Römische Kaiserzeit', material: 'Terra Sigillata', siteName: 'Limeskastell', latitude: 49, longitude: 8, findDate: '2026-05-01' },
      { findType: 'Keramik', epoch: 'Römische Kaiserzeit', material: 'Grauware', siteName: 'Limeskastell', findDate: '2026-05-03', isSample: true },
      { findType: 'Metall', material: 'Bronze', siteName: 'Limeskastell', findDate: '2026-04-20' },
    ];
    const out = aggregate(finds);
    expect(out).toContain('Funde gesamt: 3');
    expect(out).toContain('Keramik (2)');
    expect(out).toContain('Mit GPS verortet: 1');
    expect(out).toContain('Proben: 1');
    expect(out).toContain('2026-04-20 bis 2026-05-03');
  });

  it('kommt mit leerer Liste klar', () => {
    expect(aggregate([])).toContain('Funde gesamt: 0');
  });
});

describe('csvImport.parseCsv', () => {
  it('liest komma-getrennte Werte', () => {
    expect(parseCsv('a,b\n1,2')).toEqual([['a', 'b'], ['1', '2']]);
  });
  it('erkennt Semikolon als Trenner', () => {
    expect(parseCsv('a;b\n1;2')).toEqual([['a', 'b'], ['1', '2']]);
  });
  it('respektiert Anführungszeichen mit Trennzeichen darin', () => {
    expect(parseCsv('a,b\n"x,y",2')).toEqual([['a', 'b'], ['x,y', '2']]);
  });
  it('versteht doppelte Anführungszeichen als Escape', () => {
    expect(parseCsv('"He said ""hi"""')).toEqual([['He said "hi"']]);
  });
  it('filtert komplett leere Zeilen', () => {
    expect(parseCsv('a,b\n\n1,2\n')).toEqual([['a', 'b'], ['1', '2']]);
  });
});

describe('geoExport.buildFindsGeoJson', () => {
  it('erzeugt eine FeatureCollection nur aus Funden mit Koordinaten', () => {
    const gj = buildFindsGeoJson([
      { inventoryNumber: 'A1', findType: 'Keramik', latitude: 49.1, longitude: 8.4 },
      { inventoryNumber: 'A2', findType: 'Metall' }, // ohne Koordinaten -> raus
    ]);
    expect(gj.type).toBe('FeatureCollection');
    expect(gj.features).toHaveLength(1);
  });
  it('schreibt Koordinaten in GeoJSON-Reihenfolge [lng, lat]', () => {
    const [f] = buildFindsGeoJson([{ latitude: 49.1, longitude: 8.4 }]).features;
    expect(f.geometry.type).toBe('Point');
    expect(f.geometry.coordinates).toEqual([8.4, 49.1]);
  });
  it('nutzt das CRS84-Koordinatensystem', () => {
    const gj = buildFindsGeoJson([{ latitude: 1, longitude: 2 }]);
    expect(gj.crs.properties.name).toContain('CRS84');
  });
});

describe('vocabulary.periodUri / materialUri', () => {
  it('findet die PeriodO-URI exakt und per Teilstring', () => {
    expect(periodUri('Bronzezeit')).toContain('n2t.net');
    expect(periodUri('Frühe Bronzezeit')).toBe(periodUri('Bronzezeit')); // Teilstring-Treffer
    // römische Unter-Epochen erhalten jetzt (groß/klein-unabhängig) die römische URI
    expect(periodUri('Spätrömisch (4.–5. Jh.)')).toBe(periodUri('Römisch'));
    expect(periodUri('Frührömisch (1. Jh.)')).not.toBeNull();
    expect(periodUri('Etwas Unbekanntes')).toBeNull();
    expect(periodUri('')).toBeNull();
  });
  it('findet die Getty-AAT-URI für Materialien', () => {
    expect(materialUri('Bronze')).toContain('vocab.getty.edu');
    expect(materialUri('Eisenfragment')).toBe(materialUri('Eisen')); // Teilstring
    expect(materialUri(null)).toBeNull();
  });
});
