import { resolveWebsiteExperience, type SiteListItem, type WebsiteExperience } from '@website-factory/contracts';
import { getExperiencePresentation } from './website-experience';
import {
  renderChangelog,
  renderForminatorInstructions,
  renderReadme,
  renderThemeJavaScript,
  renderThemeJson,
  renderThemeStyleCss,
} from './wordpress-theme/assets';
import {
  render404Php,
  renderAdminPhp,
  renderCommentsPhp,
  renderContentPhp,
  renderCustomizerPhp,
  renderFooterPhp,
  renderForminatorPhp,
  renderFrontPagePhp,
  renderFunctionsPhp,
  renderHeaderPhp,
  renderIndexPhp,
  renderPagePhp,
  renderSeoPhp,
  renderSetupPhp,
  renderSiteConfigPhp,
} from './wordpress-theme/php-templates';
import { wordpressThemeScreenshotBase64 } from './wordpress-theme/screenshot';

export const bookingModeValues = ['auto', 'forminator', 'external', 'shortcode'] as const;
export type BookingMode = (typeof bookingModeValues)[number];

export type WordPressThemeExportOptions = {
  themeName?: string | null;
  forminatorFormId?: number | null;
  bookingMode?: BookingMode | null;
  bookingForminatorId?: number | null;
  bookingUrl?: string | null;
  bookingShortcode?: string | null;
  exportedAt?: string;
};

export type WordPressThemeExportFile = {
  path: string;
  content: string | Uint8Array;
};

export type WordPressThemeExport = {
  themeName: string;
  themeSlug: string;
  zipFileName: string;
  experience: WebsiteExperience;
  files: WordPressThemeExportFile[];
};

type ThemeDefaults = Record<string, string | number>;

function safeSlug(value: string, fallback = 'website'): string {
  const normalized = value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 52);
  return normalized || fallback;
}

function normalizeThemeName(value: string | null | undefined, companyName: string): string {
  const candidate = (value?.trim() || `${companyName} – Website Factory`)
    .replace(/[\r\n\t\0\x0B\f]+/g, ' ')
    .replace(/\/\*|\*\//g, ' ')
    .replace(/[<>]/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim()
    .slice(0, 80);
  return candidate || 'Website Factory Client Theme';
}

function normalizePositiveId(value: number | null | undefined): number {
  if (value == null || !Number.isFinite(value)) return 0;
  return Math.max(0, Math.trunc(value));
}

function normalizeBookingMode(value: BookingMode | null | undefined): BookingMode {
  return value && bookingModeValues.includes(value) ? value : 'auto';
}

function normalizeBookingUrl(value: string | null | undefined): string {
  if (!value?.trim()) return '';
  try {
    const url = new URL(value.trim());
    return ['http:', 'https:'].includes(url.protocol) ? url.toString() : '';
  } catch {
    return '';
  }
}

function normalizeShortcode(value: string | null | undefined): string {
  return (value ?? '')
    .replace(/[\0\r\n\t]+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim()
    .slice(0, 500);
}

function experienceProcess(experience: WebsiteExperience): Array<[string, string]> {
  if (experience === 'appointment') {
    return [
      ['Izberite storitev', 'Najprej preverite, katera storitev najbolje ustreza vašim željam.'],
      ['Predlagajte termin', 'Izberite razpoložljiv termin ali pošljite želene možnosti.'],
      ['Prejmite potrditev', 'Izvajalec potrdi termin in morebitna navodila pred obiskom.'],
    ];
  }
  if (experience === 'rapid_service') {
    return [
      ['Pokličite ali pišite', 'Posredujte lokacijo in kratek opis situacije.'],
      ['Hitra uskladitev', 'Podjetje preveri razpoložljivost in potrebne informacije.'],
      ['Dogovor izvedbe', 'Termin, obseg in pogoji se potrdijo neposredno.'],
    ];
  }
  if (experience === 'project_showcase') {
    return [
      ['Predstavite idejo', 'Pošljite opis, okvirne mere ali fotografije izhodišča.'],
      ['Pregled in vprašanja', 'Podjetje preveri podatke ter predlaga ogled ali dopolnitve.'],
      ['Ocena in izvedba', 'Obseg, materiali, roki in cena se potrdijo pred začetkom.'],
    ];
  }
  if (experience === 'local_business') {
    return [
      ['Preverite ponudbo', 'Poglejte glavne možnosti in informacije za obisk.'],
      ['Potrdite razpoložljivost', 'Pred prihodom preverite termin, zalogo ali rezervacijo.'],
      ['Obiščite ponudnika', 'Lokacijo in končne podrobnosti potrdite neposredno.'],
    ];
  }
  return [
    ['Uvodni pogovor', 'Na kratko opišite izhodišče, vprašanje in želeni rezultat.'],
    ['Pregled možnosti', 'Podjetje preveri podatke in predlaga primeren pristop.'],
    ['Dogovor sodelovanja', 'Obseg, roki in naslednji koraki se jasno potrdijo.'],
  ];
}

function buildThemeDefaults(
  data: SiteListItem,
  options: Required<Pick<WordPressThemeExportOptions, 'exportedAt'>> & WordPressThemeExportOptions,
): ThemeDefaults {
  const content = data.site.content;
  if (!content) throw new Error('Stran nima generirane vsebine.');

  const { company, site } = data;
  const companyName = company.displayName ?? company.legalName;
  const city = [company.postalCode, company.city].filter(Boolean).join(' ');
  const experience = resolveWebsiteExperience(company.niche);
  const presentation = getExperiencePresentation(company.niche);
  const process = experienceProcess(experience);
  const defaults: ThemeDefaults = {
    wf_business_name: companyName,
    wf_legal_name: company.legalName,
    wf_phone: company.phone ?? '',
    wf_email: company.email ?? '',
    wf_website_url: company.websiteUrl ?? '',
    wf_address: company.addressLine1 ?? '',
    wf_city: city,
    wf_country_code: company.countryCode || 'SI',
    wf_theme_variant: site.theme,
    wf_experience_profile: experience,
    wf_experience_label: presentation.label,

    wf_nav_services: presentation.navigation[0]?.label ?? 'Storitve',
    wf_nav_experience: presentation.navigation[1]?.label ?? 'Kako poteka',
    wf_nav_about: presentation.navigation[2]?.label ?? 'O podjetju',
    wf_nav_contact: presentation.navigation[3]?.label ?? 'Kontakt',

    wf_hero_kicker: presentation.heroKicker,
    wf_hero_eyebrow: content.hero.eyebrow,
    wf_hero_headline: content.hero.headline,
    wf_hero_subheadline: content.hero.subheadline,
    wf_hero_primary_cta: presentation.primaryLabel,
    wf_hero_secondary_cta: presentation.secondaryLabel,

    wf_services_eyebrow: presentation.servicesEyebrow,
    wf_services_title: presentation.servicesTitle,
    wf_services_intro: presentation.servicesText,

    wf_experience_eyebrow: presentation.conversionEyebrow,
    wf_experience_title: presentation.conversionTitle,
    wf_experience_text: presentation.conversionText,

    wf_about_eyebrow: 'Predstavitev',
    wf_about_title: content.about.title,
    wf_faq_eyebrow: 'Pred prvim stikom',
    wf_faq_title: 'Pogosta vprašanja',

    wf_contact_eyebrow: presentation.conversionEyebrow,
    wf_cta_headline: content.cta.headline,
    wf_cta_text: content.cta.text,
    wf_cta_label: content.cta.label,
    wf_form_title: experience === 'appointment' ? 'Predlagajte termin' : experience === 'project_showcase' ? 'Opišite projekt' : 'Pošljite povpraševanje',
    wf_form_intro: 'Izpolnite obrazec. Podjetje bo podatke uporabilo izključno za odgovor na vaše povpraševanje.',
    wf_forminator_id: normalizePositiveId(options.forminatorFormId),

    wf_booking_mode: normalizeBookingMode(options.bookingMode),
    wf_booking_forminator_id: normalizePositiveId(options.bookingForminatorId),
    wf_booking_url: normalizeBookingUrl(options.bookingUrl),
    wf_booking_shortcode: normalizeShortcode(options.bookingShortcode),
    wf_booking_button_label: 'Odprite rezervacijo',

    wf_seo_title: content.seo.title,
    wf_seo_description: content.seo.description,
    wf_footer_note: `${companyName}. Vse pravice pridržane.`,

    wf_exported_at: options.exportedAt,
    wf_source_site_id: site.id,
    wf_source_company_id: company.id,
  };

  for (let index = 0; index < 6; index += 1) {
    const service = content.services[index];
    defaults[`wf_service_${index + 1}_title`] = service?.title ?? '';
    defaults[`wf_service_${index + 1}_text`] = service?.description ?? '';

    const benefit = content.benefits[index];
    defaults[`wf_benefit_${index + 1}_title`] = benefit?.title ?? '';
    defaults[`wf_benefit_${index + 1}_text`] = benefit?.description ?? '';

    const faq = content.faq[index];
    defaults[`wf_faq_${index + 1}_question`] = faq?.question ?? '';
    defaults[`wf_faq_${index + 1}_answer`] = faq?.answer ?? '';
  }

  for (let index = 0; index < 3; index += 1) {
    defaults[`wf_about_paragraph_${index + 1}`] = content.about.paragraphs[index] ?? '';
    defaults[`wf_process_${index + 1}_title`] = process[index]?.[0] ?? '';
    defaults[`wf_process_${index + 1}_text`] = process[index]?.[1] ?? '';
  }

  return defaults;
}

export function buildWordPressThemeExport(
  data: SiteListItem,
  options: WordPressThemeExportOptions = {},
): WordPressThemeExport {
  if (!data.site.content) throw new Error('Stran nima generirane vsebine.');

  const exportedAt = options.exportedAt ?? new Date().toISOString();
  const companyName = data.company.displayName ?? data.company.legalName;
  const themeName = normalizeThemeName(options.themeName, companyName);
  const themeSlug = `wf-${safeSlug(data.site.slug || companyName)}`.slice(0, 60).replace(/-+$/g, '');
  const experience = resolveWebsiteExperience(data.company.niche);
  const presentation = getExperiencePresentation(data.company.niche);
  const defaults = buildThemeDefaults(data, { ...options, exportedAt });
  const encodedDefaults = Buffer.from(JSON.stringify(defaults), 'utf8').toString('base64');

  const files: WordPressThemeExportFile[] = [
    { path: 'style.css', content: renderThemeStyleCss({ themeName, themeSlug }) },
    { path: 'functions.php', content: renderFunctionsPhp(themeSlug) },
    { path: 'header.php', content: renderHeaderPhp() },
    { path: 'footer.php', content: renderFooterPhp() },
    { path: 'front-page.php', content: renderFrontPagePhp() },
    { path: 'index.php', content: renderIndexPhp() },
    { path: 'page.php', content: renderPagePhp() },
    { path: '404.php', content: render404Php() },
    { path: 'comments.php', content: renderCommentsPhp() },
    { path: 'inc/site-config.php', content: renderSiteConfigPhp(encodedDefaults) },
    { path: 'inc/content.php', content: renderContentPhp() },
    { path: 'inc/setup.php', content: renderSetupPhp() },
    { path: 'inc/customizer.php', content: renderCustomizerPhp() },
    { path: 'inc/forminator.php', content: renderForminatorPhp() },
    { path: 'inc/seo.php', content: renderSeoPhp() },
    { path: 'inc/admin.php', content: renderAdminPhp() },
    { path: 'assets/js/site.js', content: renderThemeJavaScript() },
    { path: 'theme.json', content: renderThemeJson(data.site.theme) },
    {
      path: 'README.txt',
      content: renderReadme({ themeName, themeSlug, companyName, generatedAt: exportedAt, experienceLabel: presentation.label }),
    },
    { path: 'FORMINATOR-SETUP.txt', content: renderForminatorInstructions() },
    { path: 'CHANGELOG.md', content: renderChangelog() },
    { path: 'screenshot.png', content: new Uint8Array(Buffer.from(wordpressThemeScreenshotBase64, 'base64')) },
  ];

  return {
    themeName,
    themeSlug,
    zipFileName: `${themeSlug}.zip`,
    experience,
    files,
  };
}
