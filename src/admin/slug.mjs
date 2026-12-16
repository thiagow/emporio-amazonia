// "Castanha-do-Pará 200g" → "castanha-do-para-200g"
export const slugificar = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
  .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

/** Endereço gerado do nome, sem repetir os já usados ("nozes", "nozes-2"...). `proprio` é o endereço atual do item, que não conta como ocupado. */
export function slugUnico(nome, ocupados, proprio = null) {
  const base = slugificar(nome);
  if (!base) return '';
  const usados = new Set([...ocupados].filter((s) => s !== proprio));
  let s = base;
  for (let i = 2; usados.has(s); i++) s = `${base}-${i}`;
  return s;
}

/** Erros do formulário de produto (texto para a pessoa), vazio quando está válido. */
export function validarProduto(p) {
  const e = {};
  if (!p.nome?.trim()) e.nome = 'Informe o nome.';
  else if (!slugificar(p.nome)) e.nome = 'Use ao menos uma letra ou número no nome.';
  if (!p.categoria_id) e.categoria_id = 'Escolha a categoria.';
  if (p.unidade_medida !== 'unidade') {
    if (!(p.passo > 0)) e.passo = 'O passo precisa ser maior que zero.';
    else if (p.quantidade_max != null && (p.quantidade_max < p.passo || p.quantidade_max % p.passo !== 0)) e.quantidade_max = `O máximo precisa ser múltiplo de ${p.passo}.`;
    if (p.preco_referencia != null && p.preco_referencia < 0) e.preco_referencia = 'O preço não pode ser negativo.';
  } else {
    (p.variantes ?? []).forEach((v, i) => {
      if (!v.rotulo?.trim()) e[`variante-${i}`] = 'Informe o rótulo da opção.';
      if (v.preco != null && v.preco < 0) e[`variante-${i}`] = 'O preço não pode ser negativo.';
    });
  }
  return e;
}
