import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { sincronizar } from './src/lib/sincronizar.mjs';

const negocio = JSON.parse(readFileSync(new URL('./src/data/negocio.json', import.meta.url), 'utf8'));
const raiz = fileURLToPath(new URL('.', import.meta.url));

// Traz produtos e fotos do Supabase antes de o Astro ler os arquivos (build e dev).
const catalogo = {
  name: 'catalogo-supabase',
  hooks: {
    'astro:config:setup': async ({ logger }) => {
      // .env local no dev; no Netlify as variáveis vêm do painel do site.
      if (existsSync(new URL('./.env', import.meta.url))) process.loadEnvFile(fileURLToPath(new URL('./.env', import.meta.url)));
      const env = process.env;
      await sincronizar({ url: env.PUBLIC_SUPABASE_URL, key: env.PUBLIC_SUPABASE_ANON_KEY, raiz, log: logger });
    },
  },
};

export default defineConfig({
  site: negocio.url || 'https://exemplo.com.br',
  integrations: [catalogo, sitemap({ filter: (page) => !page.includes('/admin') })],
  build: { format: 'directory' },
  compressHTML: true,
  // three é importado sob demanda pela prateleira; sem isto o Vite do dev o descobre tarde, reotimiza e a cena cai na lista (504 Outdated Optimize Dep).
  vite: { optimizeDeps: { include: ['three'] } },
});
