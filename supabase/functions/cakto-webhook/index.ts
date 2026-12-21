import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const WEBHOOK_SECRET = Deno.env.get("CAKTO_WEBHOOK_SECRET")!;

const PROTECTED_ADMIN_EMAILS = new Set([
  "acessoadmnexoia@gmail.com",
  "acessoadmnexoia2@gmail.com",
]);

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

function jsonResponse(payload: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function detectPlan(payload: Record<string, unknown>): "monthly" | "annual" | "unknown" {
  const raw = JSON.stringify(payload).toLowerCase();
  if (raw.includes("annual") || raw.includes("anual") || raw.includes("365")) return "annual";
  if (raw.includes("monthly") || raw.includes("mensal") || raw.includes("30")) return "monthly";
  return "unknown";
}

function addDays(base: Date, days: number): string {
  const d = new Date(base.getTime());
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString();
}

async function findAuthUserIdByEmail(email: string): Promise<string | null> {
  const target = email.toLowerCase();
  const perPage = 200;

  for (let page = 1; page <= 20; page++) {
    const { data, error } = await supabase.auth.admin.listUsers({ page, perPage });
    if (error) {
      throw new Error(`Failed to list auth users: ${error.message}`);
    }

    const found = data.users.find(
      (u: { id?: string; email?: string | null }) => u.email?.toLowerCase() === target,
    );
    if (found?.id) return found.id;

    if (data.users.length < perPage) break;
  }

  return null;
}

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405 });
  }

  const url = new URL(req.url);
  const providedSecret =
    req.headers.get("x-webhook-secret") ||
    req.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ||
    url.searchParams.get("token");

  if (!WEBHOOK_SECRET || providedSecret !== WEBHOOK_SECRET) {
    return jsonResponse({ error: "Unauthorized" }, 401);
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return jsonResponse({ error: "Invalid JSON" }, 400);
  }

  const data = (body.data as Record<string, unknown>) ?? body;
  const customer =
    (data.customer as Record<string, unknown>) ??
    (body.customer as Record<string, unknown>) ??
    {};

  const email = String(customer.email || data.email || body.email || "")
    .trim()
    .toLowerCase();

  if (!email) {
    return jsonResponse({ error: "Missing customer email" }, 400);
  }

  const eventName = String(body.event || body.type || data.status || "unknown").toLowerCase();
  const orderId = String(data.id || data.order_id || body.order_id || crypto.randomUUID());
  const eventKey = `${orderId}:${eventName}`;

  const { data: existingEvent } = await supabase
    .from("webhook_events")
    .select("event_key")
    .eq("event_key", eventKey)
    .maybeSingle();

  if (existingEvent) {
    return jsonResponse({ ok: true, deduplicated: true }, 200);
  }

  const { error: eventInsertErr } = await supabase
    .from("webhook_events")
    .insert({ event_key: eventKey, source: "cakto" });

  if (eventInsertErr) {
    return jsonResponse({ error: eventInsertErr.message }, 500);
  }

  const plan = detectPlan(body);
  const amountRaw = Number(data.amount ?? data.price ?? body.amount ?? 0);
  const amountCents = amountRaw > 1000 ? Math.round(amountRaw) : Math.round(amountRaw * 100);

  let userId: string | null = null;
  const { data: existingProfile } = await supabase
    .from("profiles")
    .select("id, role, expires_at")
    .ilike("email", email)
    .maybeSingle();

  if (existingProfile?.id) {
    userId = existingProfile.id;
  } else {
    const tempPassword = crypto.randomUUID() + "Aa1!";
    const { data: created, error: createErr } = await supabase.auth.admin.createUser({
      email,
      password: tempPassword,
      email_confirm: true,
    });

    if (createErr) {
      const msg = createErr.message?.toLowerCase() ?? "";
      const isDuplicate =
        createErr.status === 422 ||
        msg.includes("already") ||
        msg.includes("registered") ||
        msg.includes("exists");

      if (!isDuplicate) {
        return jsonResponse({ error: createErr.message }, 500);
      }

      try {
        userId = await findAuthUserIdByEmail(email);
      } catch (lookupErr) {
        return jsonResponse(
          { error: lookupErr instanceof Error ? lookupErr.message : "User lookup failed" },
          500,
        );
      }

      if (!userId) {
        return jsonResponse({ error: "Existing auth user could not be resolved" }, 500);
      }
    } else {
      userId = created.user.id;
    }
  }

  const isApproved =
    eventName.includes("approved") ||
    eventName.includes("paid") ||
    eventName.includes("renew") ||
    eventName.includes("completed");

  const isRevoked =
    eventName.includes("refund") ||
    eventName.includes("chargeback") ||
    eventName.includes("cancel");

  let txStatus: "paid" | "renewed" | "refunded" | "canceled" | "chargeback" | "pending" =
    "pending";
  if (eventName.includes("renew")) txStatus = "renewed";
  else if (isApproved) txStatus = "paid";
  else if (eventName.includes("chargeback")) txStatus = "chargeback";
  else if (eventName.includes("refund")) txStatus = "refunded";
  else if (eventName.includes("cancel")) txStatus = "canceled";

  const isProtectedAdmin =
    existingProfile?.role === "admin" || PROTECTED_ADMIN_EMAILS.has(email);

  if (isProtectedAdmin) {
    const { error: profileErr } = await supabase.from("profiles").upsert({
      id: userId,
      email,
      role: "admin",
      status: "active",
    });
    if (profileErr) return jsonResponse({ error: profileErr.message }, 500);
  } else if (isApproved) {
    const days = plan === "annual" ? 365 : 30;
    const currentExp = existingProfile?.expires_at ? new Date(existingProfile.expires_at) : null;
    const now = new Date();
    const baseDate = currentExp && currentExp > now ? currentExp : now;
    const nextExpiresAt = addDays(baseDate, days);

    const { error: profileErr } = await supabase.from("profiles").upsert({
      id: userId,
      email,
      role: "member",
      status: "active",
      plan: plan === "unknown" ? "monthly" : plan,
      expires_at: nextExpiresAt,
      cakto_customer_id: String(customer.id || ""),
    });
    if (profileErr) return jsonResponse({ error: profileErr.message }, 500);
  } else if (isRevoked) {
    const { error: profileErr } = await supabase.from("profiles").upsert({
      id: userId,
      email,
      role: "member",
      status: eventName.includes("refund") ? "refunded" : "canceled",
    });
    if (profileErr) return jsonResponse({ error: profileErr.message }, 500);
  }

  const { error: txErr } = await supabase.from("cakto_transactions").upsert(
    {
      cakto_order_id: orderId,
      event_type: eventName,
      buyer_email: email,
      user_id: userId,
      plan,
      amount_cents: amountCents,
      status: txStatus,
      paid_at: isApproved ? new Date().toISOString() : null,
    },
    { onConflict: "cakto_order_id" },
  );

  if (txErr) {
    return jsonResponse({ error: txErr.message }, 500);
  }

  return jsonResponse({ ok: true, userId, status: txStatus }, 200);
});