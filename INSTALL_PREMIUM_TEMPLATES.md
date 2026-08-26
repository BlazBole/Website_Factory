# Drop-in installation: premium niche templates

This overlay upgrades Website Factory with automatic conversion templates, three visual themes, a shared premium demo/static renderer, and matching WordPress-theme exports.

## Before installation

Run from the project root:

```powershell
git status
docker compose down
```

Do **not** use `docker compose down -v`; the `-v` flag would remove the PostgreSQL volume.

## Install

Extract the drop-in ZIP directly into the root of `website-factory-mvp` and allow it to overwrite existing files.

The overlay does not contain `.env`, `package-lock.json`, `node_modules`, `.next`, or PostgreSQL data.

Then run:

```powershell
npm install
npm run typecheck
npm run test
docker compose up -d --build
docker compose ps
```

`db-init` applies:

```text
database/migrations/006_template_experiences.sql
```

It only expands the generation-job theme constraint to accept `auto`. Existing companies, sites, admins, OPSI data, and generated content remain in the database.

## First functional test

1. Open `http://localhost:3000/admin/companies`.
2. Select one accounting, hairdresser, electrician, construction, and hospitality company.
3. Use `Brez AI (predloga)` and `Samodejno glede na nišo`.
4. Start the generation job.
5. Open each generated demo and verify that the experiences differ.
6. Publish one appointment site and download its WordPress theme.
7. Install the theme in a disposable WordPress instance and configure Forminator or another booking integration.

## Automatic mapping examples

```text
accounting   → expert           → slate
hairdresser  → appointment      → warm
electrician  → rapid_service    → slate
construction → project_showcase → warm
hospitality  → local_business   → warm
health       → appointment      → emerald
landscaping  → project_showcase → emerald
```

You can always override the visual theme in the generation form. The experience remains tied to the niche because it represents the customer journey rather than only a color palette.

See `docs/TEMPLATE_EXPERIENCES.md` for architecture, WordPress integration, and extension rules.
