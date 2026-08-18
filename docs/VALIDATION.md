# Validacija pripravljenega MVP-ja

## Opravljeni pregledi

Pri pripravi projekta so bili izvedeni naslednji pregledi:

1. sintaktični parse vseh `.ts` in `.tsx` datotek s TypeScript compiler API,
2. pregled vseh `package.json` datotek z JSON parserjem,
3. pregled `compose.yaml` z YAML parserjem,
4. preverjanje vseh relativnih in `@/` import poti,
5. strogi TypeScript pregled aplikacijske kode s pogodbenimi in zunanjimi testnimi deklaracijami,
6. runtime preverjanje funkcije `slugify`,
7. runtime preverjanje vseh štirih mock niš,
8. preverjanje omejitev dolžin pri zelo dolgih uvoženih nazivih in krajih,
9. runtime preverjanje statičnega HTML/CSS/JS izvoza,
10. preverjanje branja root `.env` prek razvojnega wrapperja,
11. preverjanje Compose odvisnosti `postgres -> db-init -> api -> web`.

## Česa v tem okolju ni bilo mogoče izvesti

Delovno okolje nima Docker daemon-a in nima dostopa do npm registra. Zato tukaj ni bilo mogoče izvesti:

```bash
npm install
npm run build
npm run test
docker compose up --build
```

Projekt je pripravljen za te ukaze, vendar naj bo prvi korak po prenosu:

```bash
cp .env.example .env
npm install
npm run typecheck
npm run test
docker compose up --build
npm run smoke
```

Po uspešnem prvem `npm install` je priporočljivo ustvarjeni `package-lock.json` dodati v Git, da bodo naslednji buildi ponovljivi.
