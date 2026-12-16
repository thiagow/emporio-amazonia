// Lógica do painel: login, produtos, categorias e publicação. Tudo passa pelas regras de acesso (RLS) do banco.
import { createClient, type Session } from '@supabase/supabase-js';
import { slugificar, slugUnico, validarProduto } from './slug.mjs';
import { checarArquivo, reduzir } from './foto';
import { reais, qtdTexto } from '../lib/unidades.mjs';

type Unidade = 'unidade' | 'peso' | 'volume';
type Categoria = { id: string; slug: string; nome: string; ordem: number; atualizado_em: string };
type Variante = { id?: string; rotulo: string; preco: number | null; ordem: number };
type Produto = {
  id: string; slug: string; nome: string; categoria_id: string; fato: string; uso: string; foto_path: string | null; foto_alt: string;
  unidade_medida: Unidade; passo: number | null; quantidade_max: number | null; preco_referencia: number | null;
  publicado: boolean; ordem: number; atualizado_em: string; variantes: Variante[];
};

const URL_SB = import.meta.env.PUBLIC_SUPABASE_URL as string;
const CHAVE = import.meta.env.PUBLIC_SUPABASE_ANON_KEY as string;
const sb = createClient(URL_SB, CHAVE);
const APAGOU = 'amazonia-admin:apagou';

const $ = <T extends Element = HTMLElement>(s: string, raiz: ParentNode = document) => raiz.querySelector<T>(s)!;
const $$ = <T extends Element = HTMLElement>(s: string, raiz: ParentNode = document) => [...raiz.querySelectorAll<T>(s)];
const urlFoto = (path: string) => sb.storage.from('produtos').getPublicUrl(path).data.publicUrl;
const num = (v: FormDataEntryValue | null) => (v === null || String(v).trim() === '' ? null : Number(v));

let categorias: Categoria[] = [];
let produtos: Produto[] = [];
let ultimaPublicacao: string | null = null;

// ---------- telas e avisos ----------
function tela(nome: string) { $$('[data-tela]').forEach((el) => (el.hidden = el.dataset.tela !== nome)); }
let tAviso = 0;
function aviso(texto: string, erro = false) {
  const el = $('[data-aviso]');
  el.textContent = texto; el.classList.toggle('is-erro', erro); el.hidden = false;
  clearTimeout(tAviso); tAviso = window.setTimeout(() => (el.hidden = true), erro ? 8000 : 4000);
}
function mensagemDeErro(e: unknown): string {
  const m = (e as { message?: string })?.message ?? String(e);
  if (/JWT|session|token/i.test(m)) return 'Sua sessão expirou. Entre de novo.';
  if (/duplicate key.*slug/i.test(m)) return 'Já existe um item com esse nome. Tente salvar de novo.';
  if (/violates foreign key|still referenced/i.test(m)) return 'Esta categoria tem produtos. Mova ou apague os produtos antes.';
  if (/Failed to fetch|NetworkError/i.test(m)) return 'Sem conexão com o servidor. Confira a internet e tente de novo.';
  if (/row-level security|permission/i.test(m)) return 'Seu login não tem permissão para esta ação.';
  return m;
}
async function sessaoValida(e: unknown) {
  if (/JWT|session|token/i.test((e as Error)?.message ?? '')) { await sb.auth.signOut(); tela('login'); return false; }
  return true;
}

// ---------- login ----------
async function aoEntrar(sessao: Session | null) {
  if (!sessao) return tela('login');
  const { data, error } = await sb.from('admins').select('user_id').eq('user_id', sessao.user.id).maybeSingle();
  if (error || !data) return tela('sem-acesso');
  tela('app');
  await carregar();
}

$<HTMLFormElement>('[data-form-login]').addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = new FormData(e.currentTarget as HTMLFormElement);
  const erro = $('[data-erro-login]');
  erro.hidden = true;
  const { data, error } = await sb.auth.signInWithPassword({ email: String(f.get('email')).trim(), password: String(f.get('senha')) });
  if (error) { erro.textContent = /invalid/i.test(error.message) ? 'E-mail ou senha incorretos.' : mensagemDeErro(error); erro.hidden = false; return; }
  await aoEntrar(data.session);
});

$('[data-esqueci]').addEventListener('click', async () => {
  const email = $<HTMLInputElement>('[data-form-login] [name=email]').value.trim();
  const erro = $('[data-erro-login]');
  if (!email) { erro.textContent = 'Digite seu e-mail acima e clique de novo.'; erro.hidden = false; return; }
  const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: `${location.origin}/admin/` });
  erro.textContent = error ? mensagemDeErro(error) : 'Se o e-mail estiver cadastrado, você vai receber um link para criar uma nova senha.';
  erro.hidden = false;
});

$<HTMLFormElement>('[data-form-senha]').addEventListener('submit', async (e) => {
  e.preventDefault();
  const senha = String(new FormData(e.currentTarget as HTMLFormElement).get('senha'));
  const erro = $('[data-erro-senha]');
  if (senha.length < 8) { erro.textContent = 'Use ao menos 8 caracteres.'; erro.hidden = false; return; }
  const { error } = await sb.auth.updateUser({ password: senha });
  if (error) { erro.textContent = mensagemDeErro(error); erro.hidden = false; return; }
  await aoEntrar((await sb.auth.getSession()).data.session);
});

$$('[data-sair]').forEach((b) => b.addEventListener('click', async () => { await sb.auth.signOut(); tela('login'); }));

sb.auth.onAuthStateChange((evento) => { if (evento === 'PASSWORD_RECOVERY') tela('nova-senha'); });

// ---------- dados ----------
async function carregar() {
  const [c, p, u] = await Promise.all([
    sb.from('categorias').select('*').order('ordem'),
    sb.from('produtos').select('*, variantes(id, rotulo, preco, ordem)').order('ordem'),
    sb.from('publicacoes').select('pedido_em').eq('status', 'enviado').order('pedido_em', { ascending: false }).limit(1),
  ]);
  const erro = c.error ?? p.error ?? u.error;
  if (erro) { if (await sessaoValida(erro)) aviso(mensagemDeErro(erro), true); return; }
  categorias = c.data as Categoria[];
  produtos = (p.data as Produto[]).map((x) => ({ ...x, variantes: [...x.variantes].sort((a, b) => a.ordem - b.ordem) }));
  ultimaPublicacao = u.data?.[0]?.pedido_em ?? null;
  desenharFiltro(); desenharProdutos(); desenharCategorias(); desenharPendente();
}

function desenharPendente() {
  const desde = ultimaPublicacao ? Date.parse(ultimaPublicacao) : 0;
  let n = [...produtos, ...categorias].filter((x) => Date.parse(x.atualizado_em) > desde).length;
  try { n += Number(localStorage.getItem(APAGOU) || 0); } catch { /* sem armazenamento local */ }
  const quando = ultimaPublicacao ? new Date(ultimaPublicacao).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) : 'nunca';
  $('[data-pendente]').textContent = n ? `${n} ${n === 1 ? 'alteração não publicada' : 'alterações não publicadas'}` : `Site em dia · última publicação ${quando}`;
}

const nomeCat = (id: string) => categorias.find((c) => c.id === id)?.nome ?? '—';
function resumoPreco(p: Produto) {
  if (p.unidade_medida !== 'unidade') {
    const base = `A granel, de ${qtdTexto(p.unidade_medida, p.passo ?? 0)} em ${qtdTexto(p.unidade_medida, p.passo ?? 0)}`;
    return p.preco_referencia === null ? `${base} · preço a consultar` : `${base} · ${reais(Number(p.preco_referencia))}/${p.unidade_medida === 'peso' ? 'kg' : 'L'}`;
  }
  if (!p.variantes.length) return 'Sem opções · preço a consultar';
  return p.variantes.map((v) => `${v.rotulo}${v.preco === null ? '' : ` ${reais(Number(v.preco))}`}`).join(' · ');
}

function desenharFiltro() {
  const sel = $<HTMLSelectElement>('[data-filtro]');
  const atual = sel.value;
  sel.replaceChildren(new Option('Todas as categorias', ''), ...categorias.map((c) => new Option(c.nome, c.id)));
  sel.value = categorias.some((c) => c.id === atual) ? atual : '';
  $<HTMLSelectElement>('[data-form-produto] [name=categoria_id]').replaceChildren(...categorias.map((c) => new Option(c.nome, c.id)));
}

function desenharProdutos() {
  const busca = slugificar($<HTMLInputElement>('[data-busca]').value);
  const cat = $<HTMLSelectElement>('[data-filtro]').value;
  const ordemCat = new Map(categorias.map((c, i) => [c.id, i]));
  const lista = produtos
    .filter((p) => (!cat || p.categoria_id === cat) && (!busca || slugificar(p.nome).includes(busca)))
    .sort((a, b) => (ordemCat.get(a.categoria_id)! - ordemCat.get(b.categoria_id)!) || a.ordem - b.ordem);
  const ul = $('[data-lista-produtos]');
  if (!lista.length) { ul.innerHTML = '<li class="item__meta">Nenhum produto encontrado.</li>'; return; }
  ul.replaceChildren(...lista.map((p) => {
    const li = document.createElement('li');
    li.className = 'item';
    li.innerHTML = `${p.foto_path ? '<img alt="" loading="lazy" />' : '<span class="sem-foto">sem foto</span>'}
      <div><p class="item__nome"></p><p class="item__meta"></p><p class="item__meta" data-preco></p></div>
      <div class="item__acoes"><span class="selo"></span>
        <button type="button" class="ico" data-subir aria-label="Subir">↑</button>
        <button type="button" class="ico" data-descer aria-label="Descer">↓</button>
        <button type="button" class="btn" data-editar>Editar</button></div>`;
    if (p.foto_path) li.querySelector('img')!.src = urlFoto(p.foto_path);
    li.querySelector('.item__nome')!.textContent = p.nome;
    li.querySelector('.item__meta')!.textContent = nomeCat(p.categoria_id);
    li.querySelector('[data-preco]')!.textContent = resumoPreco(p);
    const selo = li.querySelector('.selo')!;
    if (p.publicado && !p.foto_path) { selo.textContent = 'Publicado sem foto: fora do site'; selo.classList.add('selo--alerta'); }
    else if (p.publicado) { selo.textContent = 'Publicado'; selo.classList.add('selo--ok'); }
    else selo.textContent = 'Rascunho';
    li.querySelector('[data-editar]')!.addEventListener('click', () => abrirProduto(p));
    li.querySelector('[data-subir]')!.addEventListener('click', () => mover(p, -1));
    li.querySelector('[data-descer]')!.addEventListener('click', () => mover(p, 1));
    return li;
  }));
}
$('[data-busca]').addEventListener('input', desenharProdutos);
$('[data-filtro]').addEventListener('change', desenharProdutos);

// Reordena dentro da categoria trocando a posição com o vizinho e regravando as ordens 1..n.
async function mover(p: Produto, delta: number) {
  const irmaos = produtos.filter((x) => x.categoria_id === p.categoria_id).sort((a, b) => a.ordem - b.ordem);
  const i = irmaos.indexOf(p), j = i + delta;
  if (j < 0 || j >= irmaos.length) return;
  [irmaos[i], irmaos[j]] = [irmaos[j], irmaos[i]];
  const mudados = irmaos.map((x, k) => ({ x, ordem: k + 1 })).filter(({ x, ordem }) => x.ordem !== ordem);
  const r = await Promise.all(mudados.map(({ x, ordem }) => sb.from('produtos').update({ ordem }).eq('id', x.id)));
  const erro = r.find((x) => x.error)?.error;
  if (erro && (await sessaoValida(erro))) aviso(mensagemDeErro(erro), true);
  await carregar();
}

// ---------- formulário de produto ----------
const dlg = $<HTMLDialogElement>('[data-dlg-produto]');
const form = $<HTMLFormElement>('[data-form-produto]');
const campo = <T extends HTMLElement = HTMLInputElement>(n: string) => form.querySelector<T>(`[name="${n}"]`)!;
let editando: Produto | null = null;
let fotoNova: File | null = null;

function linhaVariante(v: Partial<Variante> = {}) {
  const li = document.createElement('li');
  li.className = 'variante';
  li.innerHTML = `<input data-v-rotulo placeholder="Rótulo (ex.: 200 g)" aria-label="Rótulo da opção" />
    <input data-v-preco type="number" min="0" step="0.01" placeholder="Preço (R$)" aria-label="Preço da opção" />
    <button type="button" class="ico" data-v-rm aria-label="Remover opção">×</button><small class="erro" data-erro-v></small>`;
  $<HTMLInputElement>('[data-v-rotulo]', li).value = v.rotulo ?? '';
  $<HTMLInputElement>('[data-v-preco]', li).value = v.preco === null || v.preco === undefined ? '' : String(v.preco);
  $('[data-v-rm]', li).addEventListener('click', () => li.remove());
  $('[data-variantes]').append(li);
}
$('[data-add-variante]').addEventListener('click', () => linhaVariante());

function trocarUnidade() {
  const u = campo<HTMLSelectElement>('unidade_medida').value as Unidade;
  $('[data-bloco="unidade"]').hidden = u !== 'unidade';
  $('[data-bloco="granel"]').hidden = u === 'unidade';
  $$('[data-un]', form).forEach((s) => (s.textContent = u === 'volume' ? 'mL' : 'g'));
  $('[data-un-preco]').textContent = u === 'volume' ? 'litro' : 'kg';
  if (u !== 'unidade' && !campo('passo').value) { campo('passo').value = u === 'volume' ? '50' : '100'; campo('quantidade_max').value = '5000'; }
}
campo('unidade_medida').addEventListener('change', trocarUnidade);

const previa = $<HTMLImageElement>('[data-foto-previa]');
$<HTMLInputElement>('[data-foto]').addEventListener('change', (e) => {
  const f = (e.currentTarget as HTMLInputElement).files?.[0] ?? null;
  const erro = $('[data-erro="foto"]', form);
  erro.textContent = f ? checarArquivo(f) ?? '' : '';
  fotoNova = f && !erro.textContent ? f : null;
  if (fotoNova) { previa.src = URL.createObjectURL(fotoNova); previa.hidden = false; }
});

function abrirProduto(p: Produto | null) {
  editando = p;
  form.reset(); fotoNova = null;
  $$('.erro', form).forEach((el) => { el.textContent = ''; });
  $('[data-erro-form]').hidden = true;
  $('[data-dlg-titulo]').textContent = p ? `Editar ${p.nome}` : 'Novo produto';
  $('[data-apagar]').hidden = !p;
  $('[data-variantes]').replaceChildren();
  campo('nome').value = p?.nome ?? '';
  campo<HTMLSelectElement>('categoria_id').value = p?.categoria_id ?? ($<HTMLSelectElement>('[data-filtro]').value || categorias[0]?.id || '');
  campo<HTMLSelectElement>('unidade_medida').value = p?.unidade_medida ?? 'unidade';
  campo('fato').value = p?.fato ?? '';
  campo<HTMLTextAreaElement>('uso').value = p?.uso ?? '';
  campo('passo').value = p?.passo?.toString() ?? '';
  campo('quantidade_max').value = p?.quantidade_max?.toString() ?? '';
  campo('preco_referencia').value = p?.preco_referencia?.toString() ?? '';
  campo('foto_alt').value = p?.foto_alt ?? '';
  campo('publicado').checked = p?.publicado ?? false;
  (p?.variantes.length ? p.variantes : [{}]).forEach((v) => linhaVariante(v));
  previa.hidden = !p?.foto_path;
  if (p?.foto_path) previa.src = urlFoto(p.foto_path);
  trocarUnidade();
  dlg.showModal();
  campo('nome').focus();
}
$('[data-novo]').addEventListener('click', () => abrirProduto(null));
$('[data-fechar]').addEventListener('click', () => dlg.close());

function lerFormulario() {
  const f = new FormData(form);
  const unidade = String(f.get('unidade_medida')) as Unidade;
  const granel = unidade !== 'unidade';
  const variantes = $$('.variante', form)
    .map((li, i) => ({ rotulo: $<HTMLInputElement>('[data-v-rotulo]', li).value.trim(), preco: num($<HTMLInputElement>('[data-v-preco]', li).value), ordem: i + 1 }))
    .filter((v) => v.rotulo || v.preco !== null);
  return {
    nome: String(f.get('nome')).trim(), categoria_id: String(f.get('categoria_id')),
    fato: String(f.get('fato')).trim(), uso: String(f.get('uso')).trim(), foto_alt: String(f.get('foto_alt')).trim(),
    unidade_medida: unidade, publicado: f.get('publicado') === 'on',
    passo: granel ? num(f.get('passo')) : null, quantidade_max: granel ? num(f.get('quantidade_max')) : null,
    preco_referencia: granel ? num(f.get('preco_referencia')) : null,
    variantes: granel ? [] : variantes,
  };
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const lido = lerFormulario();
  // Endereço interno: gerado do nome no cadastro e mantido nas edições (links e carrinhos salvos continuam valendo).
  const dados = { ...lido, slug: editando?.slug ?? slugUnico(lido.nome, produtos.map((p) => p.slug)) };
  $$('.erro', form).forEach((el) => { el.textContent = ''; });
  const erros = validarProduto(dados) as Record<string, string>;
  if (dados.publicado && !fotoNova && !editando?.foto_path) erros.foto = 'Produto publicado precisa de foto para aparecer no site.';
  for (const [k, msg] of Object.entries(erros)) {
    const alvo = k.startsWith('variante-') ? $$('[data-erro-v]', form)[Number(k.slice(9))] : form.querySelector(`[data-erro="${k}"]`);
    if (alvo) alvo.textContent = msg;
  }
  if (Object.keys(erros).length) { form.querySelector<HTMLElement>('.erro:not(:empty)')?.scrollIntoView({ block: 'center' }); return; }
  if (editando && editando.unidade_medida === 'unidade' && dados.unidade_medida !== 'unidade' && editando.variantes.length
      && !confirm('Ao vender a granel, as opções (variantes) deste produto serão apagadas. Continuar?')) return;

  const botao = $<HTMLButtonElement>('[data-salvar]');
  botao.disabled = true; botao.textContent = 'Salvando…';
  const erroForm = $('[data-erro-form]');
  erroForm.hidden = true;
  try {
    // 1. Foto nova primeiro: se o envio falhar, nada muda no produto.
    let foto_path = editando?.foto_path ?? null;
    const fotoAntiga = foto_path;
    if (fotoNova) {
      const blob = await reduzir(fotoNova);
      const caminho = `${dados.slug}-${Date.now().toString(36)}.webp`;
      const { error } = await sb.storage.from('produtos').upload(caminho, blob, { contentType: 'image/webp', cacheControl: '31536000' });
      if (error) throw error;
      foto_path = caminho;
    }
    const { variantes, ...linha } = dados;
    const registro = { ...linha, foto_path };
    let id = editando?.id;
    if (editando && editando.unidade_medida === 'unidade' && dados.unidade_medida !== 'unidade') {
      const { error } = await sb.from('variantes').delete().eq('produto_id', editando.id);
      if (error) throw error;
    }
    if (editando) {
      const { error } = await sb.from('produtos').update(registro).eq('id', editando.id);
      if (error) throw error;
    } else {
      const ordem = Math.max(0, ...produtos.filter((p) => p.categoria_id === dados.categoria_id).map((p) => p.ordem)) + 1;
      const { data, error } = await sb.from('produtos').insert({ ...registro, ordem }).select('id').single();
      if (error) throw error;
      id = data.id;
    }
    // 2. Variantes: substitui o conjunto inteiro (são poucas por produto).
    if (dados.unidade_medida === 'unidade') {
      if (editando) { const { error } = await sb.from('variantes').delete().eq('produto_id', id!); if (error) throw error; }
      if (variantes.length) {
        const { error } = await sb.from('variantes').insert(variantes.map((v) => ({ ...v, produto_id: id })));
        if (error) throw error;
      }
    }
    // 3. Só agora apaga a foto antiga.
    if (fotoNova && fotoAntiga) await sb.storage.from('produtos').remove([fotoAntiga]);
    dlg.close();
    aviso(`${dados.nome} salvo. Clique em "Publicar no site" quando terminar as alterações.`);
    await carregar();
  } catch (err) {
    if (await sessaoValida(err)) { erroForm.textContent = mensagemDeErro(err); erroForm.hidden = false; }
    else dlg.close();
  } finally {
    botao.disabled = false; botao.textContent = 'Salvar';
  }
});

$('[data-apagar]').addEventListener('click', async () => {
  if (!editando || !confirm(`Apagar "${editando.nome}" do catálogo? Isso não pode ser desfeito.`)) return;
  const { error } = await sb.from('produtos').delete().eq('id', editando.id);
  if (error) { if (await sessaoValida(error)) aviso(mensagemDeErro(error), true); return; }
  if (editando.foto_path) await sb.storage.from('produtos').remove([editando.foto_path]);
  try { localStorage.setItem(APAGOU, String(Number(localStorage.getItem(APAGOU) || 0) + 1)); } catch { /* idem */ }
  dlg.close();
  aviso(`${editando.nome} apagado.`);
  await carregar();
});

// ---------- categorias ----------
function desenharCategorias() {
  const ul = $('[data-lista-categorias]');
  ul.replaceChildren(...categorias.map((c, i) => {
    const li = document.createElement('li');
    li.className = 'item item--cat';
    const qtd = produtos.filter((p) => p.categoria_id === c.id).length;
    li.innerHTML = `<div><p class="item__nome"></p><p class="item__meta"></p></div>
      <div class="item__acoes">
        <button type="button" class="ico" data-subir aria-label="Subir">↑</button>
        <button type="button" class="ico" data-descer aria-label="Descer">↓</button>
        <button type="button" class="btn" data-renomear>Renomear</button>
        <button type="button" class="btn btn--perigo" data-apagar-cat>Apagar</button></div>`;
    li.querySelector('.item__nome')!.textContent = c.nome;
    li.querySelector('.item__meta')!.textContent = `${i + 1}ª no site · ${qtd} ${qtd === 1 ? 'produto' : 'produtos'}`;
    (li.querySelector('[data-subir]') as HTMLButtonElement).disabled = i === 0;
    (li.querySelector('[data-descer]') as HTMLButtonElement).disabled = i === categorias.length - 1;
    li.querySelector('[data-subir]')!.addEventListener('click', () => moverCategoria(i, -1));
    li.querySelector('[data-descer]')!.addEventListener('click', () => moverCategoria(i, 1));
    li.querySelector('[data-renomear]')!.addEventListener('click', async () => {
      const nome = prompt('Novo nome da categoria', c.nome)?.trim();
      if (!nome || nome === c.nome) return;
      const { error } = await sb.from('categorias').update({ nome }).eq('id', c.id);
      if (error) { if (await sessaoValida(error)) aviso(mensagemDeErro(error), true); return; }
      await carregar();
    });
    li.querySelector('[data-apagar-cat]')!.addEventListener('click', async () => {
      if (qtd) { aviso('Esta categoria tem produtos. Mova ou apague os produtos antes.', true); return; }
      if (!confirm(`Apagar a categoria "${c.nome}"?`)) return;
      const { error } = await sb.from('categorias').delete().eq('id', c.id);
      if (error) { if (await sessaoValida(error)) aviso(mensagemDeErro(error), true); return; }
      try { localStorage.setItem(APAGOU, String(Number(localStorage.getItem(APAGOU) || 0) + 1)); } catch { /* idem */ }
      await carregar();
    });
    return li;
  }));
}

async function moverCategoria(i: number, delta: number) {
  const nova = [...categorias];
  [nova[i], nova[i + delta]] = [nova[i + delta], nova[i]];
  const r = await Promise.all(nova.map((c, k) => (c.ordem === k + 1 ? null : sb.from('categorias').update({ ordem: k + 1 }).eq('id', c.id))).filter(Boolean));
  const erro = r.find((x) => x?.error)?.error;
  if (erro && (await sessaoValida(erro))) aviso(mensagemDeErro(erro), true);
  await carregar();
}

$<HTMLFormElement>('[data-form-categoria]').addEventListener('submit', async (e) => {
  e.preventDefault();
  const input = $<HTMLInputElement>('[data-form-categoria] [name=nome]');
  const nome = input.value.trim();
  if (!nome) return;
  if (!slugificar(nome)) { aviso('Use ao menos uma letra ou número no nome da categoria.', true); return; }
  const ordem = Math.max(0, ...categorias.map((c) => c.ordem)) + 1;
  const { error } = await sb.from('categorias').insert({ nome, slug: slugUnico(nome, categorias.map((c) => c.slug)), ordem });
  if (error) { if (await sessaoValida(error)) aviso(mensagemDeErro(error), true); return; }
  input.value = '';
  await carregar();
});

// ---------- abas ----------
$$('[data-aba]').forEach((b) => b.addEventListener('click', () => {
  $$('[data-aba]').forEach((x) => (x.getAttribute('aria-current') ? x.removeAttribute('aria-current') : null));
  b.setAttribute('aria-current', 'page');
  $$('[data-painel]').forEach((p) => (p.hidden = p.dataset.painel !== b.dataset.aba));
}));

// ---------- publicar ----------
$<HTMLButtonElement>('[data-publicar]').addEventListener('click', async (e) => {
  const b = e.currentTarget as HTMLButtonElement;
  b.disabled = true; b.textContent = 'Publicando…';
  try {
    const { data, error } = await sb.functions.invoke('publicar', { method: 'POST' });
    if (error) {
      const corpo = await (error as { context?: Response }).context?.json?.().catch(() => null);
      throw new Error(corpo?.erro ?? error.message);
    }
    try { localStorage.removeItem(APAGOU); } catch { /* idem */ }
    aviso(data?.mensagem ?? 'Publicação enviada. O site atualiza em cerca de 2 minutos.');
    await carregar();
  } catch (err) {
    if (await sessaoValida(err)) aviso(`Não foi possível publicar: ${mensagemDeErro(err)}`, true);
  } finally {
    b.disabled = false; b.textContent = 'Publicar no site';
  }
});

// ---------- início ----------
if (!URL_SB || !CHAVE) {
  document.body.innerHTML = '<p class="carregando">Painel sem configuração: defina PUBLIC_SUPABASE_URL e PUBLIC_SUPABASE_ANON_KEY.</p>';
} else if (/type=recovery/.test(location.hash)) {
  tela('nova-senha');
} else {
  sb.auth.getSession().then(({ data }) => aoEntrar(data.session));
}

// ---------- categoria rápida (dentro do cadastro de produto) ----------
$('[data-cat-rapida]').addEventListener('click', async () => {
  const nome = prompt('Nome da nova categoria')?.trim();
  if (!nome) return;
  const erro = $('[data-erro="categoria_id"]', form);
  erro.textContent = '';
  if (!slugificar(nome)) { erro.textContent = 'Use ao menos uma letra ou número no nome da categoria.'; return; }
  const ordem = Math.max(0, ...categorias.map((c) => c.ordem)) + 1;
  const { data, error } = await sb.from('categorias').insert({ nome, slug: slugUnico(nome, categorias.map((c) => c.slug)), ordem }).select('*').single();
  if (error) { erro.textContent = mensagemDeErro(error); return; }
  categorias.push(data as Categoria);
  desenharFiltro(); desenharCategorias(); desenharPendente();
  campo<HTMLSelectElement>('categoria_id').value = (data as Categoria).id;
});
