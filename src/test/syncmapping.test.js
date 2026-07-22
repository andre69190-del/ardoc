import { describe, it, expect, vi } from 'vitest';

// syncService importiert beim Laden supabase, db und storageService.
// Für die reinen Mapping-Funktionen werden diese nicht gebraucht → wegmocken.
vi.mock('../db', () => ({ default: {} }));
vi.mock('../lib/supabase', () => ({ supabase: {} }));
vi.mock('../lib/storageService', () => ({
  uploadFindPhotos: vi.fn(),
  downloadFindPhotos: vi.fn(),
  deleteFindPhotos: vi.fn(),
}));

import { findToSupabase, findFromSupabase } from '../lib/syncService';

describe('syncService Feld-Mapping', () => {
  // Diese Felder müssen verlustfrei Hin- und Zurück übertragen werden.
  // Genau hier lag der Epoche-/Gattungs-/Befundtyp-Bug (fehlte im Mapping).
  it('überträgt epoch, findCategory und contextType verlustfrei (Round-Trip)', () => {
    const local = {
      id: 1,
      inventoryNumber: 'INV-001',
      siteName: 'Walldorf',
      epoch: 'Römische Kaiserzeit',
      findCategory: 'Figürliche Plastik',
      contextType: 'Grube',
      material: 'Bronze',
      findType: 'Fibel',
    };
    const row = findToSupabase(local, 'user-1', []);
    // snake_case-Spalten korrekt gesetzt?
    expect(row.epoch).toBe('Römische Kaiserzeit');
    expect(row.find_category).toBe('Figürliche Plastik');
    expect(row.context_type).toBe('Grube');

    const back = findFromSupabase({ ...row, id: 'sb-1' });
    expect(back.epoch).toBe('Römische Kaiserzeit');
    expect(back.findCategory).toBe('Figürliche Plastik');
    expect(back.contextType).toBe('Grube');
    expect(back.material).toBe('Bronze');
    expect(back.findType).toBe('Fibel');
    expect(back.siteName).toBe('Walldorf');
  });

  it('überträgt Paradata (Konfidenz + alternative Deutung) verlustfrei', () => {
    const local = { id: 9, interpConfidence: 'unsicher', interpAlt: 'evtl. Spinnwirtel' };
    const row = findToSupabase(local, 'u', []);
    expect(row.interp_confidence).toBe('unsicher');
    expect(row.interp_alt).toBe('evtl. Spinnwirtel');
    const back = findFromSupabase({ ...row, id: 'sb-9' });
    expect(back.interpConfidence).toBe('unsicher');
    expect(back.interpAlt).toBe('evtl. Spinnwirtel');
  });

  it('mappt numerische Maße korrekt (Strings/Zahlen → Number)', () => {
    const row = findToSupabase(
      { id: 2, lengthMm: 12.5, widthMm: 8, heightMm: 3, weightG: 40, latitude: 49.3, longitude: 8.6 },
      'u', []
    );
    const back = findFromSupabase({ ...row, id: 'sb-2' });
    expect(back.lengthMm).toBe(12.5);
    expect(back.widthMm).toBe(8);
    expect(back.weightG).toBe(40);
    expect(back.latitude).toBeCloseTo(49.3);
    expect(back.longitude).toBeCloseTo(8.6);
  });

  it('setzt fehlende Felder auf null (nicht undefined) für die DB', () => {
    const row = findToSupabase({ id: 3 }, 'u', []);
    expect(row.epoch).toBeNull();
    expect(row.find_category).toBeNull();
    expect(row.context_type).toBeNull();
    expect(row.is_public).toBe(false);
    expect(row.user_id).toBe('u');
    expect(row.local_id).toBe(3);
  });

  it('behält Booleans und Custom-Objekt bei', () => {
    const row = findToSupabase(
      { id: 4, isPublic: true, isSample: true, sampleType: 'C14', custom: { foo: 'bar' } },
      'u', []
    );
    expect(row.is_public).toBe(true);
    expect(row.is_sample).toBe(true);
    expect(row.sample_type).toBe('C14');
    const back = findFromSupabase({ ...row, id: 'sb-4' });
    expect(back.isPublic).toBe(true);
    expect(back.isSample).toBe(true);
    expect(back.custom).toEqual({ foo: 'bar' });
  });
});
