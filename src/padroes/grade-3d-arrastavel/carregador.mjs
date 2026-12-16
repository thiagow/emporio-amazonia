// Carregador das cenas 3D (contrato em FICHA.md). Cópia idêntica em grade-3d-arrastavel/carregador.mjs (um teste confere).
// As cenas ficam em src/cenas/<nome>.mjs e o Three.js só é baixado quando o canvas fica visível.
const modulos = import.meta.glob('../../cenas/*.mjs');

async function iniciar(canvas) {
  const secao = canvas.closest('[data-cena3d-secao]') || canvas.closest('.c3') || canvas.parentElement;
  const nome = canvas.dataset.cena3d;
  const estado = (e) => { canvas.dataset.cena3dEstado = e; };
  estado('carregando');
  const carregar = modulos[`../../cenas/${nome}.mjs`];
  if (!carregar) throw new Error(`cena 3D inexistente: src/cenas/${nome}.mjs`);
  const THREE = await import('three');
  const { criarCena } = await carregar();

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  let l = canvas.clientWidth, a = canvas.clientHeight;
  renderer.setSize(l, a, false);
  const gl = renderer.getContext();
  const info = gl.getExtension('WEBGL_debug_renderer_info');
  canvas.dataset.cena3dRenderer = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : 'desconhecido';

  const css = getComputedStyle(document.documentElement);
  const cor = (v) => css.getPropertyValue(v).trim();
  const cores = { acento: cor('--sc-accent'), tinta: cor('--sc-ink'), superficie: cor('--sc-surface'), fundo: cor('--sc-canvas') };
  // Extensão retrocompatível do contrato: a cena também recebe canvas, renderer e os dados de data-cena3d-dados.
  let dados = null;
  try { dados = JSON.parse(canvas.dataset.cena3dDados || 'null'); } catch { /* dados inválidos: a cena decide */ }
  const { cena, camera, atualizar, redimensionar } = criarCena({ THREE, largura: l, altura: a, cores, canvas, renderer, dados });

  let visivel = true, rodando = false, primeiro = true, inicio = 0, quadros = 0, janela = 0, forcar = true;
  const classeAtiva = canvas.dataset.cena3dAtiva || 'c3--ativo';
  // O motor escreve --sc-p inline na seção; getComputedStyle só como reserva. Sem ato (grade em tela cheia): 0.
  const progresso = () => {
    const v = secao.style.getPropertyValue('--sc-p') || getComputedStyle(secao).getPropertyValue('--sc-p');
    return parseFloat(v) || 0;
  };
  function quadro(agora) {
    if (!visivel) { rodando = false; return; }
    try {
      inicio ||= agora;
      const t = (agora - inicio) / 1000;
      // atualizar() devolvendo false diz que nada mudou: o quadro não é redesenhado (a grade em repouso não gasta GPU).
      const mudou = atualizar(progresso(), t) !== false;
      if (mudou || forcar) {
        forcar = false;
        renderer.render(cena, camera);
        if (primeiro) { primeiro = false; estado('ok'); secao.classList.add(classeAtiva); janela = agora; }
      }
      quadros++;
      if (!primeiro && agora - janela >= 1000) {
        canvas.dataset.cena3dFps = String(Math.round((quadros * 1000) / (agora - janela)));
        quadros = 0; janela = agora;
      }
    } catch (err) {
      estado('erro'); rodando = false; visivel = false;
      secao.classList.remove(classeAtiva);
      console.error(err);
      return;
    }
    requestAnimationFrame(quadro);
  }
  function ligar() {
    if (rodando) return;
    rodando = true; quadros = 0; janela = performance.now(); forcar = true;
    requestAnimationFrame(quadro);
  }
  new IntersectionObserver(([e]) => { visivel = e.isIntersecting; if (visivel) ligar(); }, { rootMargin: '200px' }).observe(canvas);
  new ResizeObserver(() => {
    const nl = canvas.clientWidth, na = canvas.clientHeight;
    if (!nl || !na) return;
    l = nl; a = na;
    renderer.setSize(l, a, false);
    redimensionar(l, a);
    forcar = true;
  }).observe(canvas);
  ligar();
}

// Só começa a baixar o Three.js depois da primeira pintura: o texto da página aparece antes e o LCP não paga pelo peso da cena.
const aposPrimeiraPintura = () => new Promise((resolve) => {
  try {
    new PerformanceObserver((lista, obs) => {
      if (lista.getEntriesByName('first-contentful-paint').length) { obs.disconnect(); resolve(); }
    }).observe({ type: 'paint', buffered: true });
  } catch { resolve(); }
  setTimeout(resolve, 1500);
});

// Site (Empório): a prateleira só baixa o Three.js depois do load e de um respiro ocioso, para o LCP (texto da placa)
// não ser medido junto com o peso da cena. A placa e a lista já são o conteúdo enquanto isso.
const aposCarregar = () => new Promise((resolve) => {
  // Folga de 900 ms depois do load: em carga fria a pintura atrasa e o Three.js (≈ 190 KB gzip) entraria na conta do LCP.
  // Se a pessoa tocar ou rolar antes disso, a cena começa na hora.
  const ja = () => { ['pointerdown', 'wheel', 'touchstart', 'keydown'].forEach((t) => removeEventListener(t, ja)); resolve(); };
  ['pointerdown', 'wheel', 'touchstart', 'keydown'].forEach((t) => addEventListener(t, ja, { passive: true, once: true }));
  const folga = () => setTimeout(() => ('requestIdleCallback' in window ? requestIdleCallback(ja, { timeout: 600 }) : ja()), 900);
  if (document.readyState === 'complete') folga(); else addEventListener('load', folga, { once: true });
});

export function iniciarCenas() {
  const pintou = aposPrimeiraPintura().then(aposCarregar);
  const reduzido = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('canvas[data-cena3d]').forEach((canvas) => {
    if (reduzido) { canvas.dataset.cena3dEstado = 'reduzido'; return; }
    let iniciado = false;
    const obs = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting || iniciado) return;
      iniciado = true;
      obs.disconnect();
      pintou.then(() => iniciar(canvas)).catch((err) => { canvas.dataset.cena3dEstado = 'erro'; console.error(err); });
    }, { rootMargin: '200px' });
    obs.observe(canvas);
  });
}
