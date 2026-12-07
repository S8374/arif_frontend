import { Suspense } from 'react';
import { connection } from 'next/server';
import { CmsPage, cmsMetadata } from '@/features/home/cms-page';

export async function generateMetadata() {
  await connection();
  return cmsMetadata('about');
}

async function Content() {
  await connection();
  return <CmsPage slug="about" />;
}

export default function Page() {
  return (
    <Suspense fallback={<div className="mx-auto h-96 max-w-3xl animate-pulse px-4 py-12" />}>
      <Content />
    </Suspense>
  );
}
