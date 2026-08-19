# Validacija — OPSI Registry Edition z zaprto admin prijavo in e-poštnim 2FA

## Opravljeni statični pregledi v pripravljalnem okolju

Za to različico so bili izvedeni naslednji pregledi:

1. sintaktični pregled vseh 91 `.ts` in `.tsx` datotek s TypeScript compiler API,
2. preverjanje vseh relativnih in `@/` import poti,
3. JSON parse vseh projektnih `package.json` in drugih JSON datotek,
4. YAML parse `compose.yaml` ter pregled servisov `postgres`, `db-init`, `api` in `web`,
5. pregled zaporedja SQL migracij in nove migracije `005_admin_auth.sql`,
6. pregled, da admin API nima več statičnega `ADMIN_API_KEY` mehanizma,
7. pregled, da javna registracijska pot oziroma endpoint ne obstaja,
8. pregled, da `/admin/*` in `/api/v1/admin/*` zahtevata avtentikacijo, javni `/demo/*` pa ostane ločen,
9. pregled zaščite enkratnih povabil, e-poštnih OTP izzivov, access JWT in refresh sej,
10. pregled, da drop-in paket ne vsebuje `.env`, skrivnosti, `node_modules`, `.next`, `dist`, baze ali OPSI CSV-ja,
11. preverjanje ZIP integritete in overlay postopka nad izvorno OPSI v2 različico.

## Pregledani varnostni mehanizmi

- ni javne registracije; prvi račun nastane z infrastrukturnim bootstrap ukazom,
- drugega administratorja lahko povabi samo prijavljeni administrator,
- gesla se shranjujejo kot `scrypt` hash z naključno soljo,
- obvezno je najmanj 14-mestno geslo in največ 128 znakov,
- neobstoječi uporabnik sproži primerljivo lažno `scrypt` delo,
- napačna e-pošta, geslo, zaklenjen ali neaktiven račun vrnejo generično prijavno napako,
- začasen zaklep po več napačnih geslih,
- obvezen 8-mestni e-poštni OTP z rokom, omejitvijo poskusov in omejitvijo ponovnih pošiljanj,
- ponovno pošiljanje rotira kodo in challenge token ter razveljavi prejšnjo kodo,
- aktivacijski, challenge in refresh tokeni se v bazi ne shranjujejo v čisti obliki,
- kratek podpisan access JWT z omejenimi `issuer`, `audience`, algoritmom in tipom tokena,
- vztrajna server-side seja v PostgreSQL-u se preveri ob vsaki zaščiteni API zahtevi,
- refresh token se rotira in vključuje zaznavo napačne oziroma ponovno uporabljene različice,
- access in refresh token sta samo v `HttpOnly`, `SameSite=Strict` piškotkih; v javnem HTTPS načinu tudi `Secure` in z `__Host-` predpono,
- sprememba gesla prekliče vse druge seje,
- onemogočenje uporabnika takoj prekliče njegove aktivne seje,
- lastnega in zadnjega aktivnega administratorja ni mogoče onemogočiti,
- občutljivi auth/admin API odgovori imajo `Cache-Control: no-store`,
- prijava, 2FA, refresh, aktivacija in povabila imajo rate limiting,
- Next.js admin layout vedno izvede avtoritativno `/auth/me` preverjanje; Proxy je samo zgodnja preusmeritev in osvežitev seje,
- varnostne HTTP glave, `Referrer-Policy: no-referrer` ter `no-store` na `/admin` in `/auth`,
- produkcijska konfiguracija zavrne javni zagon brez HTTPS URL-ja, secure cookies, SMTP-ja, neodvisnih skrivnosti in izklopljenih debug povezav,
- revizijska tabela beleži pomembne prijavne in administratorske dogodke.

## Ohranjen OPSI pipeline

Obstoječi tok ostane nespremenjen:

```text
OPSI PRS CSV → streaming parser → PostgreSQL → izbor podjetij
→ klasifikacija → batch generiranje → sites.content JSONB → javni demo
```

Migracija `005_admin_auth.sql` ne spreminja ali briše tabel podjetij, demo strani, OPSI syncov ali generation jobov.

## Česa v tem okolju ni bilo mogoče izvesti

Pripravljalno okolje nima Docker daemon-a in nima dostopa do npm registra. Zato tukaj ni bilo mogoče izvesti dejanskega:

```bash
npm install
npm run typecheck
npm run test
npm run build
docker compose up -d --build
```

To ni trditev, da so ti ukazi že uspešno zaključeni. Izvesti jih moraš lokalno po namestitvi drop-in paketa:

```powershell
npm install
npm run typecheck
npm run test
docker compose up -d --build
docker compose ps
```

## Priporočeni funkcionalni test

1. preveri, da je `db-init` zaključil z `Exited (0)`,
2. ustvari prvega administratorja z `bootstrap-admin.js`,
3. aktiviraj račun prek enkratne povezave,
4. preveri, da napačno geslo ne razkrije obstoja uporabnika,
5. preveri, da pravilno geslo vedno zahteva e-poštni OTP,
6. enkrat uporabi pravilno kodo in preveri, da je ni mogoče uporabiti ponovno,
7. v inkognito oknu odpri `/admin` in preveri preusmeritev na `/auth/login`,
8. preveri, da javni `/demo/<slug>` še vedno deluje brez prijave,
9. na `/admin/users` povabi drugega administratorja in aktiviraj njegov račun,
10. onemogoči drugega administratorja ter preveri takojšen preklic njegove seje,
11. na `/admin/account` spremeni geslo in preveri preklic drugih sej,
12. za produkcijski test konfiguriraj SMTP in preveri dejansko dostavo kode ter povabila.
