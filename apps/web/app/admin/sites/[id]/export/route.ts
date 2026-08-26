import JSZip from 'jszip';
import { NextResponse, type NextRequest } from 'next/server';
import { ApiError, getSiteData } from '@/lib/api';
import { buildStaticExport } from '@/lib/static-site-export';

export const dynamic = 'force-dynamic';

type Context = { params: Promise<{ id: string }> };

function safeFileName(value: string): string {
  const normalized = value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
  return normalized || 'website';
}

function internalWebOrigin(): string {
  const configured = process.env.INTERNAL_WEB_ORIGIN?.trim();
  if (configured) return configured.replace(/\/+$/, '');

  const port = process.env.WEB_PORT?.trim() || '3000';
  return `http://127.0.0.1:${port}`;
}

function extractStaticBody(documentHtml: string): string {
  const match = documentHtml.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i);
  if (!match?.[1]) {
    throw new Error('Renderirana demo stran nima veljavnega <body> elementa.');
  }

  // Next.js v body doda RSC/hydration skripte. Statični paket uporablja lasten
  // assets/site.js, zato Next runtime odstranimo in ohranimo samo server-rendered HTML.
  return match[1]
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<script\b[^>]*\/>/gi, '')
    .trim();
}

async function renderProductionDemo(slug: string): Promise<string> {
  const url = new URL(`/demo/${encodeURIComponent(slug)}`, internalWebOrigin());
  url.searchParams.set('wf_export', 'production');

  const response = await fetch(url, {
    cache: 'no-store',
    headers: { 'x-website-factory-export': 'static-production' },
  });

  if (!response.ok) {
    throw new Error(`Demo render ni uspel (HTTP ${response.status}).`);
  }

  return extractStaticBody(await response.text());
}

export async function GET(request: NextRequest, { params }: Context): Promise<NextResponse> {
  const { id } = await params;

  try {
    const data = await getSiteData(id);
    if (!data.site.content) {
      return NextResponse.json({ message: 'Stran nima generirane vsebine.' }, { status: 409 });
    }
    if (data.site.status !== 'PUBLISHED') {
      return NextResponse.json(
        { message: 'Produkcijski export je dovoljen šele, ko je stran v adminu označena kot PUBLISHED.' },
        { status: 409 },
      );
    }

    const renderedHtml = await renderProductionDemo(data.site.slug);
    const domain = request.nextUrl.searchParams.get('domain');
    const files = buildStaticExport(data, {
      production: true,
      canonicalUrl: domain,
      renderedHtml,
    });

    const zip = new JSZip();
    for (const file of files) zip.file(file.path, file.content);
    const archive = await zip.generateAsync({
      type: 'uint8array',
      compression: 'DEFLATE',
      compressionOptions: { level: 9 },
      platform: 'UNIX',
    });

    const companyName = data.company.displayName ?? data.company.legalName;
    const fileName = `${safeFileName(companyName)}-production.zip`;
    const archiveBody = new ArrayBuffer(archive.byteLength);
    new Uint8Array(archiveBody).set(archive);

    return new NextResponse(archiveBody, {
      status: 200,
      headers: {
        'content-type': 'application/zip',
        'content-disposition': `attachment; filename="${fileName}"`,
        'cache-control': 'private, no-store, max-age=0',
        'x-content-type-options': 'nosniff',
      },
    });
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      return NextResponse.json({ message: 'Stran ni najdena.' }, { status: 404 });
    }

    const message = error instanceof Error ? error.message : 'Produkcijskega ZIP-a ni bilo mogoče ustvariti.';
    return NextResponse.json({ message }, { status: 500 });
  }
}
