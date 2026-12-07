import type { MetadataRoute } from 'next';
import { brandNames, defaultSeo } from '@/config/seo';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: brandNames.primary,
    short_name: brandNames.primary,
    description: defaultSeo.description,
    start_url: '/',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#ffffff',
    icons: [
      { src: '/icon.png', sizes: '512x512', type: 'image/png' },
      { src: '/apple-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  };
}
