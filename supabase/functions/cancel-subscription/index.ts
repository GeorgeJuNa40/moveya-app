// ============================================================================
// Move yA — Edge Function: cancel-subscription   (Verify JWT: ACTIVADO)
// ----------------------------------------------------------------------------
// Cancela la suscripción SaaS del estudio EN LA PASARELA para que NO se le
// vuelva a cobrar automáticamente:
//   • Mercado Pago: PUT /preapproval/{id} { status: 'cancelled' }
//   • Stripe:       stripe.subscriptions.cancel(id)
// y deja el estudio en estado CANCELED (corta el cobro recurrente de inmediato).
//
// Quién puede: el DUEÑO (STUDIO_ADMIN) de su propio estudio, o el dueño de la
// plataforma (platform_owner) para cualquier estudio (pasando { studioId }).
//
// Secrets: SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY,
//          MP_ACCESS_TOKEN, STRIPE_SECRET_KEY.
// ============================================================================
import Stripe from 'npm:stripe@17.0.0';
import { createClient } from 'npm:@supabase/supabase-js@2';

const MP_API = 'https://api.mercadopago.com';
const MP_TOKEN = Deno.env.get('MP_ACCESS_TOKEN') ?? '';
const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY') ?? '', {
  apiVersion: '2024-06-20',
  httpClient: Stripe.createFetchHttpClient(),
});

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (b: unknown, s = 200) =>
  new Response(JSON.stringify(b), { status: s, headers: { ...cors, 'Content-Type': 'application/json' } });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return json({ ok: false, error: 'Método no permitido' }, 405);
  try {
    const authHeader = req.headers.get('Authorization') ?? '';
    const asUser = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: ud } = await asUser.auth.getUser();
    if (!ud.user) return json({ ok: false, error: 'No autorizado' }, 401);

    const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
    const { data: me } = await admin.from('users').select('studio_id, role, platform_owner').eq('id', ud.user.id).maybeSingle();
    if (!me) return json({ ok: false, error: 'No encontrado' }, 404);

    const body = await req.json().catch(() => ({}));
    const studioId = String(body.studioId ?? me.studio_id ?? '');
    if (!studioId) return json({ ok: false, error: 'Falta el estudio' }, 400);

    const ownsStudio = me.studio_id === studioId && me.role === 'STUDIO_ADMIN';
    if (!ownsStudio && !me.platform_owner) return json({ ok: false, error: 'Sin permiso' }, 403);

    const { data: studio } = await admin.from('studios').select('subscription, whatsapp').eq('id', studioId).maybeSingle();
    if (!studio) return json({ ok: false, error: 'Estudio no encontrado' }, 404);
    const sub = (studio.subscription ?? {}) as Record<string, unknown>;

    let detail = 'No había suscripción recurrente activa; se marcó como cancelada.';

    // --- Cancelar en Mercado Pago ---
    if (sub.mpPreapprovalId) {
      const id = String(sub.mpPreapprovalId);
      const res = await fetch(`${MP_API}/preapproval/${id}`, {
        method: 'PUT',
        headers: { 'content-type': 'application/json', Authorization: `Bearer ${MP_TOKEN}` },
        body: JSON.stringify({ status: 'cancelled' }),
      });
      if (!res.ok) {
        // Puede que ya estuviera cancelado: verifica el estado real antes de fallar.
        const chk = await fetch(`${MP_API}/preapproval/${id}`, { headers: { Authorization: `Bearer ${MP_TOKEN}` } });
        const cd = await chk.json().catch(() => ({}));
        if (cd?.status !== 'cancelled') {
          const err = await res.json().catch(() => ({}));
          return json({ ok: false, error: `No se pudo cancelar en Mercado Pago: ${err?.message ?? res.status}` }, 502);
        }
      }
      detail = 'Suscripción de Mercado Pago cancelada: no se volverá a cobrar.';
    }

    // --- Cancelar en Stripe ---
    if (sub.stripeSubscriptionId) {
      try {
        await stripe.subscriptions.cancel(String(sub.stripeSubscriptionId));
      } catch (e) {
        const msg = String((e as Error)?.message ?? e);
        if (!/no such|already canceled|resource_missing/i.test(msg)) {
          return json({ ok: false, error: `No se pudo cancelar en Stripe: ${msg}` }, 502);
        }
      }
      detail = 'Suscripción de Stripe cancelada: no se volverá a cobrar.';
    }

    // --- Dejar el estudio en CANCELED (corta el acceso/cobro recurrente) ---
    const next = { ...sub, status: 'CANCELED', cancelAtPeriodEnd: true, canceledAt: new Date().toISOString() };
    const whatsapp = { ...((studio.whatsapp ?? {}) as Record<string, unknown>), aiActive: false };
    await admin.from('studios').update({ subscription: next, whatsapp }).eq('id', studioId);

    return json({ ok: true, detail });
  } catch (e) {
    return json({ ok: false, error: String((e as Error)?.message ?? e) }, 500);
  }
});
