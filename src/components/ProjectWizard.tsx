import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Globe,
  Smartphone,
  ArrowRight,
  ArrowLeft,
  RotateCcw,
  Search,
  MapPin,
  ExternalLink,
  Copy,
  Check,
  Send,
  Languages,
  Sparkles,
  Lightbulb,
  ChevronDown,
  Building2,
  Star,
  Phone,
  CheckCircle2,
  Scissors,
  Pizza,
  UtensilsCrossed,
  PawPrint,
  Car,
  Beef,
  Dumbbell,
  Scale,
  Briefcase,
  Camera,
  Wrench,
  ShoppingBag,
  Cpu,
  Home,
  Shield,
  GraduationCap,
  HeartPulse,
  Coffee,
  Sparkle,
} from 'lucide-react';
import type { ProjectItem } from '../types/nexo';
import { PALETTE_OPTIONS } from './PalettePicker';
import { TerminalModal } from './TerminalModal';

export interface WizardNicheItem {
  id: string;
  label: string;
  category?: string;
}

export interface MapsLeadPlace {
  id: string;
  name: string;
  address: string;
  phone?: string;
  rating?: string;
  reviews?: number;
  website?: string;
  mapsUrl?: string;
}

export interface LeadSearchParams {
  niche: string;
  mode: 'smart' | 'maps';
  country: string;
  state: string;
  city: string;
}

export interface WizardDraft {
  id?: string;
  projectType: 'site' | 'app';
  niche: string;
  prospectMode: 'smart' | 'maps';
  country: string;
  state: string;
  city: string;
  projectName: string;
  clientName: string;
  primaryColorId: string;
  secondaryColorId: string;
  address: string;
  phone: string;
  currentSiteUrl: string;
  sendHighReady: boolean;
  readyLink: string;
  language: string;
  translatedScript: Record<string, string>;
  offerSummary: string;
}

interface ProjectWizardProps {
  initialProject?: ProjectItem | null;
  onProjectSaved?: (project?: ProjectItem) => void;
  buildPrompt?: (draft: WizardDraft) => string;
  niches?: WizardNicheItem[];
  locations?: Record<string, Record<string, string[]>>;
  onSearchLeads?: (params: LeadSearchParams) => Promise<MapsLeadPlace[]> | MapsLeadPlace[];
}

const EXTENDED_PALETTES = [
  ...PALETTE_OPTIONS,
  { id: 'rosa-quartzo', label: 'Rosa Quartzo', hex: '#f472b6' },
  { id: 'verde-esmeralda', label: 'Verde Esmeralda', hex: '#10b981' },
  { id: 'cinza-grafite', label: 'Cinza Grafite', hex: '#3f3f46' },
  { id: 'branco-gelo', label: 'Branco Gelo', hex: '#e4e4e7' },
];

const DEFAULT_NICHES: WizardNicheItem[] = [
  { id: 'barbearia', label: 'Barbearia', category: 'Estética' },
  { id: 'pizzaria', label: 'Pizzaria', category: 'Alimentação' },
  { id: 'restaurante-fino', label: 'Restaurante Fino Dining', category: 'Alimentação' },
  { id: 'restaurante-bairro', label: 'Restaurante de Bairro', category: 'Alimentação' },
  { id: 'odontologia', label: 'Clínica Odontológica', category: 'Saúde' },
  { id: 'pet-shop', label: 'Pet Shop', category: 'Pets' },
  { id: 'sobrancelhas', label: 'Design de Sobrancelhas', category: 'Estética' },
  { id: 'mecanica', label: 'Mecânica Automotiva', category: 'Automotivo' },
  { id: 'hamburgueria', label: 'Hamburgueria', category: 'Alimentação' },
  { id: 'acaiteria', label: 'Açaiteria', category: 'Alimentação' },
  { id: 'lava-rapido', label: 'Lava-Rápido', category: 'Automotivo' },
  { id: 'vidracaria', label: 'Vidraçaria', category: 'Construção' },
  { id: 'assistencia-tecnica', label: 'Assistência Técnica', category: 'Tech' },
  { id: 'academia', label: 'Academia', category: 'Fitness' },
  { id: 'advocacia', label: 'Escritório de Advocacia', category: 'Jurídico' },
  { id: 'imobiliaria', label: 'Imobiliária', category: 'Imóveis' },
  { id: 'contabilidade', label: 'Contabilidade', category: 'Corporativo' },
  { id: 'estetica', label: 'Estética', category: 'Estética' },
  { id: 'fisioterapia', label: 'Fisioterapia', category: 'Saúde' },
  { id: 'psicologia', label: 'Psicologia', category: 'Saúde' },
  { id: 'nutricao', label: 'Nutrição', category: 'Saúde' },
  { id: 'dermatologia', label: 'Dermatologia', category: 'Saúde' },
  { id: 'veterinaria', label: 'Veterinária', category: 'Pets' },
  { id: 'cafeteria', label: 'Cafeteria', category: 'Alimentação' },
  { id: 'padaria', label: 'Padaria', category: 'Alimentação' },
  { id: 'confeitaria', label: 'Confeitaria', category: 'Alimentação' },
  { id: 'sushi-bar', label: 'Sushi Bar', category: 'Alimentação' },
  { id: 'churrascaria', label: 'Churrascaria', category: 'Alimentação' },
  { id: 'farmacia', label: 'Farmácia', category: 'Saúde' },
  { id: 'otica', label: 'Ótica', category: 'Varejo' },
  { id: 'joalheria', label: 'Joalheria', category: 'Varejo' },
  { id: 'funilaria', label: 'Funilaria e Pintura', category: 'Automotivo' },
  { id: 'auto-eletrica', label: 'Auto Elétrica', category: 'Automotivo' },
  { id: 'borracharia', label: 'Borracharia', category: 'Automotivo' },
  { id: 'guincho', label: 'Guincho 24h', category: 'Automotivo' },
  { id: 'arquitetura', label: 'Arquitetura', category: 'Construção' },
  { id: 'engenharia', label: 'Engenharia Civil', category: 'Construção' },
  { id: 'interiores', label: 'Design de Interiores', category: 'Construção' },
  { id: 'marmoraria', label: 'Marmoraria', category: 'Construção' },
  { id: 'serralheria', label: 'Serralheria', category: 'Construção' },
  { id: 'marcenaria', label: 'Marcenaria', category: 'Construção' },
  { id: 'ar-condicionado', label: 'Ar-Condicionado', category: 'Serviços' },
  { id: 'energia-solar', label: 'Energia Solar', category: 'Serviços' },
  { id: 'salao-beleza', label: 'Salão de Beleza', category: 'Estética' },
  { id: 'esmalteria', label: 'Esmalteria', category: 'Estética' },
  { id: 'podologia', label: 'Podologia', category: 'Saúde' },
  { id: 'depilacao', label: 'Depilação a Laser', category: 'Estética' },
  { id: 'spa', label: 'Spa Urbano', category: 'Estética' },
  { id: 'crossfit', label: 'CrossFit', category: 'Fitness' },
  { id: 'pilates', label: 'Pilates', category: 'Fitness' },
  { id: 'yoga', label: 'Studio de Yoga', category: 'Fitness' },
  { id: 'idiomas', label: 'Escola de Idiomas', category: 'Educação' },
  { id: 'autoescola', label: 'Autoescola', category: 'Educação' },
  { id: 'coworking', label: 'Coworking', category: 'Corporativo' },
  { id: 'marketing', label: 'Agência de Marketing', category: 'Serviços' },
  { id: 'fotografia', label: 'Fotografia', category: 'Criativo' },
  { id: 'grafica', label: 'Gráfica Rápida', category: 'Serviços' },
  { id: 'seguranca', label: 'Segurança Eletrônica', category: 'Serviços' },
  { id: 'dedetizadora', label: 'Dedetizadora', category: 'Serviços' },
];

const DEFAULT_LOCATIONS: Record<string, Record<string, string[]>> = {
  Brasil: {
    Acre: ['Rio Branco', 'Cruzeiro do Sul'],
    Alagoas: ['Maceió', 'Arapiraca'],
    Amapá: ['Macapá', 'Santana'],
    Amazonas: ['Manaus', 'Parintins'],
    Bahia: ['Salvador', 'Feira de Santana', 'Vitória da Conquista'],
    Ceará: ['Fortaleza', 'Juazeiro do Norte'],
    'Distrito Federal': ['Brasília', 'Taguatinga'],
    'Espírito Santo': ['Vitória', 'Vila Velha', 'Serra'],
    Goiás: ['Goiânia', 'Aparecida de Goiânia', 'Anápolis'],
    Maranhão: ['São Luís', 'Imperatriz'],
    'Mato Grosso': ['Cuiabá', 'Várzea Grande', 'Rondonópolis'],
    'Mato Grosso do Sul': ['Campo Grande', 'Dourados'],
    'Minas Gerais': ['Belo Horizonte', 'Uberlândia', 'Contagem', 'Juiz de Fora'],
    Pará: ['Belém', 'Ananindeua', 'Santarém'],
    Paraíba: ['João Pessoa', 'Campina Grande'],
    Paraná: ['Londrina', 'Curitiba', 'Maringá', 'Cascavel', 'Foz do Iguaçu'],
    Pernambuco: ['Recife', 'Jaboatão dos Guararapes', 'Olinda'],
    Piauí: ['Teresina', 'Parnaíba'],
    'Rio de Janeiro': ['Rio de Janeiro', 'Niterói', 'Duque de Caxias'],
    'Rio Grande do Norte': ['Natal', 'Mossoró'],
    'Rio Grande do Sul': ['Porto Alegre', 'Caxias do Sul', 'Pelotas'],
    Rondônia: ['Porto Velho', 'Ji-Paraná'],
    Roraima: ['Boa Vista'],
    'Santa Catarina': ['Florianópolis', 'Joinville', 'Blumenau', 'Balneário Camboriú'],
    'São Paulo': ['São Paulo', 'Campinas', 'Santos', 'Ribeirão Preto', 'São José dos Campos'],
    Sergipe: ['Aracaju', 'Nossa Senhora do Socorro'],
    Tocantins: ['Palmas', 'Araguaína'],
  },
  Portugal: {
    Lisboa: ['Lisboa', 'Cascais', 'Sintra'],
    Porto: ['Porto', 'Vila Nova de Gaia', 'Matosinhos'],
    Braga: ['Braga', 'Guimarães'],
  },
  'Estados Unidos': {
    Florida: ['Miami', 'Orlando', 'Tampa'],
    Texas: ['Houston', 'Austin', 'Dallas'],
    California: ['Los Angeles', 'San Diego', 'San Francisco'],
  },
  Argentina: {
    'Buenos Aires': ['Buenos Aires', 'La Plata'],
    Córdoba: ['Córdoba', 'Villa Carlos Paz'],
  },
  Espanha: {
    Madrid: ['Madrid', 'Alcalá de Henares'],
    Barcelona: ['Barcelona', 'Hospitalet de Llobregat'],
  },
};

function NicheIcon({ label }: { label: string }) {
  const s = label.toLowerCase();
  const cls = 'w-5 h-5 text-zinc-200 shrink-0';
  if (
    s.includes('barbearia') ||
    s.includes('salão') ||
    s.includes('sobrancelha') ||
    s.includes('estética') ||
    s.includes('depilação') ||
    s.includes('spa')
  ) {
    return <Scissors className={cls} />;
  }
  if (s.includes('pizzaria')) return <Pizza className={cls} />;
  if (
    s.includes('restaurante') ||
    s.includes('bistrô') ||
    s.includes('churrascaria') ||
    s.includes('sushi')
  ) {
    return <UtensilsCrossed className={cls} />;
  }
  if (s.includes('cafeteria') || s.includes('padaria') || s.includes('confeitaria')) {
    return <Coffee className={cls} />;
  }
  if (s.includes('hamburgueria')) return <Beef className={cls} />;
  if (s.includes('pet') || s.includes('veterinária')) return <PawPrint className={cls} />;
  if (
    s.includes('mecânica') ||
    s.includes('auto') ||
    s.includes('funilaria') ||
    s.includes('borracharia') ||
    s.includes('guincho') ||
    s.includes('lava')
  ) {
    return <Car className={cls} />;
  }
  if (
    s.includes('odontológica') ||
    s.includes('farmácia') ||
    s.includes('fisioterapia') ||
    s.includes('psicologia') ||
    s.includes('nutrição') ||
    s.includes('dermatologia')
  ) {
    return <HeartPulse className={cls} />;
  }
  if (
    s.includes('academia') ||
    s.includes('crossfit') ||
    s.includes('pilates') ||
    s.includes('yoga')
  ) {
    return <Dumbbell className={cls} />;
  }
  if (s.includes('advocacia')) return <Scale className={cls} />;
  if (s.includes('contabilidade') || s.includes('coworking')) {
    return <Briefcase className={cls} />;
  }
  if (s.includes('imobiliária')) return <Home className={cls} />;
  if (s.includes('fotografia')) return <Camera className={cls} />;
  if (s.includes('assistência') || s.includes('técnica')) return <Cpu className={cls} />;
  if (s.includes('escola') || s.includes('autoescola') || s.includes('idiomas')) {
    return <GraduationCap className={cls} />;
  }
  if (s.includes('segurança')) return <Shield className={cls} />;
  if (s.includes('ótica') || s.includes('joalheria')) return <ShoppingBag className={cls} />;
  if (s.includes('marketing')) return <Sparkle className={cls} />;
  if (
    s.includes('vidraçaria') ||
    s.includes('arquitetura') ||
    s.includes('engenharia') ||
    s.includes('interiores') ||
    s.includes('marmoraria') ||
    s.includes('serralheria') ||
    s.includes('marcenaria') ||
    s.includes('ar-condicionado') ||
    s.includes('solar') ||
    s.includes('gráfica') ||
    s.includes('dedetizadora')
  ) {
    return <Wrench className={cls} />;
  }
  return <Building2 className={cls} />;
}

const LANGUAGES = [
  'Português (Brasil)',
  'Inglês',
  'Espanhol',
  'Francês',
  'Italiano',
  'Português (Portugal)',
  'Chinês simplificado',
  'Hindi',
  'Russo',
  'Coreano',
  'Havaiano',
];

const STEPS = [
  { code: '01', num: 1, label: 'Leads', sub: 'Nicho e prospecção', percent: 33 },
  { code: '02', num: 2, label: 'Negócio', sub: 'Dados e paleta', percent: 66 },
  { code: '03', num: 3, label: 'Abordagem', sub: 'WhatsApp e prompt', percent: 100 },
] as const;

interface ColorSelectProps {
  label: string;
  value: string;
  options: typeof EXTENDED_PALETTES;
  onChange: (id: string) => void;
}

const ColorSelect: React.FC<ColorSelectProps> = ({ label, value, options, onChange }) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const selected = options.find((o) => o.id === value) ?? options[0];

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  return (
    <div ref={containerRef} className="relative space-y-1">
      <span className="block text-[10px] font-mono uppercase text-zinc-400">{label}</span>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="w-full flex items-center justify-between gap-2 rounded-lg bg-[#050508] border border-white/12 px-3 py-2 text-xs text-white hover:border-white/25 transition-colors"
      >
        <span className="flex items-center gap-2 min-w-0">
          <span
            className="w-3.5 h-3.5 rounded-full shrink-0 border border-white/25"
            style={{ backgroundColor: selected.hex }}
          />
          <span className="truncate">{selected.label}</span>
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-zinc-400 shrink-0 transition-transform ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          className="absolute left-0 right-0 top-full mt-1.5 z-40 rounded-xl bg-[#0c0c11] border border-white/15 p-1 shadow-2xl max-h-60 overflow-y-auto"
        >
          {options.map((opt) => {
            const active = opt.id === selected.id;
            return (
              <button
                key={opt.id}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => {
                  onChange(opt.id);
                  setOpen(false);
                }}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs text-left transition-colors ${
                  active
                    ? 'bg-white/[0.12] text-white font-medium'
                    : 'text-zinc-300 hover:bg-white/[0.06] hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <span
                    className="w-3.5 h-3.5 rounded-full shrink-0 border border-white/25"
                    style={{ backgroundColor: opt.hex }}
                  />
                  <span className="truncate">{opt.label}</span>
                </span>
                {active && <Check className="w-3.5 h-3.5 text-white shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

function defaultPromptBuilder(draft: WizardDraft): string {
  const primary = EXTENDED_PALETTES.find((p) => p.id === draft.primaryColorId);
  const secondary = EXTENDED_PALETTES.find((p) => p.id === draft.secondaryColorId);

  return [
    `Crie um ${draft.projectType === 'app' ? 'aplicativo web/PWA' : 'site profissional'} para "${draft.projectName || 'Projeto'}"`,
    `Nicho: ${draft.niche}`,
    `Localização: ${draft.city || '—'}, ${draft.state || '—'} - ${draft.country}`,
    `Cor principal: ${primary?.label ?? draft.primaryColorId} (${primary?.hex ?? ''})`,
    `Cor secundária: ${secondary?.label ?? draft.secondaryColorId} (${secondary?.hex ?? ''})`,
    draft.address ? `Endereço: ${draft.address}` : '',
    draft.phone ? `Telefone/WhatsApp: ${draft.phone}` : '',
    draft.currentSiteUrl ? `Site atual: ${draft.currentSiteUrl}` : '',
    draft.sendHighReady && draft.readyLink ? `Link pronto: ${draft.readyLink}` : '',
    `Idioma da abordagem: ${draft.language}`,
    draft.offerSummary ? `Observações: ${draft.offerSummary}` : '',
  ]
    .filter(Boolean)
    .join('\n');
}

export const ProjectWizard: React.FC<ProjectWizardProps> = ({
  initialProject,
  onProjectSaved,
  buildPrompt = defaultPromptBuilder,
  niches = DEFAULT_NICHES,
  locations = DEFAULT_LOCATIONS,
  onSearchLeads,
}) => {
  const initialAny = (initialProject ?? {}) as Record<string, unknown>;

  const [started, setStarted] = useState<boolean>(Boolean(initialProject));
  const [projectType, setProjectType] = useState<'site' | 'app'>('site');
  const [stepIndex, setStepIndex] = useState(0);

  const countries = useMemo(() => Object.keys(locations), [locations]);
  const [searchNiche, setSearchNiche] = useState('');
  const [niche, setNiche] = useState(String(initialAny.niche ?? ''));
  const [nicheConfirmed, setNicheConfirmed] = useState(false);
  const [prospectMode, setProspectMode] = useState<'smart' | 'maps'>('smart');
  const [country, setCountry] = useState(countries[0] ?? 'Brasil');
  const statesForCountry = useMemo(
    () => Object.keys(locations[country] ?? {}),
    [locations, country],
  );
  const [stateRegion, setStateRegion] = useState('Paraná');
  const citiesForState = useMemo(
    () => locations[country]?.[stateRegion] ?? [],
    [locations, country, stateRegion],
  );
  const [city, setCity] = useState('Londrina');

  const [mapsLeads, setMapsLeads] = useState<MapsLeadPlace[]>([]);
  const [loadingLeads, setLoadingLeads] = useState(false);
  const [leadsError, setLeadsError] = useState<string | null>(null);
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null);

  const [projectName, setProjectName] = useState(
    String(initialAny.name ?? initialAny.project_name ?? ''),
  );
  const [clientName, setClientName] = useState(String(initialAny.client_name ?? ''));
  const [primaryColorId, setPrimaryColorId] = useState('verde-folha');
  const [secondaryColorId, setSecondaryColorId] = useState('azul-marinho');
  const [address, setAddress] = useState(String(initialAny.address ?? ''));
  const [phone, setPhone] = useState(String(initialAny.whatsapp ?? initialAny.phone ?? ''));
  const [currentSiteUrl, setCurrentSiteUrl] = useState(
    String(initialAny.site_url ?? initialAny.preview_url ?? ''),
  );
  const [offerSummary, setOfferSummary] = useState(String(initialAny.offer_summary ?? ''));

  const [sendHighReady, setSendHighReady] = useState(false);
  const [readyLink, setReadyLink] = useState('');
  const [language, setLanguage] = useState('Português (Brasil)');
  const [translating, setTranslating] = useState(false);
  const [translationError, setTranslationError] = useState<string | null>(null);
  const [translatedScript, setTranslatedScript] = useState<Record<string, string>>({});
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const [terminalOpen, setTerminalOpen] = useState(false);
  const [compiledPrompt, setCompiledPrompt] = useState('');

  const filteredNiches = useMemo(() => {
    const q = searchNiche.trim().toLowerCase();
    if (!q) return niches;
    return niches.filter((item) => item.label.toLowerCase().includes(q));
  }, [niches, searchNiche]);

  const primaryPalette =
    EXTENDED_PALETTES.find((p) => p.id === primaryColorId) ?? EXTENDED_PALETTES[0];
  const secondaryPalette =
    EXTENDED_PALETTES.find((p) => p.id === secondaryColorId) ?? EXTENDED_PALETTES[1];

  const currentStep = STEPS[stepIndex];
  const ringDeg = Math.round((currentStep.percent / 100) * 360);

  const mapsSearchUrl = useMemo(
    () =>
      `https://www.google.com/maps/search/${encodeURIComponent(
        `${niche} em ${city} ${stateRegion} ${country}`,
      )}`,
    [niche, city, stateRegion, country],
  );

  const runLeadSearch = async (nextMode: 'smart' | 'maps' = prospectMode) => {
    setLoadingLeads(true);
    setLeadsError(null);
    try {
      if (onSearchLeads) {
        const results = await onSearchLeads({
          niche,
          mode: nextMode,
          country,
          state: stateRegion,
          city,
        });
        setMapsLeads(results);
      } else {
        setMapsLeads([]);
        setLeadsError(
          'Conecte o callback onSearchLeads à sua API do Google Maps para listar empresas reais.',
        );
      }
    } catch {
      setLeadsError('Erro ao consultar o Google Maps. Verifique sua chave ou cota.');
    } finally {
      setLoadingLeads(false);
    }
  };

  const handleApplyLead = (lead: MapsLeadPlace) => {
    setSelectedLeadId(lead.id);
    setProjectName(lead.name);
    setAddress(lead.address);
    if (lead.phone) setPhone(lead.phone);
    if (lead.website) setCurrentSiteUrl(lead.website);
  };

  const baseBlocks = useMemo(() => {
    const empresa = projectName.trim() || 'seu negócio';
    const segmento = (niche || 'contabilidade').toLowerCase();
    const cidadeTxt = city.trim() || 'sua cidade';
    const linkValue = (readyLink || currentSiteUrl).trim();
    const extraLink = sendHighReady && linkValue ? `\n\nLink: ${linkValue}` : '';

    return [
      {
        key: '1',
        title: '1. Abertura',
        hint: 'Quebra o gelo com contexto',
        text: `Olá! Tudo bem? Falo com o responsável pela ${empresa}?${extraLink}`,
      },
      {
        key: '2',
        title: '2. Apresentação',
        hint: 'Quem é você e o que faz',
        text: `Meu nome é ${clientName.trim() || '[Seu Nome]'} e trabalho criando sites de alta conversão para empresas do segmento de ${segmento} aqui em ${cidadeTxt}.${extraLink}`,
      },
      {
        key: '3',
        title: '3. Diagnóstico',
        hint: 'Mostra onde o cliente perde',
        text: `Analisei rapidamente a presença digital de ${empresa} e identifiquei pontos importantes que estão fazendo a empresa perder clientes todos os dias para a concorrência.${extraLink}`,
      },
      {
        key: '4',
        title: '4. Proposta de valor',
        hint: 'O que resolve para o negócio',
        text: `Preparei uma proposta exclusiva de site profissional pensada especificamente para ${empresa}, com foco em captação de clientes pelo Google e WhatsApp.${extraLink}`,
      },
      {
        key: '5',
        title: '5. Fechamento',
        hint: 'Chamada para ação direta',
        text: `Já deixei uma prévia do projeto pronta para você visualizar. Posso te enviar agora mesmo para agendarmos uma conversa?${extraLink}`,
      },
    ];
  }, [projectName, niche, city, clientName, sendHighReady, readyLink, currentSiteUrl]);

  const fullWhatsappMessage = useMemo(
    () => baseBlocks.map((b) => translatedScript[b.key] ?? b.text).join('\n\n'),
    [baseBlocks, translatedScript],
  );

  const handleTranslate = () => {
    setTranslating(true);
    setTranslationError(null);
    window.setTimeout(() => {
      setTranslating(false);
      if (language === 'Português (Brasil)') {
        setTranslatedScript({});
        return;
      }
      setTranslationError('Não foi possível traduzir a abordagem. Tente novamente mais tarde.');
    }, 650);
  };

  const copyBlock = (key: string, text: string) => {
    void navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 1800);
  };

  const openWhatsapp = (text: string) => {
    const digits = phone.replace(/\D/g, '');
    const encoded = encodeURIComponent(text);
    const url = digits ? `https://wa.me/${digits}?text=${encoded}` : `https://wa.me/?text=${encoded}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleOpenTerminal = () => {
    const prompt = buildPrompt({
      id: initialProject?.id,
      projectType,
      niche: niche || 'Contabilidade',
      prospectMode,
      country,
      state: stateRegion,
      city,
      projectName,
      clientName,
      primaryColorId,
      secondaryColorId,
      address,
      phone,
      currentSiteUrl,
      sendHighReady,
      readyLink: (readyLink || currentSiteUrl).trim(),
      language,
      translatedScript,
      offerSummary,
    });
    setCompiledPrompt(prompt);
    setTerminalOpen(true);
  };

  if (!started) {
    return (
      <div className="space-y-5">
        <div className="rounded-xl border border-white/10 bg-[#09090d] px-4 py-3 flex items-center justify-between text-xs">
          <span className="font-semibold text-white">Criação de Sites</span>
          <span className="text-zinc-500 font-mono">1 de janeiro de 2027</span>
        </div>

        <div className="text-center py-4 space-y-1.5">
          <h1 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
            O que vamos criar hoje?
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400">
            Escolha o tipo de projeto. O processo seguinte — nicho, leads, negócio e abordagem — é o mesmo nos dois.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 max-w-4xl mx-auto">
          <div className="rounded-2xl border border-white/12 bg-[#08080c] p-6 flex flex-col justify-between space-y-6 hover:border-white/25 transition-colors">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-xl border border-white/15 bg-white/[0.04] flex items-center justify-center">
                  <Globe className="w-5 h-5 text-white" />
                </div>
                <span className="text-[10px] font-mono uppercase tracking-[0.14em] px-2.5 py-1 rounded border border-white/10 text-zinc-400">
                  LANDING PAGE
                </span>
              </div>
              <div>
                <h2 className="text-2xl font-bold text-white">Site</h2>
                <p className="text-xs text-zinc-400 mt-1">
                  Página profissional para captar clientes, mostrar serviços e converter visitantes em vendas reais.
                </p>
              </div>
              <ul className="space-y-1.5 text-xs text-zinc-300">
                <li>• Web e seções de conversão</li>
                <li>• WhatsApp integrado</li>
                <li>• SEO local pronto</li>
              </ul>
            </div>
            <button
              type="button"
              onClick={() => {
                setProjectType('site');
                setStepIndex(0);
                setStarted(true);
              }}
              className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-white/[0.06] border border-white/15 text-sm font-semibold text-white hover:bg-white hover:text-zinc-950 transition-colors"
            >
              <span>Continuar</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="rounded-2xl border border-white/12 bg-[#08080c] p-6 flex flex-col justify-between space-y-6 hover:border-white/25 transition-colors">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-xl border border-white/15 bg-white/[0.04] flex items-center justify-center">
                  <Smartphone className="w-5 h-5 text-white" />
                </div>
                <span className="text-[10px] font-mono uppercase tracking-[0.14em] px-2.5 py-1 rounded border border-white/10 text-zinc-400">
                  MOBILE / PWA
                </span>
              </div>
              <div>
                <h2 className="text-2xl font-bold text-white">App</h2>
                <p className="text-xs text-zinc-400 mt-1">
                  Aplicativo instalável no celular para delivery, cardápio digital ou agendamento de horários 24h.
                </p>
              </div>
              <ul className="space-y-1.5 text-xs text-zinc-300">
                <li>• Instalável no celular</li>
                <li>• Carrinho ou agenda</li>
                <li>• Sem comissão de marketplace</li>
              </ul>
            </div>
            <button
              type="button"
              onClick={() => {
                setProjectType('app');
                setStepIndex(0);
                setStarted(true);
              }}
              className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-white/[0.06] border border-white/15 text-sm font-semibold text-white hover:bg-white hover:text-zinc-950 transition-colors"
            >
              <span>Continuar</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-white/10 bg-[#09090d] px-4 py-3 flex items-center justify-between text-xs">
        <span className="font-semibold text-white">
          Criação de {projectType === 'app' ? 'Apps' : 'Sites'}
        </span>
        <span className="text-zinc-500 font-mono">1 de janeiro de 2027</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <aside className="lg:col-span-4 rounded-2xl border border-white/10 bg-[#07070b] p-5 space-y-5">
          <div className="flex items-center gap-4">
            <div
              className="w-16 h-16 rounded-full p-[3px] shrink-0"
              style={{
                background: `conic-gradient(#ffffff ${ringDeg}deg, rgba(255,255,255,0.12) ${ringDeg}deg)`,
              }}
            >
              <div className="w-full h-full rounded-full bg-[#07070b] flex flex-col items-center justify-center">
                <span className="font-mono text-xs font-bold text-white tabular-nums">
                  {currentStep.percent}%
                </span>
                <span className="text-[9px] text-zinc-500">{currentStep.num} de 3</span>
              </div>
            </div>
            <div>
              <p className="text-[10px] font-mono uppercase tracking-[0.14em] text-zinc-500">
                SITE-BUILDER
              </p>
              <h2 className="text-base font-bold text-white">
                Criando um {projectType === 'app' ? 'App' : 'Site'}
              </h2>
            </div>
          </div>

          <div className="space-y-1.5">
            {STEPS.map((st, idx) => {
              const active = idx === stepIndex;
              return (
                <button
                  key={st.code}
                  type="button"
                  onClick={() => setStepIndex(idx)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl border text-left transition-colors ${
                    active
                      ? 'bg-white/[0.08] border-white/25 text-white'
                      : 'bg-[#0b0b10] border-white/[0.05] text-zinc-400 hover:text-white'
                  }`}
                >
                  <div>
                    <span className="block text-[9px] font-mono uppercase tracking-[0.14em] text-zinc-500">
                      ETAPA {st.num}
                    </span>
                    <span className="text-xs font-semibold">{st.label}</span>
                    <span className="block text-[10px] text-zinc-500">{st.sub}</span>
                  </div>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setStarted(false)}
            className="w-full py-2.5 rounded-xl border border-white/12 text-[11px] font-mono uppercase tracking-[0.14em] text-zinc-200 hover:bg-white/[0.06]"
          >
            TROCAR TIPO
          </button>

          <div className="border-t border-white/[0.07] pt-4 space-y-2 text-xs">
            <p className="text-[10px] font-mono uppercase tracking-[0.16em] text-zinc-500">
              SEU RESUMO
            </p>
            <div className="flex justify-between gap-2">
              <span className="text-zinc-500">Nicho</span>
              <span className="text-zinc-200 truncate">{niche || '—'}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-zinc-500">Nome</span>
              <span className="text-zinc-200 truncate">{projectName || '—'}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-zinc-500">Cidade</span>
              <span className="text-zinc-200 truncate">{city || '—'}</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-zinc-500">Paleta</span>
              <span className="inline-flex items-center gap-1.5 text-zinc-200">
                <span
                  className="w-2.5 h-2.5 rounded-full border border-white/20"
                  style={{ backgroundColor: primaryPalette.hex }}
                />
                <span
                  className="w-2.5 h-2.5 rounded-full border border-white/20"
                  style={{ backgroundColor: secondaryPalette.hex }}
                />
                <span className="text-[11px]">Padrão</span>
              </span>
            </div>
          </div>
        </aside>

        <section className="lg:col-span-8 relative rounded-2xl border border-white/10 bg-[#07070b] p-5 sm:p-6 overflow-visible min-h-[580px] flex flex-col justify-between">
          <span className="nexo-step-watermark pointer-events-none select-none" aria-hidden="true">
            {currentStep.code}
          </span>

          <div className="relative z-10 space-y-5">
            {stepIndex === 0 && !nicheConfirmed && (
              <>
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <h1 className="text-2xl font-bold text-white">Qual é o seu negócio?</h1>
                    <p className="text-xs text-zinc-400 mt-0.5">
                      Escolha o nicho que melhor representa o que você faz.
                    </p>
                  </div>
                  <span className="text-xs font-mono text-zinc-400">
                    {filteredNiches.length} nichos
                  </span>
                </div>

                <div className="relative">
                  <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchNiche}
                    onChange={(e) => setSearchNiche(e.target.value)}
                    placeholder="Buscar nicho... (ex: barbearia, pizzaria, advocacia)"
                    className="w-full rounded-xl bg-[#0c0c11] border border-white/12 pl-10 pr-4 py-2.5 text-xs text-white focus:outline-none focus:border-white/30"
                  />
                </div>

                <div className="max-h-[380px] overflow-y-auto pr-1 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {filteredNiches.map((item) => {
                    const selected = niche === item.label;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        data-selected={selected}
                        onClick={() => {
                          setNiche(item.label);
                          setNicheConfirmed(true);
                          if (onSearchLeads) void runLeadSearch(prospectMode);
                        }}
                        className="nexo-niche-card p-3.5 text-left min-h-[88px] flex flex-col justify-between gap-2.5"
                      >
                        <NicheIcon label={item.label} />
                        <span className="text-xs font-medium text-white leading-snug">
                          {item.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            {stepIndex === 0 && nicheConfirmed && (
              <>
                <div>
                  <h1 className="text-2xl font-bold text-white">Qual é o seu negócio?</h1>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Nicho selecionado. Agora busque seus leads abaixo.
                  </p>
                </div>

                <div className="rounded-xl border border-white/12 bg-[#0b0b10] p-4 flex items-center justify-between gap-3">
                  <div>
                    <span className="text-[10px] font-mono uppercase text-zinc-500">
                      NICHO SELECIONADO
                    </span>
                    <p className="text-base font-bold text-white">{niche}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setNicheConfirmed(false)}
                    className="px-3 py-1.5 rounded-lg border border-white/15 text-xs text-zinc-200 hover:bg-white/[0.06]"
                  >
                    TROCAR
                  </button>
                </div>

                <div className="rounded-xl border border-white/10 bg-[#0b0b10] p-4 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="text-sm font-bold text-white">Encontre seus clientes</h2>
                      <p className="text-xs text-zinc-400">Negócios do nicho selecionado.</p>
                    </div>
                    <div className="inline-flex rounded-lg border border-white/12 p-0.5 bg-[#060609]">
                      <button
                        type="button"
                        onClick={() => setProspectMode('smart')}
                        className={`px-3 py-1.5 rounded-md text-xs font-medium ${
                          prospectMode === 'smart'
                            ? 'bg-white text-zinc-950 font-semibold'
                            : 'text-zinc-400 hover:text-white'
                        }`}
                      >
                        Prospecção inteligente
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setProspectMode('maps');
                          if (onSearchLeads) void runLeadSearch('maps');
                        }}
                        className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-md text-xs font-medium ${
                          prospectMode === 'maps'
                            ? 'bg-white text-zinc-950 font-semibold'
                            : 'text-zinc-400 hover:text-white'
                        }`}
                      >
                        <MapPin className="w-3.5 h-3.5" />
                        Google Maps
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <label className="space-y-1">
                      <span className="text-[10px] font-mono uppercase text-zinc-400">PAÍS</span>
                      <select
                        value={country}
                        onChange={(e) => {
                          const nextCountry = e.target.value;
                          setCountry(nextCountry);
                          const nextStates = Object.keys(locations[nextCountry] ?? {});
                          const firstState = nextStates[0] ?? '';
                          setStateRegion(firstState);
                          setCity((locations[nextCountry]?.[firstState] ?? [])[0] ?? '');
                        }}
                        className="w-full rounded-lg bg-[#050508] border border-white/12 px-3 py-2 text-xs text-white"
                      >
                        {countries.map((c) => (
                          <option key={c} value={c} className="bg-[#09090d]">
                            {c}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="space-y-1">
                      <span className="text-[10px] font-mono uppercase text-zinc-400">
                        ESTADO / REGIÃO
                      </span>
                      <select
                        value={stateRegion}
                        onChange={(e) => {
                          const nextState = e.target.value;
                          setStateRegion(nextState);
                          setCity((locations[country]?.[nextState] ?? [])[0] ?? '');
                        }}
                        className="w-full rounded-lg bg-[#050508] border border-white/12 px-3 py-2 text-xs text-white"
                      >
                        {statesForCountry.map((st) => (
                          <option key={st} value={st} className="bg-[#09090d]">
                            {st}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="space-y-1">
                      <span className="text-[10px] font-mono uppercase text-zinc-400">CIDADE</span>
                      <select
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="w-full rounded-lg bg-[#050508] border border-white/12 px-3 py-2 text-xs text-white"
                      >
                        {citiesForState.map((ct) => (
                          <option key={ct} value={ct} className="bg-[#09090d]">
                            {ct}
                          </option>
                        ))}
                      </select>
                    </label>

                    <div className="flex items-end gap-2">
                      <a
                        href={mapsSearchUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-white/12 bg-[#050508] text-xs text-zinc-200 hover:bg-white/[0.06]"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        Abrir no Google Maps
                      </a>
                      <button
                        type="button"
                        disabled={loadingLeads}
                        onClick={() => void runLeadSearch(prospectMode)}
                        className="px-4 py-2 rounded-lg bg-white text-zinc-950 text-xs font-semibold hover:bg-zinc-200 disabled:opacity-50"
                      >
                        {loadingLeads ? 'Buscando...' : 'Buscar Leads'}
                      </button>
                    </div>
                  </div>

                  {leadsError && <p className="text-xs text-amber-300">{leadsError}</p>}

                  {mapsLeads.length > 0 && (
                    <div className="space-y-2.5 pt-2 border-t border-white/[0.07]">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-emerald-300 font-medium">
                          {mapsLeads.length} empresas encontradas em {city}
                        </span>
                        {selectedLeadId && (
                          <span className="text-[11px] text-zinc-400">
                            Lead aplicado na etapa 02
                          </span>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {mapsLeads.map((lead) => {
                          const isSelected = selectedLeadId === lead.id;
                          return (
                            <div
                              key={lead.id}
                              className={`rounded-xl border p-3 space-y-2 transition-colors ${
                                isSelected
                                  ? 'border-emerald-400/50 bg-emerald-500/[0.06]'
                                  : 'border-white/10 bg-[#060609]'
                              }`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0">
                                  <p className="text-xs font-semibold text-white truncate">
                                    {lead.name}
                                  </p>
                                  <p className="text-[11px] text-zinc-400 line-clamp-1">
                                    {lead.address}
                                  </p>
                                </div>
                                {lead.rating && (
                                  <span className="inline-flex items-center gap-1 text-[11px] font-mono text-amber-300 shrink-0">
                                    <Star className="w-3 h-3 fill-amber-300" />
                                    {lead.rating}
                                  </span>
                                )}
                              </div>

                              <div className="flex items-center justify-between gap-2 pt-1">
                                <span className="inline-flex items-center gap-1 text-[11px] font-mono text-zinc-400">
                                  <Phone className="w-3 h-3" />
                                  {lead.phone || 'Sem telefone'}
                                </span>
                                <div className="flex items-center gap-1.5">
                                  {lead.mapsUrl && (
                                    <a
                                      href={lead.mapsUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="px-2 py-1 rounded-md border border-white/10 text-[10px] text-zinc-300 hover:text-white"
                                    >
                                      Maps
                                    </a>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => handleApplyLead(lead)}
                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white text-zinc-950 text-[10px] font-semibold hover:bg-zinc-200"
                                  >
                                    {isSelected ? (
                                      <>
                                        <CheckCircle2 className="w-3 h-3" />
                                        Usando
                                      </>
                                    ) : (
                                      'Usar lead'
                                    )}
                                  </button>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}

            {stepIndex === 1 && (
              <>
                <div>
                  <h1 className="text-2xl font-bold text-white">Conte sobre o seu negócio</h1>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Preencha os dados abaixo para gerar um site sob medida.
                  </p>
                </div>

                <div className="rounded-xl border border-white/10 bg-[#0b0b10] p-4 space-y-4">
                  <p className="text-xs font-semibold text-white">Identidade</p>
                  <label className="block space-y-1">
                    <span className="text-[10px] font-mono uppercase text-zinc-400">
                      NOME DO SITE
                    </span>
                    <input
                      type="text"
                      value={projectName}
                      onChange={(e) => setProjectName(e.target.value)}
                      placeholder="Ex: Forno & Massa"
                      className="w-full rounded-lg bg-[#050508] border border-white/12 px-3 py-2 text-xs text-white"
                    />
                  </label>
                </div>

                <div className="rounded-xl border border-white/10 bg-[#0b0b10] p-4 space-y-3">
                  <div>
                    <p className="text-xs font-semibold text-white">Identidade visual</p>
                    <p className="text-[11px] text-zinc-400">
                      Escolha as duas cores principais da marca.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <ColorSelect
                      label="COR PRINCIPAL"
                      value={primaryColorId}
                      options={EXTENDED_PALETTES}
                      onChange={setPrimaryColorId}
                    />
                    <ColorSelect
                      label="COR SECUNDÁRIA"
                      value={secondaryColorId}
                      options={EXTENDED_PALETTES}
                      onChange={setSecondaryColorId}
                    />
                  </div>

                  <div className="space-y-1">
                    <span className="block text-[10px] font-mono uppercase text-zinc-500">
                      PRÉ-VISUALIZAÇÃO DA PALETA
                    </span>
                    <div className="h-9 rounded-lg overflow-hidden border border-white/12 grid grid-cols-2">
                      <div style={{ backgroundColor: primaryPalette.hex }} />
                      <div style={{ backgroundColor: secondaryPalette.hex }} />
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-white/10 bg-[#0b0b10] p-4 space-y-3">
                  <div>
                    <p className="text-xs font-semibold text-white">Contato e localização</p>
                    <p className="text-[11px] text-zinc-400">
                      Como os clientes encontram e falam com você.
                    </p>
                  </div>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Ex: Rua das Flores, 123 - Centro, São Paulo"
                    className="w-full rounded-lg bg-[#050508] border border-white/12 px-3 py-2 text-xs text-white"
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="(11) 99999-9999"
                      className="rounded-lg bg-[#050508] border border-white/12 px-3 py-2 text-xs text-white"
                    />
                    <input
                      type="url"
                      value={currentSiteUrl}
                      onChange={(e) => setCurrentSiteUrl(e.target.value)}
                      placeholder="https://..."
                      className="rounded-lg bg-[#050508] border border-white/12 px-3 py-2 text-xs text-white"
                    />
                  </div>
                  <input
                    type="text"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="Seu nome para assinatura (opcional)"
                    className="w-full rounded-lg bg-[#050508] border border-white/12 px-3 py-2 text-xs text-white"
                  />
                  <textarea
                    rows={2}
                    value={offerSummary}
                    onChange={(e) => setOfferSummary(e.target.value)}
                    placeholder="Observações extras para o prompt..."
                    className="w-full rounded-lg bg-[#050508] border border-white/12 px-3 py-2 text-xs text-white"
                  />
                </div>
              </>
            )}

            {stepIndex === 2 && (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h1 className="text-2xl font-bold text-white">Sua abordagem profissional</h1>
                    <p className="text-xs text-zinc-400 mt-0.5">
                      Geramos um script de pré-venda dividido em blocos estratégicos. Use por etapas completo ou copie por etapas.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openWhatsapp(fullWhatsappMessage)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-xs font-semibold hover:bg-emerald-500/25"
                  >
                    <Send className="w-3.5 h-3.5" />
                    Abrir no WhatsApp
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 rounded-xl border border-white/10 bg-[#0b0b10] p-3 text-xs">
                  <div>
                    <span className="block text-[9px] font-mono text-zinc-500">EMPRESA</span>
                    <span className="text-white truncate block">{projectName.trim() || '—'}</span>
                  </div>
                  <div>
                    <span className="block text-[9px] font-mono text-zinc-500">NICHO</span>
                    <span className="text-white truncate block">{niche || '—'}</span>
                  </div>
                  <div>
                    <span className="block text-[9px] font-mono text-zinc-500">CIDADE</span>
                    <span className="text-white truncate block">{city.trim() || '—'}</span>
                  </div>
                  <div>
                    <span className="block text-[9px] font-mono text-zinc-500">OBJETIVO</span>
                    <span className="text-white truncate block">Agendar conversa</span>
                  </div>
                </div>

                <div className="rounded-xl border border-white/10 bg-[#0b0b10] p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold text-white">
                        Enviar mensagem junto com o link do site
                      </p>
                      <p className="text-[11px] text-zinc-400">
                        Anexa a URL informada na etapa 02 ao final da mensagem do WhatsApp.
                      </p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={sendHighReady}
                      onClick={() => setSendHighReady((prev) => !prev)}
                      className={`w-11 h-6 rounded-full p-0.5 transition-colors ${
                        sendHighReady ? 'bg-white' : 'bg-white/15'
                      }`}
                    >
                      <span
                        className={`block w-5 h-5 rounded-full transition-transform ${
                          sendHighReady ? 'translate-x-5 bg-zinc-950' : 'translate-x-0 bg-zinc-300'
                        }`}
                      />
                    </button>
                  </div>

                  {sendHighReady && (
                    <input
                      type="url"
                      value={readyLink || currentSiteUrl}
                      onChange={(e) => setReadyLink(e.target.value)}
                      placeholder="https://link-do-site-pronto.vercel.app"
                      className="w-full rounded-lg bg-[#050508] border border-white/12 px-3 py-2 text-xs text-white"
                    />
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 rounded-xl border border-white/10 bg-[#0b0b10] p-3">
                  <Languages className="w-4 h-4 text-zinc-400 shrink-0" />
                  <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    className="rounded-lg bg-[#050508] border border-white/12 px-3 py-1.5 text-xs text-white"
                  >
                    {LANGUAGES.map((lang) => (
                      <option key={lang} value={lang} className="bg-[#09090d]">
                        {lang}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    disabled={translating}
                    onClick={handleTranslate}
                    className="px-3.5 py-1.5 rounded-lg border border-white/15 text-xs font-medium text-white hover:bg-white/[0.06] disabled:opacity-50"
                  >
                    {translating ? 'Traduzindo...' : 'Traduzir'}
                  </button>
                  {translationError && (
                    <span className="text-[11px] text-amber-300">{translationError}</span>
                  )}
                </div>

                <div className="space-y-2.5">
                  {baseBlocks.map((block) => {
                    const text = translatedScript[block.key] ?? block.text;
                    return (
                      <div
                        key={block.key}
                        className="rounded-xl border border-white/10 bg-[#0b0b10] p-3.5 space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <span className="text-xs font-semibold text-white">{block.title}</span>
                            <span className="text-[11px] text-zinc-500 ml-2">{block.hint}</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => copyBlock(block.key, text)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-white/10 text-[11px] text-zinc-300 hover:text-white"
                            >
                              {copiedKey === block.key ? (
                                <Check className="w-3 h-3 text-emerald-400" />
                              ) : (
                                <Copy className="w-3 h-3" />
                              )}
                              {copiedKey === block.key ? 'Copiado' : 'Copiar'}
                            </button>
                            <button
                              type="button"
                              onClick={() => openWhatsapp(text)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-white/10 text-[11px] text-zinc-300 hover:text-white"
                            >
                              <Send className="w-3 h-3" />
                              WhatsApp
                            </button>
                          </div>
                        </div>
                        <p className="text-xs text-zinc-300 whitespace-pre-line">{text}</p>
                      </div>
                    );
                  })}
                </div>

                <div className="rounded-xl border border-amber-400/20 bg-amber-500/[0.05] p-3.5 flex items-start gap-2.5">
                  <Lightbulb className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                  <p className="text-xs text-zinc-300">
                    <strong className="text-white">Dica de ouro:</strong> envie os blocos em ordem e só cole o link do site quando o lead responder à abertura.
                  </p>
                </div>
              </>
            )}
          </div>

          <div className="relative z-10 mt-6 pt-4 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={stepIndex === 0 && !nicheConfirmed}
                onClick={() => {
                  if (stepIndex === 0 && nicheConfirmed) {
                    setNicheConfirmed(false);
                    return;
                  }
                  setStepIndex((i) => Math.max(0, i - 1));
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-white/10 text-xs text-zinc-300 disabled:opacity-35 hover:text-white"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Voltar
              </button>
              <button
                type="button"
                onClick={() => {
                  setStepIndex(0);
                  setNicheConfirmed(false);
                  setMapsLeads([]);
                  setSelectedLeadId(null);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs text-zinc-500 hover:text-zinc-200"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reiniciar
              </button>
            </div>

            {stepIndex < STEPS.length - 1 ? (
              <button
                type="button"
                onClick={() => setStepIndex((i) => Math.min(STEPS.length - 1, i + 1))}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-white text-zinc-950 text-xs font-semibold hover:bg-zinc-200"
              >
                Avançar
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleOpenTerminal}
                className="nexo-border-shimmer inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-white text-zinc-950 text-xs font-semibold hover:bg-zinc-200"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Agora sim — gerar o site com IA
              </button>
            )}
          </div>
        </section>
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