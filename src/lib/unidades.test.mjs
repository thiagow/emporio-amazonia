import { test } from 'node:test';
import assert from 'node:assert/strict';
import { qtdTexto, linhaPedido, precoRef, montarCatalogo } from './unidades.mjs';

test('qtdTexto por unidade', () => {
  assert.equal(qtdTexto('unidade', 3), '3');
  assert.equal(qtdTexto('peso', 400), '400 g');
  assert.equal(qtdTexto('peso', 1500), '1,5 kg');
  assert.equal(qtdTexto('peso', 1000), '1 kg');
  assert.equal(qtdTexto('volume', 250), '250 mL');
  assert.equal(qtdTexto('volume', 2000), '2 L');
});

test('linhaPedido nas três unidades', () => {
  assert.equal(linhaPedido({ unidade: 'unidade', qtd: 2, nome: 'Mel', medida: '200 g' }), '• 2x Mel (200 g)');
  assert.equal(linhaPedido({ unidade: 'unidade', qtd: 1, nome: 'Café', medida: '' }), '• 1x Café');
  assert.equal(linhaPedido({ unidade: 'peso', qtd: 400, nome: 'Nozes' }), '• 400 g de Nozes');
  assert.equal(linhaPedido({ unidade: 'volume', qtd: 250, nome: 'Óleo de coco' }), '• 250 mL de Óleo de coco');
});

test('precoRef', () => {
  assert.equal(precoRef('unidade', 10), null);
  assert.equal(precoRef('peso', null), null);
  assert.match(precoRef('peso', 89.9), /^R\$\s?89,90\/kg$/);
  assert.match(precoRef('volume', 30), /^R\$\s?30,00\/L$/);
});

test('montarCatalogo ordena, agrupa e descarta sem foto', () => {
  const categorias = [{ id: 'c2', slug: 'chas', nome: 'Chás', ordem: 2 }, { id: 'c1', slug: 'castanhas', nome: 'Castanhas', ordem: 1 }];
  const produtos = [
    { id: 'p2', slug: 'nozes', nome: 'Nozes', categoria_id: 'c1', fato: 'f', uso: 'u', foto_path: 'nozes.webp', foto_alt: '', unidade_medida: 'peso', passo: 100, quantidade_max: 5000, preco_referencia: '89.90', ordem: 2 },
    { id: 'p1', slug: 'castanha', nome: 'Castanha', categoria_id: 'c1', fato: 'f', uso: 'u', foto_path: 'c.webp', foto_alt: 'alt', unidade_medida: 'peso', passo: 100, quantidade_max: null, preco_referencia: null, ordem: 1 },
    { id: 'p3', slug: 'sem-foto', nome: 'Sem foto', categoria_id: 'c2', fato: '', uso: '', foto_path: null, foto_alt: '', unidade_medida: 'unidade', passo: null, quantidade_max: null, preco_referencia: null, ordem: 1 },
    { id: 'p4', slug: 'mel', nome: 'Mel', categoria_id: 'c2', fato: '', uso: '', foto_path: 'mel.webp', foto_alt: '', unidade_medida: 'unidade', passo: null, quantidade_max: null, preco_referencia: null, ordem: 2 },
  ];
  const variantes = [{ produto_id: 'p4', rotulo: '500 g', preco: '40.00', ordem: 2 }, { produto_id: 'p4', rotulo: '200 g', preco: null, ordem: 1 }];
  const r = montarCatalogo(categorias, produtos, variantes, (p) => `https://x/${p}`);
  assert.deepEqual(r.categorias.map((c) => c.id), ['castanhas', 'chas']);
  assert.deepEqual(r.produtos.map((p) => p.slug), ['castanha', 'nozes', 'mel']);
  assert.deepEqual(r.semFoto, ['sem-foto']);
  const nozes = r.produtos[1];
  assert.equal(nozes.categoria, 'castanhas');
  assert.equal(nozes.foto, 'https://x/nozes.webp');
  assert.equal(nozes.fotoAlt, 'Nozes');
  assert.deepEqual([nozes.unidade, nozes.passo, nozes.maximo, nozes.precoReferencia], ['peso', 100, 5000, 89.9]);
  assert.equal(r.produtos[0].maximo, 5000, 'peso sem máximo usa 5000');
  assert.deepEqual(r.produtos[2].variantes, [{ rotulo: '200 g', preco: null }, { rotulo: '500 g', preco: 40 }]);
  assert.equal(r.produtos[2].passo, 1);
  assert.equal(r.produtos[2].maximo, 99);
});
