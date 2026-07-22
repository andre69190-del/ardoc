import { describe, it, expect } from 'vitest';
import { checkFind } from '../lib/plausibility';
import { suggestContextDating } from '../lib/contextDating';
import { buildComparandaLinks } from '../lib/comparandaService';
import { nearestMunsell } from '../lib/munsell';

describe('plausibility.checkFind', () => {
  it('flags metal vs. stone-age epoch', () => {
    const r = checkFind({ inventoryNumber: 'F1', material: 'Eisen', epoch: 'Neolithikum', latitude: 1, longitude: 1, photos: [{}] }, 'de');
    expect(r.some((h) => h.level === 'warn')).toBe(true);
  });
  it('flags plastic in pre-modern epoch as error', () => {
    const r = checkFind({ inventoryNumber: 'F1', material: 'Kunststoff', epoch: 'Römische Kaiserzeit', latitude: 1, longitude: 1, photos: [{}] }, 'de');
    expect(r.some((h) => h.level === 'error')).toBe(true);
  });
  it('reports missing coordinates', () => {
    const r = checkFind({ inventoryNumber: 'F1', material: 'Keramik', epoch: 'Neuzeit', photos: [{}] }, 'de');
    expect(r.some((h) => /Koordinaten/i.test(h.text))).toBe(true);
  });
  it('local-grid suppresses coordinate warning', () => {
    const r = checkFind({ inventoryNumber: 'F1', material: 'Keramik', epoch: 'Neuzeit', coordMethod: 'local-grid', photos: [{}], condition: 'gut' }, 'de');
    expect(r.some((h) => /Koordinaten/i.test(h.text))).toBe(false);
  });
});

describe('contextDating.suggestContextDating', () => {
  it('derives span and TPQ from finds', () => {
    const r = suggestContextDating([{ inventoryNumber: 'A', epoch: 'Bronzezeit' }, { inventoryNumber: 'B', epoch: 'Hallstattzeit' }], 'de');
    expect(r.count).toBe(2);
    expect(r.span[0]).toBe(-2200); // earliest start (Bronzezeit)
    expect(r.span[1]).toBe(-450); // latest end (Hallstattzeit)
    expect(r.tpq).toBe(-800); // youngest find's start (Hallstattzeit)
  });
  it('returns null when nothing datable', () => {
    expect(suggestContextDating([{ epoch: 'Unbestimmt' }, {}], 'de')).toBeNull();
  });
});

describe('comparandaService.buildComparandaLinks', () => {
  it('builds encoded search links for all sources', () => {
    const links = buildComparandaLinks({ findType: 'Fibel', material: 'Bronze', epoch: 'Latènezeit' });
    expect(links.length).toBe(5);
    expect(links.every((l) => l.url.includes(encodeURIComponent('Fibel Bronze Latènezeit')))).toBe(true);
  });
  it('returns empty when no terms', () => {
    expect(buildComparandaLinks({}).length).toBe(0);
  });
});

describe('munsell.nearestMunsell', () => {
  it('matches a dark soil to black chip', () => {
    expect(nearestMunsell([46, 41, 34]).label).toMatch(/^10YR 2\/1/);
  });
  it('matches a light soil to a pale chip', () => {
    expect(nearestMunsell([222, 214, 199]).label).toMatch(/^10YR 8\/1/);
  });
});
