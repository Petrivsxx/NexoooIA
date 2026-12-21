import React from 'react';
import { ArrowRight, Check, FolderKanban, Infinity as InfinityIcon, Sparkles } from 'lucide-react';
import { SpotlightCard } from './SpotlightCard';

interface InfiniteCreditsViewProps {
  onNewProject: () => void;
  onOpenProjects: () => void;
}

const BENEFITS = [
  'Criação ilimitada de prompts estruturados para Sites e Apps PWA',
  'Prospecção local contínua sem consumo de créditos extras',
  'Scripts de abordagem em 5 etapas traduzidos (PT, EN e ES)',
  'Histórico salvo e editável em Meus Projetos a qualquer momento',
  'Portfólio IA e faixas de precificação integrados no mesmo fluxo',
  'Atualizações de estrutura e melhorias liberadas sem custo adicional',
];

export const InfiniteCreditsView: React.FC<InfiniteCreditsViewProps> = ({
  onNewProject,
  onOpenProjects,
}) => {
  return (
    <div className="max-w-4xl mx-auto py-4 space-y-8">
      {/* Centered Editorial Header matching video 00:59 */}
      <div className="text-center">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-md border border-white/[0.1] bg-white/[0.02] text-[10px] tracking-[0.16em] text-zinc-400 mb-5">
          <span className="w-1 h-1 rounded-full bg-zinc-400" />
          RECURSO EXCLUSIVO
        </div>
        <h1 className="text-4xl sm:text-5xl font-display font-bold tracking-tight text-white">
          Créditos infinitos
        </h1>
        <div className="heading-underline-glow" aria-hidden="true" />
        <p className="mt-5 text-sm text-zinc-400 max-w-md mx-auto leading-relaxed">
          Tecnologia exclusiva do Nexo IA. Gratuito para membros.
        </p>
      </div>

      {/* Central Framed Action Card */}
      <SpotlightCard className="p-7 sm:p-10 text-center space-y-7 animate-nexo-in stagger-1">
        <div className="mx-auto w-14 h-14 rounded-2xl border border-white/[0.14] bg-white/[0.04] flex items-center justify-center shadow-[0_0_40px_rgba(255,255,255,0.06)]">
          <InfinityIcon className="w-7 h-7 text-white" />
        </div>

        <div className="space-y-2.5 max-w-lg mx-auto">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-emerald-400/25 bg-emerald-500/10 text-[10px] font-mono tracking-[0.12em] text-emerald-300">
            <Sparkles className="w-3 h-3" />
            LIBERADO PARA MEMBROS
          </div>
          <h2 className="text-xl sm:text-2xl font-display font-bold text-white tracking-tight">
            Crie quantos projetos quiser, sem trava de saldo
          </h2>
          <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
            Estruture nicho, prospecção, identidade visual, script de pré-venda e prompt completo
            de handoff quantas vezes precisar para fechar mais clientes no mês.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-xl mx-auto pt-1">
          {[
            { label: 'Gerações', value: 'Ilimitadas' },
            { label: 'Custo extra', value: 'R$ 0,00' },
            { label: 'Projetos ativos', value: 'Sem teto' },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-white/[0.08] bg-[#060608] py-3 px-4"
            >
              <p className="text-[10px] uppercase tracking-[0.12em] text-zinc-500">{stat.label}</p>
              <p className="text-base font-display font-bold text-white mt-0.5 tabular-nums">
                {stat.value}
              </p>
            </div>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={onNewProject}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-white text-zinc-950 font-semibold text-sm hover:bg-zinc-200 transition-colors"
          >
            Criar novo projeto
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onOpenProjects}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-white/15 bg-white/[0.02] text-sm font-medium text-zinc-200 hover:bg-white/[0.06] transition-colors"
          >
            <FolderKanban className="w-4 h-4" />
            Ver meus projetos
          </button>
        </div>
      </SpotlightCard>

      {/* Bottom 2x3 Check Grid matching video 00:59 */}
      <SpotlightCard className="p-6 sm:p-8 space-y-5 animate-nexo-in stagger-2">
        <div className="flex items-center justify-between gap-4 border-b border-white/[0.06] pb-4">
          <h2 className="text-[11px] font-semibold tracking-[0.14em] text-white">
            O QUE VOCÊ GANHA
          </h2>
          <span className="text-[10px] font-mono tracking-[0.12em] text-zinc-500">
            06 BENEFÍCIOS ATIVOS
          </span>
        </div>

        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
          {BENEFITS.map((benefit) => (
            <li key={benefit} className="flex items-start gap-3 text-xs sm:text-[13px] text-zinc-300">
              <span className="w-5 h-5 rounded-md border border-white/[0.12] bg-white/[0.04] flex items-center justify-center shrink-0 mt-0.5">
                <Check className="w-3 h-3 text-white" />
              </span>
              <span className="leading-relaxed">{benefit}</span>
            </li>
          ))}
        </ul>
      </SpotlightCard>
    </div>
  );
};
