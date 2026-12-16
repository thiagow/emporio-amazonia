// Antes de cada build (e ao abrir o dev), traz o catálogo do Supabase para dentro do projeto:
// src/data/catalogo.gerado.json + fotos em src/assets/produtos/ (as duas pastas ficam fora do git).
// Assim o Astro continua otimizando as fotos como imagens locais e o site segue 100% estático.
import { mkdir, readdir, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { montarCatalogo } from './unidades.mjs';

export async function sincronizar({ url, key, raiz, log = console }) {
  if (!url || !key) {
    throw new Error('Catálogo: defina PUBLIC_SUPABASE_URL e PUBLIC_SUPABASE_ANON_KEY (arquivo .env local ou variáveis do Netlify).');
  }
  const h = { apikey: key, Authorization: `Bearer ${key}` };
  const ler = async (tabela, select) => {
    const r = await fetch(`${url}/rest/v1/${tabela}?select=${select}`, { headers: h });
    if (!r.ok) throw new Error(`Catálogo: o Supabase recusou a leitura de ${tabela} (${r.status}). ${await r.text()}`);
    return r.json();
  };
  let cats, prods, vars;
  try {
    [cats, prods, vars] = await Promise.all([
      ler('categorias', 'id,slug,nome,ordem'),
      ler('produtos', 'id,slug,nome,categoria_id,fato,uso,foto_path,foto_alt,unidade_medida,passo,quantidade_max,preco_referencia,ordem'),
      ler('variantes', 'produto_id,rotulo,preco,ordem'),
    ]);
  } catch (e) {
    throw new Error(`Catálogo: não foi possível ler o Supabase em ${url}. ${e.message}`);
  }
  const cat = montarCatalogo(cats, prods, vars, (p) => p);
  if (cat.semFoto.length) log.warn?.(`Catálogo: publicados sem foto, fora do site: ${cat.semFoto.join(', ')}`);
  if (!cat.produtos.length) throw new Error('Catálogo: nenhum produto publicado com foto. O build parou para não publicar um site vazio.');

  const pastaFotos = join(raiz, 'src/assets/produtos');
  await mkdir(pastaFotos, { recursive: true });
  const usadas = new Set(cat.produtos.map((p) => p.foto));
  for (const f of await readdir(pastaFotos)) if (!usadas.has(f)) await rm(join(pastaFotos, f));
  await Promise.all(cat.produtos.map(async (p) => {
    const r = await fetch(`${url}/storage/v1/object/public/produtos/${encodeURIComponent(p.foto)}`);
    if (!r.ok) throw new Error(`Catálogo: foto de ${p.slug} (${p.foto}) não encontrada no Storage (${r.status}).`);
    await writeFile(join(pastaFotos, p.foto), Buffer.from(await r.arrayBuffer()));
  }));
  await writeFile(join(raiz, 'src/data/catalogo.gerado.json'), JSON.stringify({ categorias: cat.categorias, produtos: cat.produtos }, null, 2));
  log.info?.(`Catálogo: ${cat.produtos.length} produtos em ${cat.categorias.length} categorias vindos do Supabase.`);
  return cat;
}
