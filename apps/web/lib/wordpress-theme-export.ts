import type { SiteListItem } from '@website-factory/contracts';
import { renderCss } from './static-site-export';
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

export type WordPressThemeExportOptions = {
  themeName?: string | null;
  forminatorFormId?: number | null;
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

function normalizeForminatorId(value: number | null | undefined): number {
  if (value == null || !Number.isFinite(value)) return 0;
  return Math.max(0, Math.trunc(value));
}

function buildThemeDefaults(
  data: SiteListItem,
  options: { exportedAt: string; forminatorFormId: number | null | undefined },
): ThemeDefaults {
  const content = data.site.content;
  if (!content) throw new Error('Stran nima generirane vsebine.');

  const { company, site } = data;
  const companyName = company.displayName ?? company.legalName;
  const city = [company.postalCode, company.city].filter(Boolean).join(' ');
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

    wf_nav_services: 'Storitve',
    wf_nav_about: 'O podjetju',
    wf_nav_faq: 'Vprašanja',
    wf_nav_contact: 'Kontakt',

    wf_hero_eyebrow: content.hero.eyebrow,
    wf_hero_headline: content.hero.headline,
    wf_hero_subheadline: content.hero.subheadline,
    wf_hero_primary_cta: content.hero.primaryCtaLabel,
    wf_hero_secondary_cta: 'Preglej storitve',
    wf_quick_contact_label: 'Hiter stik',

    wf_services_eyebrow: 'Kaj lahko uredimo',
    wf_services_title: 'Pregled možnih storitev',
    wf_services_intro: 'Končni obseg se potrdi neposredno s podjetjem pred začetkom sodelovanja.',

    wf_about_eyebrow: 'Predstavitev',
    wf_about_title: content.about.title,

    wf_faq_eyebrow: 'Pred povpraševanjem',
    wf_faq_title: 'Pogosta vprašanja',

    wf_contact_eyebrow: 'Naslednji korak',
    wf_cta_headline: content.cta.headline,
    wf_cta_text: content.cta.text,
    wf_cta_label: content.cta.label,
    wf_form_title: 'Pošljite povpraševanje',
    wf_form_intro: 'Izpolnite obrazec in odgovorili vam bomo v najkrajšem možnem času.',
    wf_forminator_id: normalizeForminatorId(options.forminatorFormId),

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
  const defaults = buildThemeDefaults(data, {
    exportedAt,
    forminatorFormId: options.forminatorFormId,
  });
  const encodedDefaults = Buffer.from(JSON.stringify(defaults), 'utf8').toString('base64');
  const completeCss = renderCss();
  const baseCss = completeCss.split('/* OPSI registry and batch generation */')[0] ?? completeCss;

  const files: WordPressThemeExportFile[] = [
    {
      path: 'style.css',
      content: renderThemeStyleCss({ themeName, themeSlug, baseCss }),
    },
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
      content: renderReadme({ themeName, themeSlug, companyName, generatedAt: exportedAt }),
    },
    { path: 'FORMINATOR-SETUP.txt', content: renderForminatorInstructions() },
    { path: 'CHANGELOG.md', content: renderChangelog() },
    { path: 'screenshot.png', content: new Uint8Array(Buffer.from(wordpressThemeScreenshotBase64, 'base64')) },
  ];

  return {
    themeName,
    themeSlug,
    zipFileName: `${themeSlug}.zip`,
    files,
  };
}
