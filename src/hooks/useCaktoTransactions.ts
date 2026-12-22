import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase'; // ajusta para o caminho do teu client

export interface CaktoTransaction {
  id: string;
  cakto_order_id: string;
  event_type: string;
  buyer_email: string;
  user_id: string | null;
  plan: 'monthly' | 'annual' | 'unknown' | string;
  amount_cents: number;
  currency: string;
  status: 'paid' | 'renewed' | 'refunded' | 'canceled' | 'chargeback' | 'pending' | string;
  paid_at: string | null;
  created_at: string;
}

export function useCaktoTransactions() {
  const [transactions, setTransactions] = useState<CaktoTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    if (!supabase) {
      setError('Cliente Supabase não configurado.');
      setLoading(false);
      return;
    }

    setLoading(true);
    const { data, error: err } = await supabase
      .from('cakto_transactions')
      .select('*')
      .order('created_at', { ascending: false });

    if (err) {
      setError(err.message);
    } else {
      setError(null);
      setTransactions((data ?? []) as CaktoTransaction[]);
    }
    setLoading(false);
  }

  useEffect(() => {
    load();
    const interval = setInterval(load, 30_000);
    return () => clearInterval(interval);
  }, []);

  const paidRows = transactions.filter((t) => t.status === 'paid' || t.status === 'renewed');
  const pendingRows = transactions.filter((t) => t.status === 'pending');

  const paidRevenueCents = paidRows.reduce((acc, t) => acc + (t.amount_cents || 0), 0);
  const pendingRevenueCents = pendingRows.reduce((acc, t) => acc + (t.amount_cents || 0), 0);
  const avgTicketCents = paidRows.length ? Math.round(paidRevenueCents / paidRows.length) : 0;

  const todayKey = new Date().toISOString().slice(0, 10);
  const todayRevenueCents = paidRows
    .filter((t) => (t.paid_at ?? t.created_at).slice(0, 10) === todayKey)
    .reduce((acc, t) => acc + (t.amount_cents || 0), 0);

  return {
    transactions,
    loading,
    error,
    refresh: load,
    metrics: {
      todayRevenueCents,
      paidRevenueCents,
      pendingRevenueCents,
      avgTicketCents,
      monthCount: paidRows.length,
    },
  };
}