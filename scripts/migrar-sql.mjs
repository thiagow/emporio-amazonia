// Uso único: gera o SQL que leva src/data/produtos.json (catálogo antigo) para o Supabase.
// node scripts/migrar-sql.mjs <caminho do produtos.json> > migracao.sql
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';

const arq = process.argv[2];
const d = JSON.parse(readFileSync(arq, 'utf8'));
const fotos = join(dirname(arq), '..', 'assets', 'produtos');
const q = (s) => (s === null || s === undefined ? 'null' : `'${String(s).replace(/'/g, "''")}'`);
const out = ['begin;'];
for (const c of d.categorias) out.push(`insert into public.categorias (slug, nome, ordem) values (${q(c.id)}, ${q(c.nome)}, ${c.ordem});`);
const ordem = {};
for (const p of d.produtos) {
  ordem[p.categoria] = (ordem[p.categoria] ?? 0) + 1;
  const temFoto = existsSync(join(fotos, p.foto));
  const peso = !!p.granel;
  out.push(`insert into public.produtos (slug, nome, categoria_id, fato, uso, foto_path, foto_alt, unidade_medida, passo, quantidade_max, publicado, ordem)
  select ${q(p.slug)}, ${q(p.nome)}, id, ${q(p.fato)}, ${q(p.uso ?? '')}, ${temFoto ? q(p.foto) : 'null'}, ${q(p.nome)}, ${q(peso ? 'peso' : 'unidade')}, ${peso ? 100 : 'null'}, ${peso ? 5000 : 'null'}, ${p.publicado}, ${ordem[p.categoria]} from public.categorias where slug = ${q(p.categoria)};`);
  (p.variantes ?? []).forEach((v, i) => out.push(`insert into public.variantes (produto_id, rotulo, preco, ordem) select id, ${q(v.rotulo)}, ${v.preco ?? 'null'}, ${i + 1} from public.produtos where slug = ${q(p.slug)};`));
}
out.push('commit;');
console.log(out.join('\n'));
