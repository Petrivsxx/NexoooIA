import type { IncomingMessage, ServerResponse } from 'node:http';
import { createClient } from '@supabase/supabase-js';

type ApiRequest = IncomingMessage & {
  method?: string;
  body?: unknown;
};

type ApiResponse = ServerResponse & {
  status: (code: number) => ApiResponse;
  json: (data: unknown) => void;
};

type PlanValue = 'monthly' | 'annual' | 'unknown';
type StatusValue =
  | 'paid'
  | 'renewed'
  | 'refunded'
  | 'canceled'
  | 'chargeback'
  | 'pending';

const supabaseUrl = process.env.SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const webhookSecret = process.env.CAKTO_WEBHOOK_SECRET;

function normalizePlan(raw: unknown): PlanValue {
  const value = String(raw ?? '').toLowerCase();
  if (value.includes('annual') || value.includes('year') || value.includes('anual')) {
    return 'annual';
  }
  if (value.includes('month') || value.includes('mensal')) {
    return 'monthly';
  }
  return 'unknown';
}

function normalizeStatusAndEvent(rawEvent: unknown, rawStatus: unknown): {
  eventType: string;
  status: StatusValue;
} {
  const event = String(rawEvent ?? rawStatus ?? 'purchase_pending').toLowerCase();

  if (event.includes('refund')) {
    return { eventType: event, status: 'refunded' };
  }
  if (event.includes('chargeback') || event.includes('dispute')) {
    return { eventType: event, status: 'chargeback' };
  }
  if (event.includes('cancel')) {
    return { eventType: event, status: 'canceled' };
  }
  if (event.includes('renew')) {
    return { eventType: event, status: 'renewed' };
  }
  if (
    event.includes('paid') ||
    event.includes('approved') ||
    event.includes('complete') ||
    event.includes('aprovad')
  ) {
    return { eventType: event, status: 'paid' };
  }
  return { eventType: event, status: 'pending' };
}

function toAmountCents(payload: Record<string, any>): number {
  if (typeof payload.amount_cents === 'number' && Number.isFinite(payload.amount_cents)) {
    return Math.round(payload.amount_cents);
  }
  const rawAmount =
    payload.amount ??
    payload.price ??
    payload.total ??
    payload.data?.amount ??
    payload.order?.amount ??
    0;
  const num = Number(String(rawAmount).replace(',', '.'));
  if (!Number.isFinite(num)) return 0;
  return Number.isInteger(num) && String(rawAmount).indexOf('.') === -1
    ? num
    : Math.round(num * 100);
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const body =
    typeof req.body === 'string'
      ? JSON.parse(req.body || '{}')
      : ((req.body ?? {}) as Record<string, any>);
  const data = body.data ?? body;

  if (webhookSecret) {
    const providedSecret =
      req.headers['x-cakto-secret'] ??
      req.headers['x-webhook-secret'] ??
      req.headers['authorization']?.toString().replace(/^Bearer\s+/i, '') ??
      body.secret ??
      data.secret;

    if (providedSecret !== webhookSecret) {
      return res.status(401).json({ error: 'Invalid webhook secret' });
    }
  }

  if (!supabaseUrl || !serviceRoleKey) {
    return res.status(500).json({ error: 'Missing Supabase server env vars' });
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false },
  });

  const orderId = String(
    data.order_id ??
      data.id ??
      body.order_id ??
      body.transaction_id ??
      `cakto_${Date.now()}`
  );

  const buyerEmail = String(
    data.customer?.email ??
      data.buyer?.email ??
      data.email ??
      body.email ??
      ''
  )
    .trim()
    .toLowerCase();

  if (!buyerEmail) {
    return res.status(400).json({ error: 'Missing buyer email' });
  }

  const { eventType, status } = normalizeStatusAndEvent(
    body.event ?? body.event_type ?? data.event,
    data.status ?? body.status
  );

  const plan = normalizePlan(
    data.offer?.name ??
      data.product?.name ??
      data.plan ??
      body.plan ??
      data.offer_name
  );

  const amountCents = toAmountCents(body);
  const currency = String(data.currency ?? body.currency ?? 'BRL').toUpperCase();

  const { data: profile } = await supabase
    .from('profiles')
    .select('id')
    .eq('email', buyerEmail)
    .maybeSingle();

  const paidAt =
    status === 'paid' || status === 'renewed'
      ? new Date(data.paid_at ?? body.paid_at ?? Date.now()).toISOString()
      : null;

  const { error: txError } = await supabase
    .from('cakto_transactions')
    .upsert(
      {
        cakto_order_id: orderId,
        event_type: eventType,
        buyer_email: buyerEmail,
        user_id: profile?.id ?? null,
        plan,
        amount_cents: amountCents,
        currency,
        status,
        paid_at: paidAt,
      },
      { onConflict: 'cakto_order_id' }
    );

  if (txError) {
    return res.status(500).json({ error: txError.message });
  }

  if (profile?.id) {
    if (status === 'paid' || status === 'renewed') {
      const days = plan === 'annual' ? 365 : 30;
      const expiresAt = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
      await supabase
        .from('profiles')
        .update({
          subscription_status: 'active',
          plan,
          expires_at: expiresAt,
        })
        .eq('id', profile.id);
    } else if (status === 'refunded' || status === 'canceled' || status === 'chargeback') {
      await supabase
        .from('profiles')
        .update({ subscription_status: 'inactive' })
        .eq('id', profile.id);
    }
  }

  return res.status(200).json({ ok: true, order_id: orderId, status, plan });
}