import { createHash } from 'node:crypto';

const requiredHeaders = [
  'registrationNumber',
  'legalName',
  'hseid',
  'organizationForm',
  'registrationAuthority',
  'street',
  'houseNumber',
  'houseNumberAddition',
  'settlement',
  'postalCode',
  'postOffice',
  'country',
] as const;

type CanonicalHeader = (typeof requiredHeaders)[number];

const headerAliases: Record<string, CanonicalHeader> = {
  'maticna stevilka': 'registrationNumber',
  'popolno ime': 'legalName',
  hseid: 'hseid',
  'pravnoorganizacijska oblika': 'organizationForm',
  'registrski organ': 'registrationAuthority',
  ulica: 'street',
  'hisna st': 'houseNumber',
  'hisna st dodatek': 'houseNumberAddition',
  naselje: 'settlement',
  'postna st': 'postalCode',
  posta: 'postOffice',
  drzava: 'country',
};

export type NormalizedOpsiCompany = {
  registrationNumber: string;
  sourceId: string;
  legalName: string;
  displayName: string;
  hseid: string | null;
  organizationForm: string | null;
  registrationAuthority: string | null;
  street: string | null;
  houseNumber: string | null;
  houseNumberAddition: string | null;
  settlement: string | null;
  postalCode: string | null;
  postOffice: string | null;
  city: string | null;
  countryCode: string;
  addressLine1: string | null;
  isBranch: boolean;
  sourcePayload: Record<string, unknown>;
  rowHash: string;
};

function compact(value: string | null | undefined): string | null {
  const normalized = value?.replace(/\s+/g, ' ').trim() ?? '';
  return normalized.length > 0 ? normalized : null;
}

function headerKey(value: string): string {
  return value
    .replace(/^\uFEFF/, '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('sl-SI')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export function mapOpsiHeaders(headers: string[]): Map<CanonicalHeader, number> {
  const result = new Map<CanonicalHeader, number>();
  headers.forEach((header, index) => {
    const canonical = headerAliases[headerKey(header)];
    if (canonical) result.set(canonical, index);
  });

  const missing = requiredHeaders.filter((header) => !result.has(header));
  if (missing.length > 0) throw new Error(`OPSI_CSV_HEADERS_MISSING:${missing.join(',')}`);
  return result;
}

function valueAt(row: string[], indexes: Map<CanonicalHeader, number>, key: CanonicalHeader): string {
  const index = indexes.get(key);
  return index === undefined ? '' : (row[index] ?? '');
}

function normalizeHouseNumber(value: string | null): string | null {
  if (!value) return null;
  return /^\d+$/.test(value) ? String(Number(value)) : value;
}

function titleCaseIfUppercase(value: string): string {
  const letters = [...value].filter((character) => /\p{L}/u.test(character));
  const uppercaseLetters = letters.filter(
    (character) => character === character.toLocaleUpperCase('sl-SI'),
  );
  if (letters.length === 0 || uppercaseLetters.length / letters.length < 0.8) return value;

  return value
    .toLocaleLowerCase('sl-SI')
    .replace(/(^|[\s/(-])([\p{L}])/gu, (_match, prefix: string, letter: string) =>
      `${prefix}${letter.toLocaleUpperCase('sl-SI')}`,
    )
    .replace(/\bS\.p\.$/u, 's.p.')
    .replace(/\bD\.o\.o\.$/u, 'd.o.o.')
    .replace(/\bD\.d\.$/u, 'd.d.');
}

export function deriveDisplayName(legalName: string): string {
  const withoutSuffix = legalName
    .replace(/[\s,;-]+(?:s\.?\s*p\.?|d\.?\s*o\.?\s*o\.?|d\.?\s*d\.?|d\.?\s*n\.?\s*o\.?|k\.?\s*d\.?|z\.?\s*o\.?\s*o\.?)$/iu, '')
    .trim();
  return titleCaseIfUppercase(withoutSuffix || legalName);
}

function isBranch(organizationForm: string | null, legalName: string): boolean {
  return /poslovna enota|podružnica|podruznica|organizacijska enota|del poslovnega subjekta/i.test(
    `${organizationForm ?? ''} ${legalName}`,
  );
}

export function normalizeOpsiRow(
  row: string[],
  indexes: Map<CanonicalHeader, number>,
): NormalizedOpsiCompany | null {
  const registrationNumber = compact(valueAt(row, indexes, 'registrationNumber'))?.replace(/\D/g, '') ?? '';
  const legalName = compact(valueAt(row, indexes, 'legalName')) ?? '';
  if (!registrationNumber || !legalName) return null;

  const hseid = compact(valueAt(row, indexes, 'hseid'));
  const organizationForm = compact(valueAt(row, indexes, 'organizationForm'));
  const registrationAuthority = compact(valueAt(row, indexes, 'registrationAuthority'));
  const street = compact(valueAt(row, indexes, 'street'));
  const houseNumber = normalizeHouseNumber(compact(valueAt(row, indexes, 'houseNumber')));
  const houseNumberAddition = compact(valueAt(row, indexes, 'houseNumberAddition'));
  const settlement = compact(valueAt(row, indexes, 'settlement'));
  const postalCode = compact(valueAt(row, indexes, 'postalCode'));
  const postOffice = compact(valueAt(row, indexes, 'postOffice'));
  const country = compact(valueAt(row, indexes, 'country'));
  const house = [houseNumber, houseNumberAddition].filter(Boolean).join(' ');
  const addressLine1 = [street, house].filter(Boolean).join(' ').trim() || null;
  const sourcePayload = {
    'Matična številka': registrationNumber,
    'Popolno ime': legalName,
    HSEID: hseid,
    'Pravnoorganizacijska oblika': organizationForm,
    'Registrski organ': registrationAuthority,
    Ulica: street,
    'Hišna št': houseNumber,
    'Hišna št dodatek': houseNumberAddition,
    Naselje: settlement,
    'Poštna št': postalCode,
    Pošta: postOffice,
    Država: country,
  };

  return {
    registrationNumber,
    sourceId: registrationNumber,
    legalName,
    displayName: deriveDisplayName(legalName),
    hseid,
    organizationForm,
    registrationAuthority,
    street,
    houseNumber,
    houseNumberAddition,
    settlement,
    postalCode,
    postOffice,
    city: settlement ?? postOffice,
    countryCode: 'SI',
    addressLine1,
    isBranch: isBranch(organizationForm, legalName),
    sourcePayload,
    rowHash: createHash('sha256').update(JSON.stringify(sourcePayload)).digest('hex'),
  };
}
