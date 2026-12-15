import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://it.picabord.com',
  output: 'static',
  devToolbar: { enabled: false },
  server: { port: 4321, host: '127.0.0.1' }
});
