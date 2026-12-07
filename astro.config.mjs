import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';

export default defineConfig({
  integrations: [tailwind({ applyBaseStyles: false })],
  output: 'static',
  image: {
    // Optimize images on build
    service: { entrypoint: 'astro/assets/services/sharp' },
    defaultFormat: 'webp',
  },
});
