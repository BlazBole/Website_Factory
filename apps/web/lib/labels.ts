import type {
  CompanyStatus,
  ContentProvider,
  Niche,
  SiteStatus,
  Theme,
} from '@website-factory/contracts';

export const nicheLabels: Record<Niche, string> = {
  accounting: 'Računovodstvo',
  electrician: 'Elektro storitve',
  hairdresser: 'Frizerstvo',
  generic: 'Splošne storitve',
};

export const themeLabels: Record<Theme, string> = {
  slate: 'Poslovna / modra',
  warm: 'Topla / elegantna',
  emerald: 'Zelena / tehnična',
};

export const companyStatusLabels: Record<CompanyStatus, string> = {
  NEW: 'Nov lead',
  QUALIFIED: 'Kvalificiran',
  CONTENT_READY: 'Vsebina pripravljena',
  READY_FOR_OUTREACH: 'Pripravljen za kontakt',
  CONTACTED: 'Kontaktiran',
  WON: 'Pridobljen',
  LOST: 'Izgubljen',
};

export const siteStatusLabels: Record<SiteStatus, string> = {
  DRAFT: 'Osnutek',
  GENERATED: 'Generirana',
  PUBLISHED: 'Objavljena',
  ARCHIVED: 'Arhivirana',
};

export const providerLabels: Record<ContentProvider, string> = {
  mock: 'Brez AI (predloga)',
  openai: 'OpenAI',
};
