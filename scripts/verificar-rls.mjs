// Confere que a chave pública só lê o que é publicado e não grava nada. Uso: node --env-file=.env scripts/verificar-rls.mjs
const url = process.env.PUBLIC_SUPABASE_URL, key = process.env.PUBLIC_SUPABASE_ANON_KEY;
const h = { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', Prefer: 'return=representation' };
const r = (path, init = {}) => fetch(`${url}/rest/v1/${path}`, { headers: h, ...init }).then(async (x) => ({ status: x.status, body: await x.json().catch(() => null) }));
const falhas = [];
const ok = (cond, msg) => (cond ? console.log('ok  ', msg) : (falhas.push(msg), console.log('FALHA', msg)));

const prods = await r('produtos?select=slug,publicado');
ok(prods.status === 200 && prods.body.length > 0 && prods.body.every((p) => p.publicado), `lê só publicados (${prods.body?.length})`);
const ins = await r('produtos', { method: 'POST', body: JSON.stringify({ slug: 'invasor', nome: 'x', categoria_id: '00000000-0000-0000-0000-000000000000' }) });
ok(ins.status >= 400, `insert recusado (${ins.status})`);
const upd = await r('categorias?slug=eq.castanhas', { method: 'PATCH', body: JSON.stringify({ nome: 'hack' }) });
ok(upd.status >= 400 || (Array.isArray(upd.body) && upd.body.length === 0), `update não altera nada (${upd.status})`);
const adm = await r('admins?select=*');
ok(adm.status >= 400 || adm.body.length === 0, 'admins invisível');
const pub = await r('publicacoes?select=*');
ok(pub.status >= 400 || pub.body.length === 0, 'publicacoes invisível');
const up = await fetch(`${url}/storage/v1/object/produtos/invasor.webp`, { method: 'POST', headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'image/webp' }, body: 'x' });
ok(up.status >= 400, `envio de foto recusado (${up.status})`);
process.exit(falhas.length ? 1 : 0);
