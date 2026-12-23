import React, { useEffect, useMemo, useState } from 'react';
import {
  Globe,
  Smartphone,
  Search,
  MapPin,
  Copy,
  Check,
  MessageCircle,
  ArrowLeft,
  ArrowRight,
  Sparkles,
  Utensils,
  Scissors,
  Stethoscope,
  Sparkle,
  Pizza,
  Dumbbell,
  PawPrint,
  Scale,
  Calculator,
  Building2,
  Wrench,
  Coffee,
  Activity,
  Home,
  Store,
  Hammer,
  BedDouble,
  Brush,
  Compass,
  RefreshCw,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import type { LocalLead, ProjectItem, WizardState } from '../types/nexo';
import { BRAZIL_STATE_UF, COUNTRIES_DATA } from '../lib/nexoData';
import { ALL_NEXO_NICHES } from '../../lib/nexo-niches';
import {
  buildPreSaleScript,
  buildProjectPrompt,
  leadsToCsv,
  sanitizePhoneForWhatsApp,
} from '../utils/nexoLogic';
import { SpotlightCard } from './SpotlightCard';
import { TerminalModal } from './TerminalModal';
import { GoogleMapsLeadsPanel } from './GoogleMapsLeadsPanel';

interface ProjectWizardProps {
  initialProject?: ProjectItem | null;
  onProjectSaved: () => void;
}

const DEFAULT_WIZARD: WizardState = {
  type: 'site',
  niche: 'Barbearia',
  country: 'Brasil',
  state: 'São Paulo',
  city: 'São Paulo',
  mapsMode: false,
  selectedLeadId: null,
  siteName: '',
  primaryColor: '#38BDF8',
  secondaryColor: '#0F172A',
  address: '',
  phone: '',
  currentWebsite: '',
  scriptLanguage: 'pt-BR',
};

const COLOR_PRESETS = [
  { name: 'Céu & Grafite', primary: '#38BDF8', secondary: '#0F172A' },
  { name: 'Esmeralda Dark', primary: '#10B981', secondary: '#064E3B' },
  { name: 'Ouro & Ônix', primary: '#D4A574', secondary: '#111827' },
  { name: 'Violeta Neon', primary: '#8B5CF6', secondary: '#1E1B4B' },
  { name: 'Coral & Noite', primary: '#FB7185', secondary: '#1F2937' },
  { name: 'Minimal P&B', primary: '#F4F4F5', secondary: '#18181B' },
];

function normalizeSearchText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function getNicheIcon(niche: string): React.ComponentType<{ className?: string }> {
  const lower = normalizeSearchText(niche);
  if (lower.includes('acai')) return Sparkle;
  if (lower.includes('hamburg')) return Utensils;
  if (lower.includes('barbearia')) return Scissors;
  if (lower.includes('odont') || lower.includes('clinica')) return Stethoscope;
  if (lower.includes('estetica')) return Sparkles;
  if (lower.includes('pizza')) return Pizza;
  if (lower.includes('japon')) return Utensils;
  if (lower.includes('academia') || lower.includes('personal')) return Dumbbell;
  if (lower.includes('pet') || lower.includes('veterin')) return PawPrint;
  if (lower.includes('advoc')) return Scale;
  if (lower.includes('contab')) return Calculator;
  if (lower.includes('imobil')) return Building2;
  if (lower.includes('auto') || lower.includes('mecan')) return Wrench;
  if (lower.includes('celular')) return Smartphone;
  if (lower.includes('cafe')) return Coffee;
  if (lower.includes('fisio') || lower.includes('pilates')) return Activity;
  if (lower.includes('salao') || lower.includes('beleza')) return Brush;
  if (lower.includes('constr') || lower.includes('reform')) return Hammer;
  if (lower.includes('hotel') || lower.includes('pousada')) return BedDouble;
  if (lower.includes('local')) return Store;
  return Compass;
}

const ibgeCitiesCache = new Map<string, string[]>();

type WizardStep = 0 | 1 | 2 | 3 | 4;

export const ProjectWizard: React.FC<ProjectWizardProps> = ({
  initialProject,
  onProjectSaved,
}) => {
  const { saveProject, updateProject } = useAuth();
  const [step, setStep] = useState<WizardStep>(initialProject ? 3 : 0);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [step]);

  const [wizard, setWizard] = useState<WizardState>(() =>
    initialProject
      ? {
          ...DEFAULT_WIZARD,
          type: initialProject.type,
          niche: initialProject.niche || 'Barbearia',
          city: initialProject.city || 'São Paulo',
          siteName: initialProject.name,
          primaryColor: initialProject.primary_color,
          secondaryColor: initialProject.secondary_color,
          address: initialProject.address,
          phone: initialProject.phone,
          currentWebsite: initialProject.current_website,
        }
      : DEFAULT_WIZARD,
  );

  const [nicheSearch, setNicheSearch] = useState('');
  const [neighborhood, setNeighborhood] = useState('');
  const [ibgeCities, setIbgeCities] = useState<string[] | null>(null);
  const [loadingCities, setLoadingCities] = useState(false);
  const [leads, setLeads] = useState<LocalLead[]>([]);
  const [copiedAll, setCopiedAll] = useState(false);
  const [copiedBlock, setCopiedBlock] = useState<string | null>(null);
  const [stepByStepMode, setStepByStepMode] = useState(true);
  const [terminalOpen, setTerminalOpen] = useState(false);
  const [stepError, setStepError] = useState('');

  const availableStates = useMemo(
    () => Object.keys(COUNTRIES_DATA[wizard.country] ?? COUNTRIES_DATA.Brasil),
    [wizard.country],
  );

  const fallbackCities = useMemo(() => {
    const countryObj = COUNTRIES_DATA[wizard.country] ?? COUNTRIES_DATA.Brasil;
    return countryObj[wizard.state] ?? Object.values(countryObj)[0] ?? [];
  }, [wizard.country, wizard.state]);

  useEffect(() => {
    if (wizard.country !== 'Brasil') {
      setIbgeCities(null);
      setLoadingCities(false);
      return;
    }

    const uf = BRAZIL_STATE_UF[wizard.state];
    if (!uf) {
      setIbgeCities(null);
      setLoadingCities(false);
      return;
    }

    const cached = ibgeCitiesCache.get(uf);
    if (cached && cached.length > 0) {
      setIbgeCities(cached);
      setLoadingCities(false);
      return;
    }

    let cancelled = false;
    setLoadingCities(true);

    fetch(`https://servicodados.ibge.gov.br/api/v1/localidades/estados/${uf}/municipios?orderBy=nome`)
      .then((res) => {
        if (!res.ok) throw new Error('IBGE request failed');
        return res.json() as Promise<Array<{ nome: string }>>;
      })
      .then((rows) => {
        if (cancelled) return;
        const names = Array.isArray(rows)
          ? rows.map((r) => r.nome).filter((n): n is string => Boolean(n))
          : [];
        if (names.length > 0) {
          ibgeCitiesCache.set(uf, names);
          setIbgeCities(names);
        } else {
          setIbgeCities(null);
        }
      })
      .catch(() => {
        if (!cancelled) setIbgeCities(null);
      })
      .finally(() => {
        if (!cancelled) setLoadingCities(false);
      });

    return () => {
      cancelled = true;
    };
  }, [wizard.country, wizard.state]);

  const availableCities = useMemo(
    () =>
      wizard.country === 'Brasil' && ibgeCities && ibgeCities.length > 0
        ? ibgeCities
        : fallbackCities,
    [wizard.country, ibgeCities, fallbackCities],
  );

  useEffect(() => {
    if (availableCities.length === 0) return;
    if (!availableCities.includes(wizard.city)) {
      const preferred =
        fallbackCities[0] && availableCities.includes(fallbackCities[0])
          ? fallbackCities[0]
          : availableCities[0];
      setWizard((prev) => (prev.city === preferred ? prev : { ...prev, city: preferred }));
    }
  }, [availableCities, fallbackCities, wizard.city]);

  const filteredNiches = useMemo(() => {
    const q = normalizeSearchText(nicheSearch);
    if (!q) return ALL_NEXO_NICHES;
    return ALL_NEXO_NICHES.filter((n) => normalizeSearchText(n).includes(q));
  }, [nicheSearch]);

  const scriptBlocks = useMemo(() => buildPreSaleScript(wizard), [wizard]);
  const fullScriptText = useMemo(
    () => scriptBlocks.map((b) => b.content).join('\n\n'),
    [scriptBlocks],
  );
  const generatedPrompt = useMemo(() => buildProjectPrompt(wizard), [wizard]);

  const progressPercent = step === 1 ? 0 : step === 2 ? 33 : step === 3 ? 66 : 100;

  const handleSelectLead = (lead: LocalLead) => {
    setWizard((prev) => ({
      ...prev,
      selectedLeadId: lead.id,
      siteName: lead.name,
      address: lead.address,
      phone: lead.phone,
      currentWebsite: lead.website,
    }));
  };

  const handleExportCsv = () => {
    if (leads.length === 0) return;
    const csv = leadsToCsv(leads);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nexo-leads-${wizard.niche.toLowerCase().replace(/\s+/g, '-')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const googleMapsUrl = `https://www.google.com/maps/search/${encodeURIComponent(
    [wizard.niche, 'em', neighborhood.trim(), wizard.city, wizard.state, wizard.country]
      .filter(Boolean)
      .join(' '),
  )}`;

  const whatsappUrl = useMemo(() => {
    const digits = sanitizePhoneForWhatsApp(wizard.phone);
    const text = encodeURIComponent(
      stepByStepMode ? (scriptBlocks[0]?.content ?? fullScriptText) : fullScriptText,
    );
    return digits
      ? `https://wa.me/${digits}?text=${text}`
      : `https://wa.me/?text=${text}`;
  }, [wizard.phone, scriptBlocks, fullScriptText, stepByStepMode]);

  const handleCopyAll = async () => {
    try {
      await navigator.clipboard.writeText(fullScriptText);
      setCopiedAll(true);
      setTimeout(() => setCopiedAll(false), 2000);
    } catch {
      setCopiedAll(false);
    }
  };

  const handleCopyBlock = async (blockKey: string, content: string) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedBlock(blockKey);
      setTimeout(() => setCopiedBlock(null), 1800);
    } catch {
      setCopiedBlock(null);
    }
  };

  const handleChooseType = (type: 'site' | 'app') => {
    setWizard((prev) => ({ ...prev, type }));
    setStep(1);
    setStepError('');
  };

  const handleNext = () => {
    setStepError('');
    if (step === 3 && !wizard.siteName.trim()) {
      setStepError('Informe o nome do site ou empresa antes de avançar.');
      return;
    }
    setStep((prev) => (prev < 4 ? ((prev + 1) as WizardStep) : 4));
  };

  const handleBack = () => {
    setStepError('');
    setStep((prev) => (prev > 0 ? ((prev - 1) as WizardStep) : 0));
  };

  const handleFinalizeProject = (editedPrompt: string) => {
    const payload = {
      name: wizard.siteName.trim() || `${wizard.niche} ${wizard.city}`,
      type: wizard.type,
      niche: wizard.niche,
      city: wizard.city,
      primary_color: wizard.primaryColor,
      secondary_color: wizard.secondaryColor,
      phone: wizard.phone,
      address: wizard.address,
      current_website: wizard.currentWebsite,
      prompt: editedPrompt,
    };

    if (initialProject) {
      updateProject(initialProject.id, payload);
    } else {
      saveProject(payload);
    }
    onProjectSaved();
  };

  if (step === 0) {
    return (
      <div className="max-w-4xl mx-auto py-8 sm:py-12 space-y-10 animate-nexo-in">
        <div className="text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-md border border-white/[0.1] bg-white/[0.02] text-[10px] tracking-[0.16em] text-zinc-400 mb-5">
            <span className="w-1 h-1 rounded-full bg-zinc-400" />
            NOVO PROJETO
          </div>
          <h1 className="text-3xl sm:text-5xl font-display font-bold tracking-tight text-white">
            O que vamos criar hoje?
          </h1>
          <div className="heading-underline-glow" aria-hidden="true" />
          <p className="mt-5 text-sm text-zinc-400 max-w-md mx-auto leading-relaxed">
            Escolha o formato ideal para começar a prospecção, definir a identidade e gerar o
            prompt completo.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
          <SpotlightCard
            role="button"
            tabIndex={0}
            onClick={() => handleChooseType('site')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleChooseType('site');
              }
            }}
            className="p-7 sm:p-8 cursor-pointer flex flex-col justify-between gap-8 group animate-nexo-in stagger-1"
          >
            <div className="space-y-5">
              <div className="flex items-start justify-between gap-3">
                <span className="w-12 h-12 rounded-2xl border border-white/[0.12] bg-white/[0.04] flex items-center justify-center">
                  <Globe className="w-5 h-5 text-white" />
                </span>
                <span className="px-2.5 py-1 rounded-md border border-white/[0.1] bg-white/[0.03] text-[10px] font-mono tracking-[0.14em] text-zinc-400">
                  LANDING PAGE
                </span>
              </div>
              <div>
                <h2 className="text-2xl font-display font-bold text-white">Site</h2>
                <p className="text-xs sm:text-sm text-zinc-400 mt-2 leading-relaxed">
                  Página institucional ou de alta conversão desenhada para apresentar serviços e
                  fechar clientes no WhatsApp.
                </p>
              </div>
              <ul className="space-y-2.5 pt-2 border-t border-white/[0.06] text-xs text-zinc-300">
                {[
                  'Responsivo para celular e desktop',
                  'Seções prontas de oferta, prova social e FAQ',
                  'Ideal para clínicas, escritórios e negócios locais',
                ].map((bullet) => (
                  <li key={bullet} className="flex items-center gap-2.5">
                    <Check className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-white/[0.06] text-sm font-semibold text-white">
              <span>Continuar</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </div>
          </SpotlightCard>

          <SpotlightCard
            role="button"
            tabIndex={0}
            onClick={() => handleChooseType('app')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleChooseType('app');
              }
            }}
            className="p-7 sm:p-8 cursor-pointer flex flex-col justify-between gap-8 group animate-nexo-in stagger-2"
          >
            <div className="space-y-5">
              <div className="flex items-start justify-between gap-3">
                <span className="w-12 h-12 rounded-2xl border border-white/[0.12] bg-white/[0.04] flex items-center justify-center">
                  <Smartphone className="w-5 h-5 text-white" />
                </span>
                <span className="px-2.5 py-1 rounded-md border border-white/[0.1] bg-white/[0.03] text-[10px] font-mono tracking-[0.14em] text-zinc-400">
                  MOBILE PWA
                </span>
              </div>
              <div>
                <h2 className="text-2xl font-display font-bold text-white">App</h2>
                <p className="text-xs sm:text-sm text-zinc-400 mt-2 leading-relaxed">
                  Aplicativo web instalável mobile-first com navegação inferior para delivery,
                  cardápios e agendamentos.
                </p>
              </div>
              <ul className="space-y-2.5 pt-2 border-t border-white/[0.06] text-xs text-zinc-300">
                {[
                  'Experiência de aplicativo sem precisar de loja',
                  'Catálogo, carrinho e resumo direto no WhatsApp',
                  'Perfeito para açaiterias, barbearias e delivery',
                ].map((bullet) => (
                  <li key={bullet} className="flex items-center gap-2.5">
                    <Check className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-white/[0.06] text-sm font-semibold text-white">
              <span>Continuar</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </div>
          </SpotlightCard>
        </div>
      </div>
    );
  }

  const railSteps: { num: WizardStep; code: string; label: string }[] = [
    { num: 2, code: 'ETAPA 1', label: 'Leads' },
    { num: 3, code: 'ETAPA 2', label: 'Negócio' },
    { num: 4, code: 'ETAPA 3', label: 'Abordagem' },
  ];

  return (
    <div className="max-w-6xl mx-auto animate-nexo-in">
      <div className="flex flex-col lg:flex-row gap-6 items-start">
        <aside className="w-full lg:w-64 shrink-0 lg:sticky lg:top-20 space-y-4">
          <div className="rounded-2xl border border-white/[0.08] bg-[#08080B] p-5 space-y-5">
            <div>
              <p className="text-[10px] font-mono tracking-[0.14em] text-zinc-500 uppercase">
                {initialProject ? 'EDITANDO PROJETO' : 'PROJETO EM ANDAMENTO'}
              </p>
              <p className="text-sm font-display font-bold text-white mt-1 flex items-center gap-2">
                {wizard.type === 'app' ? (
                  <Smartphone className="w-4 h-4 text-zinc-300" />
                ) : (
                  <Globe className="w-4 h-4 text-zinc-300" />
                )}
                {wizard.type === 'app' ? 'Criando um App' : 'Criando um Site'}
              </p>
            </div>

            <div>
              <div className="flex items-baseline justify-between mb-2">
                <span className="text-3xl font-display font-bold text-white tabular-nums">
                  {progressPercent}%
                </span>
                <span className="text-[11px] font-mono text-zinc-500">
                  {step === 1 ? 'Nicho' : `Etapa ${step - 1}/3`}
                </span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-white/[0.08] overflow-hidden">
                <div
                  className="h-full bg-white rounded-full transition-all duration-500 ease-out"
                  style={{ width: `${Math.max(4, progressPercent)}%` }}
                />
              </div>
            </div>

            <div className="space-y-1.5 pt-2 border-t border-white/[0.06]">
              <button
                type="button"
                onClick={() => setStep(1)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl border text-left transition-colors ${
                  step === 1
                    ? 'bg-white/[0.08] border-white/25 text-white'
                    : 'bg-transparent border-transparent text-zinc-400 hover:text-white hover:bg-white/[0.03]'
                }`}
              >
                <div>
                  <span className="block text-[9px] font-mono tracking-[0.14em] text-zinc-500">
                    BASE
                  </span>
                  <span className="block text-xs font-semibold">Nicho</span>
                </div>
                {step > 1 && <Check className="w-3.5 h-3.5 text-emerald-400" />}
              </button>

              {railSteps.map((rs) => {
                const active = step === rs.num;
                const done = step > rs.num;
                return (
                  <button
                    key={rs.num}
                    type="button"
                    onClick={() => {
                      setStepError('');
                      setStep(rs.num);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl border text-left transition-colors ${
                      active
                        ? 'bg-white/[0.08] border-white/25 text-white'
                        : 'bg-transparent border-transparent text-zinc-400 hover:text-white hover:bg-white/[0.03]'
                    }`}
                  >
                    <div>
                      <span className="block text-[9px] font-mono tracking-[0.14em] text-zinc-500">
                        {rs.code}
                      </span>
                      <span className="block text-xs font-semibold">{rs.label}</span>
                    </div>
                    {done && <Check className="w-3.5 h-3.5 text-emerald-400" />}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setStep(0)}
              className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-xl border border-white/[0.1] bg-white/[0.02] text-[10px] font-mono tracking-[0.12em] text-zinc-300 hover:text-white hover:bg-white/[0.06] transition-colors uppercase"
            >
              <RefreshCw className="w-3 h-3" />
              TROCAR TIPO
            </button>
          </div>

          <div className="rounded-2xl border border-white/[0.08] bg-[#08080B] p-4 space-y-2.5 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="text-zinc-500">Nicho</span>
              <span className="text-zinc-200 font-medium truncate max-w-[140px]">
                {wizard.niche || '—'}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-zinc-500">País</span>
              <span className="text-zinc-200 font-medium truncate">{wizard.country}</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-zinc-500">Cidade</span>
              <span className="text-zinc-200 font-medium truncate">{wizard.city}</span>
            </div>
            <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-white/[0.06]">
              <span className="text-zinc-500">Cores</span>
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="w-3.5 h-3.5 rounded-full border border-white/20"
                  style={{ backgroundColor: wizard.primaryColor }}
                  title={wizard.primaryColor}
                />
                <span
                  className="w-3.5 h-3.5 rounded-full border border-white/20"
                  style={{ backgroundColor: wizard.secondaryColor }}
                  title={wizard.secondaryColor}
                />
              </span>
            </div>
          </div>
        </aside>

        <div className="flex-1 min-w-0 w-full space-y-5">
          <div
            key={step}
            className="rounded-2xl border border-white/[0.08] bg-[#08080B] p-6 sm:p-8 min-h-[420px] animate-nexo-in"
          >
            {step === 1 && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                  <div>
                    <p className="text-[10px] font-mono tracking-[0.14em] text-zinc-500 uppercase mb-1">
                      PASSO 01 · SEGMENTO
                    </p>
                    <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-white">
                      Qual é o seu negócio?
                    </h1>
                    <p className="text-xs sm:text-sm text-zinc-400 mt-1">
                      Selecione o nicho ou digite um segmento personalizado para começar.
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-md border border-white/[0.1] bg-white/[0.03] text-[10px] font-mono text-zinc-400 shrink-0 self-start sm:self-auto tabular-nums">
                    {filteredNiches.length} nichos
                  </span>
                </div>

                <div className="relative">
                  <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={nicheSearch}
                    onChange={(e) => setNicheSearch(e.target.value)}
                    placeholder="Buscar nicho (ex.: Barbearia, Clínica, Hamburgueria)..."
                    className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl bg-[#050507] border border-white/[0.1] text-white placeholder:text-zinc-600 focus:outline-none focus:border-white/30"
                  />
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 max-h-[340px] overflow-y-auto pr-1">
                  {filteredNiches.map((niche) => {
                    const Icon = getNicheIcon(niche);
                    const selected = wizard.niche === niche;
                    return (
                      <button
                        key={niche}
                        type="button"
                        onClick={() => setWizard((p) => ({ ...p, niche }))}
                        className={`p-3.5 rounded-xl border text-left transition-all flex flex-col gap-2.5 ${
                          selected
                            ? 'bg-white text-zinc-950 border-white font-semibold shadow-[0_0_24px_rgba(255,255,255,0.12)]'
                            : 'bg-[#050507] border-white/[0.08] text-zinc-300 hover:border-white/25 hover:text-white'
                        }`}
                      >
                        <span
                          className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                            selected
                              ? 'bg-zinc-950/10 text-zinc-950'
                              : 'bg-white/[0.04] text-zinc-400'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </span>
                        <span className="text-xs leading-snug line-clamp-2">{niche}</span>
                      </button>
                    );
                  })}

                  {nicheSearch.trim() &&
                    !filteredNiches.some(
                      (n) => normalizeSearchText(n) === normalizeSearchText(nicheSearch),
                    ) && (
                      <button
                        type="button"
                        onClick={() => setWizard((p) => ({ ...p, niche: nicheSearch.trim() }))}
                        className="p-3.5 rounded-xl border border-white/30 bg-white/[0.06] text-left flex flex-col gap-2.5 text-white"
                      >
                        <span className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
                          <Home className="w-4 h-4" />
                        </span>
                        <span className="text-xs leading-snug">Usar &quot;{nicheSearch.trim()}&quot;</span>
                      </button>
                    )}
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div>
                    <p className="text-[10px] font-mono tracking-[0.14em] text-zinc-500 uppercase mb-1">
                      ETAPA 01 · PROSPECÇÃO
                    </p>
                    <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-white">
                      Encontre seus clientes
                    </h1>
                    <p className="text-xs sm:text-sm text-zinc-400 mt-1">
                      Escolha qualquer estado e cidade do Brasil para listar apenas empresas sem
                      site e com WhatsApp ou Instagram.
                    </p>
                  </div>

                  <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-white/[0.12] bg-white/[0.03] shrink-0">
                    <span className="text-xs text-white font-medium">{wizard.niche}</span>
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="text-[10px] font-mono tracking-[0.1em] text-zinc-400 hover:text-white underline underline-offset-2"
                    >
                      TROCAR
                    </button>
                  </div>
                </div>

                <div className="inline-flex p-1 rounded-xl border border-white/[0.1] bg-[#050507]">
                  <button
                    type="button"
                    onClick={() => setWizard((p) => ({ ...p, mapsMode: false }))}
                    className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${
                      !wizard.mapsMode
                        ? 'bg-white text-zinc-950'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    Prospecção Inteligente
                  </button>
                  <button
                    type="button"
                    onClick={() => setWizard((p) => ({ ...p, mapsMode: true }))}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${
                      wizard.mapsMode
                        ? 'bg-white text-zinc-950'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    <MapPin className="w-3.5 h-3.5" />
                    Google Maps
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div>
                    <label
                      htmlFor="wiz-country-select"
                      className="block text-[10px] font-mono tracking-[0.12em] text-zinc-500 uppercase mb-1.5"
                    >
                      País
                    </label>
                    <select
                      id="wiz-country-select"
                      value={wizard.country}
                      onChange={(e) => {
                        const nextCountry = e.target.value;
                        const firstState = Object.keys(COUNTRIES_DATA[nextCountry])[0];
                        const firstCity = COUNTRIES_DATA[nextCountry][firstState][0];
                        setNeighborhood('');
                        setWizard((p) => ({
                          ...p,
                          country: nextCountry,
                          state: firstState,
                          city: firstCity,
                        }));
                      }}
                      className="w-full px-3 py-2.5 text-sm rounded-xl bg-[#050507] border border-white/[0.1] text-white focus:outline-none focus:border-white/30"
                    >
                      {Object.keys(COUNTRIES_DATA).map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="wiz-state-select"
                      className="block text-[10px] font-mono tracking-[0.12em] text-zinc-500 uppercase mb-1.5"
                    >
                      Estado
                    </label>
                    <select
                      id="wiz-state-select"
                      value={wizard.state}
                      onChange={(e) => {
                        const nextState = e.target.value;
                        const nextCities = COUNTRIES_DATA[wizard.country]?.[nextState] ?? [];
                        setNeighborhood('');
                        setWizard((p) => ({
                          ...p,
                          state: nextState,
                          city: nextCities[0] ?? '',
                        }));
                      }}
                      className="w-full px-3 py-2.5 text-sm rounded-xl bg-[#050507] border border-white/[0.1] text-white focus:outline-none focus:border-white/30"
                    >
                      {availableStates.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="wiz-city-select"
                      className="block text-[10px] font-mono tracking-[0.12em] text-zinc-500 uppercase mb-1.5"
                    >
                      {loadingCities ? 'Cidade (IBGE...)' : 'Cidade'}
                    </label>
                    <select
                      id="wiz-city-select"
                      value={wizard.city}
                      onChange={(e) => setWizard((p) => ({ ...p, city: e.target.value }))}
                      className="w-full px-3 py-2.5 text-sm rounded-xl bg-[#050507] border border-white/[0.1] text-white focus:outline-none focus:border-white/30"
                    >
                      {availableCities.map((ct) => (
                        <option key={ct} value={ct}>
                          {ct}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="wiz-neighborhood-input"
                      className="block text-[10px] font-mono tracking-[0.12em] text-zinc-500 uppercase mb-1.5"
                    >
                      Bairro (opcional)
                    </label>
                    <input
                      id="wiz-neighborhood-input"
                      type="text"
                      value={neighborhood}
                      onChange={(e) => setNeighborhood(e.target.value)}
                      placeholder="Ex.: Centro"
                      className="w-full px-3 py-2.5 text-sm rounded-xl bg-[#050507] border border-white/[0.1] text-white placeholder:text-zinc-600 focus:outline-none focus:border-white/30"
                    />
                  </div>
                </div>

                {wizard.mapsMode ? (
                  <GoogleMapsLeadsPanel
                    niche={wizard.niche}
                    city={wizard.city}
                    state={wizard.state}
                    country={wizard.country}
                    neighborhood={neighborhood}
                    leads={leads}
                    selectedLeadId={wizard.selectedLeadId}
                    onSelectLead={handleSelectLead}
                    onLeadsChange={setLeads}
                    onExportCsv={handleExportCsv}
                    googleMapsUrl={googleMapsUrl}
                  />
                ) : (
                  <div className="rounded-xl border border-white/[0.08] bg-[#050507] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-zinc-400">
                    <span>
                      Leads encontrados: <strong className="text-white">{leads.length}</strong> em{' '}
                      {wizard.city} - {wizard.state}
                    </span>
                    <a
                      href={googleMapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-white hover:underline"
                    >
                      <MapPin className="w-3.5 h-3.5" />
                      Abrir busca no Google Maps
                    </a>
                  </div>
                )}
              </div>
            )}

            {step === 3 && (
              <div className="space-y-6">
                <div>
                  <p className="text-[10px] font-mono tracking-[0.14em] text-zinc-500 uppercase mb-1">
                    ETAPA 02 · IDENTIDADE
                  </p>
                  <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-white">
                    Dados do negócio
                  </h1>
                  <p className="text-xs sm:text-sm text-zinc-400 mt-1">
                    Defina nome, contato e paleta para montar o prompt do projeto.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-[10px] font-mono tracking-[0.12em] text-zinc-500 uppercase mb-1.5">
                      Nome do site ou empresa *
                    </label>
                    <input
                      type="text"
                      value={wizard.siteName}
                      onChange={(e) => setWizard((p) => ({ ...p, siteName: e.target.value }))}
                      placeholder="Ex.: Barbearia Imperial"
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#050507] border border-white/[0.1] text-white focus:outline-none focus:border-white/30"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono tracking-[0.12em] text-zinc-500 uppercase mb-1.5">
                      WhatsApp / Telefone
                    </label>
                    <input
                      type="text"
                      value={wizard.phone}
                      onChange={(e) => setWizard((p) => ({ ...p, phone: e.target.value }))}
                      placeholder="Ex.: (43) 99999-9999"
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#050507] border border-white/[0.1] text-white focus:outline-none focus:border-white/30"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono tracking-[0.12em] text-zinc-500 uppercase mb-1.5">
                      Endereço
                    </label>
                    <input
                      type="text"
                      value={wizard.address}
                      onChange={(e) => setWizard((p) => ({ ...p, address: e.target.value }))}
                      placeholder="Rua, número e bairro"
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#050507] border border-white/[0.1] text-white focus:outline-none focus:border-white/30"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="block text-[10px] font-mono tracking-[0.12em] text-zinc-500 uppercase">
                    Paleta de cores
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {COLOR_PRESETS.map((preset) => (
                      <button
                        key={preset.name}
                        type="button"
                        onClick={() =>
                          setWizard((p) => ({
                            ...p,
                            primaryColor: preset.primary,
                            secondaryColor: preset.secondary,
                          }))
                        }
                        className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-white/[0.1] bg-[#050507] text-xs text-zinc-300 hover:border-white/30"
                      >
                        <span
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: preset.primary }}
                        />
                        {preset.name}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-[10px] font-mono tracking-[0.14em] text-zinc-500 uppercase mb-1">
                      ETAPA 03 · ABORDAGEM
                    </p>
                    <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-white">
                      Mensagens para WhatsApp
                    </h1>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setStepByStepMode((v) => !v)}
                      className="px-3 py-2 rounded-xl border border-white/[0.1] bg-white/[0.03] text-xs text-zinc-300 hover:text-white"
                    >
                      {stepByStepMode ? 'Modo: 1ª mensagem' : 'Modo: Completo'}
                    </button>
                    <button
                      type="button"
                      onClick={handleCopyAll}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-white/[0.1] bg-white/[0.03] text-xs text-white hover:bg-white/[0.08]"
                    >
                      {copiedAll ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      {copiedAll ? 'Copiado' : 'Copiar tudo'}
                    </button>
                  </div>
                </div>

                <div className="space-y-3">
                  {scriptBlocks.map((block, idx) => {
                    const blockKey = String(idx);
                    return (
                      <div
                        key={blockKey}
                        className="rounded-xl border border-white/[0.08] bg-[#050507] p-4 space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-white">{block.title}</span>
                          <button
                            type="button"
                            onClick={() => handleCopyBlock(blockKey, block.content)}
                            className="text-xs text-zinc-400 hover:text-white"
                          >
                            {copiedBlock === blockKey ? 'Copiado' : 'Copiar'}
                          </button>
                        </div>
                        <p className="text-xs text-zinc-300 whitespace-pre-wrap leading-relaxed">
                          {block.content}
                        </p>
                      </div>
                    );
                  })}
                </div>

                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-emerald-500/40 bg-emerald-500/15 text-sm font-semibold text-emerald-300 hover:bg-emerald-500/25"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Abrir no WhatsApp
                  </a>

                  <button
                    type="button"
                    onClick={() => setTerminalOpen(true)}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white text-sm font-semibold text-zinc-950 hover:bg-zinc-200"
                  >
                    <Sparkles className="w-4 h-4" />
                    Compilar e gerar site no Google AI Studio
                  </button>
                </div>
              </div>
            )}
          </div>

          {stepError && (
            <p className="text-xs text-rose-400 px-1">{stepError}</p>
          )}

          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleBack}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-white/[0.1] bg-[#08080B] text-xs font-semibold text-zinc-300 hover:text-white"
            >
              <ArrowLeft className="w-4 h-4" />
              Voltar
            </button>

            {step < 4 && (
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-xs font-semibold text-zinc-950 hover:bg-zinc-200"
              >
                Avançar
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      <TerminalModal
        open={terminalOpen}
        onClose={() => setTerminalOpen(false)}
        initialPrompt={generatedPrompt}
        projectName={wizard.siteName.trim() || `${wizard.niche} ${wizard.city}`}
        onFinalize={handleFinalizeProject}
      />
    </div>
  );
};