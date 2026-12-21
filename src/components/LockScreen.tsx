import React, { useState } from 'react';
import { Lock, ExternalLink, ShieldCheck, LogOut, FlaskConical } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { CAKTO_SLOTS, isDemoSimulatorEnabled } from '../lib/supabase';
import { getLockReasonLabel } from '../utils/nexoLogic';
import { NexoLogo } from './NexoLogo';
import { DemoBuyerSimulator } from './DemoBuyerSimulator';

const ADMIN_EMAILS = new Set([
  'acessoadmnexoia@gmail.com',
  'acessoadmnexoia2@gmail.com',
]);

export const LockScreen: React.FC = () => {
  const { profile, signOut, projects } = useAuth();
  const [showSimulator, setShowSimulator] = useState(false);

  if (!profile) return null;

  const profileWithRole = profile as typeof profile & {
    funcao?: string | null;
    role?: string | null;
  };

  const normalizedEmail = profile.email?.trim().toLowerCase() ?? '';
  const isAdmin =
    profileWithRole.funcao === 'admin' ||
    profileWithRole.role === 'admin' ||
    ADMIN_EMAILS.has(normalizedEmail);

  if (isAdmin) return null;

  const formattedExpiry = profile.expires_at
    ? new Date(profile.expires_at).toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      })
    : 'Não definida';

  const reason = getLockReasonLabel(profile);
  const renewUrl = CAKTO_SLOTS.anual || CAKTO_SLOTS.mensal;

  return (
    <div className="min-h-screen bg-[#050507] bg-nexo-grid text-zinc-100 flex flex-col items-center justify-center p-6 relative overflow-hidden">
      <div className="horizon-arc -top-[420px] opacity-40" aria-hidden="true" />

      <div className="w-full max-w-lg relative z-10 bg-[#0D0D12] border border-white/10 rounded-2xl p-8 animate-nexo-modal">
        <div className="flex items-center justify-between mb-6">
          <NexoLogo size={32} showWordmark />
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-300">
            <Lock className="w-3.5 h-3.5" />
            Acesso suspenso
          </span>
        </div>

        <h1 className="text-2xl font-display font-bold tracking-tight text-white mb-2">
          Seu acesso precisa ser renovado
        </h1>
        <p className="text-sm text-zinc-400 leading-relaxed mb-6">
          Identificamos que a assinatura vinculada a{' '}
          <span className="text-zinc-200 font-medium">{profile.email}</span> não está ativa no
          momento.
        </p>

        <div className="border-t border-b border-white/[0.08] py-4 space-y-2.5 text-sm mb-6">
          <div className="flex items-center justify-between gap-4">
            <span className="text-zinc-400">Motivo</span>
            <span className="text-zinc-100 font-medium text-right">{reason}</span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-zinc-400">Data de expiração</span>
            <span className="text-zinc-100 font-mono tabular-nums">{formattedExpiry}</span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-zinc-400">Plano anterior</span>
            <span className="text-zinc-100">{profile.plan_name}</span>
          </div>
        </div>

        <div className="flex items-start gap-3 bg-white/[0.03] border border-white/[0.07] rounded-xl p-4 mb-6">
          <ShieldCheck className="w-5 h-5 text-sky-400 shrink-0 mt-0.5" />
          <p className="text-xs text-zinc-300 leading-relaxed">
            Seus <span className="text-white font-semibold tabular-nums">{projects.length}</span>{' '}
            projetos salvos continuam intactos e preservados. Assim que a renovação for confirmada
            pela Cakto, todo o workspace é liberado automaticamente.
          </p>
        </div>

        <div className="space-y-3">
          {renewUrl ? (
            <a
              href={renewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="nexo-btn-shimmer w-full inline-flex items-center justify-center gap-2 py-3 px-5 rounded-xl bg-white text-zinc-950 font-semibold text-sm hover:bg-zinc-200 transition-all active:scale-[0.98]"
            >
              Renovar acesso na Cakto
              <ExternalLink className="w-4 h-4" />
            </a>
          ) : (
            <div className="w-full text-center py-3 px-5 rounded-xl bg-white/10 border border-white/15 text-zinc-200 text-xs font-medium">
              Configure <code className="font-mono">VITE_CAKTO_CHECKOUT_ANUAL_URL</code> no{' '}
              <code className="font-mono">.env</code> para ativar o link de renovação.
            </div>
          )}

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => void signOut()}
              className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-white/10 text-sm text-zinc-300 hover:bg-white/[0.05] hover:text-white transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Sair da conta
            </button>

            {isDemoSimulatorEnabled && (
              <button
                type="button"
                onClick={() => setShowSimulator((prev) => !prev)}
                className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-sky-400/30 text-sm text-sky-300 hover:bg-sky-500/10 transition-colors"
              >
                <FlaskConical className="w-4 h-4" />
                Simulador demo
              </button>
            )}
          </div>
        </div>

        {isDemoSimulatorEnabled && showSimulator && (
          <div className="mt-6 pt-6 border-t border-white/[0.08]">
            <DemoBuyerSimulator compact />
          </div>
        )}
      </div>
    </div>
  );
};