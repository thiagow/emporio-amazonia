// Fonte única da prateleira, do índice, dos corredores e do JSON-LD: o Supabase, trazido antes do build
// para src/data/catalogo.gerado.json e src/assets/produtos/ (ver src/lib/sincronizar.mjs e astro.config.mjs).
import type { ImageMetadata } from 'astro';
import dados from '../data/catalogo.gerado.json';
export { reais } from './unidades.mjs';

export type Unidade = 'unidade' | 'peso' | 'volume';
export interface Variante { rotulo: string; preco: number | null }
export interface Produto {
  slug: string; nome: string; categoria: string; fato: string; uso: string; foto: string; fotoAlt: string;
  unidade: Unidade; passo: number; maximo: number; precoReferencia: number | null; variantes: Variante[];
}
export interface Categoria { id: string; nome: string; ordem: number }

const fotos = import.meta.glob<{ default: ImageMetadata }>('../assets/produtos/*', { eager: true });

export function fotoDe(p: Produto): ImageMetadata {
  const f = fotos[`../assets/produtos/${p.foto}`];
  if (!f) throw new Error(`Foto ausente para ${p.slug}: src/assets/produtos/${p.foto}`);
  return f.default;
}

// O sincronizador já descarta o que não está publicado ou não tem foto.
export const produtos: Produto[] = (dados.produtos as Produto[]).filter((p) => fotos[`../assets/produtos/${p.foto}`]);

export const categorias: (Categoria & { produtos: Produto[] })[] = (dados.categorias as Categoria[])
  .map((c) => ({ ...c, produtos: produtos.filter((p) => p.categoria === c.id) }))
  .filter((c) => c.produtos.length > 0);
