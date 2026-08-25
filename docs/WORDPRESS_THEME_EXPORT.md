# WordPress theme export

Website Factory can turn an approved demo into an installable classic WordPress theme ZIP.

## Flow

```text
sites.content JSONB
        +
company contact data
        +
selected Website Factory palette
        ↓
WordPress theme builder
        ↓
wf-<site-slug>.zip
        ↓
WordPress > Appearance > Themes > Add New > Upload Theme
```

The ZIP contains one top-level theme folder and the standard classic-theme files:

```text
wf-company-slug/
├── style.css
├── functions.php
├── front-page.php
├── header.php
├── footer.php
├── index.php
├── page.php
├── 404.php
├── comments.php
├── theme.json
├── screenshot.png
├── assets/js/site.js
├── inc/
│   ├── site-config.php
│   ├── content.php
│   ├── setup.php
│   ├── customizer.php
│   ├── forminator.php
│   ├── seo.php
│   └── admin.php
├── README.txt
└── FORMINATOR-SETUP.txt
```

## Export

1. Open **Admin > Demo strani**.
2. Open the site.
3. Review and mark it as **PUBLISHED**.
4. In **WordPress tema**, optionally enter a theme name and an existing Forminator form ID.
5. Download the ZIP.

The export endpoint is:

```text
GET /admin/sites/:id/wordpress-export
```

Optional query parameters:

```text
themeName=<display name>
forminatorId=<positive integer>
```

The route is protected by the existing server-side admin session and refuses export for non-published sites.

## Client editing model

Generated content is embedded as safe Base64-encoded JSON in `inc/site-config.php` and decoded by PHP into defaults. Client changes are stored by WordPress as `theme_mod` values through the Customizer.

The client edits content under:

```text
Appearance > Customize > Website Factory – vsebina
```

Editable areas include:

- company name and contact data;
- palette and logo;
- navigation labels;
- hero;
- up to six services;
- up to six benefits;
- about section with three paragraphs;
- up to six FAQ items;
- contact copy and Forminator ID;
- SEO title, description and footer note.

If a newer ZIP with the **same folder slug** is uploaded, saved Customizer values continue to override generated defaults. Untouched fields can receive newer generated defaults.

## Forminator

The plugin is deliberately not bundled in the theme. Install and update it separately from WordPress.org.

1. Install and activate the current Forminator release.
2. Create a contact form.
3. Configure notification recipients, Reply-To, confirmation text, privacy consent and spam protection.
4. Copy the numeric ID from a shortcode such as `[forminator_form id="123"]`.
5. Enter `123` under **Appearance > Customize > Website Factory – vsebina > Kontakt in Forminator**.
6. Submit a real test from the public page.

Until the plugin and ID are configured, public visitors receive a safe email/phone fallback instead of a broken shortcode. Logged-in administrators receive setup guidance.

## SEO

Without a supported SEO plugin, the theme provides:

- WordPress `title-tag` support;
- generated front-page title and description;
- canonical handling without duplicating the core singular canonical;
- basic Open Graph metadata;
- conservative `Organization` JSON-LD;
- semantic page sections and responsive HTML.

When Rank Math, Yoast SEO or AIOSEO is detected, the theme does not output its fallback metadata to avoid duplicates.

## Security properties

- no user-controlled PHP is generated;
- generated data is JSON encoded, Base64 wrapped and decoded as data;
- Customizer input uses WordPress sanitizers;
- dynamic output is escaped at render time;
- the theme does not implement its own public form handler;
- Forminator owns form validation, spam protection and submission processing;
- the export route requires `PUBLISHED` status and an authenticated administrator;
- ZIP and theme folder names are normalized to safe ASCII slugs.

## Validation

Run after installation:

```powershell
npm run typecheck
npm run test
docker compose up -d --build
```

For each first production theme, also test it on a staging WordPress installation before deploying to the client domain.
