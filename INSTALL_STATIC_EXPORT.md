# Website Factory — Static Production Export drop-in

Ta paket doda produkcijski HTML/CSS/JS export obstoječemu Website Factory projektu.

## Kaj naredi

- demo ostane Next.js/TSX in se še vedno prikazuje iz PostgreSQL `sites.content` JSON-a;
- `PUBLISHED` stran lahko v adminu izvoziš kot samostojen ZIP;
- export uporablja isti content, isto temo in isti vizualni template kot demo;
- produkcijski ZIP ne potrebuje Node.js, Next.js, Dockerja ali PostgreSQL-a;
- dodani so `robots.txt`, `.htaccess`, `site.json`, deployment navodila in ob vneseni domeni `sitemap.xml` + canonical URL;
- nepreverjene (`GENERATED`) strani ni mogoče izvoziti kot production paket.

## Namestitev

1. V rootu projekta preveri, da je Git čist oziroma naredi commit trenutnega stanja:

```powershell
git status
```

2. Ustavi Docker:

```powershell
docker compose down
```

Ne uporabljaj `-v`.

3. Vsebino tega ZIP-a razširi neposredno čez root projekta `website-factory-mvp` in potrdi prepis datotek.

4. Ker je dodan `jszip`, osveži dependencyje:

```powershell
npm install
```

5. Preveri projekt:

```powershell
npm run typecheck
npm run test
```

6. Zgradi in zaženi Docker:

```powershell
docker compose up -d --build
```

7. Odpri:

```text
http://localhost:3000/admin/sites
```

Odpri demo stran, jo preglej in označi kot `PUBLISHED`. Nato se na detail strani pojavi blok **Produkcijski paket**. Vpiši končno domeno stranke (npr. `https://www.podjetje.si`) in klikni **Prenesi production ZIP**.

## Kaj dobiš v production ZIP-u

```text
index.html
assets/
  styles.css
  site.js
robots.txt
sitemap.xml       (če je bila vnesena domena)
.htaccess
site.json
DEPLOY.txt
```

## Hosting

ZIP razpakiraš v document root strankine domene, npr. `public_html/`. Za produkcijski paket Node.js ni potreben.

Če ima stranka "WordPress hosting", lahko paket uporabiš samo, če hosting omogoča navaden document root in statična stran nadomesti WordPress. Ta export **ni WordPress tema** in se ne nalaga v `Appearance > Themes`. Za pravo WP temo je potreben ločen WordPress adapter.

## CLI (opcijsko)

```powershell
npm run export:static -- studio-bilanca --approved --zip --domain=https://www.studio-bilanca.si
```
