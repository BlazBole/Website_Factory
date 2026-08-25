# Drop-in: WordPress theme export

This drop-in adds a second production output beside the existing static HTML export.

## Install

From the project root:

```powershell
docker compose down
```

Extract the ZIP over the project root and allow file replacement. Then run:

```powershell
npm install
npm run typecheck
npm run test
docker compose up -d --build
```

No database migration and no `.env` changes are required. The existing `jszip` dependency from the static-export module is reused.

## Use

```text
Admin > Demo strani > open a PUBLISHED site > WordPress tema
```

Download the generated theme ZIP and upload it in WordPress:

```text
Appearance > Themes > Add New Theme > Upload Theme
```

Then follow the generated theme's `README.txt` and `FORMINATOR-SETUP.txt`.

See `docs/WORDPRESS_THEME_EXPORT.md` for architecture and security details.
