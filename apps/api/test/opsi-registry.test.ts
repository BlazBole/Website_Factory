import { describe, expect, it } from 'vitest';
import { StreamingCsvParser } from '../src/services/registry/csv-parser.js';
import { classifyNicheByRules } from '../src/services/registry/niche-classifier.js';
import {
  deriveDisplayName,
  mapOpsiHeaders,
  normalizeOpsiRow,
} from '../src/services/registry/opsi-normalizer.js';

const headers = [
  'Matična številka',
  'Popolno ime',
  'HSEID',
  'Pravnoorganizacijska oblika',
  'Registrski organ',
  'Ulica',
  'Hišna št',
  'Hišna št dodatek',
  'Naselje',
  'Poštna št',
  'Pošta',
  'Država',
];

describe('OPSI PRS parser and normalizer', () => {
  it('parses quoted values and chunk boundaries', () => {
    const parser = new StreamingCsvParser();
    const first = parser.push('\uFEFF"Matična številka","Popolno ime"\r');
    const second = parser.push('\n"123","Podjetje, d.o.o."\r\n');
    expect(first).toEqual([['Matična številka', 'Popolno ime']]);
    expect(second).toEqual([['123', 'Podjetje, d.o.o.']]);
    expect(parser.finish()).toEqual([]);
  });

  it('normalizes the public registry shape', () => {
    const indexes = mapOpsiHeaders(headers);
    const company = normalizeOpsiRow(
      [
        '1234567000',
        'RAČUNOVODSTVO ČEBELICA, ANA NOVAK S.P.',
        '987654',
        'Samostojni podjetnik posameznik s.p.',
        'AJPES',
        'Slovenska cesta',
        '12',
        'A',
        'Ljubljana',
        '1000',
        'Ljubljana',
        'Slovenija',
      ],
      indexes,
    );

    expect(company).not.toBeNull();
    expect(company?.registrationNumber).toBe('1234567000');
    expect(company?.displayName).toContain('Računovodstvo Čebelica');
    expect(company?.addressLine1).toBe('Slovenska cesta 12 A');
    expect(company?.city).toBe('Ljubljana');
  });

  it('derives a readable display name and classifies obvious niches', () => {
    expect(deriveDisplayName('AVTOSERVIS TEST, JANEZ TEST S.P.')).toContain('Avtoservis Test');
    const result = classifyNicheByRules({
      legalName: 'AVTOSERVIS TEST, JANEZ TEST S.P.',
      displayName: 'Avtoservis Test, Janez Test',
      organizationForm: 'Samostojni podjetnik posameznik s.p.',
    });
    expect(result.niche).toBe('car_service');
    expect(result.source).toBe('rules');
  });
});
