// Supabase Edge Function: cakto-webhook
// Deploy: supabase functions deploy cakto-webhook --no-verify-jwt
// Configure Secrets:
//   supabase secrets set CAKTO_WEBHOOK_SECRET=seu_segredo_aqui
//   (SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY são injetados automaticamente pelo Supabase)

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.4';

/**
 * Mapa de dias de acesso por product_id da Cakto.
 * Substitua as chaves pelos IDs reais dos produtos/ofertas configurados na Cakto.
 */
const PRODUCT_DAYS_MAP: Record<string, { days: number; planName: string }> = {
  nexo_mensal: { days: 30, planName: 'Plano Mensal' },
  nexo_anual: { days: 365, planName: 'Plano Anual' },
  nexo_bump_extra: { days: 365, planName: '+1 Acesso Anual Extra' },
  // Order bumps sem adição de dias (apenas registro financeiro)
  nexo_bump_nichos: { days: 0, planName: 'Melhores nichos' },
  nexo_bump_suporte: { days: 0, planName: 'Suporte Exclusivo Direcionado' },
  nexo_bump_vip: { days: 0, planName: 'Grupo VIP' },
};

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let result = 0;
  for (let i = 0; i < a.length; i++) {
    result |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return result === 0;
}

function addDaysFromMax(currentExpiresAt: string | null, days: number): string {
  const now = new Date();
  let base = now;
  if (currentExpiresAt) {
    const parsed = new Date(currentExpiresAt);
    if (!Number.isNaN(parsed.getTime()) && parsed.getTime() > now.getTime()) {
      base = parsed;
    }
  }
  const next = new Date(base.getTime());
  next.setUTCDate(next.getUTCDate() + days);
  return next.toISOString();
}

function jsonResponse(body: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

Deno.serve(async (req: Request) => {
  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Método não permitido.' }, 405);
  }

  const webhookSecret = Deno.env.get('CAKTO_WEBHOOK_SECRET') ?? '';
  const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';

  if (!webhookSecret || !supabaseUrl || !serviceRoleKey) {
    return jsonResponse({ error: 'Variáveis de ambiente do servidor não configuradas.' }, 500);
  }

  // 1. Validação do segredo do webhook (aceita header dedicado ou secret no payload)
  const rawBody = await req.text();
  let payload: Record<string, unknown>;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return jsonResponse({ error: 'JSON inválido.' }, 400);
  }

  const headerSecret =
    req.headers.get('x-cakto-secret') ??
    req.headers.get('x-webhook-secret') ??
    (typeof payload.secret === 'string' ? payload.secret : '');

  if (!headerSecret || !timingSafeEqual(headerSecret, webhookSecret)) {
    return jsonResponse({ error: 'Assinatura/segredo inválido.' }, 401);
  }

  // 2. Normalização do evento Cakto
  const eventType = String(payload.event ?? payload.event_type ?? '').toLowerCase();
  const data = (payload.data ?? payload) as Record<string, unknown>;
  const orderId = String(data.id ?? data.order_id ?? data.refId ?? '');
  const eventId = String(payload.event_id ?? `${eventType}:${orderId || crypto.randomUUID()}`);

  const customer = (data.customer ?? {}) as Record<string, unknown>;
  const customerEmail = String(customer.email ?? data.customer_email ?? '').trim().toLowerCase();
  const customerName = String(customer.name ?? data.customer_name ?? '').trim();

  const product = (data.product ?? {}) as Record<string, unknown>;
  const productId = String(product.id ?? data.product_id ?? '').trim();
  const productName = String(product.name ?? data.product_name ?? PRODUCT_DAYS_MAP[productId]?.planName ?? productId);

  const amountRaw = Number(data.amount ?? data.amount_cents ?? 0);
  const amountCents =
    data.amount_cents !== undefined ? Math.round(amountRaw) : Math.round(amountRaw * 100);

  if (!orderId || !customerEmail) {
    return jsonResponse({ error: 'Payload incompleto (order_id e customer.email obrigatórios).' }, 400);
  }

  const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  // 3. Idempotência via public.webhook_events
  const { data: existingEvent } = await supabaseAdmin
    .from('webhook_events')
    .select('id')
    .eq('event_id', eventId)
    .maybeSingle();

  if (existingEvent) {
    return jsonResponse({ ok: true, idempotent: true, message: 'Evento já processado.' }, 200);
  }

  const { error: eventInsertError } = await supabaseAdmin.from('webhook_events').insert({
    event_id: eventId,
    order_id: orderId,
    event_type: eventType,
    payload,
  });

  if (eventInsertError) {
    // Corrida simultânea no mesmo event_id
    return jsonResponse({ ok: true, idempotent: true }, 200);
  }

  // 4. Localizar ou criar usuário no Auth
  const findOrCreateUser = async (): Promise<string> => {
    const { data: existingProfile } = await supabaseAdmin
      .from('profiles')
      .select('id')
      .eq('email', customerEmail)
      .maybeSingle();

    if (existingProfile?.id) {
      return existingProfile.id as string;
    }

    const tempPassword = crypto.randomUUID() + '!Nx9';
    const { data: created, error: createError } = await supabaseAdmin.auth.admin.createUser({
      email: customerEmail,
      password: tempPassword,
      email_confirm: true,
      user_metadata: { full_name: customerName },
    });

    if (createError || !created.user) {
      throw new Error(createError?.message ?? 'Falha ao criar usuário no Auth.');
    }

    return created.user.id;
  };

  // 5. Tratamento de aprovação, renovação, estorno ou cancelamento
  const isApproved =
    eventType.includes('approved') ||
    eventType.includes('paid') ||
    eventType.includes('order_bump');
  const isRefundOrChargeback =
    eventType.includes('refund') || eventType.includes('chargeback');
  const isCanceled = eventType.includes('cancel');

  const productMeta = PRODUCT_DAYS_MAP[productId] ?? { days: 0, planName: productName };

  if (isApproved) {
    const userId = await findOrCreateUser();

    const { data: currentProfile } = await supabaseAdmin
      .from('profiles')
      .select('expires_at, plan_name')
      .eq('id', userId)
      .maybeSingle();

    const nextExpiresAt =
      productMeta.days > 0
        ? addDaysFromMax((currentProfile?.expires_at as string | null) ?? null, productMeta.days)
        : (currentProfile?.expires_at as string | null) ?? null;

    await supabaseAdmin.from('profiles').upsert({
      id: userId,
      email: customerEmail,
      full_name: customerName || customerEmail.split('@')[0],
      role: 'member',
      plan_name: productMeta.days > 0 ? productMeta.planName : currentProfile?.plan_name ?? 'Plano Mensal',
      subscription_status: 'active',
      expires_at: nextExpiresAt,
    });

    await supabaseAdmin.from('cakto_sales').upsert(
      {
        order_id: orderId,
        event_type: eventType,
        customer_email: customerEmail,
        customer_name: customerName,
        product_id: productId || 'desconhecido',
        product_name: productName,
        amount_cents: amountCents,
        status: 'paid',
        days_added: productMeta.days,
      },
      { onConflict: 'order_id' },
    );

    return jsonResponse({ ok: true, status: 'paid', days_added: productMeta.days, expires_at: nextExpiresAt });
  }

  if (isRefundOrChargeback || isCanceled) {
    const nextSubStatus = eventType.includes('chargeback')
      ? 'chargeback'
      : isRefundOrChargeback
        ? 'refunded'
        : 'canceled';

    await supabaseAdmin
      .from('profiles')
      .update({
        subscription_status: nextSubStatus,
        expires_at: new Date().toISOString(),
      })
      .eq('email', customerEmail);

    await supabaseAdmin.from('cakto_sales').upsert(
      {
        order_id: orderId,
        event_type: eventType,
        customer_email: customerEmail,
        customer_name: customerName,
        product_id: productId || 'desconhecido',
        product_name: productName,
        amount_cents: amountCents,
        status: nextSubStatus,
        days_added: 0,
      },
      { onConflict: 'order_id' },
    );

    return jsonResponse({ ok: true, status: nextSubStatus });
  }

  // Outros eventos (ex.: pix_generated / aguardando pagamento)
  await supabaseAdmin.from('cakto_sales').upsert(
    {
      order_id: orderId,
      event_type: eventType || 'pending',
      customer_email: customerEmail,
      customer_name: customerName,
      product_id: productId || 'desconhecido',
      product_name: productName,
      amount_cents: amountCents,
      status: 'pending',
      days_added: 0,
    },
    { onConflict: 'order_id' },
  );

  return jsonResponse({ ok: true, status: 'pending' });
});
