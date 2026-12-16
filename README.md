# Empório Amazônia: catálogo

Site em Astro com catálogo e pedido pelo WhatsApp. Os produtos vêm do Supabase no build e são cadastrados no painel `/admin`.

```
npm install
cp .env.example .env   # preencher PUBLIC_SUPABASE_URL e PUBLIC_SUPABASE_ANON_KEY
npm run dev
npm run build
npm test
```

Configuração do painel, do Netlify e do Supabase: [PAINEL.md](PAINEL.md). Decisões do painel: `docs/`. Estudo, brief e jornada do site: `estudo.md`, `brief.md`, `jornada.md`.
