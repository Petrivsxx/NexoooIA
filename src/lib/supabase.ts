import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);
export const isDemoSimulatorEnabled = false;

export const CAKTO_SLOTS: Record<string, string> = {
  monthly: "https://pay.cakto.com.br/swo6vki_1519618",
  annual: "https://pay.cakto.com.br/4q6yrrb_1519818",
  mensal: "https://pay.cakto.com.br/swo6vki_1519618",
  anual: "https://pay.cakto.com.br/4q6yrrb_1519818",
  bumpAcessoExtra: "https://pay.cakto.com.br/sqm4ff9_1519910",
  bumpNichos: "https://pay.cakto.com.br/qdudogn_1519877",
  bumpSuporte: "https://pay.cakto.com.br/svueh33_1519897",
};

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabaseAnonKey!)
  : null;