import type { SiteListItem } from '@website-factory/contracts';
import { describe, expect, it } from 'vitest';
import { buildWordPressThemeExport } from './wordpress-theme-export';

const now = '2026-08-25T20:00:00.000Z';

function createSiteData(): SiteListItem {
  return {
    company: {
      id: '11111111-1111-4111-8111-111111111111',
      legalName: 'Računovodstvo Primer, Janez Primer s.p.',
      displayName: 'Računovodstvo Primer',
      registrationNumber: '1234567000',
      taxNumber: null,
      niche: 'accounting',
      nicheConfidence: 1,
      nicheSource: 'manual',
      nicheReason: null,
      classifiedAt: null,
      status: 'CONTENT_READY',
      email: 'info@primer.si',
      phone: '+386 40 123 456',
      websiteUrl: null,
      addressLine1: 'Glavna ulica 1',
      postalCode: '1000',
      city: 'Ljubljana',
      countryCode: 'SI',
      source: 'manual',
      sourceId: null,
      hseid: null,
      organizationForm: null,
      registrationAuthority: null,
      street: null,
      houseNumber: null,
      houseNumberAddition: null,
      settlement: null,
      postOffice: null,
      isBranch: false,
      sourceActive: true,
      sourceLastSeenAt: null,
      sourceRemovedAt: null,
      importedAt: null,
      notes: null,
      createdAt: now,
      updatedAt: now,
    },
    site: {
      id: '22222222-2222-4222-8222-222222222222',
      companyId: '11111111-1111-4111-8111-111111111111',
      slug: 'racunovodstvo-primer',
      theme: 'slate',
      status: 'PUBLISHED',
      content: {
        hero: {
          eyebrow: 'Računovodstvo brez zapletov',
          headline: 'Jasne številke za mirno poslovanje',
          subheadline: 'Zanesljiva računovodska podpora za podjetnike in manjša podjetja v Ljubljani.',
          primaryCtaLabel: 'Pošljite povpraševanje',
        },
        services: [
          { title: 'Vodenje knjig', description: 'Pregledno in pravočasno vodenje poslovnih knjig za vaše podjetje.' },
          { title: 'Obračun plač', description: 'Natančni obračuni plač in drugih prejemkov zaposlenih.' },
          { title: 'Letna poročila', description: 'Priprava poročil in zaključnih obračunov za poslovno leto.' },
        ],
        benefits: [
          { title: 'Osebni pristop', description: 'Komunikacija, ki jo razumete in na katero se lahko zanesete.' },
          { title: 'Pravočasnost', description: 'Pregled rokov in pravočasno pripravljene obveznosti.' },
          { title: 'Digitalno sodelovanje', description: 'Enostavna izmenjava dokumentacije in informacij.' },
        ],
        about: {
          title: 'Računovodska podpora za vaše podjetje',
          paragraphs: [
            'Podjetnikom pomagamo ohranjati pregled nad poslovanjem in obveznostmi.',
            'Storitve prilagodimo dejanskim potrebam in obsegu poslovanja.',
          ],
        },
        faq: [
          { question: 'Kako začnemo sodelovanje?', answer: 'Najprej se pogovorimo o potrebah in obsegu storitev.' },
          { question: 'Ali delate s samostojnimi podjetniki?', answer: 'Da, podpiramo samostojne podjetnike in manjše družbe.' },
          { question: 'Kako poteka izmenjava dokumentov?', answer: 'Način izmenjave dokumentov dogovorimo glede na vaše želje.' },
        ],
        cta: {
          headline: 'Potrebujete urejeno računovodstvo?',
          text: 'Pošljite povpraševanje in preverite možnosti sodelovanja.',
          label: 'Kontaktirajte nas',
        },
        seo: {
          title: 'Računovodstvo Primer | Ljubljana',
          description: 'Računovodske storitve za podjetnike in manjša podjetja v Ljubljani.',
        },
      },
      provider: 'mock',
      model: 'mock',
      generatedAt: now,
      publishedAt: now,
      createdAt: now,
      updatedAt: now,
    },
  };
}

describe('WordPress theme export', () => {
  it('builds an installable classic theme structure with Forminator support', () => {
    const exported = buildWordPressThemeExport(createSiteData(), {
      exportedAt: now,
      forminatorFormId: 123,
      bookingMode: 'external',
      bookingUrl: 'https://booking.example.com/racunovodstvo-primer',
    });
    const files = new Map(exported.files.map((file) => [file.path, file.content]));

    expect(exported.themeSlug).toBe('wf-racunovodstvo-primer');
    expect(exported.zipFileName).toBe('wf-racunovodstvo-primer.zip');
    expect(exported.experience).toBe('expert');
    expect(files.has('style.css')).toBe(true);
    expect(files.has('index.php')).toBe(true);
    expect(files.has('functions.php')).toBe(true);
    expect(files.has('front-page.php')).toBe(true);
    expect(files.has('inc/customizer.php')).toBe(true);
    expect(files.has('inc/forminator.php')).toBe(true);
    expect(files.has('screenshot.png')).toBe(true);

    expect(String(files.get('style.css'))).toContain('Theme Name: Računovodstvo Primer – Website Factory');
    expect(String(files.get('inc/forminator.php'))).toContain('[forminator_form id="');
    expect(String(files.get('inc/forminator.php'))).toContain('wf_theme_render_booking');
    expect(String(files.get('front-page.php'))).toContain('wf_theme_render_contact_form');
    expect(String(files.get('header.php'))).toContain('wf-experience-');
  });

  it('stores generated content as encoded PHP defaults and a valid PNG screenshot', () => {
    const exported = buildWordPressThemeExport(createSiteData(), {
      exportedAt: now,
      forminatorFormId: 456,
    });
    const files = new Map(exported.files.map((file) => [file.path, file.content]));
    const config = String(files.get('inc/site-config.php'));
    const encoded = config.match(/\$wf_encoded_config = '([^']+)'/)?.[1];

    expect(encoded).toBeTruthy();
    const defaults = JSON.parse(Buffer.from(encoded!, 'base64').toString('utf8')) as Record<string, unknown>;
    expect(defaults.wf_business_name).toBe('Računovodstvo Primer');
    expect(defaults.wf_forminator_id).toBe(456);
    expect(defaults.wf_experience_profile).toBe('expert');
    expect(defaults.wf_service_1_title).toBe('Vodenje knjig');

    const screenshot = files.get('screenshot.png');
    expect(screenshot).toBeInstanceOf(Uint8Array);
    expect(Array.from((screenshot as Uint8Array).slice(0, 8))).toEqual([137, 80, 78, 71, 13, 10, 26, 10]);
  });

  it('sanitizes theme header input and removes CSS comment terminators', () => {
    const exported = buildWordPressThemeExport(createSiteData(), {
      exportedAt: now,
      themeName: 'Client */ injected /* Theme',
    });
    const style = String(exported.files.find((file) => file.path === 'style.css')?.content ?? '');
    const firstCommentEnd = style.indexOf('*/');

    expect(firstCommentEnd > style.indexOf('Text Domain:')).toBe(true);
    expect(style).toContain('Theme Name: Client injected Theme');
  });

  it('exports an appointment template with configurable booking integration', () => {
    const data = createSiteData();
    data.company.niche = 'hairdresser';
    data.site.theme = 'warm';
    const exported = buildWordPressThemeExport(data, {
      exportedAt: now,
      bookingMode: 'shortcode',
      bookingShortcode: '[bookingpress_form category=1]',
    });
    const config = String(exported.files.find((file) => file.path === 'inc/site-config.php')?.content ?? '');
    const encoded = config.match(/\$wf_encoded_config = '([^']+)'/)?.[1];
    const defaults = JSON.parse(Buffer.from(encoded!, 'base64').toString('utf8')) as Record<string, unknown>;

    expect(exported.experience).toBe('appointment');
    expect(defaults.wf_experience_profile).toBe('appointment');
    expect(defaults.wf_booking_mode).toBe('shortcode');
    expect(defaults.wf_booking_shortcode).toBe('[bookingpress_form category=1]');
    expect(String(exported.files.find((file) => file.path === 'front-page.php')?.content ?? '')).toContain('id="termin"');
  });

});
