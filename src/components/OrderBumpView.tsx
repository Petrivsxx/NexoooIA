import React, { useEffect, useState } from 'react';
import { Gift, Lock, ExternalLink, FlaskConical, Loader2 } from 'lucide-react';
import { CAKTO_SLOTS, isDemoSimulatorEnabled } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { SpotlightCard } from './SpotlightCard';

interface BonusCard {
  id: string;
  title: string;
  description: string;
  priceLabel: string;
  extraDays: number;
  slotKey: 'bumpNichos' | 'bumpSuporte' | 'bumpAcessoExtra';
  envVarName: string;
}

const BONUS_CARDS: BonusCard[] = [
  {
    id: 'bump-nichos',
    title: 'Os melhores nichos para começar a vender sites',
    description: 'A lista de nichos mais fáceis de abordar, com o que oferecer em cada um.',
    priceLabel: 'R$ 10,89',
    extraDays: 0,
    slotKey: 'bumpNichos',
    envVarName: 'VITE_CAKTO_BUMP_NICHOS_URL',
  },
  {
    id: 'bump-suporte',
    title: 'Suporte Exclusivo Direcionado',
    description:
      'Atendimento individual com a equipe. Você deixa o seu WhatsApp e a gente fala com você.',
    priceLabel: 'R$ 14,89',
    extraDays: 0,
    slotKey: 'bumpSuporte',
    envVarName: 'VITE_CAKTO_BUMP_SUPORTE_URL',
  },
  {
    id: 'bump-acesso-extra',
    title: '+1 acesso anual extra',
    description: 'Libere o acesso completo do Nexo IA para mais uma pessoa.',
    priceLabel: 'R$ 87,99',
    extraDays: 365,
    slotKey: 'bumpAcessoExtra',
    envVarName: 'VITE_CAKTO_BUMP_ACESSO_EXTRA_URL',
  },
];

export const OrderBumpView: React.FC = () => {
  const { profile, demoApplyExtraDays } = useAuth();
  const [feedback, setFeedback] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => setLoading(false), 380);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div className="space-y-5 max-w-6xl mx-auto">
      {/* Top framed header card */}
      <SpotlightCard className="p-6 sm:p-8 flex items-start sm:items-center gap-5">
        <span className="w-12 h-12 rounded-2xl border border-white/[0.12] bg-white/[0.03] flex items-center justify-center shrink-0 nexo-float">
          <Gift className="w-5 h-5 text-white" />
        </span>
        <div>
          <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-white">
            Seus bônus
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1 max-w-lg">
            Os bônus que você comprou ficam liberados aqui. Os que ainda não tem, dá para comprar
            agora mesmo.
          </p>
        </div>
      </SpotlightCard>

      {feedback && (
        <p className="text-xs text-emerald-300 bg-emerald-500/10 border border-emerald-500/25 rounded-xl px-4 py-3 animate-nexo-in">
          {feedback}
        </p>
      )}

      {/* Brief smooth loading transition matching video 01:09 */}
      {loading ? (
        <div className="rounded-2xl border border-white/[0.08] bg-[#060608]/80 px-6 py-16 flex flex-col items-center justify-center gap-3 animate-nexo-in">
          <Loader2 className="w-5 h-5 text-zinc-300 animate-spin" />
          <p className="text-xs text-zinc-400 tracking-wide">Carregando os seus bônus...</p>
        </div>
      ) : (
        <div className="rounded-2xl border border-white/[0.08] bg-[#060608]/80 p-4 sm:p-5 animate-nexo-in">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
            {BONUS_CARDS.map((item, idx) => {
              const checkoutUrl = CAKTO_SLOTS[item.slotKey];
              return (
                <SpotlightCard
                  key={item.id}
                  className={`group p-5 flex flex-col justify-between gap-6 nexo-lift animate-nexo-in stagger-${idx + 1}`}
                >
                  <div>
                    <div className="flex items-start gap-2.5 mb-3">
                      <Lock className="w-3.5 h-3.5 text-zinc-500 shrink-0 mt-1 transition-transform duration-300 group-hover:-rotate-12 group-hover:text-zinc-200" />
                      <h2 className="text-sm font-display font-bold text-white leading-snug">
                        {item.title}
                      </h2>
                    </div>
                    <p className="text-xs text-zinc-400 leading-relaxed pl-6">
                      {item.description}
                    </p>
                  </div>

                  <div className="space-y-2">
                    {checkoutUrl ? (
                      <a
                        href={checkoutUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="nexo-btn-shimmer w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-zinc-200 text-zinc-950 font-semibold text-xs hover:bg-white transition-all duration-200 active:scale-[0.98]"
                      >
                        Comprar por {item.priceLabel}
                        <ExternalLink className="w-3 h-3 transition-transform group-hover:translate-x-0.5" />
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={() =>
                          setFeedback(
                            `Slot Cakto pronto: configure ${item.envVarName} no .env para ativar o checkout de ${item.title}.`,
                          )
                        }
                        className="w-full inline-flex items-center justify-center py-2.5 px-4 rounded-xl bg-zinc-200 text-zinc-950 font-semibold text-xs hover:bg-white transition-colors"
                      >
                        Comprar por {item.priceLabel}
                      </button>
                    )}

                    {isDemoSimulatorEnabled && item.extraDays > 0 && profile?.role === 'member' && (
                      <button
                        type="button"
                        onClick={() => {
                          demoApplyExtraDays(profile.id, item.extraDays, item.title, 8799);
                          setFeedback(
                            `Simulado: +${item.extraDays} dias somados à validade da sua conta.`,
                          );
                        }}
                        className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border border-white/[0.12] text-[11px] text-zinc-300 hover:bg-white/[0.06] transition-colors"
                      >
                        <FlaskConical className="w-3 h-3" />
                        Simular (+{item.extraDays} dias)
                      </button>
                    )}
                  </div>
                </SpotlightCard>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
