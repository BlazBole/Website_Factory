# Website Factory – WordPress theme export (drop-in)

Ta nadgradnja doda poleg obstoječega statičnega izvoza še **pravi namestljiv WordPress theme ZIP**.
Tema uporablja isti `sites.content` JSON, isto izbrano barvno temo in isti vizualni jezik kot demo stran, doda pa produkcijsko kontaktno sekcijo, urejanje vsebine v WordPress Customizerju, Forminator integracijo in osnovni SEO fallback.

## 1. Pred namestitvijo

V rootu projekta preveri stanje:

```powershell
git status
npm run typecheck
npm run test
```

Ustavi stack, vendar ne briši Docker volume-a:

```powershell
docker compose down
```

Ne uporabljaj:

```powershell
docker compose down -v
```

## 2. Razširi drop-in ZIP

Vsebino `website-factory-wordpress-theme-export-drop-in.zip` razširi neposredno čez root projekta:

```text
C:\Users\blazb\Documents\LocalProjects\website-factory-mvp
```

Potrdi prepis obstoječe datoteke:

```text
apps/web/app/admin/sites/[id]/page.tsx
```

Nove datoteke se dodajo pod:

```text
apps/web/app/admin/sites/[id]/wordpress-export/
apps/web/lib/wordpress-theme/
apps/web/lib/wordpress-theme-export.ts
apps/web/lib/wordpress-theme-export.test.ts
```

## 3. Namesti in preveri

```powershell
npm install
npm run typecheck
npm run test
```

Nato ponovno zgradi Docker:

```powershell
docker compose up -d --build
```

Preveri:

```powershell
docker compose ps
```

Pričakovano:

```text
postgres   healthy
api        healthy
web        up
```

Ta nadgradnja ne potrebuje nove migracije in ne spreminja `.env`.

## 4. Izvoz WordPress teme

1. Odpri `http://localhost:3000/admin/sites`.
2. Odpri demo stran podjetja.
3. Preglej vsebino in jo označi kot `PUBLISHED`.
4. V sekciji **WordPress tema** po želji vnesi:
   - ime teme;
   - številčni ID že ustvarjenega Forminator obrazca.
5. Klikni **Prenesi WordPress theme ZIP**.

Dobljeni ZIP vsebuje eno pravilno zgornjo mapo teme, na primer:

```text
wf-racunovodstvo-primer.zip
└── wf-racunovodstvo-primer/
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
    ├── README.txt
    └── FORMINATOR-SETUP.txt
```

## 5. Namestitev na WordPress

V WordPress administraciji:

```text
Videz → Teme → Dodaj novo temo → Naloži temo
```

Naloži generirani ZIP, klikni **Namesti** in nato **Aktiviraj**.

Vsebino lahko stranka ureja pod:

```text
Videz → Prilagodi → Website Factory – vsebina
```

Ureja lahko:

- naziv, naslov, telefon in e-pošto;
- logotip in barvno različico;
- navigacijo in hero sekcijo;
- do 6 storitev;
- do 6 prednosti;
- predstavitev;
- do 6 FAQ vprašanj;
- kontaktno vsebino in Forminator ID;
- osnovni SEO naslov, opis in nogo.

## 6. Forminator

Tema Forminatorja namenoma ne zapakira v ZIP. Vtičnik namesti in posodabljaj ločeno.

1. Namesti in aktiviraj Forminator.
2. Ustvari kontaktni obrazec.
3. Dodaj najmanj ime, e-pošto, sporočilo in soglasje z zasebnostjo.
4. Nastavi prejemnika obvestila, Reply-To, potrditveno sporočilo in anti-spam zaščito.
5. Iz shortcoda, na primer `[forminator_form id="123"]`, kopiraj `123`.
6. Vnesi ID pod:

```text
Videz → Prilagodi → Website Factory – vsebina → Kontakt in Forminator
```

7. Oddaj pravi testni obrazec in preveri prejem e-pošte.

Če Forminator ali ID še ni nastavljen, tema obiskovalcu pokaže varen kontaktni fallback z e-pošto in telefonom, administratorju pa navodilo za nastavitev.

## 7. Pred produkcijo

- preveri vse generirane trditve in kontaktne podatke;
- nastavi HTTPS;
- uporabi PHP 8.3 ali novejši, kjer je na voljo;
- nastavi SMTP in testiraj Forminator obvestila;
- omogoči Turnstile, hCaptcha ali reCAPTCHA;
- dodaj politiko zasebnosti in obvezno soglasje v obrazcu;
- posodabljaj WordPress, Forminator in druge vtičnike;
- nastavi avtomatske varnostne kopije;
- prvi izvoz vsake nove različice preizkusi na staging WordPressu.

## 8. Posodobitev že nameščene teme

Exporter ohranja stabilno mapo teme `wf-<site-slug>`. Če ponovno izvoziš isti site in v WordPressu zamenjaš obstoječo temo z novejšim ZIP-om, WordPress Customizer vrednosti ostanejo shranjene v bazi in še naprej preglasijo generirane privzete vrednosti.
