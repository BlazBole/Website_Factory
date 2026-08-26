# Turbopack static export fix

Ta minimalni drop-in odpravi Next.js/Turbopack build napako:

`You're importing a component that imports react-dom/server`

## Kaj se spremeni

- `static-site-export.ts` ne uporablja več `react-dom/server`.
- Static export runtime pridobi server-rendered markup iz obstoječe Next.js demo strani.
- Interni `?wf_export=production` render uporabi isti `WebsiteDemo` TSX template, vendar brez demo opozorila in demo obrazca.
- Next.js hydration/RSC skripte se iz izvoženega body HTML odstranijo; interakcije zagotavlja obstoječi `assets/site.js`.
- `buildStaticExport` še vedno prejme samo dva argumenta: `data` in options objekt.

## Namestitev

1. Ustavi aplikacijo:
   `docker compose down`
2. Vsebino ZIP-a razširi v root `website-factory-mvp` in potrdi prepis treh datotek.
3. Zaženi:
   `npm run typecheck`
4. Nato:
   `npm run test`
5. Nato:
   `docker compose up -d --build`

Nova knjižnica ali migracija baze ni potrebna.

## Opcijsko

Če je notranji web port drugačen od 3000, lahko v `.env` dodaš:

`INTERNAL_WEB_ORIGIN=http://127.0.0.1:3000`

Pri standardnem Website Factory Docker setupu tega ni treba dodati.
