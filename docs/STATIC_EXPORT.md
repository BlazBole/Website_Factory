# Static production export

Website Factory demo remains a dynamic Next.js page backed by PostgreSQL. The production exporter turns the exact same `site.content` JSON, theme and visual structure into a standalone static website.

## Admin flow

1. Generate and review the demo.
2. In **Demo strani > site detail**, mark the site as `PUBLISHED`.
3. In **Produkcijski paket**, enter the customer's final domain (recommended).
4. Click **Prenesi production ZIP**.
5. Extract the ZIP into the domain's document root (`public_html`, `www`, or the Nginx/Apache root).
6. Point DNS to the hosting provider and enable HTTPS.

Production export intentionally refuses sites that are not `PUBLISHED`.

## ZIP contents

```text
index.html
assets/
  styles.css
  site.js
robots.txt
sitemap.xml       # only when a domain was supplied
.htaccess
site.json
DEPLOY.txt
```

The static output does not need Node.js, Next.js, PostgreSQL, Docker or Website Factory at runtime.

## WordPress hosting

A hosting plan marketed as "WordPress hosting" often still provides a normal Apache/Nginx document root. The static package can be used there when the static site replaces WordPress at that domain.

The generated ZIP is **not a WordPress theme** and must not be uploaded under *Appearance > Themes*. A WordPress theme requires PHP template files and, if customer editing inside wp-admin is desired, a dedicated WordPress CMS adapter.

## CLI

Demo export:

```bash
npm run export:static -- studio-bilanca --zip
```

Production export (requires `PUBLISHED`):

```bash
npm run export:static -- studio-bilanca --approved --zip --domain=https://www.studio-bilanca.si
```
