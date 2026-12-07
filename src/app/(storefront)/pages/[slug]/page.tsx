import { connection } from 'next/server';
import { Suspense } from 'react';
import { CmsPage, cmsMetadata } from '@/features/home/cms-page';

export async function generateMetadata({ params }: PageProps<'/pages/[slug]'>) {
  await connection();
  return cmsMetadata((await params).slug);
}

async function Content({ params }: PageProps<'/pages/[slug]'>) {
  await connection();
  return <CmsPage slug={(await params).slug} />;
}

export default function Page(props: PageProps<'/pages/[slug]'>) {
  return (
    <Suspense fallback={<div className="mx-auto h-96 max-w-3xl animate-pulse px-4 py-12" />}>
      <Content {...props} />
    </Suspense>
  );
}
