// Cena da grade 3D arrastável (padrão grade-3d-arrastavel). Contrato: ../../cena-3d/FICHA.md, com a extensão
// de canvas, renderer e dados (data-cena3d-dados). Uma InstancedMesh de planos, um atlas de capas montado em
// tempo de execução num canvas 2D e a curvatura no vertex shader. Sem modelo nem textura baixada além das capas.
//
// dados = { projetos: [{ slug, nome, medida, capa }] }  (adaptado para a prateleira do Empório Amazônia:
// capa quadrada, rótulo com nome e medida, roda vertical livre para a página, toque só na horizontal)
// Eventos no canvas: 'grade:foco' {indice} (a lista acessível recebeu foco), 'grade:foco-fim' e 'grade:hover' {indice}.
const COLS = 10;      // células por linha (a grade dá a volta: a lista de projetos se repete)
const LINHAS = 7;
const CW = 1.18, CH = 1.18;    // tamanho do plano (foto de produto quadrada)
const PX = 1.36, PY = 1.36;    // passo entre células (o vão é a diferença)
const FOV = 38;

const VERT = /* glsl */ `
attribute vec2 aCell;
attribute float aTile;
attribute float aHover;
uniform vec2 uOffset;
uniform vec2 uGrid;
uniform vec2 uCurv;
uniform vec2 uView;
varying vec2 vUv;
varying float vTile;
varying float vHover;
varying float vEdge;
void main() {
  vec2 c = mod(aCell + uOffset + 0.5 * uGrid, uGrid) - 0.5 * uGrid;
  vec2 xy = c + position.xy * (1.0 + 0.05 * aHover);
  float z = -(uCurv.x * xy.x * xy.x + uCurv.y * xy.y * xy.y) + 0.35 * aHover;
  vUv = uv;
  vTile = aTile;
  vHover = aHover;
  vEdge = length(c / uView);
  gl_Position = projectionMatrix * viewMatrix * vec4(xy, z, 1.0);
}`;

const FRAG = /* glsl */ `
precision highp float;
uniform sampler2D uAtlas;
uniform sampler2D uRotulos;
uniform vec2 uAtlasGrade;
uniform vec2 uInset;
uniform vec3 uFundo;
uniform float uFoco;
uniform float uIntro;
varying vec2 vUv;
varying float vTile;
varying float vHover;
varying float vEdge;
void main() {
  float col = mod(vTile, uAtlasGrade.x);
  float lin = floor(vTile / uAtlasGrade.x);
  vec2 t = uInset + vUv * (1.0 - 2.0 * uInset);
  vec2 auv = vec2((col + t.x) / uAtlasGrade.x, 1.0 - (lin + 1.0 - t.y) / uAtlasGrade.y);
  vec3 cor = texture2D(uAtlas, auv).rgb;
  vec4 rot = texture2D(uRotulos, auv);
  cor = mix(cor, rot.rgb, rot.a * mix(0.92, 1.0, vHover));
  cor *= mix(1.0, 0.42, uFoco * (1.0 - vHover));
  cor = mix(cor, uFundo, smoothstep(0.8, 1.45, vEdge) * 0.92);
  cor = mix(uFundo, cor, uIntro);
  gl_FragColor = vec4(cor, 1.0);
}`;

// Qualquer cor CSS (hex, oklch, color-mix) vira rgb 0..1: o canvas 2D entende a sintaxe e devolve pixels.
function paraRgb(css) {
  const c = document.createElement('canvas');
  c.width = c.height = 1;
  const x = c.getContext('2d', { willReadFrequently: true });
  x.fillStyle = '#000';
  x.fillStyle = css;
  x.fillRect(0, 0, 1, 1);
  const d = x.getImageData(0, 0, 1, 1).data;
  return [d[0] / 255, d[1] / 255, d[2] / 255];
}

const mod = (v, g) => ((((v + g / 2) % g) + g) % g) - g / 2;

export function criarCena({ THREE, largura, altura, cores, canvas, renderer, dados }) {
  const projetos = dados?.projetos ?? [];
  const N = Math.max(1, projetos.length);
  const total = COLS * LINHAS;
  const G = { x: COLS * PX, y: LINHAS * PY };
  const estilo = getComputedStyle(document.documentElement);
  const fonteDisplay = estilo.getPropertyValue('--sc-font-display').trim() || 'sans-serif';
  const fonteTexto = estilo.getPropertyValue('--sc-font-text').trim() || 'sans-serif';
  const fundo = paraRgb(cores.fundo);

  // ---- Células: posição-base (com o escalonamento das colunas ímpares) e projeto de cada uma
  const baseX = new Float32Array(total), baseY = new Float32Array(total), tile = new Float32Array(total);
  for (let i = 0; i < total; i++) {
    const col = i % COLS, lin = Math.floor(i / COLS);
    baseX[i] = col * PX;
    baseY[i] = lin * PY + (col % 2 ? PY / 2 : 0);
    tile[i] = (col * 3 + lin * 5) % N;   // vizinhos nunca repetem o projeto
  }

  // ---- Atlas de capas e de rótulos, montados num canvas 2D
  const movel = Math.min(innerWidth, largura || innerWidth) < 700;
  const TW = movel ? 480 : 640, GUT = 8;
  const TH = TW;
  const AC = Math.min(N, 4), AL = Math.ceil(N / AC);
  const atlasCanvas = document.createElement('canvas');
  atlasCanvas.width = AC * TW; atlasCanvas.height = AL * TH;
  const rotuloCanvas = document.createElement('canvas');
  rotuloCanvas.width = atlasCanvas.width; rotuloCanvas.height = atlasCanvas.height;
  const actx = atlasCanvas.getContext('2d');
  const rctx = rotuloCanvas.getContext('2d');
  actx.fillStyle = cores.superficie;
  actx.fillRect(0, 0, atlasCanvas.width, atlasCanvas.height);

  const pos = (k) => [(k % AC) * TW, Math.floor(k / AC) * TH];
  function desenharRotulos() {
    rctx.clearRect(0, 0, rotuloCanvas.width, rotuloCanvas.height);
    const fs = movel ? 52 : 44;
    projetos.forEach((p, k) => {
      const [x0, y0] = pos(k);
      const iw = TW - 2 * GUT, ih = TH - 2 * GUT, x = x0 + GUT, y = y0 + GUT;
      const [r, g, b] = fundo.map((v) => Math.round(v * 255));
      const grad = rctx.createLinearGradient(0, y + ih * 0.62, 0, y + ih);
      grad.addColorStop(0, `rgba(${r},${g},${b},0)`);
      grad.addColorStop(0.45, `rgba(${r},${g},${b},0.86)`);
      grad.addColorStop(1, `rgba(${r},${g},${b},0.96)`);
      rctx.fillStyle = grad;
      rctx.fillRect(x, y + ih * 0.62, iw, ih * 0.38);
      const m = fs * 0.7;
      rctx.textAlign = 'left';
      rctx.textBaseline = 'alphabetic';
      rctx.fillStyle = cores.tinta;
      rctx.font = `650 ${fs}px ${fonteDisplay}`;
      if ('letterSpacing' in rctx) rctx.letterSpacing = '-0.01em';
      const temMedida = Boolean(p.medida);
      rctx.fillText(String(p.nome ?? ''), x + m, y + ih - (temMedida ? m * 1.9 : m), iw - 2 * m);
      if (temMedida) {
        rctx.globalAlpha = 0.74;
        rctx.font = `500 ${Math.round(fs * 0.62)}px ${fonteTexto}`;
        rctx.fillText(String(p.medida), x + m, y + ih - m * 0.9, iw - 2 * m);
        rctx.globalAlpha = 1;
      }
    });
    rotuloTex.needsUpdate = true;
  }

  const textura = (cv) => {
    const t = new THREE.CanvasTexture(cv);
    t.generateMipmaps = true;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.magFilter = THREE.LinearFilter;
    t.anisotropy = Math.min(8, renderer?.capabilities?.getMaxAnisotropy?.() ?? 1);
    return t;
  };
  const atlasTex = textura(atlasCanvas);
  const rotuloTex = textura(rotuloCanvas);
  let atlasSuja = false;
  projetos.forEach((p, k) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      const [x, y] = pos(k);
      actx.drawImage(img, x, y, TW, TH);                                  // enche o vão (evita sangrar no mipmap)
      actx.drawImage(img, x + GUT, y + GUT, TW - 2 * GUT, TH - 2 * GUT);
      atlasSuja = true;
    };
    img.src = p.capa;
  });
  desenharRotulos();
  document.fonts?.ready.then(desenharRotulos);

  // ---- Malha instanciada: um único draw call para todas as células
  const geo = new THREE.PlaneGeometry(CW, CH, 8, 5);
  const aCell = new Float32Array(total * 2);
  for (let i = 0; i < total; i++) { aCell[i * 2] = baseX[i]; aCell[i * 2 + 1] = baseY[i]; }
  geo.setAttribute('aCell', new THREE.InstancedBufferAttribute(aCell, 2));
  geo.setAttribute('aTile', new THREE.InstancedBufferAttribute(tile, 1));
  const hover = new Float32Array(total);
  const aHover = new THREE.InstancedBufferAttribute(hover, 1);
  aHover.setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('aHover', aHover);
  const uniformes = {
    uOffset: { value: new THREE.Vector2() },
    uGrid: { value: new THREE.Vector2(G.x, G.y) },
    uCurv: { value: new THREE.Vector2(0.075, 0.035) },
    uView: { value: new THREE.Vector2(4, 2.4) },
    uAtlas: { value: atlasTex },
    uRotulos: { value: rotuloTex },
    uAtlasGrade: { value: new THREE.Vector2(AC, AL) },
    uInset: { value: new THREE.Vector2(GUT / TW, GUT / TH) },
    uFundo: { value: new THREE.Vector3(...fundo) },
    uFoco: { value: 0 },
    uIntro: { value: 0 },
  };
  const material = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: uniformes });
  const malha = new THREE.InstancedMesh(geo, material, total);
  malha.frustumCulled = false;
  const cena = new THREE.Scene();
  cena.add(malha);
  const camera = new THREE.PerspectiveCamera(FOV, largura / altura, 0.1, 100);

  // ---- Câmera e escala: a altura visível é fixa no desktop; em retrato a câmera recua para caber ~2 colunas
  let W = largura, H = altura, dist = 7, upp = 0.01, tanH = Math.tan((FOV * Math.PI) / 360);
  let KX = 0.075, KY = 0.035;
  function ajustar(l, a) {
    W = l; H = a;
    const aspecto = l / a;
    dist = Math.max(2.4 / tanH, 2.1 / (tanH * aspecto));
    camera.aspect = aspecto;
    camera.position.set(0, 0, dist);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    const visH = 2 * dist * tanH;
    upp = visH / a;
    const k = dist / (2.4 / tanH);
    KX = 0.075 * k; KY = 0.035 * k;
    uniformes.uCurv.value.set(KX, KY);
    uniformes.uView.value.set((visH * aspecto) / 2, visH / 2);
  }
  ajustar(largura, altura);

  // ---- Estado do movimento
  const off = { x: 0, y: 0 }, alvo = { x: 0, y: 0 }, vel = { x: 0, y: 0 };
  const entrada = { x: 3.4, y: -1.8 };   // a grade chega deslizando
  let arrastando = false, moveu = 0, ptr = null, tPtrDown = 0, ultimoMove = 0;
  let ativa = -1, fixa = -1, ultimoProjeto = -2, foco = 0, tAnt = 0, sujo = true;

  const curvaZ = (x, y) => -(KX * x * x + KY * y * y);
  const v3 = new THREE.Vector3();
  function projetar(x, y, saida) {
    v3.set(x, y, curvaZ(x, y)).project(camera);
    saida[0] = (v3.x * 0.5 + 0.5) * W;
    saida[1] = (-v3.y * 0.5 + 0.5) * H;
  }
  function centro(i) {
    return [mod(baseX[i] + off.x + entradaAtual.x, G.x), mod(baseY[i] + off.y + entradaAtual.y, G.y)];
  }
  const entradaAtual = { x: entrada.x, y: entrada.y };
  const quad = [[0, 0], [0, 0], [0, 0], [0, 0]];
  function quadDe(i) {
    const [cx, cy] = centro(i);
    projetar(cx - CW / 2, cy - CH / 2, quad[0]);
    projetar(cx + CW / 2, cy - CH / 2, quad[1]);
    projetar(cx + CW / 2, cy + CH / 2, quad[2]);
    projetar(cx - CW / 2, cy + CH / 2, quad[3]);
    return quad;
  }
  function acharCelula(px, py) {
    for (let i = 0; i < total; i++) {
      const [cx, cy] = centro(i);
      if (Math.abs(cx) > 6.5 || Math.abs(cy) > 4.5) continue;
      const q = quadDe(i);
      let pos = 0, neg = 0;
      for (let j = 0; j < 4; j++) {
        const a = q[j], b = q[(j + 1) % 4];
        const c = (b[0] - a[0]) * (py - a[1]) - (b[1] - a[1]) * (px - a[0]);
        if (c > 0) pos++; else if (c < 0) neg++;
      }
      if (pos === 0 || neg === 0) return i;
    }
    return -1;
  }
  const retangulo = (i) => {
    const q = quadDe(i), r = canvas.getBoundingClientRect();
    const xs = q.map((p) => p[0]), ys = q.map((p) => p[1]);
    const x = Math.min(...xs), y = Math.min(...ys);
    return { x: x + r.left, y: y + r.top, w: Math.max(...xs) - x, h: Math.max(...ys) - y };
  };

  function abrir(i) {
    const p = projetos[tile[i]];
    if (!p) return;
    const link = document.querySelector(`[data-g3-link="${p.slug}"]`);
    if (!link) return;
    link.click();
  }

  // ---- Ponteiro: arraste com inércia (mouse e toque), roda do mouse, hover por célula
  const local = (e) => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const fator = (px, py) => {
    const x0 = ((px / W) * 2 - 1) * (W / H) * dist * tanH, y0 = (1 - (py / H) * 2) * dist * tanH;
    return 1 + (KX * x0 * x0 + KY * y0 * y0) / dist;   // quanto mais longe a célula, mais mundo por pixel
  };
  let ant = null;
  canvas.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    canvas.setPointerCapture(e.pointerId);
    arrastando = true; moveu = 0; tPtrDown = performance.now(); ultimoMove = tPtrDown;
    vel.x = vel.y = 0;
    ant = local(e); ptr = ant.slice();
    canvas.style.cursor = 'grabbing';
    sujo = true;
  });
  canvas.addEventListener('pointermove', (e) => {
    const p = local(e);
    if (e.pointerType === 'mouse') ptr = p;
    if (!arrastando) { sujo = true; return; }
    const dx = p[0] - ant[0], dy = e.pointerType === 'mouse' ? p[1] - ant[1] : 0;   // no toque o vertical é da página (touch-action: pan-y)
    moveu += Math.abs(dx) + Math.abs(dy);
    const f = upp * fator(p[0], p[1]);
    const agora = performance.now(), dt = Math.max(0.008, (agora - ultimoMove) / 1000);
    alvo.x += dx * f; alvo.y -= dy * f;
    vel.x = vel.x * 0.55 + ((dx * f) / dt) * 0.45;
    vel.y = vel.y * 0.55 + ((-dy * f) / dt) * 0.45;
    ultimoMove = agora; ant = p; sujo = true;
  });
  const soltar = (e) => {
    if (!arrastando) return;
    arrastando = false;
    canvas.style.cursor = '';
    if (performance.now() - ultimoMove > 90) vel.x = vel.y = 0;
    const lim = 24;
    vel.x = Math.max(-lim, Math.min(lim, vel.x)); vel.y = Math.max(-lim, Math.min(lim, vel.y));
    if (e.type === 'pointerup' && moveu < 7 && performance.now() - tPtrDown < 600) {
      const [px, py] = local(e);
      const i = acharCelula(px, py);
      if (i >= 0) { vel.x = vel.y = 0; abrir(i); }
    }
    sujo = true;
  };
  canvas.addEventListener('pointerup', soltar);
  canvas.addEventListener('pointercancel', soltar);
  canvas.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse' && !arrastando) { ptr = null; sujo = true; } });
  canvas.addEventListener('wheel', (e) => {
    // A roda vertical é da página (a prateleira está no fluxo); só o gesto horizontal ou Shift + roda movem a prateleira.
    if (!e.shiftKey && Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    e.preventDefault();
    const m = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? H : 1;
    let dx = e.deltaX * m, dy = 0;
    if (e.shiftKey && !dx) dx = e.deltaY * m;
    alvo.x -= dx * upp * 0.9; alvo.y += dy * upp * 0.9;
    vel.x = vel.y = 0; sujo = true;
  }, { passive: false });

  // ---- Foco vindo da lista acessível: a grade anda até o projeto
  canvas.addEventListener('grade:foco', (e) => {
    const k = e.detail?.indice;
    let melhor = -1, dm = Infinity, bx = 0, by = 0;
    for (let i = 0; i < total; i++) {
      if (tile[i] !== k) continue;
      const ox = -baseX[i] + Math.round((alvo.x + baseX[i]) / G.x) * G.x;
      const oy = -baseY[i] + Math.round((alvo.y + baseY[i]) / G.y) * G.y;
      const d = Math.hypot(ox - alvo.x, oy - alvo.y);
      if (d < dm) { dm = d; melhor = i; bx = ox; by = oy; }
    }
    if (melhor < 0) return;
    alvo.x = bx; alvo.y = by; vel.x = vel.y = 0; fixa = melhor; sujo = true;
  });
  canvas.addEventListener('grade:foco-fim', () => { fixa = -1; sujo = true; });

  const emitir = (indice) => { if (indice !== ultimoProjeto) { ultimoProjeto = indice; canvas.dispatchEvent(new CustomEvent('grade:hover', { detail: { indice } })); } };

  return {
    cena,
    camera,
    atualizar(_p, t) {
      const dt = Math.min(0.05, Math.max(0.001, t - tAnt));
      tAnt = t;
      // inércia depois de soltar
      let anima = arrastando || sujo;
      if (!arrastando && (Math.abs(vel.x) > 0.02 || Math.abs(vel.y) > 0.02)) {
        alvo.x += vel.x * dt; alvo.y += vel.y * dt;
        const amort = Math.exp(-dt * 2.6);
        vel.x *= amort; vel.y *= amort;
        anima = true;
      } else if (!arrastando) { vel.x = vel.y = 0; }
      const k = 1 - Math.exp(-dt * (arrastando ? 32 : 9));
      const dx = alvo.x - off.x, dy = alvo.y - off.y;
      if (Math.abs(dx) > 4e-4 || Math.abs(dy) > 4e-4) { off.x += dx * k; off.y += dy * k; anima = true; }
      // entrada
      const u = Math.min(1, t / 1.7), e = 1 - Math.pow(1 - u, 3);
      entradaAtual.x = entrada.x * (1 - e); entradaAtual.y = entrada.y * (1 - e);
      uniformes.uIntro.value = Math.min(1, t / 0.9);
      if (u < 1) anima = true;
      uniformes.uOffset.value.set(off.x + entradaAtual.x, off.y + entradaAtual.y);
      // célula ativa: mouse por cima, senão o foco do teclado
      let nova = fixa;
      if (ptr) { nova = acharCelula(ptr[0], ptr[1]); if (nova < 0) nova = fixa; }
      if (nova !== ativa) { ativa = nova; emitir(ativa >= 0 ? tile[ativa] : -1); }
      if (!arrastando) canvas.style.cursor = ptr && ativa >= 0 && ativa !== fixa ? 'pointer' : ptr ? 'grab' : '';
      const kh = 1 - Math.exp(-dt * 11);
      let mexeu = false;
      for (let i = 0; i < total; i++) {
        const alvoH = i === ativa ? 1 : 0;
        const d = alvoH - hover[i];
        if (Math.abs(d) > 0.003) { hover[i] += d * kh; mexeu = true; } else if (hover[i] !== alvoH) { hover[i] = alvoH; mexeu = true; }
      }
      if (mexeu) { aHover.needsUpdate = true; anima = true; }
      const alvoF = ativa >= 0 ? 1 : 0;
      if (Math.abs(alvoF - foco) > 0.003) { foco += (alvoF - foco) * kh; anima = true; } else foco = alvoF;
      uniformes.uFoco.value = foco;
      if (atlasSuja) { atlasTex.needsUpdate = true; atlasSuja = false; anima = true; }
      canvas.dataset.cena3dOffset = `${off.x.toFixed(2)},${off.y.toFixed(2)}`;
      sujo = false;
      return anima;
    },
    redimensionar(l, a) {
      ajustar(l, a);
      sujo = true;
    },
  };
}
