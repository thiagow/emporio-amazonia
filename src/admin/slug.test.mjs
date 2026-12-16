import { test } from 'node:test';
import assert from 'node:assert/strict';
import { slugificar, slugUnico, validarProduto } from './slug.mjs';

test('slugificar', () => {
  assert.equal(slugificar('Castanha-do-Pará 200g'), 'castanha-do-para-200g');
  assert.equal(slugificar('  Óleo de Melaleuca!! '), 'oleo-de-melaleuca');
});

test('slugUnico', () => {
  assert.equal(slugUnico('Nozes', []), 'nozes');
  assert.equal(slugUnico('Nozes', ['nozes']), 'nozes-2');
  assert.equal(slugUnico('Nozes!', ['nozes', 'nozes-2']), 'nozes-3');
  assert.equal(slugUnico('Nozes', ['nozes'], 'nozes'), 'nozes'); // o próprio item não conta
  assert.equal(slugUnico('!!!', []), '');
});

test('validarProduto', () => {
  const base = { nome: 'Nozes', categoria_id: 'c', unidade_medida: 'peso', passo: 100, quantidade_max: 5000, preco_referencia: 80 };
  assert.deepEqual(validarProduto(base), {});
  assert.ok(validarProduto({ ...base, quantidade_max: 250 }).quantidade_max);
  assert.ok(validarProduto({ ...base, passo: 0 }).passo);
  assert.ok(validarProduto({ ...base, nome: ' ' }).nome);
  assert.ok(validarProduto({ ...base, nome: '!!!' }).nome);
  assert.ok(validarProduto({ ...base, unidade_medida: 'unidade', variantes: [{ rotulo: '', preco: null }] })['variante-0']);
});
