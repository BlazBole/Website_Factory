import { demoSiteCss, demoSiteJavaScript } from '../demo-site-assets';

export type ThemePalette = {
  background: string;
  surface: string;
  text: string;
  muted: string;
  accent: string;
  accentDark: string;
  accentSoft: string;
  border: string;
  dark: string;
};

export const themePalettes: Record<'slate' | 'warm' | 'emerald', ThemePalette> = {
  slate: {
    background: '#f5f7fb',
    surface: '#ffffff',
    text: '#111827',
    muted: '#6b768a',
    accent: '#315ee7',
    accentDark: '#17389b',
    accentSoft: '#eaf0ff',
    border: '#dce3ef',
    dark: '#0d1424',
  },
  warm: {
    background: '#f8f3eb',
    surface: '#fffdf9',
    text: '#241d19',
    muted: '#746a63',
    accent: '#b25f42',
    accentDark: '#743923',
    accentSoft: '#f1e2d5',
    border: '#e6d9cd',
    dark: '#211a17',
  },
  emerald: {
    background: '#f1f7f4',
    surface: '#fbfefd',
    text: '#102820',
    muted: '#5d756d',
    accent: '#18795d',
    accentDark: '#0b4f3b',
    accentSoft: '#dcefe7',
    border: '#d1e5dd',
    dark: '#0d261f',
  },
};

export function renderThemeStyleCss(input: {
  themeName: string;
  themeSlug: string;
}): string {
  const header = `/*
Theme Name: ${input.themeName}
Author: Website Factory
Description: Premium conversion-focused classic WordPress theme generated from an approved Website Factory demo.
Version: 3.0.0
Requires at least: 6.6
Requires PHP: 8.2
License: GNU General Public License v2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html
Text Domain: ${input.themeSlug}
Tags: custom-logo, one-column, accessibility-ready, responsive-layout
*/`;

  const wordpressCss = `

/* WordPress integration -------------------------------------------------- */
html { scroll-padding-top: 24px; }
body { margin: 0; background: #f5f7fb; }
body.admin-bar .wf-mobile-call { bottom: 30px; }
.screen-reader-text {
  position: absolute !important;
  width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden;
  clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0;
}
.screen-reader-text:focus {
  position: fixed !important; z-index: 100000; top: 12px; left: 12px;
  width: auto; height: auto; margin: 0; padding: 12px 16px; clip: auto;
  color: #fff; background: #111827; border-radius: 10px;
}
.wf-header .custom-logo-link { display: inline-flex; align-items: center; }
.wf-header .custom-logo { display: block; width: auto; max-width: 230px; max-height: 56px; object-fit: contain; }
.wf-logo-brand { min-width: 0; }
.wf-logo-brand .wf-brand-copy { display: none; }
.wf-site .alignwide { width: min(1180px, calc(100vw - 48px)); max-width: none; margin-inline: 50%; transform: translateX(-50%); }
.wf-site .alignfull { width: 100vw; max-width: none; margin-inline: 50%; transform: translateX(-50%); }

/* Forminator and booking integrations ----------------------------------- */
.wf-form-card .forminator-ui.forminator-custom-form,
.wf-booking-provider .forminator-ui.forminator-custom-form { margin: 0 !important; }
.wf-form-card .forminator-ui .forminator-row,
.wf-booking-provider .forminator-ui .forminator-row { margin-bottom: 16px !important; }
.wf-form-card .forminator-ui .forminator-label,
.wf-booking-provider .forminator-ui .forminator-label {
  color: var(--wf-ink) !important; font-size: .72rem !important; font-weight: 820 !important;
}
.wf-form-card .forminator-ui .forminator-input,
.wf-form-card .forminator-ui .forminator-textarea,
.wf-booking-provider .forminator-ui .forminator-input,
.wf-booking-provider .forminator-ui .forminator-textarea,
.wf-form-card .forminator-ui .select2-selection,
.wf-booking-provider .forminator-ui .select2-selection {
  min-height: 50px !important; padding: 13px 14px !important;
  color: var(--wf-ink) !important; background: var(--wf-paper) !important;
  border: 1px solid var(--wf-line) !important; border-radius: 13px !important;
}
.wf-form-card .forminator-ui .forminator-textarea,
.wf-booking-provider .forminator-ui .forminator-textarea { min-height: 132px !important; }
.wf-form-card .forminator-ui .forminator-input:focus,
.wf-form-card .forminator-ui .forminator-textarea:focus,
.wf-booking-provider .forminator-ui .forminator-input:focus,
.wf-booking-provider .forminator-ui .forminator-textarea:focus {
  border-color: var(--wf-accent) !important;
  box-shadow: 0 0 0 4px color-mix(in srgb, var(--wf-accent) 13%, transparent) !important;
}
.wf-form-card .forminator-ui .forminator-button-submit,
.wf-booking-provider .forminator-ui .forminator-button-submit {
  min-height: 52px !important; padding: 13px 22px !important;
  color: #fff !important; background: var(--wf-accent) !important;
  border: 0 !important; border-radius: 999px !important;
  font-size: .82rem !important; font-weight: 820 !important;
  box-shadow: 0 14px 30px color-mix(in srgb, var(--wf-accent) 28%, transparent) !important;
}
.wf-form-card .forminator-ui .forminator-button-submit:hover,
.wf-booking-provider .forminator-ui .forminator-button-submit:hover { background: var(--wf-accent-dark) !important; }
.wf-form-card .forminator-ui .forminator-error-message,
.wf-booking-provider .forminator-ui .forminator-error-message { font-size: .72rem !important; }
.wf-booking-provider { margin-top: 28px; padding: 26px; color: var(--wf-ink); background: #fff; border-radius: 24px; }
.wf-booking-provider > p { color: var(--wf-muted); }
.wf-booking-provider .wf-button { width: fit-content; }
.wf-form-fallback > p { color: var(--wf-muted); }
.wf-form-fallback .wf-direct-actions { margin-top: 22px; }
.wf-admin-hint {
  margin-top: 20px !important; padding: 13px 15px; color: #5d470d !important;
  background: #fff4c6; border: 1px solid #e7d58a; border-radius: 12px; font-size: .78rem;
}
.wf-admin-hint a { text-decoration: underline; }

/* Standard WordPress pages ---------------------------------------------- */
.wf-content-page { min-height: 64vh; padding: 90px 0 120px; }
.wf-content-card {
  width: min(calc(100% - 48px), 880px); margin: 0 auto; padding: clamp(28px, 6vw, 64px);
  background: var(--wf-surface); border: 1px solid var(--wf-line); border-radius: 28px;
  box-shadow: var(--wf-shadow-soft);
}
.wf-content-card h1 { margin-bottom: 30px; font-size: clamp(2.5rem, 6vw, 5.4rem); }
.entry-content { color: var(--wf-muted); line-height: 1.78; }
.entry-content a { color: var(--wf-accent); text-decoration: underline; }
.entry-content img { max-width: 100%; height: auto; border-radius: 18px; }
.entry-content > * + * { margin-top: 1.2em; }
.wf-comments { width: min(calc(100% - 48px), 880px); margin: 42px auto 0; }
.wf-empty-state { padding: 28px; color: var(--wf-muted); background: var(--wf-surface); border: 1px solid var(--wf-line); border-radius: 18px; }

@media (max-width: 860px) {
  body.admin-bar .wf-header { top: 42px; }
  body.admin-bar .wf-nav { top: 32px; height: calc(100dvh - 32px); }
}
@media (max-width: 782px) {
  body.admin-bar .wf-header { top: 56px; }
  body.admin-bar .wf-nav { top: 46px; height: calc(100dvh - 46px); }
  body.admin-bar .wf-mobile-call { bottom: 58px; }
  .wf-booking-provider { padding: 20px 16px; }
  .wf-form-card .forminator-ui .forminator-button-submit,
  .wf-booking-provider .forminator-ui .forminator-button-submit { width: 100% !important; }
}
`;

  return `${header}\n\n${demoSiteCss.trim()}\n${wordpressCss.trim()}\n`;
}

export function renderThemeJavaScript(): string {
  return `${demoSiteJavaScript.trim()}\n`;
}

export function renderThemeJson(variant: 'slate' | 'warm' | 'emerald'): string {
  const palette = themePalettes[variant];
  return `${JSON.stringify(
    {
      $schema: 'https://schemas.wp.org/trunk/theme.json',
      version: 3,
      settings: {
        appearanceTools: true,
        color: {
          custom: true,
          palette: [
            { slug: 'background', name: 'Ozadje', color: palette.background },
            { slug: 'surface', name: 'Površina', color: palette.surface },
            { slug: 'text', name: 'Besedilo', color: palette.text },
            { slug: 'accent', name: 'Poudarek', color: palette.accent },
            { slug: 'dark', name: 'Temna', color: palette.dark },
          ],
        },
        layout: { contentSize: '880px', wideSize: '1220px' },
        spacing: { units: ['px', 'rem', 'em', '%', 'vw', 'vh'] },
        typography: { fluid: true },
      },
      styles: {
        color: { background: palette.background, text: palette.text },
        typography: {
          fontFamily: 'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
          lineHeight: '1.6',
        },
      },
    },
    null,
    2,
  )}\n`;
}

export function renderReadme(input: {
  themeName: string;
  themeSlug: string;
  companyName: string;
  generatedAt: string;
  experienceLabel: string;
}): string {
  return `WEBSITE FACTORY WORDPRESS THEME
===================================

Theme: ${input.themeName}
Company: ${input.companyName}
Conversion template: ${input.experienceLabel}
Folder/Text domain: ${input.themeSlug}
Generated: ${input.generatedAt}

INSTALLATION
------------
1. WordPress > Videz > Teme > Dodaj novo temo > Naloži temo.
2. Naložite ZIP in aktivirajte temo.
3. Odprite Videz > Website Factory za pregled nastavitev.
4. Besedila uredite v Videz > Prilagodi > Website Factory – vsebina.
5. Logotip nastavite v Identiteta spletišča.

CONTACT FORM / BOOKING
----------------------
Tema podpira štiri načine:
- Forminator kontaktni obrazec,
- Forminator kot rezervacijski obrazec,
- zunanji booking URL (npr. Calendly ali drug ponudnik),
- lasten WordPress shortcode booking vtičnika.

Za Forminator:
1. Namestite in aktivirajte Forminator iz WordPress.org.
2. Ustvarite obrazec z imenom, e-pošto, sporočilom in soglasjem.
3. Nastavite prejemnika, Reply-To, potrditveno sporočilo in spam zaščito.
4. ID iz [forminator_form id="123"] vnesite v Customizer.
5. Oddajte pravi test in preverite dostavo prek SMTP.

SEO
---
Tema vsebuje title-tag, meta description, canonical, Open Graph in Organization JSON-LD.
Ko zazna Rank Math, Yoast ali AIOSEO, ne izpisuje podvojenih fallback meta oznak.

SECURITY / GO-LIVE
------------------
- Preverite vse AI-generirane trditve in kontaktne podatke.
- Uporabite HTTPS, MFA, redne varnostne kopije in posodobitve.
- Za obrazce nastavite SMTP, soglasje in Turnstile/hCaptcha/reCAPTCHA.
- Uredite politiko zasebnosti in čas hrambe oddaj.
- Odstranite neuporabljene teme in vtičnike.
`;
}

export function renderForminatorInstructions(): string {
  return `FORMINATOR / BOOKING SETUP
==========================

Tema vtičnika ne vključuje v ZIP. Namestite ga ločeno, da se lahko varno posodablja.

CONTACT FORM
1. Ustvarite Forminator obrazec: ime, e-pošta, telefon, sporočilo, soglasje.
2. Nastavite admin notification, Reply-To in potrditveno sporočilo.
3. Kopirajte številčni ID iz [forminator_form id="123"].
4. Vnesite ga v Videz > Prilagodi > Kontakt in obrazci.

BOOKING
Za niše z rezervacijami lahko izberete:
- Forminator: uporabite ločen booking Forminator ID,
- External URL: vnesite HTTPS povezavo do booking sistema,
- Shortcode: vnesite shortcode zaupanja vrednega booking vtičnika.

Pred objavo vedno oddajte resničen test, preverite SMTP in omogočite spam zaščito.
`;
}

export function renderChangelog(): string {
  return `# Changelog

## 3.0.0
- Rebuilt the mobile navigation as an opaque, full-height, keyboard-accessible menu.
- Added balanced service mosaics for one to six cards with no awkward orphan row.
- Added premium card lighting, subtle pointer tilt, richer hover states and floating micro-animations.
- Improved header depth, responsive spacing and reduced-motion behavior.

## 2.0.0
- Added automatic niche-to-conversion-template selection.
- Added five premium experiences: expert, appointment, rapid service, project showcase and local business.
- Added Forminator contact and booking integration plus external URL/shortcode booking modes.
- Matched the public demo, static export and WordPress export visual system.
- Added responsive navigation, reveal animations and accessibility safeguards.

## 1.0.0
- Initial Website Factory classic theme export.
`;
}
