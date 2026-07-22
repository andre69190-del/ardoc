import { describe, it, expect } from 'vitest';
import { parseCsv } from '../lib/csvImport';
import { buildFindsGeoJson } from '../lib/geoExport';
import { buildCidocExport } from '../lib/exportStandards';
import { periodUri, materialUri } from '../lib/vocabulary';
import { slugifyKey } from '../utils/customFields';
import { countTiles } from '../lib/offlineMaps';

describe('CSV-Parser', () => {
  it('erkennt Kommas, Semikolons und Anführungszeichen', () => {
    const rows = parseCsv('a,b,c\n1,"x,y",3');
    expect(rows.length).toBe(2);
    expect(rows[1]).toEqual(['1', 'x,y', '3']);
  });
  it('nutzt Semikolon, wenn es überwiegt', () => {
    const rows = parseCsv('a;b\n1;2');
    expect(rows[1]).toEqual(['1', '2']);
  });
});

describe('GeoJSON-Export', () => {
  it('erzeugt nur Features für Funde mit Koordinaten', () => {
    const gj = buildFindsGeoJson([
      { inventoryNumber: 'A1', latitude: 49.3, longitude: 8.6 },
      { inventoryNumber: 'A2' },
    ]);
    expect(gj.type).toBe('FeatureCollection');
    expect(gj.features.length).toBe(1);
    expect(gj.features[0].geometry.coordinates).toEqual([8.6, 49.3]);
  });
});

describe('CIDOC-Export', () => {
  it('mappt Felder und ergänzt Vokabular-URIs', () => {
    const ex = buildCidocExport([{ inventoryNumber: 'K1', findType: 'Keramik', material: 'Keramik', epoch: 'Römisch' }]);
    expect(ex.objects[0].identifier).toBe('K1');
    expect(ex.objects[0].material_uri).toContain('getty.edu');
    expect(ex.objects[0].period_uri).toContain('n2t.net');
    expect(ex.metadata.count).toBe(1);
  });
});

describe('Vokabular', () => {
  it('liefert URIs für bekannte Begriffe', () => {
    expect(periodUri('Bronzezeit')).toContain('n2t.net');
    expect(materialUri('Glas')).toContain('getty.edu');
    expect(periodUri('Unbekannt')).toBeNull();
  });
});

describe('Custom-Feld-Schlüssel', () => {
  it('erzeugt saubere Schlüssel aus Labels', () => {
    expect(slugifyKey('Grabungsschnitt 2')).toBe('grabungsschnitt_2');
    expect(slugifyKey('Höhe über NN')).toBe('hoehe_ueber_nn');
  });
});

describe('Offline-Kacheln zählen', () => {
  it('zählt eine sinnvolle Anzahl Kacheln', () => {
    const n = countTiles({ north: 49.31, south: 49.30, east: 8.61, west: 8.60 }, 14, 15);
    expect(n).toBeGreaterThan(0);
    expect(n).toBeLessThan(400);
  });
});
