import JSZip from 'jszip';
import { NextResponse, type NextRequest } from 'next/server';
import { ApiError, getSiteData } from '@/lib/api';
import {
  bookingModeValues,
  buildWordPressThemeExport,
  type BookingMode,
} from '@/lib/wordpress-theme-export';

export const dynamic = 'force-dynamic';

// JSZip and Buffer require the Node.js runtime.
export const runtime = 'nodejs';

type Context = { params: Promise<{ id: string }> };


function parseBookingMode(value: string | null): BookingMode | null {
  if (value == null || value.trim() === '') return null;
  return bookingModeValues.includes(value as BookingMode) ? (value as BookingMode) : null;
}

function parseOptionalUrl(value: string | null): string | null {
  if (value == null || value.trim() === '') return null;
  try {
    const url = new URL(value.trim());
    return ['http:', 'https:'].includes(url.protocol) ? url.toString() : null;
  } catch {
    return null;
  }
}

function parseForminatorId(value: string | null): number | null {
  if (value == null || value.trim() === '') return null;
  if (!/^\d+$/.test(value.trim())) return Number.NaN;
  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed) || parsed < 0 || parsed > 2_147_483_647) return Number.NaN;
  return parsed;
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
        { message: 'WordPress tema je dovoljena šele, ko je stran v adminu označena kot PUBLISHED.' },
        { status: 409 },
      );
    }

    const forminatorFormId = parseForminatorId(request.nextUrl.searchParams.get('forminatorId'));
    if (forminatorFormId !== null && Number.isNaN(forminatorFormId)) {
      return NextResponse.json({ message: 'Forminator ID mora biti nenegativno celo število.' }, { status: 400 });
    }

    const bookingModeRaw = request.nextUrl.searchParams.get('bookingMode');
    const bookingMode = parseBookingMode(bookingModeRaw);
    if (bookingModeRaw && !bookingMode) {
      return NextResponse.json({ message: 'Neveljaven način rezervacije.' }, { status: 400 });
    }

    const bookingForminatorId = parseForminatorId(request.nextUrl.searchParams.get('bookingForminatorId'));
    if (bookingForminatorId !== null && Number.isNaN(bookingForminatorId)) {
      return NextResponse.json({ message: 'Booking Forminator ID mora biti nenegativno celo število.' }, { status: 400 });
    }

    const bookingUrlRaw = request.nextUrl.searchParams.get('bookingUrl');
    const bookingUrl = parseOptionalUrl(bookingUrlRaw);
    if (bookingUrlRaw?.trim() && !bookingUrl) {
      return NextResponse.json({ message: 'Booking URL mora biti veljaven HTTP ali HTTPS naslov.' }, { status: 400 });
    }

    const themeName = request.nextUrl.searchParams.get('themeName');
    const bookingShortcode = request.nextUrl.searchParams.get('bookingShortcode');
    const exported = buildWordPressThemeExport(data, {
      themeName,
      forminatorFormId,
      bookingMode,
      bookingForminatorId,
      bookingUrl,
      bookingShortcode,
    });

    const zip = new JSZip();
    const root = zip.folder(exported.themeSlug);
    if (!root) throw new Error('WordPress ZIP mape ni bilo mogoče ustvariti.');

    for (const file of exported.files) {
      if (typeof file.content === 'string') {
        root.file(file.path, file.content);
      } else {
        root.file(file.path, file.content);
      }
    }

    const archive = await zip.generateAsync({
      type: 'uint8array',
      compression: 'DEFLATE',
      compressionOptions: { level: 9 },
      platform: 'UNIX',
    });

    // NextResponse expects a Web API BodyInit. Copying to a plain ArrayBuffer
    // avoids the ArrayBufferLike generic mismatch produced by Uint8Array.
    const archiveBody = new ArrayBuffer(archive.byteLength);
    new Uint8Array(archiveBody).set(archive);

    return new NextResponse(archiveBody, {
      status: 200,
      headers: {
        'content-type': 'application/zip',
        'content-disposition': `attachment; filename="${exported.zipFileName}"`,
        'cache-control': 'private, no-store, max-age=0',
        'x-content-type-options': 'nosniff',
      },
    });
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      return NextResponse.json({ message: 'Stran ni najdena.' }, { status: 404 });
    }
    throw error;
  }
}
