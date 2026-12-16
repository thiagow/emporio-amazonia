// Publica o site: confere se quem chamou é admin, dispara o build hook do Netlify e registra em publicacoes.
// Segredo necessário: NETLIFY_BUILD_HOOK (Supabase > Edge Functions > Secrets).
import { createClient } from 'npm:@supabase/supabase-js@2.120.1';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (corpo: unknown, status = 200) =>
  new Response(JSON.stringify(corpo), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return json({ erro: 'Use POST.' }, 405);

  const url = Deno.env.get('SUPABASE_URL')!;
  const usuario = createClient(url, Deno.env.get('SUPABASE_ANON_KEY')!, {
    global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } },
  });
  const { data: u } = await usuario.auth.getUser();
  if (!u?.user) return json({ erro: 'Sessão expirada. Entre de novo.' }, 401);
  const { data: admin } = await usuario.rpc('is_admin');
  if (!admin) return json({ erro: 'Seu login não é administrador.' }, 403);

  const servico = createClient(url, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  const registrar = (status: 'enviado' | 'falhou', detalhe: string) =>
    servico.from('publicacoes').insert({ pedido_por: u.user.id, status, detalhe });

  const hook = Deno.env.get('NETLIFY_BUILD_HOOK');
  if (!hook) {
    await registrar('falhou', 'NETLIFY_BUILD_HOOK não configurado');
    return json({ erro: 'A publicação automática ainda não foi configurada (build hook do Netlify).' }, 500);
  }
  try {
    const r = await fetch(`${hook}?trigger_title=${encodeURIComponent('Painel: publicação')}`, { method: 'POST' });
    if (!r.ok) throw new Error(`Netlify respondeu ${r.status}`);
  } catch (e) {
    await registrar('falhou', String((e as Error).message ?? e));
    return json({ erro: 'O Netlify não aceitou o pedido de publicação. Tente de novo em instantes.' }, 502);
  }
  await registrar('enviado', '');
  return json({ mensagem: 'Publicação enviada. O site atualiza em cerca de 2 minutos.' });
});
