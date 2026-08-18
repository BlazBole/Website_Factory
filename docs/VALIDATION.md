# Validacija OPSI Registry Edition

## Opravljeni pregledi v pripravljalnem okolju

Za trenutno različico so bili izvedeni naslednji pregledi:

1. sintaktični pregled vseh 63 `.ts` in `.tsx` datotek s TypeScript compiler API,
2. JSON parse vseh projektnih `package.json` in drugih JSON datotek,
3. YAML parse `compose.yaml` ter pregled servisov `postgres`, `db-init`, `api` in `web`,
4. preverjanje 122 relativnih in `@/` import poti,
5. pregled, da koda ne vsebuje AJPES REST poverilnic ali starega `restPrsInfo` adapterja,
6. pregled, da paket ne vsebuje `.env`, API ključev, `node_modules`, `.next`, `dist` ali kopije registra,
7. pregled SQL migracij in združljivosti z morebitnimi prej izvedenimi eksperimentalnimi migracijami,
8. runtime test streaming CSV parserja na dejanski javni datoteki `opsiprs.csv`,
9. runtime test normalizacije matične številke, popolnega imena, naslova, kraja in drugih registrskih polj,
10. preverjanje ZIP overlay postopka nad originalnim MVP projektom.

## Rezultat testa dejanskega OPSI CSV

Testirana datoteka je imela:

```text
velikost:                128.011.340 bajtov
vrstice skupaj:          294.390
veljavna podjetja:       294.389
stolpci na vsaki vrstici: 12
vrstice z napačnim številom stolpcev: 0
```

Parser je datoteko prebral pretočno v majhnih, namenoma neporavnanih chunkih. Tako je bil preverjen tudi primer, ko se UTF-16 znak, narekovaj ali vrstica razdeli med dva omrežna chunka.

## Varnostni mehanizmi, preverjeni v kodi

- celoten CSV se nikoli ne naloži v RAM,
- UPSERT uporablja matično številko,
- ponovna sinhronizacija ohrani ročne kontakte, status, opombe in ročno/AI določeno nišo,
- stari OPSI zapisi se označijo kot neaktivni šele po uspešnem celotnem syncu,
- deaktivacija se ne izvede, če število vrstic ne doseže `OPSI_MIN_EXPECTED_ROWS`,
- naenkrat je dovoljena največ ena aktivna OPSI sinhronizacija,
- naenkrat je dovoljeno največ eno aktivno batch generiranje,
- batch izbor se materializira v PostgreSQL in se lahko nadaljuje po restartu API-ja,
- neomejen izbor zahteva potrditev `GENERIRAJ VSE`,
- OpenAI ni potreben za sync ali za testiranje z `mock` providerjem.

## Česa v tem okolju ni bilo mogoče izvesti

Pripravljalno okolje nima Docker daemon-a in nima nameščenih projektnih npm dependencyjev. Zato tukaj ni bilo mogoče izvesti dejanskega:

```bash
npm run typecheck
npm run test
npm run build
docker compose up -d --build
```

Te ukaze je treba izvesti lokalno po namestitvi drop-in paketa:

```powershell
npm run typecheck
npm run test
docker compose up -d --build
docker compose ps
```

Nato je priporočljiv funkcionalni test:

1. odpri `http://localhost:3000/admin/registry`,
2. zaženi OPSI sinhronizacijo,
3. počakaj na status `SUCCEEDED`,
4. odpri `http://localhost:3000/admin/companies?source=opsi_prs`,
5. označi 3–5 podjetij,
6. uporabi `mock` vsebino in klasifikacijo `rules`,
7. odpri ustvarjene demo strani,
8. šele nato testiraj majhen OpenAI batch.
