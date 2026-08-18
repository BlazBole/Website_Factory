import type {
  CompanyStatus,
  ContentProvider,
  DemoGenerationItemStatus,
  DemoGenerationJobStatus,
  Niche,
  NicheClassificationMode,
  OpsiSyncStatus,
  SiteStatus,
  Theme,
} from '@website-factory/contracts';

export const nicheLabels: Record<Niche, string> = {
  accounting: 'Računovodstvo',
  electrician: 'Elektro storitve',
  hairdresser: 'Frizerstvo in lepota',
  car_service: 'Avtoservis',
  construction: 'Gradbeništvo',
  plumbing: 'Vodovod in ogrevanje',
  cleaning: 'Čiščenje',
  landscaping: 'Vrtnarstvo',
  carpentry: 'Mizarstvo',
  transport: 'Prevozi in logistika',
  hospitality: 'Gostinstvo in nastanitve',
  legal: 'Pravne storitve',
  health: 'Zdravje in terapije',
  consulting: 'Svetovanje',
  it_services: 'IT in digitalne storitve',
  real_estate: 'Nepremičnine',
  retail: 'Trgovina',
  generic: 'Splošna predloga',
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

export const classificationModeLabels: Record<NicheClassificationMode, string> = {
  rules: 'Samo lokalna pravila',
  hybrid: 'Pravila + AI fallback',
  openai: 'Vedno AI klasifikator',
};

export const opsiSyncStatusLabels: Record<OpsiSyncStatus, string> = {
  QUEUED: 'V čakalni vrsti',
  DOWNLOADING: 'Prenašam CSV',
  IMPORTING: 'Uvažam v bazo',
  FINALIZING: 'Zaključujem',
  SUCCEEDED: 'Uspešno',
  FAILED: 'Napaka',
  CANCELLED: 'Preklicano',
};

export const demoJobStatusLabels: Record<DemoGenerationJobStatus, string> = {
  QUEUED: 'V čakalni vrsti',
  RUNNING: 'V izvajanju',
  SUCCEEDED: 'Uspešno',
  PARTIAL: 'Delno uspešno',
  FAILED: 'Napaka',
  CANCELLED: 'Preklicano',
};

export const demoItemStatusLabels: Record<DemoGenerationItemStatus, string> = {
  QUEUED: 'Čaka',
  RUNNING: 'Generiram',
  SUCCEEDED: 'Uspešno',
  FAILED: 'Napaka',
  SKIPPED: 'Preskočeno',
  CANCELLED: 'Preklicano',
};
