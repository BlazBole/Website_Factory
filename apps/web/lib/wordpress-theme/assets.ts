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
    background: '#f7f9fc',
    surface: '#ffffff',
    text: '#152033',
    muted: '#647087',
    accent: '#2156d9',
    accentDark: '#143d9f',
    accentSoft: '#edf3ff',
    border: '#dfe6ef',
    dark: '#111a2c',
  },
  warm: {
    background: '#fbf8f4',
    surface: '#ffffff',
    text: '#33251f',
    muted: '#76675f',
    accent: '#9b5237',
    accentDark: '#703520',
    accentSoft: '#f5e9e2',
    border: '#eadfd7',
    dark: '#2f211d',
  },
  emerald: {
    background: '#f4f9f7',
    surface: '#ffffff',
    text: '#142b25',
    muted: '#5c746d',
    accent: '#13795b',
    accentDark: '#0a5740',
    accentSoft: '#e3f4ed',
    border: '#d7e8e2',
    dark: '#102721',
  },
};

export function renderThemeStyleCss(input: {
  themeName: string;
  themeSlug: string;
  baseCss: string;
}): string {
  const header = `/*
Theme Name: ${input.themeName}
Author: Website Factory
Description: Generated classic WordPress theme with editable Website Factory content and Forminator integration.
Version: 1.0.0
Requires at least: 6.6
Requires PHP: 8.2
License: GNU General Public License v2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html
Text Domain: ${input.themeSlug}
Tags: custom-logo, one-column, accessibility-ready
*/`;

  const wordpressCss = `

/* WordPress integration -------------------------------------------------- */
html { scroll-padding-top: 24px; }
body.admin-bar { --wf-admin-bar-offset: 32px; }
.screen-reader-text {
  position: absolute !important;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
.screen-reader-text:focus {
  position: fixed !important;
  z-index: 100000;
  top: 12px;
  left: 12px;
  width: auto;
  height: auto;
  margin: 0;
  padding: 12px 16px;
  clip: auto;
  color: #fff;
  background: #111a2c;
  border-radius: 8px;
}
.demo-logo { min-width: 180px; }
.demo-logo .custom-logo-link,
.wf-logo-fallback {
  display: inline-flex;
  min-width: 0;
  align-items: center;
  gap: 11px;
  color: inherit;
  font-size: .91rem;
  font-weight: 790;
}
.demo-logo .custom-logo {
  display: block;
  width: auto;
  max-width: 240px;
  max-height: 54px;
  object-fit: contain;
}
.wf-logo-fallback > span {
  display: grid;
  width: 36px;
  height: 36px;
  place-items: center;
  flex: 0 0 auto;
  color: #fff;
  background: var(--demo-accent);
  border-radius: 11px;
}
.wf-logo-fallback strong {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.wf-menu-toggle {
  display: none;
  width: 44px;
  height: 44px;
  padding: 10px;
  border: 1px solid var(--demo-border);
  border-radius: 12px;
  background: var(--demo-surface);
  cursor: pointer;
}
.wf-menu-toggle > span[aria-hidden="true"] {
  display: block;
  width: 100%;
  height: 2px;
  margin: 5px 0;
  background: var(--demo-text);
  transition: transform 160ms ease, opacity 160ms ease;
}
.wf-menu-toggle[aria-expanded="true"] > span[aria-hidden="true"]:nth-child(2) { transform: translateY(7px) rotate(45deg); }
.wf-menu-toggle[aria-expanded="true"] > span[aria-hidden="true"]:nth-child(3) { opacity: 0; }
.wf-menu-toggle[aria-expanded="true"] > span[aria-hidden="true"]:nth-child(4) { transform: translateY(-7px) rotate(-45deg); }

/* Contact section and Forminator */
.wf-contact-section {
  padding: 104px 28px;
  color: #fff;
  background:
    radial-gradient(circle at 7% 100%, color-mix(in srgb, var(--demo-accent) 25%, transparent), transparent 34%),
    var(--demo-dark);
}
.wf-contact-grid {
  display: grid;
  max-width: 1200px;
  grid-template-columns: minmax(0, .9fr) minmax(360px, 1.1fr);
  align-items: center;
  gap: clamp(44px, 8vw, 100px);
  margin: 0 auto;
}
.wf-contact-copy h2 {
  max-width: 620px;
  margin-bottom: 18px;
  color: #fff;
  font-size: clamp(2.35rem, 5vw, 4.8rem);
  line-height: 1.02;
  letter-spacing: -.055em;
}
.wf-contact-copy > p:not(.demo-eyebrow) {
  max-width: 600px;
  color: rgba(255,255,255,.72);
  font-size: 1.05rem;
}
.wf-contact-details {
  display: grid;
  gap: 9px;
  margin-top: 34px;
}
.wf-contact-details a {
  width: fit-content;
  color: #fff;
  font-weight: 750;
  overflow-wrap: anywhere;
}
.wf-form-card {
  padding: clamp(26px, 4vw, 46px);
  color: var(--demo-text);
  background: var(--demo-surface);
  border-radius: 26px;
  box-shadow: 0 32px 90px rgba(0,0,0,.24);
}
.wf-form-fallback h3 {
  margin-bottom: 12px;
  font-size: clamp(1.6rem, 3vw, 2.35rem);
}
.wf-form-fallback > p { color: var(--demo-muted); }
.wf-admin-hint {
  margin-top: 20px;
  padding: 12px 14px;
  color: #5c4510 !important;
  background: #fff6cf;
  border: 1px solid #eadb93;
  border-radius: 10px;
  font-size: .82rem;
}
.wf-admin-hint a { text-decoration: underline; }
.wf-form-card .forminator-ui.forminator-custom-form { margin: 0 !important; }
.wf-form-card .forminator-ui .forminator-row { margin-bottom: 17px !important; }
.wf-form-card .forminator-ui .forminator-label {
  color: var(--demo-text) !important;
  font-size: 12px !important;
  font-weight: 800 !important;
}
.wf-form-card .forminator-ui .forminator-input,
.wf-form-card .forminator-ui .forminator-textarea,
.wf-form-card .forminator-ui .forminator-select2 + .forminator-select .selection .select2-selection--single[role="combobox"] {
  min-height: 48px !important;
  padding: 12px 14px !important;
  color: var(--demo-text) !important;
  background: color-mix(in srgb, var(--demo-bg) 70%, #fff) !important;
  border: 1px solid var(--demo-border) !important;
  border-radius: 11px !important;
}
.wf-form-card .forminator-ui .forminator-textarea { min-height: 130px !important; }
.wf-form-card .forminator-ui .forminator-input:focus,
.wf-form-card .forminator-ui .forminator-textarea:focus {
  border-color: var(--demo-accent) !important;
  box-shadow: 0 0 0 4px color-mix(in srgb, var(--demo-accent) 13%, transparent) !important;
}
.wf-form-card .forminator-ui .forminator-button-submit {
  min-height: 52px !important;
  padding: 13px 22px !important;
  color: #fff !important;
  background: var(--demo-accent) !important;
  border: 0 !important;
  border-radius: 999px !important;
  font-size: .88rem !important;
  font-weight: 800 !important;
  box-shadow: 0 14px 30px color-mix(in srgb, var(--demo-accent) 26%, transparent) !important;
}
.wf-form-card .forminator-ui .forminator-button-submit:hover { background: var(--demo-accent-dark) !important; }
.wf-form-card .forminator-ui .forminator-error-message,
.wf-form-card .forminator-ui .forminator-description { font-size: 12px !important; }

/* WordPress content pages */
.wf-content-page { min-height: 62vh; }
.wf-content-card {
  max-width: 840px;
  margin: 0 auto;
  padding: clamp(28px, 5vw, 58px);
  background: var(--demo-surface);
  border: 1px solid var(--demo-border);
  border-radius: 24px;
  box-shadow: 0 20px 60px rgba(20,32,52,.06);
}
.wf-content-card h1 { font-size: clamp(2.3rem, 5vw, 4.8rem); }
.entry-content { color: var(--demo-muted); line-height: 1.75; }
.entry-content > * { max-width: 100%; }
.entry-content a { color: var(--demo-accent); text-decoration: underline; }
.entry-content img { height: auto; max-width: 100%; border-radius: 16px; }
.wf-comments { max-width: 840px; margin: 40px auto 0; }
.wf-footer-meta { display: grid; justify-items: end; gap: 6px; }
.wf-footer-meta a { color: var(--demo-muted); font-size: .8rem; }

@media (max-width: 900px) {
  .wf-menu-toggle { display: block; margin-left: auto; }
  .demo-header { position: relative; }
  .demo-header nav {
    position: absolute;
    z-index: 50;
    top: calc(100% - 4px);
    right: 18px;
    left: 18px;
    display: none;
    align-items: stretch;
    flex-direction: column;
    gap: 4px;
    padding: 14px;
    background: var(--demo-surface);
    border: 1px solid var(--demo-border);
    border-radius: 16px;
    box-shadow: 0 22px 60px rgba(20,32,52,.14);
  }
  .demo-header nav.is-open { display: flex; }
  .demo-header nav a,
  .demo-header nav a:not(.demo-nav-cta) { display: block; padding: 11px 12px; }
  .demo-nav-cta { text-align: center; }
  .wf-contact-grid { grid-template-columns: 1fr; }
}
@media (max-width: 700px) {
  body.admin-bar { --wf-admin-bar-offset: 46px; }
  .wf-contact-section { padding: 76px 18px; }
  .wf-form-card { padding: 24px 18px; border-radius: 20px; }
  .wf-footer-meta { justify-items: start; }
  .demo-footer { align-items: flex-start; flex-direction: column; gap: 16px; }
  .demo-footer p { text-align: left; }
  .wf-form-card .forminator-ui .forminator-button-submit { width: 100% !important; }
}
@media (prefers-reduced-motion: reduce) {
  html { scroll-behavior: auto; }
  *, *::before, *::after { scroll-behavior: auto !important; transition-duration: .01ms !important; animation-duration: .01ms !important; }
}
`;

  return `${header}\n\n${input.baseCss.trim()}\n${wordpressCss.trim()}\n`;
}

export function renderThemeJavaScript(): string {
  return `(() => {
  'use strict';

  const menuButton = document.querySelector('.wf-menu-toggle');
  const navigation = document.querySelector('#wf-primary-navigation');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const closeMenu = () => {
    if (!menuButton || !navigation) return;
    menuButton.setAttribute('aria-expanded', 'false');
    navigation.classList.remove('is-open');
    const label = menuButton.querySelector('.screen-reader-text');
    if (label) label.textContent = 'Odpri meni';
  };

  menuButton?.addEventListener('click', () => {
    if (!navigation) return;
    const open = menuButton.getAttribute('aria-expanded') !== 'true';
    menuButton.setAttribute('aria-expanded', String(open));
    navigation.classList.toggle('is-open', open);
    const label = menuButton.querySelector('.screen-reader-text');
    if (label) label.textContent = open ? 'Zapri meni' : 'Odpri meni';
  });

  navigation?.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));
  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeMenu();
  });
  window.addEventListener('resize', () => {
    if (window.innerWidth > 900) closeMenu();
  }, { passive: true });

  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (event) => {
      const targetSelector = link.getAttribute('href');
      if (!targetSelector || targetSelector === '#') return;
      const target = document.querySelector(targetSelector);
      if (!target) return;
      event.preventDefault();
      target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
      history.replaceState(null, '', targetSelector);
    });
  });
})();
`;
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
        layout: { contentSize: '840px', wideSize: '1200px' },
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
}): string {
  return `WEBSITE FACTORY WORDPRESS THEME
===================================

Theme: ${input.themeName}
Company: ${input.companyName}
Folder/Text domain: ${input.themeSlug}
Generated: ${input.generatedAt}

INSTALLATION
------------
1. WordPress > Videz > Teme > Dodaj novo temo > Naloži temo.
2. Upload the ZIP generated by Website Factory and activate it.
3. Open Videz > Website Factory for the setup checklist.
4. Edit text under Videz > Prilagodi > Website Factory – vsebina.
5. Set a logo under Videz > Prilagodi > Identiteta spletišča.

FORMINATOR CONTACT FORM
-----------------------
1. Install and activate the latest Forminator plugin from WordPress.org.
2. Create a contact form with at least name, email, message and privacy consent.
3. Configure the recipient email, sender/reply-to, success message and spam protection.
4. Copy the numeric ID from a shortcode such as [forminator_form id="123"].
5. Open Videz > Prilagodi > Website Factory – vsebina > Kontakt in Forminator.
6. Enter 123 as the Forminator ID and publish the Customizer changes.
7. Submit a real test and verify delivery before publishing the site.

SEO
---
The theme provides title-tag support, semantic sections, a basic meta description,
canonical URL, Open Graph metadata and conservative Organization JSON-LD. If Rank Math,
Yoast SEO or AIOSEO is active, the theme avoids outputting duplicate basic metadata.

CONTENT UPDATES
---------------
Generated values are defaults stored inside inc/site-config.php. WordPress Customizer
changes are saved as theme mods and override these defaults. If you upload a newer ZIP
with the same theme folder, client edits remain in the WordPress database.

SECURITY / GO-LIVE CHECKLIST
----------------------------
- Keep WordPress, Forminator and all other plugins updated.
- Use PHP 8.3+ where available, HTTPS, strong administrator passwords, MFA and regular off-site backups.
- Configure SMTP and test Forminator notifications.
- Enable Turnstile, hCaptcha or reCAPTCHA and add a privacy-consent field.
- Set the WordPress Privacy Policy page.
- Delete unused themes/plugins and do not edit this generated theme in the browser editor.
- Review every generated claim, service and contact detail before publishing.
`;
}

export function renderForminatorInstructions(): string {
  return `FORMINATOR SETUP
================

This theme is Forminator-ready but does not bundle or auto-install the plugin.
That separation keeps plugin updates and form submission security under WordPress control.

Recommended form fields:
- Name (required)
- Email (required)
- Phone (optional)
- Message (required)
- Privacy consent checkbox (required)
- Cloudflare Turnstile, hCaptcha or reCAPTCHA

After creating the form, copy the numeric ID from the generated shortcode:
[forminator_form id="123"]

Then set 123 in:
Videz > Prilagodi > Website Factory – vsebina > Kontakt in Forminator

Also configure:
- Admin notification recipient
- Reply-To using the visitor email field
- Submission confirmation message
- SMTP and deliverability
- Data retention and privacy settings
- A real end-to-end test from the public page
`;
}

export function renderChangelog(): string {
  return `# Changelog

## 1.0.0
- Generated from the approved Website Factory demo content.
- Added editable Customizer content for all main sections.
- Added Forminator-ready contact section and setup guidance.
- Added basic SEO fallback and Organization structured data.
- Added responsive navigation, custom logo support and accessibility helpers.
`;
}
