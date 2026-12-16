// JSON-LD do negócio (schema.org). A nota do Google NÃO entra: o Google não aceita avaliação
// autoatribuída em LocalBusiness e pode tratar como spam estruturado.
const DIAS = { Mo: 'Monday', Tu: 'Tuesday', We: 'Wednesday', Th: 'Thursday', Fr: 'Friday', Sa: 'Saturday', Su: 'Sunday' };
const limpar = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== null && v !== ''));

export function jsonLdNegocio(n, { tipo = 'LocalBusiness' } = {}) {
  if (!n?.nome) return null;
  const e = n.endereco ?? {};
  return limpar({
    '@context': 'https://schema.org',
    '@type': tipo,
    name: n.nome,
    description: n.descricao,
    url: n.url,
    telephone: n.telefone,
    email: n.email,
    image: n.imagem,
    address: e.rua || e.cidade
      ? limpar({ '@type': 'PostalAddress', streetAddress: e.rua, addressLocality: e.cidade, addressRegion: e.uf, postalCode: e.cep, addressCountry: 'BR' })
      : undefined,
    openingHoursSpecification: n.horarios?.length
      ? n.horarios.map((h) => ({ '@type': 'OpeningHoursSpecification', dayOfWeek: h.dias.map((d) => `https://schema.org/${DIAS[d]}`), opens: h.abre, closes: h.fecha }))
      : undefined,
    sameAs: n.redes?.length ? n.redes : undefined,
  });
}

// FAQPage (schema.org) a partir das mesmas perguntas exibidas na página. Só texto; itens incompletos saem.
export function jsonLdFaq(itens) {
  const validos = (itens ?? []).filter((i) => i?.pergunta?.trim() && i?.resposta?.trim());
  if (!validos.length) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: validos.map((i) => ({
      '@type': 'Question',
      name: i.pergunta.trim(),
      acceptedAnswer: { '@type': 'Answer', text: i.resposta.trim().replace(/\s*\n\s*/g, ' ') },
    })),
  };
}
