import React, { useState } from 'react';
import { UserPlus, CalendarPlus, LogIn, ClockAlert, Shield } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getDaysRemaining } from '../utils/nexoLogic';

interface DemoBuyerSimulatorProps {
  compact?: boolean;
  onLoginSuccess?: () => void;
}

export const DemoBuyerSimulator: React.FC<DemoBuyerSimulatorProps> = ({
  compact = false,
  onLoginSuccess,
}) => {
  const {
    profile,
    demoBuyers,
    demoCreateBuyer,
    demoApplyExtraDays,
    demoSimulateExpiration,
    demoSwitchToProfile,
  } = useAuth();

  const [fullName, setFullName] = useState('Mariana Souza');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('demo123');
  const [plan, setPlan] = useState<'mensal' | 'anual'>('mensal');
  const [feedback, setFeedback] = useState('');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const targetEmail =
      email.trim() || `comprador${Math.floor(100 + Math.random() * 899)}@teste.com`;
    const created = demoCreateBuyer({
      email: targetEmail,
      password: password.trim() || 'demo123',
      fullName: fullName.trim() || 'Comprador Demo',
      plan,
    });
    setEmail('');
    setFeedback(
      `Comprador ${created.profile.email} criado (${plan === 'anual' ? '+365d' : '+30d'}).`,
    );
  };

  return (
    <div
      className={`${
        compact ? 'space-y-4' : 'bg-[#0C0C11] border border-white/10 rounded-2xl p-5 space-y-5'
      }`}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="text-sm font-semibold text-white">
            Simulador de Comprador (Ambiente Demo)
          </h3>
          <p className="text-xs text-zinc-400 mt-0.5">
            Valide planos, soma de dias por Order Bump e o bloqueio de expiração sem chamar a Cakto
            real.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            demoSwitchToProfile('demo-admin');
            setFeedback('Alternado para visão Admin.');
            onLoginSuccess?.();
          }}
          className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg border border-white/15 text-zinc-200 hover:bg-white/[0.08] whitespace-nowrap shrink-0 transition-colors"
        >
          <Shield className="w-3.5 h-3.5" />
          Voltar Admin
        </button>
      </div>

      <form onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs text-zinc-400 mb-1">Nome do comprador</label>
          <input
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Ex.: Mariana Souza"
            className="w-full px-3 py-2 text-xs rounded-lg bg-[#07070A] border border-white/10 text-zinc-100 focus:outline-none focus:border-sky-400/60"
          />
        </div>
        <div>
          <label className="block text-xs text-zinc-400 mb-1">E-mail de teste</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="auto se vazio"
            className="w-full px-3 py-2 text-xs rounded-lg bg-[#07070A] border border-white/10 text-zinc-100 focus:outline-none focus:border-sky-400/60"
          />
        </div>
        <div>
          <label className="block text-xs text-zinc-400 mb-1">Senha de teste</label>
          <input
            type="text"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-3 py-2 text-xs rounded-lg bg-[#07070A] border border-white/10 text-zinc-100 focus:outline-none focus:border-sky-400/60"
          />
        </div>
        <div>
          <label className="block text-xs text-zinc-400 mb-1">Plano inicial</label>
          <select
            value={plan}
            onChange={(e) => setPlan(e.target.value as 'mensal' | 'anual')}
            className="w-full px-3 py-2 text-xs rounded-lg bg-[#07070A] border border-white/10 text-zinc-100 focus:outline-none focus:border-sky-400/60"
          >
            <option value="mensal">Mensal (+30 dias)</option>
            <option value="anual">Anual (+365 dias)</option>
          </select>
        </div>
        <button
          type="submit"
          className="sm:col-span-2 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-white text-zinc-950 font-semibold text-xs hover:bg-zinc-200 transition-colors"
        >
          <UserPlus className="w-3.5 h-3.5" />
          Criar comprador fictício
        </button>
      </form>

      {feedback && (
        <p className="text-xs text-sky-300 bg-sky-500/10 border border-sky-400/20 rounded-lg px-3 py-2">
          {feedback}
        </p>
      )}

      <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
        {demoBuyers.map(({ profile: buyer }) => {
          const daysLeft = getDaysRemaining(buyer.expires_at);
          const isCurrent = profile?.id === buyer.id;
          return (
            <div
              key={buyer.id}
              className="border border-white/[0.08] bg-white/[0.02] rounded-xl p-3 space-y-2.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-white truncate">
                    {buyer.full_name}
                    {isCurrent && <span className="ml-2 text-sky-400 font-normal">(logado)</span>}
                  </p>
                  <p className="text-[11px] text-zinc-400 truncate">
                    {buyer.email} · {buyer.plan_name} ·{' '}
                    <span className="tabular-nums font-mono text-zinc-300">
                      {buyer.subscription_status === 'active' && daysLeft > 0
                        ? `${daysLeft}d restantes`
                        : buyer.subscription_status}
                    </span>
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    demoApplyExtraDays(buyer.id, 30, 'Renovação Mensal (+30d)', 12089);
                    setFeedback(`+30 dias somados em ${buyer.email}.`);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-medium rounded-lg border border-white/10 text-zinc-200 hover:bg-white/[0.08] transition-colors"
                >
                  <CalendarPlus className="w-3 h-3" />
                  +30d
                </button>
                <button
                  type="button"
                  onClick={() => {
                    demoApplyExtraDays(buyer.id, 365, 'Order Bump +1 Acesso Anual', 8799);
                    setFeedback(`+365 dias somados em ${buyer.email}.`);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-medium rounded-lg border border-sky-400/25 text-sky-300 hover:bg-sky-500/10 transition-colors"
                >
                  <CalendarPlus className="w-3 h-3" />
                  +365d Bump
                </button>
                <button
                  type="button"
                  onClick={() => {
                    demoSwitchToProfile(buyer.id);
                    onLoginSuccess?.();
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-medium rounded-lg border border-white/10 text-zinc-200 hover:bg-white/[0.08] transition-colors"
                >
                  <LogIn className="w-3 h-3" />
                  Entrar como comprador
                </button>
                <button
                  type="button"
                  onClick={() => {
                    demoSimulateExpiration(buyer.id, 'expired');
                    setFeedback(`Expiração simulada para ${buyer.email}.`);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-medium rounded-lg border border-rose-500/30 text-rose-300 hover:bg-rose-500/10 transition-colors"
                >
                  <ClockAlert className="w-3 h-3" />
                  Simular expiração agora
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
