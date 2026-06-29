import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'EcoRoute',
    short_name: 'EcoRoute',
    description:
      'Compare every way across Singapore by carbon, cost and time at once.',
    start_url: '/plan',
    display: 'standalone',
    background_color: '#F0FDF4',
    theme_color: '#16A34A',
    icons: [
      {
        src: '/icon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
      },
    ],
  };
}
