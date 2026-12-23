import { defineConfig } from 'astro/config';
import node from '@astrojs/node';
import preact from '@astrojs/preact';

export default defineConfig({
  integrations: [preact()],
  output: 'server',
  adapter: node({
    mode: 'standalone',
  }),
  server: {
    port: 3010,
    host: true,
  },
  vite: {
    ssr: {
      noExternal: ['@tolstoy/media-gallery-service-api'],
    },
  },
});
