import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() ?? '';
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() ?? '';

/**
 * Explicit flag indicating whether real Supabase credentials are configured.
 * When false, AuthContext and data views operate in explicit Demo/Local mode.
 */
export const isSupabaseConfigured = Boolean(
  supabaseUrl && supabaseAnonKey && supabaseUrl.startsWith('http'),
);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;

export const isDemoSimulatorEnabled = (() => {
  const envFlag = import.meta.env.VITE_ENABLE_DEMO_SIMULATOR as string | undefined;
  if (envFlag === 'false') return false;
  if (envFlag === 'true') return true;
  return !isSupabaseConfigured || Boolean(import.meta.env.DEV);
})();

export const CAKTO_SLOTS = {
  anual:
    (import.meta.env.VITE_CAKTO_CHECKOUT_ANUAL_URL as string | undefined)?.trim() ||
    'https://pay.cakto.com.br/4q6yrrb_1519818',
  mensal:
    (import.meta.env.VITE_CAKTO_CHECKOUT_MENSAL_URL as string | undefined)?.trim() ||
    'https://pay.cakto.com.br/swo6vki_1519618',
  bumpNichos:
    (import.meta.env.VITE_CAKTO_BUMP_NICHOS_URL as string | undefined)?.trim() ||
    'https://pay.cakto.com.br/qdudogn_1519877',
  bumpSuporte:
    (import.meta.env.VITE_CAKTO_BUMP_SUPORTE_URL as string | undefined)?.trim() ||
    'https://pay.cakto.com.br/svueh33_1519897',
  bumpVip: (import.meta.env.VITE_CAKTO_BUMP_VIP_URL as string | undefined)?.trim() || '',
  bumpAcessoExtra:
    (import.meta.env.VITE_CAKTO_BUMP_ACESSO_EXTRA_URL as string | undefined)?.trim() ||
    'https://pay.cakto.com.br/sqm4ff9_1519910',
};
