import Link from 'next/link';
import { homeFaqs } from '@/config/seo';

/**
 * Genuine "about the shop" copy & FAQs at the end of the home page.
 * Provides the homepage's semantic <h1>, internal links to active categories,
 * and visible FAQ answers matching the FAQPage structured data.
 */
export function SeoIntro() {
  return (
    <section aria-labelledby="about-shop" className="border-t border-border/70 bg-secondary/45">
      <div className="mx-auto max-w-6xl space-y-8 px-4 py-14 text-sm leading-relaxed text-muted-foreground sm:px-6">
        <div className="mx-auto max-w-4xl space-y-3 text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#0F3D2E]">About Dawatut Sunnah</p>
          <h1 id="about-shop" className="font-serif text-2xl font-semibold tracking-tight text-[#0F3D2E] sm:text-3xl">
            Dawatut Sunnah — Online Muslim Shop &amp; Women’s Floral Dress in Bangladesh
          </h1>
          <p>
            <strong className="font-medium text-foreground">Dawatut Sunnah</strong> (Dawatussunnah) is a trusted online{' '}
            <strong className="font-medium text-foreground">Muslim shop</strong> in Bangladesh dedicated to modest fashion
            and everyday comfort. Explore our signature{' '}
            <Link href="/category/floral-dress" className="font-medium text-[#0F3D2E] underline decoration-[#0F3D2E]/40 underline-offset-4 hover:decoration-[#0F3D2E]">
              women’s floral dress
            </Link>{' '}
            collection alongside{' '}
            <Link href="/category/abaya" className="text-[#0F3D2E] underline decoration-[#0F3D2E]/35 underline-offset-4 hover:decoration-[#0F3D2E]">
              women’s modest wear
            </Link>
            ,{' '}
            <Link href="/category/rtw-collection" className="text-[#0F3D2E] underline decoration-[#0F3D2E]/35 underline-offset-4 hover:decoration-[#0F3D2E]">
              RTW tunics
            </Link>
            ,{' '}
            <Link href="/category/shawls" className="text-[#0F3D2E] underline decoration-[#0F3D2E]/35 underline-offset-4 hover:decoration-[#0F3D2E]">
              hijab and shawls
            </Link>
            , borka and abayas — or browse our latest{' '}
            <Link href="/new-arrivals" className="text-[#0F3D2E] underline decoration-[#0F3D2E]/35 underline-offset-4 hover:decoration-[#0F3D2E]">
              new arrivals
            </Link>{' '}
            and{' '}
            <Link href="/offers" className="text-[#0F3D2E] underline decoration-[#0F3D2E]/35 underline-offset-4 hover:decoration-[#0F3D2E]">
              special offers
            </Link>{' '}
            in the{' '}
            <Link href="/shop" className="text-[#0F3D2E] underline decoration-[#0F3D2E]/35 underline-offset-4 hover:decoration-[#0F3D2E]">
              full shop
            </Link>
            .
          </p>
          <p lang="bn" className="text-foreground/80">
            দাওয়াতুস সুন্নাহ (দাওয়াতুত সুন্নাহ) — বাংলাদেশের বিশ্বস্ত অনলাইন মুসলিম শপ। এখানে পাবেন আধুনিক ও আরামদায়ক
            মেয়েদের ফ্লোরাল ড্রেস, পর্দার পোশাক, বোরকা, আবায়া, কুর্তি, হিজাব ও শাল। সারা বাংলাদেশে ক্যাশ অন ডেলিভারি।
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          {homeFaqs.map((f) => (
            <div key={f.q} className="space-y-1.5 rounded-2xl border border-border/70 bg-card p-5 shadow-xs">
              <h2 className="text-xs font-semibold tracking-wide text-[#0F3D2E]">{f.q}</h2>
              <p className="text-xs leading-relaxed text-muted-foreground">{f.a}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
