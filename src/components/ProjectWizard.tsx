import React, { useMemo, useState } from 'react';
import {
  Utensils,
  Stethoscope,
  Dumbbell,
  Scale,
  Scissors,
  Wrench,
  Building2,
  ShoppingBag,
  Sparkles,
  Check,
  Copy,
  Send,
  ChevronRight,
  ChevronLeft,
} from 'lucide-react';
import type { ProjectItem } from '../types/nexo';
import { PalettePicker, PALETTE_OPTIONS } from './PalettePicker';
import { NicheGridBlock, WhatsappShareBlock, type NicheItem } from './WizardVisualBlocks';
import { TerminalModal } from './TerminalModal';

interface ProjectWizardProps {
  initialProject?: ProjectItem | null;
  onProjectSaved?: (project?: ProjectItem) => void;
  buildPrompt?: (draft: WizardDraft) => string;
}

export interface WizardDraft {
  id?: string;
  projectName: string;
  clientName: string;
  whatsappNumber: string;
  siteUrl: string;
  niche: string;
  primaryColorId: string;
  secondaryColorId: string;
  offerSummary: string;
  whatsappMessage: string;
  includeSiteLinkInWhatsapp: boolean;
}

const NICHES: NicheItem[] = [
  { id: 'restaurante', label: 'Restaurante / Delivery', icon: Utensils },
  { id: 'clinica', label: 'Clínica / Saúde', icon: Stethoscope },
  { id: 'academia', label: 'Academia / Fitness', icon: Dumbbell },
  { id: 'advocacia', label: 'Advocacia', icon: Scale },
  { id: 'barbearia', label: 'Barbearia / Estética', icon: Scissors },
  { id: 'oficina', label: 'Oficina / Mecânica', icon: Wrench },
  { id: 'imobiliaria', label: 'Imobiliária', icon: Building2 },
  { id: 'loja', label: 'Loja / E-commerce', icon: ShoppingBag },
];

const STEPS = [
  { code: '01', title: 'Nicho & Identidade', percent: 33 },
  { code: '02', title: 'Negócio & Paleta', percent: 66 },
  { code: '03', title: 'WhatsApp & Finalização', percent: 100 },
] as const;

function defaultPromptBuilder(draft: WizardDraft): string {
  const primary = PALETTE_OPTIONS.find((p) => p.id === draft.primaryColorId);
  const secondary = PALETTE_OPTIONS.find((p) => p.id === draft.secondaryColorId);

  return [
    `Crie um site profissional de alta conversão para "${draft.projectName || 'Projeto'}"`,
    `Cliente: ${draft.clientName || 'Não informado'}`,
    `Nicho: ${draft.niche}`,
    `Cor principal: ${primary?.label ?? draft.primaryColorId} (${primary?.hex ?? ''})`,
    `Cor secundária: ${secondary?.label ?? draft.secondaryColorId} (${secondary?.hex ?? ''})`,
    draft.siteUrl ? `URL de referência/prévia: ${draft.siteUrl}` : '',
    draft.offerSummary ? `Oferta e diferenciais: ${draft.offerSummary}` : '',
  ]
    .filter(Boolean)
    .join('\n');
}

export const ProjectWizard: React.FC<ProjectWizardProps> = ({
  initialProject,
  onProjectSaved,
  buildPrompt = defaultPromptBuilder,
}) => {
  const initialAny = (initialProject ?? {}) as Record<string, unknown>;

  const [stepIndex, setStepIndex] = useState(0);
  const [projectName, setProjectName] = useState(
    String(initialAny.name ?? initialAny.project_name ?? ''),
  );
  const [clientName, setClientName] = useState(
    String(initialAny.client_name ?? ''),
  );
  const [whatsappNumber, setWhatsappNumber] = useState(
    String(initialAny.whatsapp ?? initialAny.phone ?? ''),
  );
  const [siteUrl, setSiteUrl] = useState(
    String(initialAny.site_url ?? initialAny.preview_url ?? ''),
  );
  const [niche, setNiche] = useState(
    String(initialAny.niche ?? NICHES[0].id),
  );
  const [primaryColorId, setPrimaryColorId] = useState(
    String(initialAny.primary_color_id ?? PALETTE_OPTIONS[0].id),
  );
  const [secondaryColorId, setSecondaryColorId] = useState(
    String(initialAny.secondary_color_id ?? PALETTE_OPTIONS[1].id),
  );
  const [offerSummary, setOfferSummary] = useState(
    String(initialAny.offer_summary ?? ''),
  );
  const [whatsappMessage, setWhatsappMessage] = useState(
    String(
      initialAny.whatsapp_message ??
        'Olá! Montei uma proposta visual para o seu negócio e queria te mostrar como fica na prática.',
    ),
  );
  const [includeSiteLinkInWhatsapp, setIncludeSiteLinkInWhatsapp] = useState(
    Boolean(initialAny.include_site_link ?? true),
  );

  const [terminalOpen, setTerminalOpen] = useState(false);
  const [compiledPrompt, setCompiledPrompt] = useState('');
  const [copiedMsg, setCopiedMsg] = useState(false);

  const currentStep = STEPS[stepIndex];

  const draft: WizardDraft = useMemo(
    () => ({
      id: initialProject?.id,
      projectName,
      clientName,
      whatsappNumber,
      siteUrl,
      niche,
      primaryColorId,
      secondaryColorId,
      offerSummary,
      whatsappMessage,
      includeSiteLinkInWhatsapp,
    }),
    [
      initialProject?.id,
      projectName,
      clientName,
      whatsappNumber,
      siteUrl,
      niche,
      primaryColorId,
      secondaryColorId,
      offerSummary,
      whatsappMessage,
      includeSiteLinkInWhatsapp,
    ],
  );

  const finalWhatsappText = useMemo(() => {
    const cleanUrl = siteUrl.trim();
    if (!includeSiteLinkInWhatsapp || !cleanUrl) return whatsappMessage;
    return `${whatsappMessage}\n\nLink do site: ${cleanUrl}`;
  }, [whatsappMessage, includeSiteLinkInWhatsapp, siteUrl]);

  const handleOpenTerminal = () => {
    const prompt = buildPrompt(draft);
    setCompiledPrompt(prompt);
    setTerminalOpen(true);
  };

  const handleCopyWhatsapp = () => {
    if (!finalWhatsappText) return;
    void navigator.clipboard?.writeText(finalWhatsappText).catch(() => {});
    setCopiedMsg(true);
    window.setTimeout(() => setCopiedMsg(false), 2500);
  };

  const handleSendWhatsapp = () => {
    const digits = whatsappNumber.replace(/\D/g, '');
    const encoded = encodeURIComponent(finalWhatsappText);
    const url = digits
      ? `https://wa.me/${digits}?text=${encoded}`
      : `https://wa.me/?text=${encoded}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="space-y-5">
      <div className="relative rounded-2xl border border-white/10 bg-[#07070a]/95 p-4 sm:p-5 overflow-hidden">
        <div className="flex items-center justify-between gap-4 mb-3">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-zinc-400">
              Etapa {currentStep.code} · {currentStep.title}
            </p>
            <h1 className="text-lg sm:text-xl font-bold text-white mt-0.5">
              {initialProject ? 'Editar Projeto' : 'Novo Projeto'}
            </h1>
          </div>
          <div className="text-right">
            <span className="font-mono text-xl font-bold text-white tabular-nums">
              {currentStep.percent}%
            </span>
          </div>
        </div>

        <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden mb-4">
          <div
            className="h-full bg-white transition-all duration-300"
            style={{ width: `${currentStep.percent}%` }}
          />
        </div>

        <div className="grid grid-cols-3 gap-2">
          {STEPS.map((st, idx) => {
            const active = idx === stepIndex;
            const done = idx < stepIndex;
            return (
              <button
                key={st.code}
                type="button"
                onClick={() => setStepIndex(idx)}
                className={`flex items-center justify-between px-3 py-2 rounded-xl border text-left transition-colors ${
                  active
                    ? 'bg-white text-zinc-950 border-white font-semibold'
                    : done
                      ? 'bg-white/[0.06] text-white border-white/20'
                      : 'bg-[#0b0b0f] text-zinc-400 border-white/10 hover:text-white'
                }`}
              >
                <span className="font-mono text-xs">{st.code}</span>
                <span className="text-[11px] truncate ml-2 hidden sm:inline">
                  {st.title}
                </span>
                {done && <Check className="w-3.5 h-3.5 shrink-0" />}
              </button>
            );
          })}
        </div>
      </div>

      {stepIndex === 0 && (
        <div className="space-y-4">
          <NicheGridBlock
            stepNumber="01"
            niches={NICHES}
            selectedNiche={niche}
            onSelect={setNiche}
          />

          <div className="relative rounded-2xl border border-white/10 bg-[#07070a]/95 p-5 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <label className="space-y-1.5">
              <span className="text-[11px] uppercase tracking-[0.12em] text-zinc-400">
                Nome do projeto
              </span>
              <input
                type="text"
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                placeholder="Ex: Pizzaria Dom Pedro"
                className="w-full rounded-xl bg-[#0c0c10] border border-white/10 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-white/30"
              />
            </label>

            <label className="space-y-1.5">
              <span className="text-[11px] uppercase tracking-[0.12em] text-zinc-400">
                Nome do cliente
              </span>
              <input
                type="text"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="Ex: João Silva"
                className="w-full rounded-xl bg-[#0c0c10] border border-white/10 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-white/30"
              />
            </label>
          </div>
        </div>
      )}

      {stepIndex === 1 && (
        <div className="relative rounded-2xl border border-white/10 bg-[#07070a]/95 p-5 space-y-4 overflow-hidden">
          <span className="nexo-step-watermark" aria-hidden="true">
            02
          </span>

          <div className="relative z-10 space-y-4">
            <PalettePicker
              primaryId={primaryColorId}
              secondaryId={secondaryColorId}
              onChangePrimary={setPrimaryColorId}
              onChangeSecondary={setSecondaryColorId}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <label className="space-y-1.5">
                <span className="text-[11px] uppercase tracking-[0.12em] text-zinc-400">
                  WhatsApp do cliente
                </span>
                <input
                  type="text"
                  value={whatsappNumber}
                  onChange={(e) => setWhatsappNumber(e.target.value)}
                  placeholder="5543999999999"
                  className="w-full rounded-xl bg-[#0c0c10] border border-white/10 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-white/30"
                />
              </label>

              <label className="space-y-1.5">
                <span className="text-[11px] uppercase tracking-[0.12em] text-zinc-400">
                  Link do site / prévia
                </span>
                <input
                  type="url"
                  value={siteUrl}
                  onChange={(e) => setSiteUrl(e.target.value)}
                  placeholder="https://seusite.vercel.app"
                  className="w-full rounded-xl bg-[#0c0c10] border border-white/10 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-white/30"
                />
              </label>
            </div>

            <label className="block space-y-1.5">
              <span className="text-[11px] uppercase tracking-[0.12em] text-zinc-400">
                Resumo da oferta e diferenciais
              </span>
              <textarea
                rows={3}
                value={offerSummary}
                onChange={(e) => setOfferSummary(e.target.value)}
                placeholder="Descreva serviços, diferenciais e chamada principal..."
                className="w-full rounded-xl bg-[#0c0c10] border border-white/10 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-white/30"
              />
            </label>
          </div>
        </div>
      )}

      {stepIndex === 2 && (
        <div className="relative rounded-2xl border border-white/10 bg-[#07070a]/95 p-5 space-y-4 overflow-hidden">
          <span className="nexo-step-watermark" aria-hidden="true">
            03
          </span>

          <div className="relative z-10 space-y-4">
            <label className="block space-y-1.5">
              <span className="text-[11px] uppercase tracking-[0.12em] text-zinc-400">
                Mensagem de abordagem (WhatsApp)
              </span>
              <textarea
                rows={3}
                value={whatsappMessage}
                onChange={(e) => setWhatsappMessage(e.target.value)}
                className="w-full rounded-xl bg-[#0c0c10] border border-white/10 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-white/30"
              />
            </label>

            <WhatsappShareBlock
              message={whatsappMessage}
              siteUrl={siteUrl}
              includeSiteLink={includeSiteLinkInWhatsapp}
              onToggleIncludeSiteLink={setIncludeSiteLinkInWhatsapp}
            />

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleCopyWhatsapp}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-white/15 bg-white/[0.05] text-xs font-medium text-white hover:bg-white/[0.1]"
              >
                <Copy className="w-3.5 h-3.5" />
                {copiedMsg ? 'Mensagem copiada' : 'Copiar mensagem com link'}
              </button>

              <button
                type="button"
                onClick={handleSendWhatsapp}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-white/15 bg-white/[0.05] text-xs font-medium text-white hover:bg-white/[0.1]"
              >
                <Send className="w-3.5 h-3.5" />
                Abrir no WhatsApp
              </button>

              <button
                type="button"
                onClick={handleOpenTerminal}
                className="nexo-border-shimmer ml-auto inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-zinc-950 text-xs font-semibold hover:bg-zinc-200"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Gerar & Finalizar no Terminal
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          disabled={stepIndex === 0}
          onClick={() => setStepIndex((prev) => Math.max(0, prev - 1))}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-white/10 text-xs text-zinc-300 disabled:opacity-40 hover:text-white"
        >
          <ChevronLeft className="w-4 h-4" />
          Voltar
        </button>

        {stepIndex < STEPS.length - 1 ? (
          <button
            type="button"
            onClick={() => setStepIndex((prev) => Math.min(STEPS.length - 1, prev + 1))}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-white text-zinc-950 text-xs font-semibold hover:bg-zinc-200"
          >
            Próxima etapa
            <ChevronRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={handleOpenTerminal}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-white text-zinc-950 text-xs font-semibold hover:bg-zinc-200"
          >
            <Sparkles className="w-4 h-4" />
            Compilar prompt
          </button>
        )}
      </div>

      <TerminalModal
        open={terminalOpen}
        initialPrompt={compiledPrompt}
        projectName={projectName || 'nexo-ia'}
        onClose={() => setTerminalOpen(false)}
        onFinalize={() => {
          setTerminalOpen(false);
          onProjectSaved?.(initialProject ?? undefined);
        }}
      />
    </div>
  );
};

export default ProjectWizard;