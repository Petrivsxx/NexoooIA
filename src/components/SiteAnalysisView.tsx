import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { SpotlightCard } from './SpotlightCard';

interface SiteAnalysisViewProps {
  onStartProject: () => void;
}

const TIERS = [
  {
    id: 'simples',
    tierLabel: 'TIER 01',
    name: 'Site Simples',
    min: 'R$ 200',
    max: 'R$ 500',
    description:
      'Landing page única, design padrão, cliente pequeno (autônomo, MEI, bairro). Entrega rápida e barata.',
  },
  {
    id: 'medio',
    tierLabel: 'TIER 02',
    name: 'Site Médio',
    min: 'R$ 500',
    max: 'R$ 1.000',
    description:
      'Site institucional de 3 a 7 páginas, design personalizado, PME estruturada. Equilíbrio entre preço e qualidade.',
  },
  {
    id: 'premium',
    tierLabel: 'TIER 03',
    name: 'Site Premium',
    min: 'R$ 1.000',
    max: 'R$ 2.500',
    description:
      'Projeto profissional com design forte, várias páginas, integrações, animações e identidade visual completa. Para marcas consolidadas ou e-commerce.',
  },
];

const USAGE_BULLETS = [
  'A maioria dos sites vale entre R$ 200 e R$ 1.000.',
  'Use Simples para autônomos e MEIs.',
  'Use Médio para PMEs que já têm faturamento.',
  'Só venda na faixa Premium quando o projeto tiver design forte e várias integrações.',
];

export const SiteAnalysisView: React.FC<SiteAnalysisViewProps> = ({ onStartProject }) => {
  const [selectedTier, setSelectedTier] = useState<'simples' | 'medio' | 'premium'>('medio');

  return (
    <div className="max-w-4xl mx-auto py-4 space-y-10">
      {/* Centered Header matching reference */}
      <div className="text-center">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-md border border-white/[0.1] bg-white/[0.02] text-[10px] tracking-[0.16em] text-zinc-400 mb-5">
          <span className="w-1 h-1 rounded-full bg-zinc-400" />
          PRECIFICAÇÃO DE MERCADO
        </div>
        <h1 className="text-4xl sm:text-5xl font-display font-bold tracking-tight text-white">
          Análise de Site
        </h1>
        <div className="heading-underline-glow" aria-hidden="true" />
        <p className="mt-5 text-sm text-zinc-400 max-w-md mx-auto leading-relaxed">
          Faixas reais de preço para você fechar com o cliente sem cálculo complicado. Escolha o
          tier, apresente com confiança.
        </p>
      </div>

      {/* 3 Equal Tier Cards matching reference */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
        {TIERS.map((tier, idx) => {
          const isSelected = selectedTier === tier.id;
          return (
            <SpotlightCard
              key={tier.id}
              onClick={() => setSelectedTier(tier.id as 'simples' | 'medio' | 'premium')}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setSelectedTier(tier.id as 'simples' | 'medio' | 'premium');
                }
              }}
              className={`p-6 cursor-pointer flex flex-col justify-between animate-nexo-in stagger-${idx + 1} ${
                isSelected ? 'border-white/30 bg-[#0D0D11]' : ''
              }`}
            >
              <div>
                <p className="text-[10px] font-mono tracking-[0.16em] text-zinc-500 mb-4">
                  {tier.tierLabel}
                </p>
                <h2 className="text-lg font-display font-bold text-white mb-4">
                  {tier.name}
                </h2>
                <p className="text-xl sm:text-[22px] font-display font-bold text-white tabular-nums pb-5 border-b border-white/[0.06]">
                  {tier.min}{' '}
                  <span className="text-xs font-normal text-zinc-500 mx-0.5">a</span>{' '}
                  {tier.max}
                </p>
                <p className="mt-4 text-xs text-zinc-400 leading-relaxed">
                  {tier.description}
                </p>
              </div>
            </SpotlightCard>
          );
        })}
      </div>

      {/* Bottom Guide Card matching reference */}
      <SpotlightCard className="p-6 sm:p-7 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h2 className="text-[11px] tracking-[0.14em] font-semibold text-white">
            COMO USAR ESSAS FAIXAS
          </h2>
          <button
            type="button"
            onClick={onStartProject}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-white text-zinc-950 font-semibold text-xs hover:bg-zinc-200 transition-colors whitespace-nowrap shrink-0"
          >
            Criar prévia para este cliente
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3 text-xs text-zinc-400">
          {USAGE_BULLETS.map((bullet) => (
            <li key={bullet} className="flex items-start gap-2.5">
              <span className="w-1 h-1 rounded-full bg-zinc-400 mt-1.5 shrink-0" />
              <span>{bullet}</span>
            </li>
          ))}
        </ul>
      </SpotlightCard>
    </div>
  );
};
