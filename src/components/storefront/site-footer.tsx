import Link from 'next/link';
import Image from 'next/image';
import { getLayout } from '@/lib/api/server';
import { NewsletterForm } from './newsletter-form';

export async function SiteFooter() {
  const { settings: s, menus } = await getLayout();
  const columns = [
    { title: 'Help', items: menus['footer-help'] ?? [] },
    { title: 'Company', items: menus['footer-company'] ?? [] },
  ];
  const siteName = s['general.siteName'] || 'Dawatut Sunnah';
  return (
    <footer className="bg-[#0B2B20] text-[#E9E4D8]">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-4">
        <div className="space-y-4 md:col-span-2">
          <Link href="/" className="inline-flex items-center gap-3" aria-label={`${siteName} home`}>
            <div className="relative size-11 shrink-0 overflow-hidden rounded-xl border border-white/15 bg-white shadow-sm">
              <Image src={s['general.logoUrl'] || '/logo.png'} alt={siteName} fill sizes="44px" className="object-contain p-0.5" priority unoptimized />
            </div>
            <div>
              <span className="block font-serif text-2xl font-bold leading-none tracking-tight text-white">
                {siteName}
              </span>
              <span className="mt-1 block text-[10px] font-medium uppercase tracking-[0.2em] text-[#D8B467]">
                Modest Fashion &amp; Lifestyle
              </span>
            </div>
          </Link>
          <p className="max-w-sm text-sm leading-relaxed text-white/75">{s['footer.about']}</p>
          <div className="max-w-sm pt-2">
            <NewsletterForm compact dark />
          </div>
        </div>
        {columns.map((col) => (
          <div key={col.title} className="space-y-3.5">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#D8B467]">{col.title}</p>
            <ul className="space-y-2.5 text-sm text-white/75">
              {col.items.map((i) => (
                <li key={i.id}>
                  <Link href={i.url} className="transition hover:text-white">
                    {i.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-6 text-xs text-white/65 sm:px-6 md:flex-row md:items-center md:justify-between">
          <p>
            © {new Date().getFullYear()} {siteName}. All rights reserved.
          </p>
          <div className="flex flex-wrap gap-5">
            {s['contact.phone'] && (
              <a href={`tel:${s['contact.phone']}`} className="transition hover:text-white">
                {s['contact.phone']}
              </a>
            )}
            {s['contact.email'] && (
              <a href={`mailto:${s['contact.email']}`} className="transition hover:text-white">
                {s['contact.email']}
              </a>
            )}
            {s['social.links'].map((l) => (
              <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer" className="capitalize transition hover:text-white">
                {l.platform}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
