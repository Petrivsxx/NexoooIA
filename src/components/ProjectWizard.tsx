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
import { BRAZIL_STATE_UF, COUNTRIES_DATA, NICHE_OPTIONS } from '../lib/nexoData';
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

function getNicheIcon(niche: string): React.ComponentType<{ className?: string }> {
  const lower = niche.toLowerCase();
  if (lower.includes('açaí') || lower.includes('acai')) return Sparkle;
  if (lower.includes('hamburg')) return Utensils;
  if (lower.includes('barbearia')) return Scissors;
  if (lower.includes('odont') || lower.includes('clínica') || lower.includes('clinica'))
    return Stethoscope;
  if (lower.includes('estética') || lower.includes('estetica')) return Sparkles;
  if (lower.includes('pizza')) return Pizza;
  if (lower.includes('japon')) return Utensils;
  if (lower.includes('academia') || lower.includes('personal')) return Dumbbell;
  if (lower.includes('pet') || lower.includes('veterin')) return PawPrint;
  if (lower.includes('advoc')) return Scale;
  if (lower.includes('contab')) return Calculator;
  if (lower.includes('imobil')) return Building2;
  if (lower.includes('auto') || lower.includes('mecân') || lower.includes('mecan')) return Wrench;
  if (lower.includes('celular')) return Smartphone;
  if (lower.includes('café') || lower.includes('cafe')) return Coffee;
  if (lower.includes('fisio') || lower.includes('pilates')) return Activity;
  if (lower.includes('salão') || lower.includes('beleza')) return Brush;
  if (lower.includes('constr') || lower.includes('reform')) return Hammer;
  if (lower.includes('hotel') || lower.includes('pousada')) return BedDouble;
  if (lower.includes('local')) return Store;
  return Compass;
}

const ibgeCitiesCache = new Map<string, string[]>();

// Steps: 0 = Chooser (Site/App), 1 = Nicho, 2 = Leads, 3 = Negócio, 4 = Abordagem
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
        if (!cancelled) {
          setIbgeCities(null);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoadingCities(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [wizard.country, wizard.state]);

  const availableCities = useMemo(
    () => (wizard.country === 'Brasil' && ibgeCities && ibgeCities.length > 0 ? ibgeCities : fallbackCities),
    [wizard.country, ibgeCities, fallbackCities],
  );

  useEffect(() => {
    if (availableCities.length === 0) return;
    if (!availableCities.includes(wizard.city)) {
      const preferred = fallbackCities[0] && availableCities.includes(fallbackCities[0])
        ? fallbackCities[0]
        : availableCities[0];
      setWizard((prev) => (prev.city === preferred ? prev : { ...prev, city: preferred }));
    }
  }, [availableCities, fallbackCities, wizard.city]);

  const filteredNiches = useMemo(() => {
    const q = nicheSearch.trim().toLowerCase();
    if (!q) return NICHE_OPTIONS;
    return NICHE_OPTIONS.filter((n) => n.toLowerCase().includes(q));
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

  const handleCopyBlock = async (blockNum: string, content: string) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedBlock(blockNum);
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

  // STEP 0 — Centered Chooser matching video 00:56 & 01:32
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

  // Persistent 2-Column Wizard Layout matching video 01:14–01:50
  return (
    <div className="max-w-6xl mx-auto animate-nexo-in">
      <div className="flex flex-col lg:flex-row gap-6 items-start">
        {/* Left Progress Rail */}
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

            {/* Vertical steps */}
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

          {/* Summary Box */}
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

        {/* Right Panel */}
        <div className="flex-1 min-w-0 w-full space-y-5">
          <div
            key={step}
            className="rounded-2xl border border-white/[0.08] bg-[#08080B] p-6 sm:p-8 min-h-[420px] animate-nexo-in"
          >
            {/* STEP 1 — NICHO GRID (matching video 01:37-01:50) */}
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

                  {nicheSearch.trim() && !filteredNiches.includes(nicheSearch.trim()) && (
                    <button
                      type="button"
                      onClick={() => setWizard((p) => ({ ...p, niche: nicheSearch.trim() }))}
                      className="p-3.5 rounded-xl border border-white/30 bg-white/[0.06] text-left flex flex-col gap-2.5 text-white"
                    >
                      <span className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
                        <Home className="w-4 h-4" />
                      </span>
                      <span className="text-xs leading-snug">Usar "{nicheSearch.trim()}"</span>
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* STEP 2 — LEADS */}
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

                  {/* Selected niche chip with TROCAR */}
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

                {/* Segmented switch: Prospecção Inteligente | Google Maps */}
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

                {/* Region selectors */}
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
                      Estado ({availableStates.length})
                    </label>
                    <select
                      id="wiz-state-select"
                      value={wizard.state}
                      onChange={(e) => {
                        const nextState = e.target.value;
                        const firstCity = COUNTRIES_DATA[wizard.country][nextState]?.[0] ?? '';
                        setNeighborhood('');
                        setWizard((p) => ({ ...p, state: nextState, city: firstCity }));
                      }}
                      className="w-full px-3 py-2.5 text-sm rounded-xl bg-[#050507] border border-white/[0.1] text-white focus:outline-none focus:border-white/30"
                    >
                      {availableStates.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="wiz-city-select"
                      className="flex items-center justify-between text-[10px] font-mono tracking-[0.12em] text-zinc-500 uppercase mb-1.5"
                    >
                      <span>Cidade</span>
                      <span className="tabular-nums text-zinc-400">
                        {loadingCities ? 'carregando...' : `${availableCities.length} cidades`}
                      </span>
                    </label>
                    <select
                      id="wiz-city-select"
                      value={wizard.city}
                      onChange={(e) => {
                        setNeighborhood('');
                        setWizard((p) => ({ ...p, city: e.target.value }));
                      }}
                      className="w-full px-3 py-2.5 text-sm rounded-xl bg-[#050507] border border-white/[0.1] text-white focus:outline-none focus:border-white/30"
                    >
                      {availableCities.map((city) => (
                        <option key={city} value={city}>
                          {city}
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
                      placeholder="Ex.: Centro, Moema..."
                      className="w-full px-3 py-2.5 text-sm rounded-xl bg-[#050507] border border-white/[0.1] text-white placeholder:text-zinc-600 focus:outline-none focus:border-white/30"
                    />
                  </div>
                </div>

                {/* Real Google Maps Places Search */}
                <GoogleMapsLeadsPanel
                  niche={wizard.niche}
                  country={wizard.country}
                  state={wizard.state}
                  city={wizard.city}
                  neighborhood={neighborhood}
                  leads={leads}
                  selectedLeadId={wizard.selectedLeadId}
                  onLeadsChange={setLeads}
                  onSelectLead={handleSelectLead}
                  onExportCsv={handleExportCsv}
                  googleMapsUrl={googleMapsUrl}
                />
              </div>
            )}

            {/* STEP 3 — NEGÓCIO (matching crisp 02 layout) */}
            {step === 3 && (
              <div className="space-y-7 relative">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-[10px] font-mono tracking-[0.14em] text-zinc-500 uppercase mb-1">
                      ETAPA 02 · IDENTIDADE
                    </p>
                    <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-white">
                      Conte sobre o seu negócio
                    </h1>
                    <p className="text-xs sm:text-sm text-zinc-400 mt-1">
                      Defina o nome da marca, paleta de cores e contato para gerar um projeto exato.
                    </p>
                  </div>
                  <span className="text-3xl font-display font-bold text-white/10 select-none tabular-nums">
                    02
                  </span>
                </div>

                {/* Identidade */}
                <div className="space-y-3 pt-4 border-t border-white/[0.06]">
                  <p className="text-[10px] font-mono tracking-[0.14em] text-zinc-400 uppercase">
                    Identidade
                  </p>
                  <div>
                    <label htmlFor="wiz-name" className="block text-xs text-zinc-300 mb-1.5">
                      Nome do site / marca *
                    </label>
                    <input
                      id="wiz-name"
                      type="text"
                      value={wizard.siteName}
                      onChange={(e) => setWizard((p) => ({ ...p, siteName: e.target.value }))}
                      placeholder={`Ex.: ${wizard.niche} Prime`}
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#050507] border border-white/[0.1] text-white placeholder:text-zinc-600 focus:outline-none focus:border-white/30"
                    />
                  </div>
                </div>

                {/* Identidade visual */}
                <div className="space-y-4 pt-4 border-t border-white/[0.06]">
                  <p className="text-[10px] font-mono tracking-[0.14em] text-zinc-400 uppercase">
                    Identidade visual
                  </p>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {COLOR_PRESETS.map((preset) => {
                      const active =
                        wizard.primaryColor.toLowerCase() === preset.primary.toLowerCase() &&
                        wizard.secondaryColor.toLowerCase() === preset.secondary.toLowerCase();
                      return (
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
                          className={`flex items-center gap-2.5 px-3 py-2 rounded-xl border text-left transition-colors ${
                            active
                              ? 'border-white/40 bg-white/[0.08] text-white'
                              : 'border-white/[0.08] bg-[#050507] text-zinc-400 hover:text-white hover:border-white/20'
                          }`}
                        >
                          <span className="inline-flex -space-x-1 shrink-0">
                            <span
                              className="w-3.5 h-3.5 rounded-full border border-white/20"
                              style={{ backgroundColor: preset.primary }}
                            />
                            <span
                              className="w-3.5 h-3.5 rounded-full border border-white/20"
                              style={{ backgroundColor: preset.secondary }}
                            />
                          </span>
                          <span className="text-[11px] truncate">{preset.name}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-zinc-300 mb-1.5">Cor principal</label>
                      <div className="flex items-center gap-2.5">
                        <input
                          type="color"
                          value={wizard.primaryColor}
                          onChange={(e) =>
                            setWizard((p) => ({ ...p, primaryColor: e.target.value }))
                          }
                          aria-label="Seletor de cor principal"
                          className="w-11 h-10 rounded-lg border border-white/15 bg-transparent cursor-pointer shrink-0"
                        />
                        <input
                          type="text"
                          value={wizard.primaryColor}
                          onChange={(e) =>
                            setWizard((p) => ({ ...p, primaryColor: e.target.value }))
                          }
                          className="w-full px-3 py-2 text-xs font-mono rounded-xl bg-[#050507] border border-white/[0.1] text-white"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs text-zinc-300 mb-1.5">Cor secundária</label>
                      <div className="flex items-center gap-2.5">
                        <input
                          type="color"
                          value={wizard.secondaryColor}
                          onChange={(e) =>
                            setWizard((p) => ({ ...p, secondaryColor: e.target.value }))
                          }
                          aria-label="Seletor de cor secundária"
                          className="w-11 h-10 rounded-lg border border-white/15 bg-transparent cursor-pointer shrink-0"
                        />
                        <input
                          type="text"
                          value={wizard.secondaryColor}
                          onChange={(e) =>
                            setWizard((p) => ({ ...p, secondaryColor: e.target.value }))
                          }
                          className="w-full px-3 py-2 text-xs font-mono rounded-xl bg-[#050507] border border-white/[0.1] text-white"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <p className="text-[10px] font-mono tracking-[0.14em] text-zinc-500 uppercase mb-2">
                      PRÉ-VISUALIZAÇÃO DA PALETA
                    </p>
                    <div className="rounded-xl border border-white/[0.1] overflow-hidden flex h-12">
                      <div
                        className="flex-1 flex items-center justify-center text-xs font-mono font-semibold text-white/95"
                        style={{ backgroundColor: wizard.primaryColor }}
                      >
                        {wizard.primaryColor}
                      </div>
                      <div
                        className="flex-1 flex items-center justify-center text-xs font-mono font-semibold text-white/95"
                        style={{ backgroundColor: wizard.secondaryColor }}
                      >
                        {wizard.secondaryColor}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Contato e localização */}
                <div className="space-y-4 pt-4 border-t border-white/[0.06]">
                  <p className="text-[10px] font-mono tracking-[0.14em] text-zinc-400 uppercase">
                    Contato e localização
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2">
                      <label htmlFor="wiz-address" className="block text-xs text-zinc-300 mb-1.5">
                        Endereço completo
                      </label>
                      <input
                        id="wiz-address"
                        type="text"
                        value={wizard.address}
                        onChange={(e) => setWizard((p) => ({ ...p, address: e.target.value }))}
                        placeholder={`Ex.: Av. Principal, 100 - ${wizard.city}`}
                        className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#050507] border border-white/[0.1] text-white placeholder:text-zinc-600 focus:outline-none focus:border-white/30"
                      />
                    </div>
                    <div>
                      <label htmlFor="wiz-phone" className="block text-xs text-zinc-300 mb-1.5">
                        Telefone / WhatsApp
                      </label>
                      <input
                        id="wiz-phone"
                        type="text"
                        value={wizard.phone}
                        onChange={(e) => setWizard((p) => ({ ...p, phone: e.target.value }))}
                        placeholder="(11) 99999-9999"
                        className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#050507] border border-white/[0.1] text-white placeholder:text-zinc-600 focus:outline-none focus:border-white/30"
                      />
                    </div>
                    <div>
                      <label htmlFor="wiz-site" className="block text-xs text-zinc-300 mb-1.5">
                        Site atual (opcional)
                      </label>
                      <input
                        id="wiz-site"
                        type="text"
                        value={wizard.currentWebsite}
                        onChange={(e) =>
                          setWizard((p) => ({ ...p, currentWebsite: e.target.value }))
                        }
                        placeholder="https://siteantigo.com.br"
                        className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#050507] border border-white/[0.1] text-white placeholder:text-zinc-600 focus:outline-none focus:border-white/30"
                      />
                    </div>
                  </div>
                </div>

                {stepError && <p className="text-xs text-rose-400">{stepError}</p>}
              </div>
            )}

            {/* STEP 4 — ABORDAGEM (matching video 01:14-01:30) */}
            {step === 4 && (
              <div className="space-y-6">
                <div>
                  <p className="text-[10px] font-mono tracking-[0.14em] text-zinc-500 uppercase mb-1">
                    ETAPA 03 · ABORDAGEM
                  </p>
                  <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-white">
                    Sua abordagem profissional
                  </h1>
                  <p className="text-xs sm:text-sm text-zinc-400 mt-1">
                    Mensagens prontas em 5 blocos para copiar individualmente ou disparar no
                    WhatsApp.
                  </p>
                </div>

                {/* Summary Bar */}
                <div className="rounded-xl border border-white/[0.08] bg-[#050507] p-4 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div className="min-w-0">
                    <span className="block text-[10px] font-mono uppercase tracking-[0.12em] text-zinc-500">
                      Marca
                    </span>
                    <span className="block text-white font-semibold truncate mt-0.5">
                      {wizard.siteName || `${wizard.niche} ${wizard.city}`}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <span className="block text-[10px] font-mono uppercase tracking-[0.12em] text-zinc-500">
                      Nicho
                    </span>
                    <span className="block text-zinc-200 truncate mt-0.5">{wizard.niche}</span>
                  </div>
                  <div className="min-w-0">
                    <span className="block text-[10px] font-mono uppercase tracking-[0.12em] text-zinc-500">
                      Endereço
                    </span>
                    <span className="block text-zinc-200 truncate mt-0.5">
                      {wizard.address || wizard.city}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <span className="block text-[10px] font-mono uppercase tracking-[0.12em] text-zinc-500">
                      Objetivo
                    </span>
                    <span className="block text-zinc-200 truncate mt-0.5">
                      {wizard.type === 'app' ? 'App Mobile PWA' : 'Site Conversão'}
                    </span>
                  </div>
                </div>

                {/* Controls Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500 text-zinc-950 font-semibold text-xs hover:bg-emerald-400 transition-colors"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      Enviar no WhatsApp
                    </a>

                    <button
                      type="button"
                      onClick={() => setStepByStepMode((prev) => !prev)}
                      className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-medium transition-colors ${
                        stepByStepMode
                          ? 'border-white/30 bg-white/[0.08] text-white'
                          : 'border-white/[0.1] bg-[#050507] text-zinc-400'
                      }`}
                    >
                      <span
                        className={`w-2 h-2 rounded-full ${
                          stepByStepMode ? 'bg-emerald-400' : 'bg-zinc-600'
                        }`}
                      />
                      Por etapas
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      aria-label="Idioma do script"
                      value={wizard.scriptLanguage}
                      onChange={(e) =>
                        setWizard((p) => ({
                          ...p,
                          scriptLanguage: e.target.value as WizardState['scriptLanguage'],
                        }))
                      }
                      className="px-3 py-2 text-xs rounded-xl bg-[#050507] border border-white/[0.1] text-zinc-200"
                    >
                      <option value="pt-BR">Português (BR)</option>
                      <option value="en-US">English</option>
                      <option value="es-ES">Español</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => void handleCopyAll()}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs rounded-xl border border-white/[0.12] text-zinc-200 hover:bg-white/[0.06] transition-colors"
                    >
                      {copiedAll ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      {copiedAll ? 'Copiado' : 'Copiar tudo'}
                    </button>
                  </div>
                </div>

                {/* 5 Numbered Cards with Individual Copy */}
                <div className="space-y-3">
                  {scriptBlocks.map((block) => {
                    const isCopied = copiedBlock === block.number;
                    return (
                      <div
                        key={block.number}
                        className="rounded-xl border border-white/[0.08] bg-[#050507] p-4 space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-xs font-semibold text-white">
                            <span className="font-mono text-zinc-500 mr-1.5">
                              {block.number}.
                            </span>
                            {block.title}
                          </p>
                          <button
                            type="button"
                            onClick={() => void handleCopyBlock(block.number, block.content)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-white/[0.1] text-[11px] text-zinc-300 hover:text-white hover:bg-white/[0.06] transition-colors"
                          >
                            {isCopied ? (
                              <Check className="w-3 h-3 text-emerald-400" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                            {isCopied ? 'Copiado' : 'Copiar'}
                          </button>
                        </div>
                        <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed whitespace-pre-line">
                          {block.content}
                        </p>
                      </div>
                    );
                  })}
                </div>

                {/* Final full-width white button */}
                <button
                  type="button"
                  onClick={() => setTerminalOpen(true)}
                  className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white text-zinc-950 font-bold text-sm hover:bg-zinc-200 transition-colors shadow-[0_0_28px_rgba(255,255,255,0.14)]"
                >
                  <Sparkles className="w-4 h-4" />
                  {wizard.type === 'app'
                    ? 'Agora sim — gerar o app com IA'
                    : 'Agora sim — gerar o site com IA'}
                </button>
              </div>
            )}
          </div>

          {/* Bottom Nav Bar */}
          <div className="flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={handleBack}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-white/[0.1] text-sm text-zinc-300 hover:text-white hover:bg-white/[0.06] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Voltar
            </button>

            {step < 4 && (
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-white text-zinc-950 font-semibold text-sm hover:bg-zinc-200 transition-colors"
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
        projectName={wizard.siteName || `${wizard.niche} ${wizard.city}`}
        initialPrompt={generatedPrompt}
        onClose={() => setTerminalOpen(false)}
        onFinalize={handleFinalizeProject}
      />
    </div>
  );
};
