// Regras de unidade de medida compartilhadas pelo build (catalogo.ts), pela etiqueta e pelo carrinho.
// unidade: quantidade em itens · peso: gramas · volume: mililitros.

const num = (n) => n.toLocaleString('pt-BR', { maximumFractionDigits: 2 });

export const reais = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

export function qtdTexto(unidade, qtd) {
  if (unidade === 'peso') return qtd >= 1000 ? `${num(qtd / 1000)} kg` : `${qtd} g`;
  if (unidade === 'volume') return qtd >= 1000 ? `${num(qtd / 1000)} L` : `${qtd} mL`;
  return String(qtd);
}

export function linhaPedido({ unidade, qtd, nome, medida }) {
  if (unidade === 'peso' || unidade === 'volume') return `• ${qtdTexto(unidade, qtd)} de ${nome}`;
  return `• ${qtd}x ${nome}${medida ? ` (${medida})` : ''}`;
}

export function precoRef(unidade, valor) {
  if (unidade === 'unidade' || valor === null || valor === undefined) return null;
  return `${reais(Number(valor))}/${unidade === 'peso' ? 'kg' : 'L'}`;
}

const MAX_PADRAO = { unidade: 99, peso: 5000, volume: 5000 };
const preco = (v) => (v === null || v === undefined ? null : Number(v));
const porOrdem = (a, b) => a.ordem - b.ordem || String(a.nome ?? a.rotulo).localeCompare(String(b.nome ?? b.rotulo), 'pt-BR');

/** Converte as linhas do banco no formato usado pelos componentes. `urlFoto(path)` dá a URL pública. */
export function montarCatalogo(categorias, produtos, variantes, urlFoto) {
  const cats = [...categorias].sort(porOrdem);
  const slugDe = new Map(cats.map((c) => [c.id, c.slug]));
  const ordemCat = new Map(cats.map((c, i) => [c.id, i]));
  const semFoto = [];
  const lista = [...produtos]
    .sort((a, b) => (ordemCat.get(a.categoria_id) ?? 0) - (ordemCat.get(b.categoria_id) ?? 0) || porOrdem(a, b))
    .filter((p) => (p.foto_path ? true : (semFoto.push(p.slug), false)))
    .map((p) => {
      const unidade = p.unidade_medida;
      const ehUnidade = unidade === 'unidade';
      return {
        slug: p.slug,
        nome: p.nome,
        categoria: slugDe.get(p.categoria_id),
        fato: p.fato ?? '',
        uso: p.uso ?? '',
        foto: urlFoto(p.foto_path),
        fotoAlt: p.foto_alt?.trim() || p.nome,
        unidade,
        passo: ehUnidade ? 1 : p.passo,
        maximo: ehUnidade ? MAX_PADRAO.unidade : (p.quantidade_max ?? MAX_PADRAO[unidade]),
        precoReferencia: ehUnidade ? null : preco(p.preco_referencia),
        variantes: ehUnidade
          ? variantes.filter((v) => v.produto_id === p.id).sort(porOrdem).map((v) => ({ rotulo: v.rotulo, preco: preco(v.preco) }))
          : [],
      };
    });
  return { categorias: cats.map((c) => ({ id: c.slug, nome: c.nome, ordem: c.ordem })), produtos: lista, semFoto };
}
