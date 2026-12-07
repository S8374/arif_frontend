import { siteConfig } from './site';

/**
 * Brand spellings people actually type into Google. Listing them as
 * alternate names (and in visible copy) lets Google match any variant
 * to this site.
 */
export const brandNames = {
  primary: 'Dawatut Sunnah',
  alternates: [
    'Dawatussunnah',
    'Dawatus Sunnah',
    'Dawatut Sunnah Shop',
    'Dawatut Sunnah Muslim Shop',
    'Dawatut Taqwa',
    'Dawatut Taqua',
    'Dawatuttaqwa',
    'দাওয়াতুস সুন্নাহ',
    'দাওয়াতুত সুন্নাহ',
    'দাওয়াতুত তাকওয়া',
  ],
};

export const seoKeywords = [
  ...[brandNames.primary, ...brandNames.alternates],
  // Muslim shop & Islamic store queries
  'Muslim shop',
  'Muslim shop Bangladesh',
  'online Muslim shop',
  'Muslim clothing shop',
  'Muslim fashion shop BD',
  'Islamic shop Bangladesh',
  'Islamic clothing Bangladesh',
  'Islamic lifestyle shop',
  'মুসলিম শপ',
  'ইসলামিক শপ বাংলাদেশ',
  // Women's floral dress & modest wear queries
  'women floral dress',
  "women's floral dress",
  'floral dress',
  'floral modest dress',
  'floral dress Bangladesh',
  'floral dress price in Bangladesh',
  'modest floral dress',
  'floral hijab dress',
  'women modest wear Bangladesh',
  'women porda dress',
  'porda',
  'purdah dress',
  'borka',
  'burka',
  'abaya',
  'hijab',
  'niqab',
  'khimar',
  'jilbab',
  'shawl',
  'kurti',
  'borka price in Bangladesh',
  'abaya Bangladesh',
  'hijab online shop BD',
  'Islamic dress for women',
  'মেয়েদের ফ্লোরাল ড্রেস',
  'ফ্লোরাল ড্রেস',
  'পর্দা',
  'পর্দার পোশাক',
  'বোরকা',
  'আবায়া',
  'হিজাব',
  'নিকাব',
  'খিমার',
  // Men & lifestyle
  'thobe',
  'jubba',
  'panjabi',
  'attar',
  'আতর',
  'জুব্বা',
];

export const defaultSeo = {
  title: 'Dawatut Sunnah — Online Muslim Shop & Women’s Floral Dress in Bangladesh',
  description:
    'Dawatut Sunnah (Dawatussunnah) — online Muslim shop in Bangladesh for women’s floral dress, modest wear, borka, abaya, hijab & shawls. Cash on delivery.',
};

export const homeFaqs = [
  {
    q: 'What is Dawatut Sunnah?',
    a: 'Dawatut Sunnah (also searched as Dawatussunnah) is an online Muslim shop in Bangladesh specialising in modest fashion, including women’s floral dresses, kurtis, shawls, abayas, hijabs and Islamic lifestyle essentials.',
  },
  {
    q: 'Where can I buy women’s floral dresses online in Bangladesh?',
    a: 'You can browse and order modest women’s floral dresses directly from Dawatut Sunnah at affordable prices with fast home delivery across Dhaka and all districts of Bangladesh.',
  },
  {
    q: 'Does Dawatut Sunnah offer Cash on Delivery across Bangladesh?',
    a: 'Yes, Dawatut Sunnah provides nationwide Cash on Delivery across Bangladesh, with free delivery inside Dhaka on qualifying orders.',
  },
];

/** Shared Open Graph fields; page-level openGraph replaces the root one, so pages spread this. */
export const baseOpenGraph = {
  type: 'website' as const,
  siteName: brandNames.primary,
  locale: 'en_BD',
  alternateLocale: ['bn_BD'],
  images: [{ url: '/logo.png', alt: `${brandNames.primary} — Online Muslim Shop` }],
};

/** BreadcrumbList structured data for category and product pages. */
export function breadcrumbJsonLd(items: { name: string; url: string }[]) {
  const base = siteConfig.url;
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: it.name,
      item: it.url.startsWith('http') ? it.url : `${base}${it.url}`,
    })),
  };
}

/** Organization + OnlineStore + WebSite + FAQPage structured data for the home page. */
export function homeJsonLd(opts: {
  logoUrl: string;
  sameAs: string[];
  description?: string;
  email?: string;
  phone?: string;
  address?: string;
}) {
  const url = siteConfig.url;
  const logo = opts.logoUrl.startsWith('http') ? opts.logoUrl : `${url}${opts.logoUrl}`;
  return [
    {
      '@context': 'https://schema.org',
      '@type': ['ClothingStore', 'OnlineStore'],
      '@id': `${url}/#store`,
      name: brandNames.primary,
      alternateName: brandNames.alternates,
      url,
      logo,
      image: logo,
      description: opts.description || defaultSeo.description,
      priceRange: '৳৳',
      areaServed: { '@type': 'Country', name: 'Bangladesh' },
      currenciesAccepted: 'BDT',
      paymentAccepted: 'Cash on delivery, bKash, Nagad',
      knowsAbout: ['Muslim Shop', "Women's Floral Dress", 'Modest Fashion', 'Islamic Clothing', 'Abaya', 'Borka', 'Hijab', 'Shawls'],
      ...(opts.email ? { email: opts.email } : {}),
      ...(opts.phone ? { telephone: opts.phone } : {}),
      ...(opts.address ? { address: { '@type': 'PostalAddress', streetAddress: opts.address, addressCountry: 'BD' } } : {}),
      ...(opts.sameAs.length ? { sameAs: opts.sameAs } : {}),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      '@id': `${url}/#website`,
      name: brandNames.primary,
      alternateName: brandNames.alternates,
      url,
      inLanguage: ['en', 'bn'],
      publisher: { '@id': `${url}/#store` },
      potentialAction: { '@type': 'SearchAction', target: `${url}/search?q={search_term_string}`, 'query-input': 'required name=search_term_string' },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: homeFaqs.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    },
  ];
}
