import type { IncomingMessage, ServerResponse } from 'node:http';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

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
const defaultBuyerPassword = process.env.DEFAULT_BUYER_PASSWORD ?? '12345678';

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

function normalizeStatusAndEvent(
  rawEvent: unknown,
  rawStatus: unknown
): { eventType: string; status: StatusValue } {
  const event = String(rawEvent ?? rawStatus ?? 'purchase_pending').toLowerCase();

  if (event.includes('refund')) return { eventType: event, status: 'refunded' };
  if (event.includes('chargeback') || event.includes('dispute')) {
    return { eventType: event, status: 'chargeback' };
  }
  if (event.includes('cancel')) return { eventType: event, status: 'canceled' };
  if (event.includes('renew')) return { eventType: event, status: 'renewed' };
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

function toAmountCents(body: Record<string, any>, data: Record<string, any>): number {
  const rawCents = body.amount_cents ?? data.amount_cents;
  if (typeof rawCents === 'number' && Number.isFinite(rawCents)) {
    return Math.round(rawCents);
  }

  const rawAmount =
    data.amount ??
    data.price ??
    data.total ??
    data.order?.amount ??
    body.amount ??
    body.price ??
    body.total ??
    body.order?.amount ??
    0;

  const str = String(rawAmount).trim().replace(',', '.');
  const num = Number(str);
  if (!Number.isFinite(num)) return 0;

  if (str.includes('.')) {
    return Math.round(num * 100);
  }
  return Math.round(num);
}

async function findAuthUserIdByEmail(
  supabase: SupabaseClient,
  email: string
): Promise<string | null> {
  let page = 1;
  while (page <= 10) {
    const { data, error } = await supabase.auth.admin.listUsers({ page, perPage: 200 });
    if (error || !data?.users?.length) break;

    const match = data.users.find((u) => (u.email ?? '').toLowerCase() === email);
    if (match?.id) return match.id;

    if (data.users.length < 200) break;
    page += 1;
  }
  return null;
}

async function ensureAuthUser(
  supabase: SupabaseClient,
  email: string,
  plan: PlanValue
): Promise<{ userId: string | null; invited: boolean; error?: string; code?: string }> {
  const { data: existingProfile } = await supabase
    .from('profiles')
    .select('id')
    .ilike('email', email)
    .maybeSingle();

  const existingId = existingProfile?.id ?? (await findAuthUserIdByEmail(supabase, email));

  if (existingId) {
    const { error: updateError } = await supabase.auth.admin.updateUserById(existingId, {
      password: defaultBuyerPassword,
      email_confirm: true,
    });

    if (updateError) {
      return {
        userId: existingId,
        invited: false,
        error: updateError.message,
        code: (updateError as { code?: string } | null)?.code,
      };
    }
    return { userId: existingId, invited: false };
  }

  const { data: createdData, error: createError } = await supabase.auth.admin.createUser({
    email,
    password: defaultBuyerPassword,
    email_confirm: true,
    user_metadata: { role: 'member', plan },
  });

  if (createdData?.user?.id) {
    return { userId: createdData.user.id, invited: true };
  }

  console.error('[cakto-webhook] createUser failed', {
    email,
    message: createError?.message,
    status: createError?.status,
    code: (createError as { code?: string } | null)?.code,
  });

  return {
    userId: null,
    invited: false,
    error: createError?.message ?? 'Could not provision auth user',
    code: (createError as { code?: string } | null)?.code,
  };
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  let body: Record<string, any> = {};
  if (typeof req.body === 'string') {
    try {
      body = JSON.parse(req.body || '{}');
    } catch {
      return res.status(400).json({ error: 'Invalid JSON body' });
    }
  } else {
    body = (req.body ?? {}) as Record<string, any>;
  }

  const data = (body.data ?? body) as Record<string, any>;

  if (!webhookSecret) {
    return res.status(500).json({ error: 'Missing CAKTO_WEBHOOK_SECRET' });
  }

  const providedSecret =
    req.headers['x-cakto-secret'] ??
    req.headers['x-webhook-secret'] ??
    req.headers['authorization']?.toString().replace(/^Bearer\s+/i, '') ??
    body.secret ??
    data.secret;

  if (providedSecret !== webhookSecret) {
    return res.status(401).json({ error: 'Invalid webhook secret' });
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
    data.customer?.email ?? data.buyer?.email ?? data.email ?? body.email ?? ''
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
    data.offer?.name ?? data.product?.name ?? data.plan ?? body.plan ?? data.offer_name
  );

  const amountCents = toAmountCents(body, data);
  const currency = String(data.currency ?? body.currency ?? 'BRL').toUpperCase();
  const isActivation = status === 'paid' || status === 'renewed';
  const isRevocation =
    status === 'refunded' || status === 'canceled' || status === 'chargeback';

  let resolvedUserId: string | null = null;
  let invited = false;
  let authWarning: string | undefined;
  let authCode: string | undefined;

  if (isActivation) {
    const provisioned = await ensureAuthUser(supabase, buyerEmail, plan);
    resolvedUserId = provisioned.userId;
    invited = provisioned.invited;
    authWarning = provisioned.error;
    authCode = provisioned.code;
  } else {
    const { data: existingProfile } = await supabase
      .from('profiles')
      .select('id')
      .ilike('email', buyerEmail)
      .maybeSingle();
    resolvedUserId = existingProfile?.id ?? null;
  }

  const paidAt = isActivation
    ? new Date(data.paid_at ?? body.paid_at ?? Date.now()).toISOString()
    : null;

  const { error: txError } = await supabase.from('cakto_transactions').upsert(
    {
      cakto_order_id: orderId,
      event_type: eventType,
      buyer_email: buyerEmail,
      user_id: resolvedUserId,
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

  if (resolvedUserId) {
    const { data: currentProfile, error: profileReadError } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', resolvedUserId)
      .maybeSingle();

    if (profileReadError) {
      return res.status(500).json({ error: profileReadError.message });
    }

    const preservedRole = currentProfile?.role === 'admin' ? 'admin' : 'member';

    if (isActivation) {
      const days = plan === 'annual' ? 365 : 30;
      const expiresAt = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();

      const { error: profileUpsertError } = await supabase.from('profiles').upsert(
        {
          id: resolvedUserId,
          email: buyerEmail,
          role: preservedRole,
          status: 'active',
          subscription_status: 'active',
          plan,
          expires_at: expiresAt,
        },
        { onConflict: 'id' }
      );

      if (profileUpsertError) {
        return res.status(500).json({ error: profileUpsertError.message });
      }
    } else if (isRevocation) {
      const { error: profileUpdateError } = await supabase
        .from('profiles')
        .update({ status: 'inactive', subscription_status: 'inactive' })
        .eq('id', resolvedUserId);

      if (profileUpdateError) {
        return res.status(500).json({ error: profileUpdateError.message });
      }
    }
  }

  return res.status(200).json({
    ok: true,
    order_id: orderId,
    status,
    plan,
    user_id: resolvedUserId,
    invited,
    ...(authWarning ? { warning: authWarning } : {}),
    ...(authCode ? { auth_code: authCode } : {}),
  });
}
