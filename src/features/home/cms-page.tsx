import { notFound } from 'next/navigation';
import sanitizeHtml from 'sanitize-html';
import { getPage } from '@/lib/api/server';
import { formatDate } from '@/lib/format';

/** Renders an admin-managed page. HTML is sanitised server-side before output. */
export async function CmsPage({ slug }: { slug: string }) {
  const page = await getPage(slug);
  if (!page) notFound();
  const html = sanitizeHtml(page.content, {
    allowedTags: sanitizeHtml.defaults.allowedTags.concat(['img', 'h1', 'h2']),
    allowedAttributes: { ...sanitizeHtml.defaults.allowedAttributes, img: ['src', 'alt', 'width', 'height'] },
  });
  return (
    <article className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="mb-2 text-3xl font-semibold tracking-tight">{page.title}</h1>
      <p className="mb-10 text-xs text-muted-foreground">Last updated {formatDate(page.updatedAt)}</p>
      <div
        className="space-y-4 leading-relaxed text-muted-foreground [&_a]:underline [&_h2]:mt-8 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-foreground [&_h3]:font-medium [&_h3]:text-foreground [&_li]:my-1 [&_ol]:list-decimal [&_ol]:pl-5 [&_strong]:text-foreground [&_ul]:list-disc [&_ul]:pl-5"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </article>
  );
}

export async function cmsMetadata(slug: string) {
  const page = await getPage(slug);
  return page ? { title: page.seoTitle ?? page.title, description: page.seoDescription ?? undefined, alternates: { canonical: slug === 'about' || slug === 'faq' ? `/${slug}` : `/pages/${slug}` } } : { title: 'Not found' };
}
