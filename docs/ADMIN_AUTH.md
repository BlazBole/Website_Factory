# Zaprta administracija: e-pošta, geslo in obvezni e-poštni 2FA

## Cilj

Administracija nima javne registracije. Javni del ostane omejen na demo strani:

```text
JAVNO
/demo/*
/api/v1/public/*
/auth/login
/auth/verify
/auth/invite
/auth/activate

ZAŠČITENO
/admin/*
/api/v1/admin/*
/api/v1/auth/me
/api/v1/auth/sessions
/api/v1/auth/change-password
```

Prvi administrator se ustvari z infrastrukturnim bootstrap ukazom. Po aktivaciji lahko prijavljeni administrator v `/admin/users` povabi drugega. Vsak račun ima isto vlogo `ADMIN`; javnega endpointa za registracijo ni.

## Prijavni tok

```text
e-pošta + geslo
       ↓
preverjanje scrypt hasha
       ↓
8-mestna enkratna koda po e-pošti
       ↓
preverjanje kode, roka in števila poskusov
       ↓
server-side seja v PostgreSQL
       ↓
kratek access JWT + rotacijski refresh token
       ↓
HttpOnly / SameSite=Strict cookies v Next.js BFF
       ↓
/admin
```

JWT in refresh token nista dostopna JavaScriptu v brskalniku in se ne shranjujeta v `localStorage`. Brskalnik ju hrani kot `HttpOnly` piškotka, strežniški Next.js BFF pa access JWT posreduje API-ju kot `Authorization: Bearer ...`. API pri vsaki zaščiteni zahtevi dodatno preveri še sejo v PostgreSQL-u.

## Kaj se shranjuje v bazi

```text
admin_users
admin_invitations
admin_login_challenges
admin_sessions
admin_audit_events
```

- geslo: samo scrypt hash z naključno soljo,
- aktivacijski token: samo SHA-256 hash naključne skrivnosti,
- 2FA koda: samo HMAC hash, ne čista koda,
- refresh token: samo hash trenutne rotacijske različice,
- access JWT: se ne shranjuje; je kratkoživ in podpisan,
- seja: obstaja v PostgreSQL in jo je mogoče takoj preklicati.

## Varnostni mehanizmi

- najmanj 14 znakov za geslo in največ 128,
- zavrnitev nekaterih pogostih in iz e-pošte izpeljanih gesel,
- konstantno-časovno preverjanje gesel in tokenov,
- lažno scrypt delo pri neobstoječem uporabniku za zmanjšanje razlik v odzivnem času,
- generično sporočilo pri napačni e-pošti, geslu ali zaklenjenem računu,
- začasen zaklep po več napačnih geslih,
- obvezna 8-mestna enkratna koda,
- omejen rok, število poskusov in število ponovnih pošiljanj kode,
- rotacija kode in challenge tokena ob ponovnem pošiljanju,
- enkratna aktivacijska povabila z rokom,
- kratkoživ access JWT,
- refresh rotacija in zaznava ponovne uporabe,
- vsaka admin API zahteva preveri tudi aktivno server-side sejo in status uporabnika,
- takojšen preklic sej ob onemogočenju računa,
- sprememba gesla prekliče vse druge seje,
- prepoved onemogočenja lastnega računa in zadnjega aktivnega administratorja,
- rate limiting na prijavi, 2FA, refreshu in povabilih,
- varnostne HTTP glave in `no-store` za `/admin` ter `/auth`,
- revizijski dogodki za prijave, zavrnitve, povabila, spremembe statusov in preklice sej.

## Prvi administrator

Po uspešnem build-u:

```powershell
docker compose exec api node apps/api/dist/bootstrap-admin.js --email "blaz@example.com" --name "Blaž"
```

V lokalnem `MAIL_MODE=console` bootstrap ukaz neposredno izpiše aktivacijski URL. Odpri ta URL, nastavi geslo in se prijavi. Pri vsaki prijavi se 2FA koda v lokalnem načinu izpiše v:

```powershell
docker compose logs -f api
```

Ko obstaja aktiven administrator, bootstrap brez dodatne zastavice zavrne ustvarjanje novega računa. Druge uporabnike dodajaj v `/admin/users`.

Za nujno obnovo, ko ni mogoče uporabiti nobenega obstoječega admin računa, lahko oseba z dostopom do strežnika uporabi:

```powershell
docker compose exec api node apps/api/dist/bootstrap-admin.js --email "recovery@example.com" --name "Recovery Admin" --allow-additional
```

To je infrastrukturni recovery postopek, ne javna registracija.

## Dodajanje drugega administratorja

1. Prijavi se kot prvi administrator.
2. Odpri `/admin/users`.
3. Vnesi ime in e-pošto.
4. Sistem ustvari uporabnika s statusom `PENDING` in enkratno aktivacijsko povezavo.
5. Povabljeni prek povezave nastavi geslo.
6. Po aktivaciji se prijavlja z geslom in obvezno kodo iz svoje e-pošte.

Administrator lahko:

- ponovno pošlje še neuporabljeno povabilo,
- odstrani še neaktiviran račun,
- omogoči ali onemogoči aktiviran račun,
- prekliče vse seje drugega administratorja.

## Lokalna e-pošta

Privzeto:

```dotenv
MAIL_MODE=console
AUTH_DEBUG_LINKS=true
```

Kode in povezave se ne pošiljajo po internetu, ampak se izpisujejo v API log. To je primerno samo za lokalni razvoj.

## SMTP za javno namestitev

Primer za ponudnika na portu 587 s STARTTLS:

```dotenv
AUTH_PUBLIC_URL=https://example.si
WEB_ORIGIN=https://example.si
AUTH_COOKIE_SECURE=true
AUTH_DEBUG_LINKS=false
MAIL_MODE=smtp
SMTP_HOST=smtp.example.si
SMTP_PORT=587
SMTP_SECURE=false
SMTP_REQUIRE_TLS=true
SMTP_USER=...
SMTP_PASSWORD=...
SMTP_FROM_EMAIL=admin@example.si
SMTP_FROM_NAME=Website Factory
SWAGGER_ENABLED=false
```

Za SMTPS na portu 465 običajno uporabi:

```dotenv
SMTP_PORT=465
SMTP_SECURE=true
```

API se pri javnem `AUTH_PUBLIC_URL` namenoma ne zažene, če ni HTTPS, secure cookies, SMTP načina, treh neodvisnih skrivnosti ali če so vključene debug povezave.

## Skrivnosti

Ustvari tri različne vrednosti. Ukaz poženi trikrat:

```powershell
node -e "console.log(require('node:crypto').randomBytes(48).toString('base64url'))"
```

V `.env` jih shrani kot:

```dotenv
AUTH_JWT_SECRET=...
AUTH_OTP_SECRET=...
AUTH_REFRESH_SECRET=...
```

`.env` ne sme v Git. Menjava JWT skrivnosti takoj razveljavi vse access tokene; menjava refresh skrivnosti razveljavi vse refresh tokene; menjava OTP skrivnosti razveljavi vse odprte 2FA izzive.

## Piškotki in HTTPS

Lokalno se uporabljajo:

```text
wf_access
wf_refresh
wf_challenge
wf_invitation
```

Ko je `AUTH_COOKIE_SECURE=true`, sistem uporabi `__Host-` imena, `Secure`, `HttpOnly`, `SameSite=Strict` in `Path=/`. Za javno namestitev je zato obvezen HTTPS reverse proxy.

## Operativne opombe

- API in PostgreSQL sta v Compose privzeto vezana na `127.0.0.1`; ne objavljaj ju neposredno v internet.
- Tudi web je privzeto vezan na `127.0.0.1`; na strežniku ga objavi prek HTTPS reverse proxyja.
- Reverse proxy mora prepisati oziroma pravilno upravljati `X-Forwarded-For` in `X-Forwarded-Proto`.
- Rate limiter je za ta enoprocesni MVP v pomnilniku. Pred horizontalnim skaliranjem ga prestavi v skupno shrambo.
- E-poštni 2FA je občutno boljši od samega gesla, vendar je varnost druge stopnje odvisna tudi od varnosti e-poštnega predala. Za strožji sistem je prihodnja nadgradnja WebAuthn/passkeys ali TOTP.
- Backup baze vsebuje hashe gesel in sej ter revizijske podatke; zaščiti ga kot občutljivo datoteko.
