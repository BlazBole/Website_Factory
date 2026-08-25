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

    const domain = request.nextUrl.searchParams.get('domain');
    const files = buildStaticExport(data, {
      production: true,
      canonicalUrl: domain,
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
        'Content-Type': 'application/zip',
        'Content-Disposition': `attachment; filename="${fileName}"`,
        'Cache-Control': 'private, no-store',
      },
    });

  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      return NextResponse.json({ message: 'Stran ni najdena.' }, { status: 404 });
    }
    throw error;
  }
}
