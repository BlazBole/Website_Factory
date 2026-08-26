import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { WebsiteDemo } from '@/components/demo/website-demo';
import { getPublicSiteData } from '@/lib/api';

export const dynamic = 'force-dynamic';

const loadSite = cache((slug: string) => getPublicSiteData(slug));

type Params = Promise<{ slug: string }>;
type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const data = await loadSite(slug);
  const content = data?.site.content;

  if (!data || !content) {
    return { title: 'Demo stran ni najdena', robots: { index: false, follow: false } };
  }

  return {
    title: content.seo.title,
    description: content.seo.description,
    robots: {
      index: false,
      follow: false,
      googleBot: { index: false, follow: false, noimageindex: true },
    },
  };
}

export default async function DemoSitePage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  const { slug } = await params;
  const query = await searchParams;
  const data = await loadSite(slug);
  if (!data || !data.site.content) notFound();

  const exportMode = Array.isArray(query.wf_export) ? query.wf_export[0] : query.wf_export;
  const productionExport = exportMode === 'production';

  return <WebsiteDemo data={data} demo={!productionExport} />;
}
