import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import JSZip from 'jszip';
import { publicSiteSchema, type SiteListItem } from '@website-factory/contracts';
import { buildStaticExport } from '../apps/web/lib/static-site-export';

function option(name: string): string | undefined {
  const prefix = `--${name}=`;
  return process.argv.find((argument) => argument.startsWith(prefix))?.slice(prefix.length);
}

const positional = process.argv.slice(2).filter((argument) => !argument.startsWith('--'));
const slug = positional[0];
const approved = process.argv.includes('--approved');
const makeZip = process.argv.includes('--zip');
const apiBaseUrl = option('api') ?? process.env.API_BASE_URL ?? 'http://localhost:4000';
const domain = option('domain');

if (!slug) {
  console.error(
    'Usage: npm run export:static -- <slug> [--approved] [--zip] [--domain=https://example.si] [--out=exports/name] [--api=http://localhost:4000]',
  );
  process.exit(1);
}

const outputDirectory = path.resolve(option('out') ?? path.join('exports', slug));
const response = await fetch(`${apiBaseUrl}/api/v1/public/sites/${encodeURIComponent(slug)}`);
if (!response.ok) throw new Error(`Could not load public site ${slug}: ${response.status} ${await response.text()}`);

const publicSite = publicSiteSchema.parse(await response.json());
if (approved && publicSite.site.status !== 'PUBLISHED') {
  throw new Error('Approved export requires the site to be PUBLISHED in the admin first.');
}

const data = publicSite as unknown as SiteListItem;
const files = buildStaticExport(data, { production: approved, canonicalUrl: domain });
await mkdir(outputDirectory, { recursive: true });
for (const file of files) {
  const filePath = path.join(outputDirectory, file.path);
  await mkdir(path.dirname(filePath), { recursive: true });
  await writeFile(filePath, file.content, 'utf8');
}

if (makeZip) {
  const zip = new JSZip();
  for (const file of files) zip.file(file.path, file.content);
  const buffer = await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE', compressionOptions: { level: 9 } });
  await writeFile(`${outputDirectory}.zip`, buffer);
  console.log(`ZIP created at ${outputDirectory}.zip`);
}

console.log(`Static site exported to ${outputDirectory}`);
console.log(approved ? 'Production mode: demo disclaimer/noindex removed.' : 'Demo mode: noindex and disclaimer remain enabled.');
