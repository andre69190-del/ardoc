import db from '../db';
import JSZip from 'jszip';
import { periodUri, materialUri } from './vocabulary';
import { buildFindsGeoJson } from './geoExport';
import { buildAdexCsv } from './adexExport';

/**
 * ARDOC – Standard-Export in CIDOC-CRM-Anlehnung (R7).
 * Liefert eine interoperable, FAIR-orientierte JSON-Struktur, deren Felder sich an
 * CIDOC-CRM-Eigenschaften orientieren (E22 Human-Made Object u. a.). Gedacht als
 * Brücke zu ARIADNE/nfdi4objects-Workflows – kein vollständiges CRM-Mapping.
 */
export function buildCidocExport(finds) {
  return {
    '@context': 'https://www.cidoc-crm.org/cidoc-crm/',
    metadata: {
      schema: 'ardoc-cidoc/0.1',
      generator: 'ARDOC',
      exportedAt: new Date().toISOString(),
      fair: { findable: true, accessible: true, interoperable: 'CIDOC-CRM-Anlehnung', reusable: true },
      count: finds.length,
    },
    objects: finds.map((f) => ({
      '@type': 'E22_Human-Made_Object',
      identifier: f.inventoryNumber || null,                 // P1 is identified by
      classified_as: f.findType || null,                     // P2 has type
      category: f.findCategory || null,
      made_of: f.material || null,                           // P45 consists of
      dimensions_mm: { length: f.lengthMm ?? null, width: f.widthMm ?? null, height: f.heightMm ?? null },
      weight_g: f.weightG ?? null,                           // P43 has dimension
      quantity: f.quantity ?? null,
      produced_in_period: f.epoch || null,                   // P10 falls within (E4 Period)
      period_uri: periodUri(f.epoch),                        // PeriodO (Linked Open Data)
      material_uri: materialUri(f.material),                 // Getty AAT
      dating: f.datingMethod ? { method: f.datingMethod, certainty: f.datingCertainty || null } : null,
      found_at: (f.latitude != null && f.longitude != null)
        ? { lat: f.latitude, lng: f.longitude, elevation_m: f.elevation ?? null, depth_cm: f.depth ?? null } // P53 has former or current location
        : null,
      from_context: f.context || null,                       // P46 is composed of (E18) – vereinfachend
      current_location: f.storageLocation || null,           // P54 has current permanent location
      is_sample: !!f.isSample,
      sample_type: f.sampleType || null,
      munsell_soil_colour: f.munsell || null,                // Munsell-Bodenfarbe
      condition: f.condition || null,
      note: f.interpretation || null,                        // P3 has note
    })),
  };
}

export async function downloadCidocExport() {
  const finds = await db.finds.toArray();
  const blob = new Blob([JSON.stringify(buildCidocExport(finds), null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `ardoc-cidoc-export-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

/**
 * V3 – FAIR-Archivpaket: ein ZIP, das alle Daten, maschinenlesbare Metadaten
 * (Data Package), den CIDOC-Export, GeoJSON und ein README bündelt – bereit zur
 * Hinterlegung in einem vertrauenswürdigen Archiv (z.B. Archaeology Data Service).
 */
function buildDataPackage(counts) {
  return {
    name: 'ardoc-grabungsdaten',
    profile: 'data-package',
    title: 'ARDOC – Archäologische Grabungsdaten',
    created: new Date().toISOString(),
    fair: {
      findable: 'Inventarnummern + Metadaten',
      accessible: 'offene JSON/GeoJSON/CSV-Formate',
      interoperable: 'CIDOC-CRM-Anlehnung, ADeX (Landesarchäologien), PeriodO, Getty AAT, GeoJSON (CRS84)',
      reusable: 'dokumentierte Felder, offene Lizenz empfohlen',
    },
    // Anschluss an die deutsche Forschungsdateninfrastruktur (NFDI4Objects)
    // und den Austauschstandard der Landesarchäologien.
    standards: {
      adex: 'Archäologischer DateneXport (Verband der Landesarchäologien), CSV-Datentabelle V1.x',
      nfdi4objects: 'FAIR-orientiertes Paket zur Übernahme in NFDI4Objects-/IANUS-Workflows',
      cidoc_crm: 'Mapping-Anlehnung an E22 Human-Made Object u. a.',
    },
    counts,
    resources: [
      { name: 'finds', path: 'data/finds.json', format: 'json' },
      { name: 'diary', path: 'data/diary.json', format: 'json' },
      { name: 'contexts', path: 'data/contexts.json', format: 'json' },
      { name: 'cidoc', path: 'cidoc.json', format: 'json' },
      { name: 'finds_geojson', path: 'finds.geojson', format: 'geojson' },
      { name: 'adex', path: 'adex.csv', format: 'csv' },
    ],
  };
}

export async function downloadFairBundle() {
  const finds = await db.finds.toArray();
  const diary = await db.diaryEntries.toArray();
  const contexts = (await db.contexts?.toArray?.()) || [];
  const relations = (await db.contextRelations?.toArray?.()) || [];
  const counts = { finds: finds.length, diary: diary.length, contexts: contexts.length };

  const readme =
    'ARDOC – Archäologisches Datenpaket (FAIR)\n' +
    '=========================================\n\n' +
    `Erstellt: ${new Date().toLocaleString('de-DE')}\n` +
    `Inhalt: ${finds.length} Funde, ${diary.length} Tagebucheinträge, ${contexts.length} Befunde.\n\n` +
    'Struktur:\n' +
    '  datapackage.json   – maschinenlesbare Metadaten (FAIR)\n' +
    '  data/finds.json    – alle Funde\n' +
    '  data/diary.json    – Grabungstagebuch\n' +
    '  data/contexts.json – Befunde + stratigraphische Beziehungen\n' +
    '  cidoc.json         – Export in CIDOC-CRM-Anlehnung (Linked Open Data)\n' +
    '  finds.geojson      – Funde als GeoJSON für GIS\n' +
    '  adex.csv           – ADeX-Datentabelle (Standard der Landesarchäologien)\n\n' +
    'Standards: ADeX (Verband der Landesarchäologien), CIDOC-CRM-Anlehnung, FAIR.\n' +
    'Anschlussfähig an NFDI4Objects-/IANUS-Workflows zur Langzeitarchivierung.\n\n' +
    'Empfehlung: zur Langzeitarchivierung bei einem zertifizierten Repositorium ' +
    'hinterlegen (z.B. IANUS / Archaeology Data Service). Bitte eine offene Lizenz und ' +
    'Kontaktangaben ergänzen.\n\nErzeugt mit ARDOC – Team Maßbots.\n';

  // Deposit-fertige Metadaten (DataCite-/Dublin-Core-orientiert) für Repositorien
  const sites = [...new Set(finds.map((f) => f.siteName).filter(Boolean))];
  const depositMeta = {
    schema: 'DataCite-4 (vereinfacht)',
    titles: [{ title: `Archäologische Funddokumentation${sites.length ? ' – ' + sites.join(', ') : ''}` }],
    creators: [{ name: '— bitte ergänzen (Verantwortliche/r) —' }],
    publisher: '— bitte ergänzen (Institution/Repositorium) —',
    publicationYear: new Date().getFullYear(),
    resourceType: { resourceTypeGeneral: 'Dataset' },
    subjects: ['Archäologie', 'Funddokumentation', 'Grabung'],
    geoLocations: finds.filter((f) => f.latitude != null && f.longitude != null)
      .slice(0, 200).map((f) => ({ pointLatitude: f.latitude, pointLongitude: f.longitude })),
    dc: {
      'dc:type': 'Dataset', 'dc:format': 'application/zip',
      'dc:coverage': sites.join('; '),
      'dc:rights': '— bitte offene Lizenz ergänzen (z. B. CC BY 4.0) —',
    },
    rights: { rightsIdentifier: 'CC-BY-4.0 (Vorschlag)', note: 'Bitte vor Abgabe prüfen/bestätigen.' },
    counts,
  };
  const depositGuide =
    'ARDOC – Anleitung: Abgabe an ein Repositorium (Deposit)\n' +
    '======================================================\n\n' +
    'Dieses Paket ist deposit-fertig. Ein automatischer Upload über eine API ist\n' +
    'nicht enthalten, weil Repositorien einen institutionellen Zugang/Vertrag\n' +
    'voraussetzen. So gibst du das Paket manuell ab:\n\n' +
    '1) deposit-metadata.json öffnen und die mit „— bitte ergänzen —" markierten\n' +
    '   Felder ausfüllen (Verantwortliche, Institution, Lizenz).\n' +
    '2) Repositorium wählen:\n' +
    '   - IANUS (DE): https://ianus-fdz.de/  (Beratung/Abgabe für Altertumswiss.)\n' +
    '   - Archaeology Data Service (UK): https://archaeologydataservice.ac.uk/\n' +
    '   - tDAR (US): https://www.tdar.org/  · Open Context: https://opencontext.org/\n' +
    '3) Dieses ZIP als Datensatz hochladen, die Metadaten im Portal übernehmen/ergänzen,\n' +
    '   eine offene Lizenz (z. B. CC BY 4.0) wählen und einreichen.\n' +
    '4) Nach Vergabe einen DOI/Persistent Identifier im Projekt vermerken.\n\n' +
    'Enthalten: Funde, Tagebuch, Befunde, CIDOC-CRM-Anlehnung, GeoJSON, ADeX,\n' +
    'datapackage.json (FAIR) und deposit-metadata.json (DataCite/Dublin Core).\n';

  const zip = new JSZip();
  zip.file('datapackage.json', JSON.stringify(buildDataPackage(counts), null, 2));
  zip.file('deposit-metadata.json', JSON.stringify(depositMeta, null, 2));
  zip.file('DEPOSIT-ANLEITUNG.txt', depositGuide);
  zip.file('README.txt', readme);
  zip.folder('data').file('finds.json', JSON.stringify(finds, null, 2));
  zip.folder('data').file('diary.json', JSON.stringify(diary, null, 2));
  zip.folder('data').file('contexts.json', JSON.stringify({ contexts, relations }, null, 2));
  zip.file('cidoc.json', JSON.stringify(buildCidocExport(finds), null, 2));
  zip.file('finds.geojson', JSON.stringify(buildFindsGeoJson(finds), null, 2));
  zip.file('adex.csv', '﻿' + buildAdexCsv(finds).csv);

  const blob = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `ardoc-archivpaket-${new Date().toISOString().slice(0, 10)}.zip`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
