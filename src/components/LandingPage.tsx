import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Check,
  ExternalLink,
  Zap,
  Sparkles,
  MapPin,
  Globe,
  Send,
  FileText,
  CreditCard,
  ShieldCheck,
  Headphones,
  CheckCircle2,
  Loader2,
  Smartphone,
  Volume2,
  VolumeX,
  RotateCcw,
  Star,
} from 'lucide-react';
import { CAKTO_SLOTS } from '../lib/supabase';
import { NexoLogo } from './NexoLogo';
import { SpotlightCard } from './SpotlightCard';

interface LandingPageProps {
  onOpenLogin: () => void;
}

const CAROUSEL_SLIDES = [
  {
    index: '01 / 05',
    category: 'INTELIGÊNCIA ARTIFICIAL',
    tab: 'IA',
    tabNum: '01',
    icon: Sparkles,
    title: 'Uma IA que trabalha para o seu negócio.',
    description:
      'Você escolhe o nicho e a IA cria sites e apps, encontra clientes e prepara mensagens para o WhatsApp.',
    bullets: ['Criação em minutos, não em dias', 'Sem saber programar', 'Sem pagar anúncio'],
  },
  {
    index: '02 / 05',
    category: 'PROSPECÇÃO AUTOMÁTICA',
    tab: 'Prospecção',
    tabNum: '02',
    icon: MapPin,
    title: 'Clientes sem site, na sua cidade.',
    description:
      'A IA pesquisa no Google Maps e organiza empresas com telefone, nota e WhatsApp.',
    bullets: ['Filtro por nicho e cidade', 'Vê quem já ou não tem site', 'Exporta tudo em planilha'],
  },
  {
    index: '03 / 05',
    category: 'CRIAÇÃO DE SITES',
    tab: 'Sites',
    tabNum: '03',
    icon: Globe,
    title: 'Site pronto em menos de 1 minuto.',
    description:
      'Modelos por nicho, com cores, textos e fotos prontos para mostrar ao cliente.',
    bullets: ['Identidade de cada nicho', 'Cardápio, agenda ou catálogo', 'Pedido direto no WhatsApp'],
  },
  {
    index: '04 / 05',
    category: 'DISPARO NO WHATSAPP',
    tab: 'Disparo',
    tabNum: '04',
    icon: Send,
    title: 'A mensagem certa para cada empresa.',
    description:
      'Uma mensagem personalizada para cada negócio, disparada direto no WhatsApp. As respostas chegam no seu celular.',
    bullets: ['Texto escrito para cada negócio', 'Disparo em fila', 'Resposta direta no seu WhatsApp'],
  },
  {
    index: '05 / 05',
    category: 'RECEITA RECORRENTE',
    tab: 'Contratos',
    tabNum: '05',
    icon: FileText,
    title: 'Cada cliente vira mensalidade.',
    description:
      'Fecha o site com contrato mensal e acompanha a receita crescer mês a mês.',
    bullets: ['Contrato pronto para assinar', 'Cobrança recorrente', 'Receita previsível'],
  },
];

type SimNicheKey = 'acaiteria' | 'hamburgueria' | 'barbearia';

interface SimConfig {
  cardTitle: string;
  label: string;
  domain: string;
  heroTitle: string;
  ctaLabel: string;
  city: string;
  accentHex: string;
  products: { name: string; price: string }[];
  leads: { name: string; rating: string; phone: string }[];
  previewTag: string;
}

const SIM_CONFIGS: Record<SimNicheKey, SimConfig> = {
  acaiteria: {
    cardTitle: 'Sistema para açaiteria',
    label: 'Açaiteria',
    domain: 'acaidapraia.com.br',
    heroTitle: 'O açaí mais cremoso da praia.',
    ctaLabel: 'MONTAR MEU AÇAÍ',
    city: 'Miami',
    accentHex: '#A855F7',
    previewTag: 'Açaí Bowl',
    products: [
      { name: 'Bowl 500ml Clássico', price: 'R$ 24,90' },
      { name: 'Açaí Tropical VIP', price: 'R$ 29,90' },
      { name: 'Barca Família 1L', price: 'R$ 49,90' },
    ],
    leads: [
      { name: 'Açaí da Praia', rating: '4.7', phone: 'Sem site' },
      { name: 'Point do Açaí', rating: '4.6', phone: 'Sem site' },
      { name: 'Tropical Açaí', rating: '4.8', phone: 'Sem site' },
      { name: 'Açaí Mix Center', rating: '4.5', phone: 'Sem site' },
      { name: 'Casa do Açaí', rating: '4.9', phone: 'Sem site' },
      { name: 'Açaí 10', rating: '4.4', phone: 'Sem site' },
    ],
  },
  hamburgueria: {
    cardTitle: 'Sistema para hamburgueria',
    label: 'Hamburgueria',
    domain: 'brasaburger.com.br',
    heroTitle: 'SMASH. SUCULENTO. BRASILEIRO.',
    ctaLabel: 'VER CARDÁPIO',
    city: 'São Paulo',
    accentHex: '#F59E0B',
    previewTag: 'MONTE SEU BURGER',
    products: [
      { name: 'Double Smash Brasa', price: 'R$ 34,90' },
      { name: 'Combo Cheddar Melt', price: 'R$ 44,90' },
      { name: 'Bacon Crispy Duplo', price: 'R$ 38,90' },
    ],
    leads: [
      { name: 'Brasa Burger', rating: '4.8', phone: 'Sem site' },
      { name: 'Snack do Bairro', rating: '4.5', phone: 'Sem site' },
      { name: 'Burger 3K', rating: '4.6', phone: 'Sem site' },
      { name: 'Ataque Gourmet', rating: '4.7', phone: 'Sem site' },
      { name: 'Chapa Quente', rating: '4.9', phone: 'Sem site' },
      { name: 'Prime Grill', rating: '4.4', phone: 'Sem site' },
    ],
  },
  barbearia: {
    cardTitle: 'Agenda para barbearia',
    label: 'Barbearia',
    domain: 'cortenobre.com.br',
    heroTitle: 'Corte preciso. Estilo sem espera.',
    ctaLabel: 'AGENDAR HORÁRIO',
    city: 'Curitiba',
    accentHex: '#E4E4E7',
    previewTag: 'Agenda 24h',
    products: [
      { name: 'Corte Degradê', price: 'R$ 50,00' },
      { name: 'Barba + Toalha Quente', price: 'R$ 40,00' },
      { name: 'Combo Completo VIP', price: 'R$ 80,00' },
    ],
    leads: [
      { name: 'Corte Nobre Studio', rating: '4.9', phone: 'Sem site' },
      { name: 'Navalha Imperial', rating: '4.7', phone: 'Sem site' },
      { name: 'Barbearia Central', rating: '4.6', phone: 'Sem site' },
      { name: 'Sr. Barbeiro', rating: '4.8', phone: 'Sem site' },
      { name: 'Clássica Barber', rating: '4.5', phone: 'Sem site' },
      { name: 'Studio Alpha', rating: '4.7', phone: 'Sem site' },
    ],
  },
};

const SIM_STEPS = [
  { id: 1, label: 'Escolha' },
  { id: 2, label: 'Site' },
  { id: 3, label: 'Clientes' },
  { id: 4, label: 'Disparo' },
  { id: 5, label: 'Vendas' },
];

const SITE_BUILD_CHECKS = [
  'Aplicando a identidade do nicho',
  'Escrevendo os textos de venda',
  'Montando o cardápio e as fotos',
  'Publicando o site',
];

const PLAN_FEATURES = [
  'Criador de Sites e Apps com IA (+200 nichos)',
  'Prospecção Automática de Clientes Global',
  'Créditos Infinitos',
  'Gerador de Contrato Automático',
  'Gerador de Portfólio Automático',
  'Scripts de pré-venda em 5 blocos (pt-BR, EN, ES)',
  'Projetos salvos com duplicação, edição e handoff',
  'Mentor IA integrado para precificação e abordagem',
  'Exportação de leads locais em CSV',
  'Atualizações contínuas durante toda a vigência',
];

export const LandingPage: React.FC<LandingPageProps> = ({ onOpenLogin }) => {
  const [slideIndex, setSlideIndex] = useState(0);
  const [contractTick, setContractTick] = useState(0);
  const [aiActiveIdx, setAiActiveIdx] = useState(1);

  // Interactive simulator state matching the video progression
  const [simNiche, setSimNiche] = useState<SimNicheKey>('acaiteria');
  const [simStep, setSimStep] = useState(1);
  const [soundOn, setSoundOn] = useState(false);

  // Step 2: progressive build checklist (0..4)
  const [buildProgress, setBuildProgress] = useState(0);
  // Step 3: progressive leads found (0..6)
  const [foundCount, setFoundCount] = useState(0);
  // Step 4: progressive messages sent (0..6)
  const [sentCount, setSentCount] = useState(0);
  // Step 5: progressive sales closed (0..3)
  const [closedCount, setClosedCount] = useState(0);

  const [showAllAnual, setShowAllAnual] = useState(false);
  const [showAllMensal, setShowAllMensal] = useState(false);

  const currentSlide = CAROUSEL_SLIDES[slideIndex];
  const cfg = SIM_CONFIGS[simNiche];

  // Animate slide 01 & 05 subtly like the video
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (slideIndex === 0) {
        setAiActiveIdx((prev) => (prev + 1) % 5);
      } else if (slideIndex === 4) {
        setContractTick((prev) => (prev + 1) % 4);
      }
    }, 1800);
    return () => window.clearInterval(timer);
  }, [slideIndex]);

  // Step 2 build sequence
  useEffect(() => {
    if (simStep !== 2) return;
    setBuildProgress(0);
    const id = window.setInterval(() => {
      setBuildProgress((prev) => {
        if (prev >= 4) {
          window.clearInterval(id);
          return 4;
        }
        return prev + 1;
      });
    }, 650);
    return () => window.clearInterval(id);
  }, [simStep, simNiche]);

  // Step 3 lead discovery sequence (0..6)
  useEffect(() => {
    if (simStep !== 3) return;
    setFoundCount(0);
    const id = window.setInterval(() => {
      setFoundCount((prev) => {
        if (prev >= 6) {
          window.clearInterval(id);
          return 6;
        }
        return prev + 1;
      });
    }, 420);
    return () => window.clearInterval(id);
  }, [simStep, simNiche]);

  // Step 4 WhatsApp dispatch sequence (0..6)
  useEffect(() => {
    if (simStep !== 4) return;
    setSentCount(0);
    const id = window.setInterval(() => {
      setSentCount((prev) => {
        if (prev >= 6) {
          window.clearInterval(id);
          return 6;
        }
        return prev + 1;
      });
    }, 460);
    return () => window.clearInterval(id);
  }, [simStep, simNiche]);

  // Step 5 sales closing sequence (0..3 -> R$ 197, R$ 394, R$ 591)
  useEffect(() => {
    if (simStep !== 5) return;
    setClosedCount(0);
    const id = window.setInterval(() => {
      setClosedCount((prev) => {
        if (prev >= 3) {
          window.clearInterval(id);
          return 3;
        }
        return prev + 1;
      });
    }, 850);
    return () => window.clearInterval(id);
  }, [simStep, simNiche]);

  // Scroll-reveal animation for landing sections
  useEffect(() => {
    const nodes = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));
    if (nodes.length === 0) return;

    if (typeof IntersectionObserver === 'undefined') {
      nodes.forEach((n) => n.setAttribute('data-reveal', 'visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.setAttribute('data-reveal', 'visible');
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
    );

    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  const anualPreview = showAllAnual ? PLAN_FEATURES : PLAN_FEATURES.slice(0, 5);
  const mensalPreview = showAllMensal ? PLAN_FEATURES : PLAN_FEATURES.slice(0, 5);
  const contractValues = [197, 394, 591, 788];
  const contractValue = contractValues[contractTick];

  return (
    <div className="min-h-screen bg-[#030305] text-zinc-100 relative overflow-x-clip">
      {/* Top discreet promo strip */}
      <div className="border-b border-white/[0.06] bg-[#050507] text-center py-2 px-4 text-[11px] tracking-[0.22em] text-zinc-400">
        — PROMOÇÃO —
      </div>

      {/* Floating glass navbar */}
      <header className="sticky top-3 z-40 px-4 sm:px-6 mt-3">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-6 px-5 py-2.5 rounded-2xl bg-[#0B0B0E]/85 backdrop-blur-md border border-white/[0.1]">
          <a
            href="#topo"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="whitespace-nowrap shrink-0"
          >
            <NexoLogo size={26} showWordmark />
          </a>

          <nav className="hidden md:flex items-center gap-8 text-[13px] text-zinc-400">
            <button
              type="button"
              onClick={() => scrollTo('funcionalidades')}
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Funcionalidades
            </button>
            <button
              type="button"
              onClick={() => scrollTo('demonstracao')}
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Demonstração
            </button>
            <button
              type="button"
              onClick={() => scrollTo('planos')}
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Planos
            </button>
          </nav>

          <div className="flex items-center gap-4 shrink-0">
            <button
              type="button"
              onClick={onOpenLogin}
              className="hidden sm:inline-block text-[13px] text-zinc-300 hover:text-white transition-colors whitespace-nowrap"
            >
              Entrar
            </button>
            <button
              type="button"
              onClick={() => scrollTo('planos')}
              className="nexo-btn-shimmer px-4 py-2 rounded-xl bg-white text-zinc-950 font-semibold text-xs sm:text-[13px] hover:bg-zinc-200 transition-all active:scale-[0.97] whitespace-nowrap shrink-0"
            >
              Assinar
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section
        id="topo"
        className="relative bg-nexo-grid pt-24 pb-32 sm:pt-32 sm:pb-40 px-6 overflow-hidden"
      >
        <div className="hero-overhead-arc top-8 sm:top-10 opacity-95" aria-hidden="true" />
        <div className="hero-floor-glow" aria-hidden="true" />
        <div
          className="nexo-hero-orb w-80 h-80 top-12 left-[12%] opacity-60"
          aria-hidden="true"
        />
        <div
          className="nexo-hero-orb w-72 h-72 bottom-10 right-[10%] opacity-50"
          style={{ animationDelay: '-4s' }}
          aria-hidden="true"
        />

        <div className="max-w-4xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center gap-2 text-[11px] tracking-[0.16em] text-zinc-300 px-4 py-1.5 rounded-full border border-white/[0.12] bg-white/[0.03] mb-8 animate-nexo-in stagger-1">
            <span className="w-1.5 h-1.5 rounded-full bg-white text-white nexo-ping-ring" />
            CRIAÇÃO, PROSPECÇÃO E VENDAS EM UM SÓ LUGAR
          </div>

          <h1
            className="font-display font-bold tracking-[-0.03em] text-white leading-[1.04] mx-auto max-w-3xl animate-nexo-in stagger-2"
            style={{
              fontSize: 'clamp(2.5rem, 5.4vw, 4.3rem)',
              textWrap: 'balance',
            }}
          >
            Crie Sites e Apps com IA em apenas 3 minutos.
          </h1>

          <p className="mt-6 text-sm sm:text-base text-zinc-400 max-w-lg mx-auto leading-relaxed animate-nexo-in stagger-3">
            Escolha o plano ideal para você. Comece seu negócio com a liberdade de crescer ainda
            mais.
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-3.5 animate-nexo-in stagger-4">
            <button
              type="button"
              onClick={onOpenLogin}
              className="nexo-btn-shimmer group inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-white text-zinc-950 font-semibold text-sm hover:bg-zinc-200 transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98] whitespace-nowrap shadow-[0_0_30px_rgba(255,255,255,0.16)]"
            >
              <Zap className="w-4 h-4 transition-transform group-hover:scale-110" />
              Garantir meu acesso
            </button>
            <button
              type="button"
              onClick={() => scrollTo('planos')}
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl border border-white/[0.16] bg-[#0B0B0E]/80 text-zinc-200 font-medium text-sm hover:bg-white/[0.08] hover:border-white/30 hover:-translate-y-0.5 active:scale-[0.98] transition-all duration-200 whitespace-nowrap"
            >
              Ver planos
            </button>
          </div>

          <div className="mt-7 inline-flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-zinc-400 px-5 py-2.5 rounded-xl border border-white/[0.07] bg-white/[0.02] animate-nexo-in stagger-5">
            <span className="inline-flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5 text-zinc-300" />
              Sem programação
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5 text-zinc-300" />
              Suporte prioritário
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5 text-zinc-300" />
              Atualizações incluídas
            </span>
          </div>

          <p className="mt-14 text-[10px] tracking-[0.26em] text-zinc-500 animate-nexo-in stagger-6">
            TECNOLOGIA CONECTADA. VOCÊ NO CONTROLE.
          </p>
        </div>
      </section>

      {/* Interactive Carousel (01 / 05) — exact video widget per slide */}
      <section
        id="funcionalidades"
        className="relative max-w-6xl mx-auto px-6 py-24 border-t border-white/[0.06]"
      >
        <div data-reveal="" className="text-center max-w-2xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 text-[11px] tracking-[0.18em] text-zinc-400 px-3.5 py-1 rounded-full border border-white/[0.1] bg-white/[0.02] mb-5">
            <span className="w-1 h-1 rounded-full bg-zinc-400" />
            RECURSOS
          </div>
          <h2 className="text-3xl sm:text-5xl font-display font-bold tracking-[-0.025em] text-white leading-[1.08]">
            Tudo o que você precisa, em uma única IA.
          </h2>
          <div className="heading-underline-glow" aria-hidden="true" />
          <p className="mt-4 text-sm text-zinc-400">
            Criação de sites e apps, prospecção e vendas juntas para acelerar seu negócio.
          </p>
        </div>

        <SpotlightCard
          key={currentSlide.index}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-0 items-stretch p-6 sm:p-10 min-h-[420px] animate-nexo-in"
        >
          {/* Left column */}
          <div className="lg:col-span-5 lg:pr-10 lg:border-r lg:border-white/[0.07] flex flex-col justify-center">
            <p className="text-xs font-mono text-zinc-500 tabular-nums mb-3">
              {currentSlide.index}
            </p>
            <p className="text-[11px] tracking-[0.16em] text-zinc-400 mb-3">
              {currentSlide.category}
            </p>
            <h3 className="text-2xl sm:text-[28px] font-display font-bold tracking-tight text-white leading-tight mb-4">
              {currentSlide.title}
            </h3>
            <p className="text-sm text-zinc-400 leading-relaxed mb-6">
              {currentSlide.description}
            </p>
            <ul className="space-y-2.5 text-sm text-zinc-300">
              {currentSlide.bullets.map((bullet) => (
                <li key={bullet} className="flex items-center gap-2.5">
                  <Check className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Right column: distinct animated widget for each slide (matching video) */}
          <div className="lg:col-span-7 lg:pl-10 flex items-center justify-center">
            {/* Slide 01: IA activity stack */}
            {slideIndex === 0 && (
              <div className="w-full max-w-lg bg-[#050507] border border-white/[0.09] rounded-2xl p-5 space-y-3.5">
                <div className="flex items-center justify-between gap-3 pb-3 border-b border-white/[0.07]">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-9 h-9 rounded-xl bg-white/[0.05] border border-white/[0.1] flex items-center justify-center shrink-0">
                      <NexoLogo size={20} />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-white">Nexo IA</p>
                      <p className="text-[11px] text-zinc-500">Criando e prospectando para você</p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 text-[10px] font-mono text-emerald-300">
                    AO VIVO
                  </span>
                </div>

                {[
                  '23 empresas encontradas',
                  'Buscando pizzarias sem site em Miami',
                  'Criando o site da Pizzaria Bella Nápoli',
                  'Disparando a abordagem no WhatsApp',
                  'Gerando o contrato com mensalidade',
                ].map((label, idx) => {
                  const isActive = idx === aiActiveIdx;
                  const isDone = idx < aiActiveIdx;
                  return (
                    <div
                      key={label}
                      className={`flex items-center gap-3 px-4 py-3 rounded-xl border transition-all duration-300 ${
                        isActive
                          ? 'bg-white/[0.06] border-emerald-500/40 text-white'
                          : isDone
                            ? 'bg-white/[0.02] border-white/[0.07] text-zinc-300'
                            : 'bg-transparent border-white/[0.04] text-zinc-500'
                      }`}
                    >
                      {isActive ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      ) : isDone ? (
                        <Check className="w-4 h-4 text-zinc-400 shrink-0" />
                      ) : (
                        <Loader2 className="w-3.5 h-3.5 text-zinc-600 shrink-0 animate-spin" />
                      )}
                      <span className="text-xs">{label}</span>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Slide 02: Radar + local leads */}
            {slideIndex === 1 && (
              <div className="w-full max-w-lg grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
                <div className="sm:col-span-5 flex items-center justify-center">
                  <div className="relative w-40 h-40 rounded-full border border-white/[0.1] bg-[#050507] flex items-center justify-center overflow-hidden">
                    <div className="absolute inset-5 rounded-full border border-white/[0.07]" />
                    <div className="absolute inset-11 rounded-full border border-white/[0.06]" />
                    <div
                      className="absolute inset-0 animate-spin"
                      style={{
                        animationDuration: '4.5s',
                        background:
                          'conic-gradient(from 0deg, transparent 0deg, rgba(255,255,255,0.16) 45deg, transparent 52deg)',
                      }}
                    />
                    <span className="w-2.5 h-2.5 rounded-full bg-white text-white shadow-[0_0_14px_rgba(255,255,255,0.8)] nexo-ping-ring" />
                    <span className="absolute top-9 right-10 w-1.5 h-1.5 rounded-full bg-emerald-400 text-emerald-400 nexo-ping-ring" />
                    <span className="absolute bottom-11 left-9 w-1.5 h-1.5 rounded-full bg-zinc-300 animate-pulse" />
                  </div>
                </div>

                <div className="sm:col-span-7 space-y-2.5">
                  {[
                    { name: 'Brasa Burger', info: '4.8 ★ · Sem site' },
                    { name: 'Snack do Bairro', info: '4.6 ★ · Sem site' },
                    { name: 'Burger 3K', info: '4.7 ★ · Sem site' },
                    { name: 'Ataque Gourmet', info: '4.5 ★ · Sem site' },
                  ].map((item, idx) => (
                    <div
                      key={item.name}
                      className={`px-4 py-3 rounded-xl border border-white/[0.09] bg-[#050507] flex items-center justify-between gap-2 animate-nexo-in stagger-${idx + 1}`}
                    >
                      <span className="text-xs font-semibold text-white">{item.name}</span>
                      <span className="text-[11px] text-amber-300/90 font-mono">{item.info}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Slide 03: Mini browser mockup matching video */}
            {slideIndex === 2 && (
              <div className="w-full max-w-lg rounded-2xl border border-white/[0.12] bg-[#060608] overflow-hidden shadow-2xl nexo-float">
                <div className="flex items-center gap-2 px-4 py-2.5 border-b border-white/[0.07] bg-[#0B0B0E]">
                  <span className="w-2 h-2 rounded-full bg-zinc-600" />
                  <span className="w-2 h-2 rounded-full bg-zinc-600" />
                  <span className="w-2 h-2 rounded-full bg-zinc-600" />
                  <span className="ml-3 text-[10px] font-mono text-zinc-500">
                    brasaburger.com.br
                  </span>
                </div>
                <div className="p-6 bg-gradient-to-br from-[#120E09] via-[#070709] to-[#050507] space-y-5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-display font-bold text-amber-400">
                      BRASA BURGER
                    </span>
                    <span className="px-2.5 py-1 rounded-md bg-amber-400 text-zinc-950 text-[9px] font-bold">
                      PEDIR AGORA
                    </span>
                  </div>
                  <div className="space-y-2 max-w-xs">
                    <p className="text-xl font-display font-bold text-white leading-tight">
                      SMASH. SUCULENTO. BRASILEIRO.
                    </p>
                    <p className="text-[11px] text-zinc-400">
                      Blend artesanal na chapa quente. Peça direto no WhatsApp sem taxas.
                    </p>
                  </div>
                  <div className="grid grid-cols-3 gap-2.5 pt-2">
                    {['Smash Duplo', 'Cheddar Melt', 'Combo Brasa'].map((b) => (
                      <div
                        key={b}
                        className="rounded-lg border border-white/[0.08] bg-white/[0.03] p-2.5"
                      >
                        <div className="h-8 rounded bg-amber-500/15 mb-2" />
                        <p className="text-[10px] font-medium text-white truncate">{b}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Slide 04: Realistic WhatsApp chat bubbles matching video */}
            {slideIndex === 3 && (
              <div className="w-full max-w-lg bg-[#050507] border border-white/[0.09] rounded-2xl p-6 space-y-4">
                <div className="ml-auto max-w-[82%] rounded-2xl rounded-tr-sm bg-zinc-200 text-zinc-950 px-4 py-3 text-xs leading-relaxed animate-nexo-in stagger-1">
                  Oi, vi no Google que a Bella Nápoli ainda não tem site... preparei uma prévia
                  pronta para vocês.
                </div>
                <div className="mr-auto max-w-[82%] rounded-2xl rounded-tl-sm bg-white/[0.07] border border-white/[0.1] text-zinc-200 px-4 py-3 text-xs leading-relaxed animate-nexo-in stagger-3">
                  Caramba, ficou ótimo! Quanto custa para colocar no ar ainda essa semana?
                </div>
              </div>
            )}

            {/* Slide 05: Live recurring revenue counter + ascending 5-bar chart matching video */}
            {slideIndex === 4 && (
              <div className="w-full max-w-md bg-[#050507] border border-white/[0.09] rounded-2xl p-8 text-center space-y-6">
                <div>
                  <p className="text-[10px] tracking-[0.18em] text-zinc-500 mb-2">
                    RECEITA RECORRENTE MENSAL
                  </p>
                  <p className="text-5xl font-display font-bold text-white font-mono tabular-nums transition-all">
                    R$ {contractValue}
                  </p>
                  <p className="text-xs text-zinc-500 mt-1.5 font-mono tabular-nums">
                    {contractTick + 1} cliente(s) · R$ 197 por mês
                  </p>
                </div>

                <div className="grid grid-cols-5 gap-3 items-end h-24 pt-4">
                  {[22, 38, 56, 74, 96].map((pct, i) => (
                    <div
                      key={pct}
                      style={{ height: `${pct}%` }}
                      className={`rounded-t-md transition-all duration-500 ${
                        i <= contractTick ? 'bg-white' : 'bg-white/[0.14]'
                      }`}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        </SpotlightCard>

        {/* Floating bottom tab pills */}
        <div className="mt-7 flex justify-center">
          <div
            className="inline-flex items-center gap-1 p-1.5 rounded-2xl bg-[#0B0B0E] border border-white/[0.1] overflow-x-auto max-w-full"
            role="tablist"
            aria-label="Módulos da plataforma"
          >
            {CAROUSEL_SLIDES.map((slide, idx) => {
              const Icon = slide.icon;
              const active = idx === slideIndex;
              return (
                <button
                  key={slide.index}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSlideIndex(idx)}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium transition-all whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-white text-zinc-950 font-semibold'
                      : 'text-zinc-400 hover:text-white hover:bg-white/[0.04]'
                  }`}
                >
                  <span className="font-mono text-[10px] opacity-60">{slide.tabNum}</span>
                  <Icon className="w-3.5 h-3.5" />
                  <span>{slide.tab}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Interactive Simulator matching video frames 00:15 -> 00:42 */}
      <section
        id="demonstracao"
        className="max-w-5xl mx-auto px-6 py-24 border-t border-white/[0.06]"
      >
        <div data-reveal="" className="text-center max-w-xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 text-[11px] tracking-[0.18em] text-zinc-400 px-3.5 py-1 rounded-full border border-white/[0.1] bg-white/[0.02] mb-5">
            <span className="w-1 h-1 rounded-full bg-zinc-400" />
            SIMULAÇÃO
          </div>
          <h2 className="text-3xl sm:text-5xl font-display font-bold tracking-[-0.025em] text-white">
            Simule sua primeira venda.
          </h2>
          <div className="heading-underline-glow" aria-hidden="true" />
          <p className="mt-4 text-sm text-zinc-400">
            Em 30 segundos você vê o caminho inteiro: o site nasce, os clientes aparecem, as
            mensagens saem e as vendas caem.
          </p>
        </div>

        <SpotlightCard className="p-5 sm:p-8 min-h-[420px] flex flex-col">
          {/* Top step trail */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-white/[0.07]">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              {SIM_STEPS.map((s, idx) => {
                const active = simStep === s.id;
                const passed = simStep > s.id;
                return (
                  <React.Fragment key={s.id}>
                    <button
                      type="button"
                      onClick={() => setSimStep(s.id)}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-white text-zinc-950 font-semibold'
                          : passed
                            ? 'bg-white/[0.08] text-zinc-200'
                            : 'text-zinc-500 hover:text-zinc-300'
                      }`}
                    >
                      {s.id} {s.label}
                    </button>
                    {idx < SIM_STEPS.length - 1 && (
                      <span
                        className="w-3 h-px bg-white/10 hidden sm:inline-block"
                        aria-hidden="true"
                      />
                    )}
                  </React.Fragment>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[10px] tracking-[0.16em] text-zinc-500 border border-white/[0.08] rounded-full px-3 py-1 whitespace-nowrap">
                SIMULAÇÃO ILUSTRATIVA
              </span>
              <button
                type="button"
                onClick={() => setSoundOn((s) => !s)}
                aria-label={soundOn ? 'Desativar som' : 'Ativar som'}
                className="p-1.5 rounded-full border border-white/[0.08] text-zinc-400 hover:text-white transition-colors"
              >
                {soundOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          {/* Step 1: 3 dark mockup cards */}
          {simStep === 1 && (
            <div className="pt-8 pb-4 animate-nexo-in flex-1 flex flex-col justify-center">
              <div className="text-center mb-7">
                <h3 className="text-lg font-display font-bold text-white">
                  O que você quer vender primeiro?
                </h3>
                <p className="text-xs text-zinc-500 mt-1">
                  Escolha um nicho e veja a IA criar.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {(Object.keys(SIM_CONFIGS) as SimNicheKey[]).map((key) => {
                  const item = SIM_CONFIGS[key];
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        setSimNiche(key);
                        setSimStep(2);
                      }}
                      className="group rounded-2xl border border-white/[0.08] bg-[#060608] hover:border-white/30 overflow-hidden text-left transition-all"
                    >
                      <div className="h-36 relative flex items-center justify-center overflow-hidden bg-[#050507] border-b border-white/[0.06]">
                        <div
                          className="absolute inset-0 opacity-45"
                          style={{
                            background: `radial-gradient(circle at 50% 45%, ${item.accentHex}44, transparent 68%)`,
                          }}
                        />
                        <div className="relative z-10 w-24 h-28 rounded-t-2xl border border-white/15 bg-[#0C0C10] p-2.5 flex flex-col justify-between translate-y-4 group-hover:translate-y-2 transition-transform duration-300">
                          <div className="w-8 h-1 rounded-full bg-white/15 mx-auto" />
                          <div className="text-center">
                            <Smartphone className="w-3.5 h-3.5 text-zinc-300 mx-auto mb-1" />
                            <p className="text-[9px] font-display font-bold text-white leading-tight">
                              {item.previewTag}
                            </p>
                          </div>
                          <div
                            className="h-2 rounded w-full"
                            style={{ backgroundColor: item.accentHex }}
                          />
                        </div>
                      </div>
                      <div className="p-4 flex items-center justify-between gap-2">
                        <span className="text-sm font-medium text-zinc-100">{item.cardTitle}</span>
                        <ArrowRight className="w-4 h-4 text-zinc-500 group-hover:text-white group-hover:translate-x-0.5 transition-all" />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Step 2: Live split browser builder matching video 00:18 -> 00:21 */}
          {simStep === 2 && (
            <div className="pt-7 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center flex-1 animate-nexo-in">
              <div className="lg:col-span-7 rounded-2xl border border-white/[0.1] bg-[#050507] overflow-hidden">
                <div className="flex items-center gap-1.5 px-3.5 py-2 border-b border-white/[0.06] bg-[#0B0B0E]">
                  <span className="w-2 h-2 rounded-full bg-zinc-600" />
                  <span className="w-2 h-2 rounded-full bg-zinc-600" />
                  <span className="w-2 h-2 rounded-full bg-zinc-600" />
                  <span className="ml-2 text-[10px] font-mono text-zinc-500">{cfg.domain}</span>
                </div>
                <div className="p-5 sm:p-6 space-y-5 min-h-[250px] flex flex-col justify-between">
                  <div
                    className={`transition-all duration-500 ${
                      buildProgress >= 1 ? 'opacity-100 translate-y-0' : 'opacity-20 translate-y-2'
                    }`}
                  >
                    <p
                      className="text-[10px] font-bold tracking-[0.14em] mb-2"
                      style={{ color: cfg.accentHex }}
                    >
                      {cfg.label.toUpperCase()}
                    </p>
                    <h4 className="text-xl font-display font-bold text-white leading-tight max-w-xs">
                      {cfg.heroTitle}
                    </h4>
                  </div>

                  <div
                    className={`transition-all duration-500 ${
                      buildProgress >= 2 ? 'opacity-100' : 'opacity-15'
                    }`}
                  >
                    <span
                      className="inline-block px-3.5 py-1.5 rounded-lg text-[10px] font-bold text-zinc-950"
                      style={{ backgroundColor: cfg.accentHex }}
                    >
                      {cfg.ctaLabel}
                    </span>
                  </div>

                  <div
                    className={`grid grid-cols-3 gap-2.5 transition-all duration-500 ${
                      buildProgress >= 3 ? 'opacity-100 translate-y-0' : 'opacity-10 translate-y-3'
                    }`}
                  >
                    {cfg.products.map((prod) => (
                      <div
                        key={prod.name}
                        className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-2.5"
                      >
                        <div
                          className="h-9 rounded-lg mb-2 opacity-30"
                          style={{ backgroundColor: cfg.accentHex }}
                        />
                        <p className="text-[10px] font-semibold text-white truncate">{prod.name}</p>
                        <p className="text-[9px] font-mono text-zinc-400">{prod.price}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 space-y-5">
                <div>
                  <p className="text-xs font-semibold text-white mb-4 flex items-center gap-2">
                    {buildProgress < 4 ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin text-zinc-400" />
                        Criando seu site
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        Site criado
                      </>
                    )}
                  </p>

                  <div className="space-y-3">
                    {SITE_BUILD_CHECKS.map((label, idx) => {
                      const done = buildProgress > idx;
                      return (
                        <div
                          key={label}
                          className={`flex items-center gap-2.5 text-xs transition-colors ${
                            done ? 'text-white' : 'text-zinc-600'
                          }`}
                        >
                          {done ? (
                            <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          ) : (
                            <span className="w-3.5 h-3.5 rounded-full border border-zinc-700 shrink-0" />
                          )}
                          <span>{label}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {buildProgress >= 4 && (
                  <div className="pt-3 space-y-3 animate-nexo-in">
                    <p className="text-xs font-semibold text-emerald-400">
                      Site pronto em 45 segundos
                    </p>
                    <button
                      type="button"
                      onClick={() => setSimStep(3)}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-zinc-950 font-semibold text-xs hover:bg-zinc-200 transition-colors"
                    >
                      Buscar clientes
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Steps 3, 4 & 5: Lead rows + progressive counters + sales toasts (matching 00:24 -> 00:41) */}
          {(simStep === 3 || simStep === 4 || simStep === 5) && (
            <div className="pt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start flex-1 animate-nexo-in">
              <div className="lg:col-span-7 space-y-2.5">
                <p className="text-xs text-zinc-400 mb-3">
                  {simStep === 3 && `Buscando empresas sem site em ${cfg.city}`}
                  {simStep === 4 && `6 empresas sem site em ${cfg.city}`}
                  {simStep === 5 && `6 empresas sem site em ${cfg.city}`}
                </p>

                {cfg.leads.map((lead, idx) => {
                  const visible = simStep > 3 || idx < foundCount;
                  if (!visible) return null;

                  const isSent = simStep === 4 && idx < sentCount;
                  const isSending = simStep === 4 && idx === sentCount && sentCount < 6;
                  const isClosed = simStep === 5 && idx < closedCount;

                  return (
                    <div
                      key={lead.name}
                      className={`px-4 py-3 rounded-xl border flex items-center justify-between gap-3 transition-all duration-300 animate-nexo-in ${
                        isClosed
                          ? 'border-emerald-500/40 bg-emerald-500/[0.06]'
                          : 'border-white/[0.08] bg-[#050507]'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-6 h-6 rounded-lg bg-white/[0.05] text-[10px] font-mono text-zinc-400 flex items-center justify-center shrink-0">
                          {idx + 1}
                        </span>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-white truncate">{lead.name}</p>
                          <p className="text-[10px] text-zinc-500 inline-flex items-center gap-1">
                            <Star className="w-2.5 h-2.5 text-amber-400 fill-amber-400" />
                            {lead.rating} · {lead.phone}
                          </p>
                        </div>
                      </div>

                      <div className="shrink-0 text-[11px] font-mono">
                        {simStep === 4 && isSent && (
                          <span className="text-zinc-300">Enviada</span>
                        )}
                        {simStep === 4 && isSending && (
                          <span className="text-white animate-pulse">Enviando...</span>
                        )}
                        {simStep === 5 && isClosed && (
                          <span className="px-2.5 py-1 rounded-md bg-emerald-500/15 text-emerald-300 text-[10px]">
                            Fechou R$ 197/mês
                          </span>
                        )}
                        {simStep === 5 && !isClosed && (
                          <span className="text-zinc-500">Enviada</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="lg:col-span-5 lg:pt-8 space-y-6">
                {simStep === 3 && (
                  <div className="space-y-4">
                    <div>
                      <p className="text-5xl font-display font-bold text-white font-mono tabular-nums">
                        {foundCount}
                        <span className="text-2xl text-zinc-500">/6</span>
                      </p>
                      <p className="text-xs text-zinc-400 mt-1">
                        Empresas encontradas sem site
                      </p>
                    </div>
                    {foundCount >= 6 && (
                      <button
                        type="button"
                        onClick={() => setSimStep(4)}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-zinc-950 font-semibold text-xs hover:bg-zinc-200 transition-colors animate-nexo-in"
                      >
                        <Send className="w-3.5 h-3.5" />
                        Disparar mensagens
                      </button>
                    )}
                  </div>
                )}

                {simStep === 4 && (
                  <div className="space-y-4">
                    <div>
                      <p className="text-xs text-zinc-400 mb-1">Disparando mensagens</p>
                      <p className="text-5xl font-display font-bold text-white font-mono tabular-nums">
                        {sentCount}
                        <span className="text-2xl text-zinc-500">/6</span>
                      </p>
                      <p className="text-xs text-zinc-500 mt-1">mensagens enviadas</p>
                    </div>
                    {sentCount >= 6 && (
                      <button
                        type="button"
                        onClick={() => setSimStep(5)}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-zinc-950 font-semibold text-xs hover:bg-zinc-200 transition-colors animate-nexo-in"
                      >
                        Ver vendas chegando
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                )}

                {simStep === 5 && (
                  <div className="space-y-5">
                    <div>
                      <p className="text-xs text-zinc-400 mb-1">Receita recorrente nova</p>
                      <p className="text-4xl sm:text-5xl font-display font-bold text-white font-mono tabular-nums">
                        R$ {closedCount * 197}
                        <span className="text-lg text-zinc-400">/mês</span>
                      </p>
                      <p className="text-xs text-emerald-400 mt-1.5 font-mono">
                        {closedCount} cliente(s) fecharam
                      </p>
                    </div>

                    {closedCount >= 3 && (
                      <div className="space-y-3 animate-nexo-in">
                        <p className="text-xs text-zinc-300 leading-relaxed">
                          Isso foi uma simulação. Agora imagine com empresas reais da sua cidade.
                        </p>
                        <div className="flex flex-wrap gap-2.5">
                          <button
                            type="button"
                            onClick={() => scrollTo('planos')}
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-zinc-950 font-semibold text-xs hover:bg-zinc-200 transition-colors"
                          >
                            Quero fazer de verdade
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setSimStep(1)}
                            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-white/15 text-xs text-zinc-300 hover:bg-white/[0.06] transition-colors"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            Simular de novo
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Sales popup stack matching video 00:38 -> 00:41 */}
                    <div className="space-y-2 pt-2">
                      {cfg.leads.slice(0, closedCount).map((lead) => (
                        <div
                          key={lead.name}
                          className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 flex items-center gap-2.5 animate-nexo-in"
                        >
                          <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
                          <div className="min-w-0">
                            <p className="text-[11px] font-semibold text-white">Nova venda</p>
                            <p className="text-[10px] text-emerald-200/80 truncate">
                              {lead.name} · R$ 197/mês
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </SpotlightCard>

        <p className="text-center text-[11px] text-zinc-600 mt-4">
          Empresas e vendas desta simulação são ilustrativas.
        </p>
      </section>

      {/* Pricing Plans */}
      <section
        id="planos"
        className="max-w-5xl mx-auto px-6 py-24 border-t border-white/[0.06]"
      >
        <div data-reveal="" className="text-center max-w-2xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 text-[11px] tracking-[0.18em] text-zinc-400 px-3.5 py-1 rounded-full border border-white/[0.1] bg-white/[0.02] mb-5">
            <span className="w-1 h-1 rounded-full bg-zinc-400" />
            ESCOLHA SEU ACESSO
          </div>
          <h2 className="text-3xl sm:text-5xl font-display font-bold tracking-[-0.025em] text-white leading-[1.08]">
            Tudo o que você precisa. Um único acesso.
          </h2>
          <div className="heading-underline-glow" aria-hidden="true" />
          <p className="mt-4 text-sm text-zinc-400">
            Escolha como quer começar: os dois planos incluem a plataforma completa, com criação,
            prospecção, contratos e suporte.
          </p>
        </div>

        <div data-reveal="" className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
          <SpotlightCard className="nexo-glow-border nexo-lift border-white/25 bg-gradient-to-b from-white/[0.07] to-[#09090B] p-7 sm:p-9 flex flex-col">
            <div className="text-center pb-6 border-b border-white/[0.08] mb-6">
              <p className="text-[10px] tracking-[0.2em] text-zinc-400 mb-2">
                12 MESES DE ACESSO
              </p>
              <h3 className="text-2xl font-display font-bold text-white">Plano Anual</h3>
              <p className="text-xs text-zinc-400 mt-1">
                Acesso completo à plataforma por 12 meses
              </p>

              <div className="flex flex-col items-center gap-2 mt-5 mb-5">
                <span className="px-3 py-1 rounded-full border border-white/20 bg-white/[0.06] text-[10px] tracking-[0.14em] text-zinc-100 animate-pulse">
                  MAIS ESCOLHIDO
                </span>
              </div>

              <div className="flex items-baseline justify-center gap-1.5 mt-2">
                <span className="text-xs text-zinc-400">12x</span>
                <span className="text-5xl font-display font-bold text-white tabular-nums tracking-tight">
                  R$ 41,41
                </span>
                <span className="text-[11px] text-zinc-400">no cartão</span>
              </div>

              <div className="inline-block mt-3 px-3 py-1.5 rounded-lg bg-[#050507] border border-white/[0.1] text-xs font-mono text-white tabular-nums">
                ou R$ 497,99 <span className="text-zinc-400 font-sans">à vista</span>
              </div>
              <p className="text-[11px] text-zinc-400 mt-3">12 meses de acesso completo</p>
            </div>

            <div className="flex-1 mb-6">
              <ul className="space-y-3 text-sm text-zinc-300">
                {anualPreview.map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-zinc-200 shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>

              <button
                type="button"
                onClick={() => setShowAllAnual((prev) => !prev)}
                aria-expanded={showAllAnual}
                className="mt-4 inline-flex items-center gap-1.5 text-[11px] tracking-[0.12em] font-semibold text-zinc-300 hover:text-white transition-colors"
              >
                {showAllAnual
                  ? 'OCULTAR RECURSOS'
                  : `VER TODOS OS ${PLAN_FEATURES.length} RECURSOS`}
                {showAllAnual ? (
                  <ChevronUp className="w-3.5 h-3.5" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" />
                )}
              </button>
            </div>

            {CAKTO_SLOTS.anual ? (
              <a
                href={CAKTO_SLOTS.anual}
                target="_blank"
                rel="noopener noreferrer"
                className="nexo-btn-shimmer group w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl bg-white text-zinc-950 font-bold text-xs tracking-[0.06em] hover:bg-zinc-200 transition-all duration-200 active:scale-[0.98]"
              >
                ASSINAR PLANO ANUAL COM DESCONTO
                <ExternalLink className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
              </a>
            ) : (
              <button
                type="button"
                onClick={onOpenLogin}
                className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl bg-white text-zinc-950 font-bold text-xs tracking-[0.06em] hover:bg-zinc-200 transition-colors"
              >
                ASSINAR PLANO ANUAL COM DESCONTO
              </button>
            )}

            <div className="mt-4 flex items-center justify-center gap-3 text-zinc-500 text-[11px]">
              <CreditCard className="w-4 h-4" />
              <span>Pix · Cartão em até 12x</span>
            </div>
          </SpotlightCard>

          <SpotlightCard className="nexo-lift p-7 sm:p-9 flex flex-col">
            <div className="text-center pb-6 border-b border-white/[0.08] mb-6">
              <p className="text-[10px] tracking-[0.2em] text-zinc-500 mb-2">
                ACESSO MÊS A MÊS
              </p>
              <h3 className="text-2xl font-display font-bold text-white">Plano Mensal</h3>
              <p className="text-xs text-zinc-400 mt-1">
                Acesso completo à plataforma por mês
              </p>

              <div className="flex flex-col items-center gap-2 mt-5 mb-5">
                <span className="px-3 py-1 rounded-full border border-white/[0.1] bg-white/[0.02] text-[10px] tracking-[0.14em] text-zinc-400">
                  FLEXIBILIDADE PARA COMEÇAR
                </span>
              </div>

              <div className="flex items-baseline justify-center gap-1.5 mt-4">
                <span className="text-5xl font-display font-bold text-white tabular-nums tracking-tight">
                  R$ 120,89
                </span>
                <span className="text-xs text-zinc-400">/mês</span>
              </div>
              <p className="text-[11px] text-zinc-400 mt-4">Renovação mensal</p>
              <p className="text-[11px] text-zinc-500 mt-1">Cancele quando quiser</p>
            </div>

            <div className="flex-1 mb-6">
              <ul className="space-y-3 text-sm text-zinc-300">
                {mensalPreview.map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-zinc-400 shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>

              <button
                type="button"
                onClick={() => setShowAllMensal((prev) => !prev)}
                aria-expanded={showAllMensal}
                className="mt-4 inline-flex items-center gap-1.5 text-[11px] tracking-[0.12em] font-semibold text-zinc-400 hover:text-white transition-colors"
              >
                {showAllMensal
                  ? 'OCULTAR RECURSOS'
                  : `VER TODOS OS ${PLAN_FEATURES.length} RECURSOS`}
                {showAllMensal ? (
                  <ChevronUp className="w-3.5 h-3.5" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" />
                )}
              </button>
            </div>

            {CAKTO_SLOTS.mensal ? (
              <a
                href={CAKTO_SLOTS.mensal}
                target="_blank"
                rel="noopener noreferrer"
                className="group w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl border border-white/[0.16] text-white font-bold text-xs tracking-[0.06em] hover:bg-white/[0.08] hover:border-white/30 transition-all duration-200 active:scale-[0.98]"
              >
                ASSINAR PLANO MENSAL
                <ExternalLink className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
              </a>
            ) : (
              <button
                type="button"
                onClick={onOpenLogin}
                className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl border border-white/[0.16] text-white font-bold text-xs tracking-[0.06em] hover:bg-white/[0.08] transition-colors"
              >
                ASSINAR PLANO MENSAL
              </button>
            )}

            <div className="mt-4 flex items-center justify-center gap-3 text-zinc-500 text-[11px]">
              <CreditCard className="w-4 h-4" />
              <span>Pix · Cartão recorrente</span>
            </div>
          </SpotlightCard>
        </div>

        <div className="mt-6 rounded-xl border border-white/[0.08] bg-[#08080A] px-6 py-4 flex flex-wrap items-center justify-center gap-x-8 gap-y-2 text-xs text-zinc-400">
          <span className="inline-flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-zinc-300" />
            Acesso imediato após a confirmação
          </span>
          <span className="inline-flex items-center gap-2">
            <Headphones className="w-4 h-4 text-zinc-300" />
            Suporte prioritário nos dois planos
          </span>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/[0.07] bg-[#050507] px-6 py-16">
        <div className="max-w-5xl mx-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-10">
          <div className="space-y-3">
            <NexoLogo size={26} showWordmark />
            <p className="text-xs text-zinc-500 leading-relaxed max-w-xs">
              A plataforma completa para criar sites e apps com IA, prospectar clientes e organizar
              suas vendas.
            </p>
          </div>

          <div>
            <h4 className="text-[11px] tracking-[0.14em] font-semibold text-white mb-4">
              PLATAFORMA
            </h4>
            <ul className="space-y-2.5 text-xs text-zinc-400">
              <li>
                <button
                  type="button"
                  onClick={() => scrollTo('funcionalidades')}
                  className="hover:text-white transition-colors"
                >
                  Funcionalidades
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => scrollTo('demonstracao')}
                  className="hover:text-white transition-colors"
                >
                  Demonstração
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => scrollTo('planos')}
                  className="hover:text-white transition-colors"
                >
                  Planos
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-[11px] tracking-[0.14em] font-semibold text-white mb-4">
              ACESSO
            </h4>
            <ul className="space-y-2.5 text-xs text-zinc-400">
              <li>
                <button
                  type="button"
                  onClick={onOpenLogin}
                  className="hover:text-white transition-colors"
                >
                  Entrar
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => scrollTo('planos')}
                  className="hover:text-white transition-colors"
                >
                  Assinar
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                  className="hover:text-white transition-colors"
                >
                  Início
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-[11px] tracking-[0.14em] font-semibold text-white mb-4">
              LEGAL
            </h4>
            <ul className="space-y-2.5 text-xs text-zinc-400">
              <li>Termos de Uso</li>
              <li>Privacidade</li>
              <li>Avisos Legais</li>
              <li>Cookies</li>
            </ul>
          </div>
        </div>

        <div className="max-w-5xl mx-auto mt-12 pt-6 border-t border-white/[0.06] flex flex-wrap items-center justify-between gap-4 text-[11px] text-zinc-500">
          <div className="flex items-center gap-6">
            <span>Conexão protegida</span>
            <span>Suporte prioritário</span>
          </div>
          <span>© {new Date().getFullYear()} Nexo IA. Todos os direitos reservados.</span>
        </div>
      </footer>
    </div>
  );
};
