import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

interface CaktoTransaction {
  id?: string;
  cakto_order_id?: string;
  event_type?: string;
  buyer_email?: string;
  plan?: string;
  amount_cents?: number;
  status?: string;
  paid_at?: string | null;
}

export function AdminCaktoDashboard() {
  const [transactions, setTransactions] = useState<CaktoTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const client = supabase;
    if (!client) {
      setLoading(false);
      setErrorMsg("Supabase não configurado.");
      return;
    }

    let active = true;

    const loadTransactions = async () => {
      setLoading(true);
      setErrorMsg(null);

      const { data, error } = await client
        .from("cakto_transactions")
        .select("*");

      if (!active) return;

      if (error) {
        setErrorMsg(error.message);
        setTransactions([]);
      } else {
        setTransactions((data as CaktoTransaction[]) ?? []);
      }

      setLoading(false);
    };

    void loadTransactions();

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <div>A carregar transações...</div>;
  }

  if (errorMsg) {
    return <div>{errorMsg}</div>;
  }

  return (
    <div>
      <h2>Transações Cakto</h2>
      <pre>{JSON.stringify(transactions, null, 2)}</pre>
    </div>
  );
}

export default AdminCaktoDashboard;