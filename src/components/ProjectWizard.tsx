import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Globe,
  Smartphone,
  ArrowRight,
  ArrowLeft,
  RotateCcw,
  Search,
  MapPin,
  Copy,
  Check,
  Send,
  Languages,
  Sparkles,
  Lightbulb,
  ChevronDown,
  Building2,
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
  Flower2,
  Baby,
  Shirt,
  BookOpen,
  Pill,
  Glasses,
  Watch,
  Gamepad2,
  Gift,
  Church,
  Trees,
  Truck,
  Flame,
  Music,
  Palette,
  Gem,
  Wifi,
  Droplets,
  Sun,
  KeyRound,
  Stethoscope,
  Plane,
  Anchor,
  Wine,
  CheckCircle2,
  Layers,
} from 'lucide-react';
import type { LocalLead, ProjectItem } from '../types/nexo';
import { PALETTE_OPTIONS } from './PalettePicker';
import { TerminalModal } from './TerminalModal';
import { GoogleMapsLeadsPanel } from './GoogleMapsLeadsPanel';
import { LanguageSelectPanel } from './LanguageSelectPanel';
import { findLanguageOption, type WorldLanguageOption } from '../data/worldLanguages';
import { translateApproachBlocks } from '../services/translateApproach';

export interface WizardNicheItem {
  id: string;
  label: string;
  category?: string;
}

export interface WizardDraft {
  id?: string;
  projectType: 'site' | 'app';
  niche: string;
  prospectMode: 'smart' | 'maps';
  country: string;
  state: string;
  city: string;
  neighborhood: string;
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
  excludeNicheLabels?: string[];
  locations?: Record<string, Record<string, string[]>>;
}

const EXTENDED_PALETTES = [
  ...PALETTE_OPTIONS,
  { id: 'rosa-quartzo', label: 'Rosa Quartzo', hex: '#f472b6' },
  { id: 'verde-esmeralda', label: 'Verde Esmeralda', hex: '#10b981' },
  { id: 'cinza-grafite', label: 'Cinza Grafite', hex: '#3f3f46' },
  { id: 'branco-gelo', label: 'Branco Gelo', hex: '#e4e4e7' },
];

const STATE_UF_MAP: Record<string, string> = {
  Acre: 'AC',
  Alagoas: 'AL',
  Amapá: 'AP',
  Amazonas: 'AM',
  Bahia: 'BA',
  Ceará: 'CE',
  'Distrito Federal': 'DF',
  'Espírito Santo': 'ES',
  Goiás: 'GO',
  Maranhão: 'MA',
  'Mato Grosso': 'MT',
  'Mato Grosso do Sul': 'MS',
  'Minas Gerais': 'MG',
  Pará: 'PA',
  Paraíba: 'PB',
  Paraná: 'PR',
  Pernambuco: 'PE',
  Piauí: 'PI',
  'Rio de Janeiro': 'RJ',
  'Rio Grande do Norte': 'RN',
  'Rio Grande do Sul': 'RS',
  Rondônia: 'RO',
  Roraima: 'RR',
  'Santa Catarina': 'SC',
  'São Paulo': 'SP',
  Sergipe: 'SE',
  Tocantins: 'TO',
};

const EXISTING_PLATFORM_NICHES = [
  'Barbearia',
  'Pizzaria',
  'Restaurante Fino Dining',
  'Restaurante de Bairro',
  'Clínica Odontológica',
  'Pet Shop',
  'Design de Sobrancelhas',
  'Mecânica Automotiva',
  'Hamburgueria',
  'Açaiteria',
  'Lava-Rápido',
  'Vidraçaria',
  'Assistência Técnica',
  'Academia',
  'Escritório de Advocacia',
  'Imobiliária',
  'Contabilidade',
  'Estética',
  'Fisioterapia',
  'Psicologia',
  'Nutrição',
  'Dermatologia',
  'Veterinária',
  'Cafeteria',
  'Padaria',
  'Confeitaria',
  'Sushi Bar',
  'Churrascaria',
  'Farmácia',
  'Ótica',
  'Joalheria',
  'Funilaria e Pintura',
  'Auto Elétrica',
  'Borracharia',
  'Guincho 24h',
  'Arquitetura',
  'Engenharia Civil',
  'Design de Interiores',
  'Marmoraria',
  'Serralheria',
  'Marcenaria',
  'Ar-Condicionado',
  'Energia Solar',
  'Salão de Beleza',
  'Esmalteria',
  'Podologia',
  'Depilação a Laser',
  'Spa Urbano',
  'CrossFit',
  'Pilates',
  'Studio de Yoga',
  'Escola de Idiomas',
  'Autoescola',
  'Coworking',
  'Agência de Marketing',
  'Fotografia',
  'Gráfica Rápida',
  'Segurança Eletrônica',
  'Dedetizadora',
];

const REQUESTED_NEW_NICHES = [
  'Joias / Prata',
  'Barbearia',
  'Pizzaria',
  'Restaurante Fine Dining',
  'Restaurante de Bairro',
  'Clínica Odontológica',
  'Pet Shop',
  'Design de Sobrancelhas',
  'Mecânica Automotiva',
  'Hamburgueria',
  'Açaiteria',
  'Lava-Rápido',
  'Vidraçaria',
  'Assistência Técnica',
  'Academia',
  'Escritório de Advocacia',
  'Imobiliária',
  'Salão de Beleza',
  'Contabilidade',
  'Estética / Depilação',
  'Marmitaria',
  'Escola de Idiomas',
  'Fotógrafo',
  'Marketing Digital',
  'Academia de Artes Marciais',
  'Papelaria / Artesanato',
  'Manicure',
  'Dentista',
  'Restaurante',
  'Padaria',
  'Farmácia',
  'Ótica',
  'Floricultura',
  'Clínica de Estética',
  'Nutricionista',
  'Psicólogo / Terapeuta',
  'Personal Trainer',
  'Fisioterapeuta',
  'Buffet / Eventos',
  'Escola de Música',
  'Clínica Veterinária',
  'Dedetizadora',
  'Chaveiro',
  'Arquiteto / Designer',
  'Eletricista',
  'Encanador',
  'Pintor de Obras',
  'Despachante',
  'Clínica de Saúde Mental',
  'Cuidador de Idosos',
  'Produtos Naturais',
  'Studio de Pilates',
  'Quiropraxia / Acupuntura',
  'Churrascaria',
  'Restaurante Japonês',
  'Restaurante Árabe',
  'Cantina Italiana',
  'Restaurante Mexicano',
  'Food Truck',
  'Cafeteria',
  'Confeitaria',
  'Doceria Gourmet',
  'Sorveteria',
  'Pastelaria',
  'Creperia',
  'Temakeria',
  'Casa de Poke',
  'Restaurante Saudável',
  'Restaurante Vegano',
  'Espetinho / Petiscaria',
  'Bar / Boteco',
  'Pub Cervejeiro',
  'Choperia',
  'Adega e Tabacaria',
  'Empório Gourmet',
  'Açougue / Casa de Carnes',
  'Hortifrúti',
  'Mercearia de Bairro',
  'Supermercado',
  'Distribuidora de Bebidas',
  'Loja de Roupas',
  'Boutique Feminina',
  'Moda Masculina',
  'Moda Infantil',
  'Moda Praia',
  'Loja de Calçados',
  'Joalheria',
  'Semijoias',
  'Relojoaria',
  'Perfumaria',
  'Loja de Cosméticos',
  'Artigos Esportivos',
  'Loja de Suplementos',
  'Loja de Móveis',
  'Loja de Decoração',
  'Loja de Colchões',
  'Material de Construção',
  'Loja de Tintas',
  'Madeireira',
  'Loja de Informática',
  'Loja de Celulares',
  'Loja de Eletrônicos',
  'Loja de Games',
  'Loja de Brinquedos',
  'Livraria',
  'Loja de Presentes',
  'Boutique Sensual',
  'Tabacaria',
  'Ateliê de Artesanato',
  'Gráfica Rápida',
  'Comunicação Visual',
  'Brindes Personalizados',
  'Estamparia / Silk',
  'Costureira / Ajustes',
  'Lavanderia',
  'Sapataria / Conserto de Calçados',
  'Empresa de Limpeza',
  'Limpeza de Estofados',
  'Jardinagem e Paisagismo',
  'Manutenção de Piscinas',
  'Ar-Condicionado',
  'Energia Solar',
  'Construtora',
  'Reformas e Reparos',
  'Marido de Aluguel',
  'Gesso e Drywall',
  'Marmoraria',
  'Marcenaria',
  'Serralheria',
  'Toldos e Coberturas',
  'Cortinas e Persianas',
  'Segurança Eletrônica',
  'Portaria e Vigilância',
  'Mudanças e Fretes',
  'Transportadora',
  'Motoboy / Entregas',
  'Aluguel de Caçambas',
  'Desentupidora',
  'Poços Artesianos',
  'Vistoria Imobiliária',
  'Assessoria Documental',
  'Agência de Viagens',
  'Pousada',
  'Hotel',
  'Hostel',
  'Chácara para Eventos',
  'Salão de Festas',
  'Buffet Infantil',
  'Cerimonialista',
  'Decoração de Festas',
  'DJ para Eventos',
  'Banda para Eventos',
  'Filmagem e Vídeo',
  'Aluguel de Trajes',
  'Convites Personalizados',
  'Locação de Equipamentos',
  'Locadora de Veículos',
  'Loja de Veículos',
  'Loja de Motos',
  'Autopeças',
  'Funilaria e Pintura',
  'Estética Automotiva',
  'Auto Elétrica',
  'Borracharia / Pneus',
  'Guincho 24h',
  'Oficina de Motos',
  'Autoescola',
  'Escola Particular',
  'Creche / Berçário',
  'Reforço Escolar',
  'Cursinho Pré-Vestibular',
  'Cursos Profissionalizantes',
  'Escola de Dança',
  'Escola de Artes',
  'Escola de Programação',
  'Escola de Natação',
  'Studio de Yoga',
  'Box de CrossFit',
  'Studio de Treino Funcional',
  'Arena de Beach Tennis',
  'Quadra Society',
  'Escolinha de Futebol',
  'Day Spa',
  'Massoterapia',
  'Studio Masculino',
  'Tranças e Cabelos Afro',
  'Extensão de Cílios',
  'Micropigmentação',
  'Maquiadora',
  'Depilação a Laser',
  'Podologia',
  'Estúdio de Tatuagem',
  'Body Piercing',
  'Dermatologista',
  'Pediatra',
  'Ginecologista',
  'Ortopedista',
  'Cardiologista',
  'Oftalmologista',
  'Fonoaudiólogo',
  'Terapia Ocupacional',
  'Clínica Médica Popular',
  'Laboratório de Análises',
  'Clínica de Imagem',
  'Ortodontia',
  'Implantes Dentários',
  'Harmonização Facial',
  'Psicopedagogia',
  'Home Care',
  'Casa de Repouso',
  'Loja de Produtos Ortopédicos',
  'Aparelhos Auditivos',
  'Banho e Tosa',
  'Hotel e Creche Pet',
  'Adestrador de Cães',
  'Agropecuária',
  'Advogado Trabalhista',
  'Advogado Previdenciário',
  'Advogado de Família',
  'Consultoria Empresarial',
  'Corretora de Seguros',
  'Corretor de Imóveis',
  'Engenharia Civil',
  'Topografia',
  'Designer de Interiores',
  'Designer Gráfico',
  'Agência de Sites',
  'Social Media',
  'Coach / Mentor',
  'Palestrante',
  'Tradutor / Intérprete',
  'Agência de Empregos',
  'Coworking',
  'Suporte de TI',
  'Provedor de Internet',
  'Desenvolvimento de Apps',
  'Fotografia com Drone',
  'Estúdio de Gravação',
  'Igreja',
  'ONG / Projeto Social',
  'Funerária',
  'Administradora de Condomínios',
  'Fazenda / Produtor Rural',
  'Viveiro de Plantas',
  'Apiário / Mel',
  'Cervejaria Artesanal',
  'Vinícola',
];

function normalizeNicheKey(label: string): string {
  return label
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\bfine dining\b/g, 'fino dining')
    .replace(/\bborracharia(?:\s*\/\s*pneus)?\b/g, 'borracharia')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

function slugifyNiche(label: string): string {
  return normalizeNicheKey(label)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

const DEFAULT_NICHES: WizardNicheItem[] = (() => {
  const existingKeys = new Set(EXISTING_PLATFORM_NICHES.map(normalizeNicheKey));
  const seen = new Set<string>();
  const items: WizardNicheItem[] = [];

  for (const label of REQUESTED_NEW_NICHES) {
    const key = normalizeNicheKey(label);
    if (!key || existingKeys.has(key) || seen.has(key)) continue;
    seen.add(key);
    items.push({ id: slugifyNiche(label), label });
  }

  return items;
})();

function mergeAndDedupeNiches(
  baseList: WizardNicheItem[],
  excludeLabels: string[] = [],
): WizardNicheItem[] {
  const excluded = new Set(excludeLabels.map(normalizeNicheKey));
  const seen = new Set<string>();
  const result: WizardNicheItem[] = [];

  for (const item of baseList) {
    const key = normalizeNicheKey(item.label);
    if (!key || excluded.has(key) || seen.has(key)) continue;
    seen.add(key);
    result.push(item);
  }

  return result;
}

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
};

function NicheIcon({ label }: { label: string }) {
  const s = normalizeNicheKey(label);
  const cls = 'w-5 h-5 text-zinc-200 shrink-0';

  if (s.includes('joias') || s.includes('prata') || s.includes('joalheria') || s.includes('semijoias')) {
    return <Gem className={cls} />;
  }
  if (s.includes('floricultura') || s.includes('viveiro')) return <Flower2 className={cls} />;
  if (s.includes('brinquedos')) return <Gamepad2 className={cls} />;
  if (s.includes('presentes') || s.includes('brindes')) return <Gift className={cls} />;
  if (s.includes('moda infantil') || s.includes('creche') || s.includes('bercario')) {
    return <Baby className={cls} />;
  }
  if (
    s.includes('roupas') ||
    s.includes('boutique') ||
    s.includes('moda') ||
    s.includes('costureira') ||
    s.includes('trajes')
  ) {
    return <Shirt className={cls} />;
  }
  if (s.includes('livraria') || s.includes('reforco') || s.includes('cursinho')) {
    return <BookOpen className={cls} />;
  }
  if (s.includes('farmacia')) return <Pill className={cls} />;
  if (s.includes('otica')) return <Glasses className={cls} />;
  if (s.includes('relojoaria')) return <Watch className={cls} />;
  if (s.includes('igreja')) return <Church className={cls} />;
  if (s.includes('jardinagem') || s.includes('fazenda') || s.includes('agropecuaria')) {
    return <Trees className={cls} />;
  }
  if (s.includes('transportadora') || s.includes('mudancas') || s.includes('motoboy')) {
    return <Truck className={cls} />;
  }
  if (s.includes('viagens') || s.includes('hotel') || s.includes('pousada')) {
    return <Plane className={cls} />;
  }
  if (s.includes('piscinas')) return <Droplets className={cls} />;
  if (s.includes('solar')) return <Sun className={cls} />;
  if (s.includes('chaveiro')) return <KeyRound className={cls} />;
  if (s.includes('internet') || s.includes('provedor')) return <Wifi className={cls} />;
  if (s.includes('cervejaria') || s.includes('vinicola') || s.includes('adega')) {
    return <Wine className={cls} />;
  }
  if (s.includes('musica') || s.includes('dj') || s.includes('banda') || s.includes('gravacao')) {
    return <Music className={cls} />;
  }
  if (s.includes('artes') || s.includes('designer grafico') || s.includes('tatuagem')) {
    return <Palette className={cls} />;
  }
  if (s.includes('churrascaria') || s.includes('espetinho')) return <Flame className={cls} />;
  if (s.includes('barbearia') || s.includes('salao') || s.includes('sobrancelha') || s.includes('estetica')) {
    return <Scissors className={cls} />;
  }
  if (s.includes('pizzaria')) return <Pizza className={cls} />;
  if (s.includes('restaurante') || s.includes('cantina') || s.includes('marmitaria') || s.includes('buffet')) {
    return <UtensilsCrossed className={cls} />;
  }
  if (s.includes('cafeteria') || s.includes('padaria') || s.includes('confeitaria') || s.includes('sorveteria')) {
    return <Coffee className={cls} />;
  }
  if (s.includes('hamburgueria') || s.includes('acougue') || s.includes('supermercado')) {
    return <Beef className={cls} />;
  }
  if (s.includes('pet') || s.includes('veterinaria')) return <PawPrint className={cls} />;
  if (s.includes('mecanica') || s.includes('auto') || s.includes('veiculos') || s.includes('motos')) {
    return <Car className={cls} />;
  }
  if (s.includes('clinica') || s.includes('dentista') || s.includes('psicologo') || s.includes('medico')) {
    return <Stethoscope className={cls} />;
  }
  if (s.includes('saude') || s.includes('fisioterapia') || s.includes('nutricao')) {
    return <HeartPulse className={cls} />;
  }
  if (s.includes('academia') || s.includes('crossfit') || s.includes('pilates') || s.includes('yoga')) {
    return <Dumbbell className={cls} />;
  }
  if (s.includes('advocacia') || s.includes('advogado')) return <Scale className={cls} />;
  if (s.includes('contabilidade') || s.includes('consultoria') || s.includes('coworking')) {
    return <Briefcase className={cls} />;
  }
  if (s.includes('imobiliaria') || s.includes('imoveis') || s.includes('condominios')) {
    return <Home className={cls} />;
  }
  if (s.includes('fotografia') || s.includes('fotografo') || s.includes('filmagem')) {
    return <Camera className={cls} />;
  }
  if (s.includes('informatica') || s.includes('celulares') || s.includes('apps') || s.includes('ti')) {
    return <Cpu className={cls} />;
  }
  if (s.includes('escola') || s.includes('autoescola') || s.includes('idiomas')) {
    return <GraduationCap className={cls} />;
  }
  if (s.includes('seguranca') || s.includes('portaria')) return <Shield className={cls} />;
  if (s.includes('calcados') || s.includes('moveis') || s.includes('decoracao')) {
    return <ShoppingBag className={cls} />;
  }
  if (s.includes('marketing') || s.includes('sites') || s.includes('social media')) {
    return <Sparkle className={cls} />;
  }
  if (s.includes('construcao') || s.includes('eletricista') || s.includes('encanador') || s.includes('pintor')) {
    return <Wrench className={cls} />;
  }
  if (s.includes('porto') || s.includes('nautica')) return <Anchor className={cls} />;
  return <Building2 className={cls} />;
}

const STEPS = [
  { code: '01', num: 1, label: 'Leads', sub: 'Nicho e prospecção', percent: 33 },
  { code: '02', num: 2, label: 'Negócio', sub: 'Dados e paleta', percent: 66 },
  { code: '03', num: 3, label: 'Abordagem', sub: 'WhatsApp e prompt', percent: 100 },
] as const;

const ProgressRing: React.FC<{ percent: number; stepNum: number; label: string }> = ({
  percent,
  stepNum,
  label,
}) => {
  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percent / 100) * circumference;

  return (
    <div className="flex items-center gap-3.5">
      <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
        <svg className="w-16 h-16 -rotate-90" viewBox="0 0 64 64" aria-hidden="true">
          <circle
            cx="32"
            cy="32"
            r={radius}
            fill="none"
            stroke="rgba(255,255,255,0.12)"
            strokeWidth="4"
          />
          <circle
            cx="32"
            cy="32"
            r={radius}
            fill="none"
            stroke="#ffffff"
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
          />
        </svg>
        <span className="absolute font-mono text-xs font-bold text-white tabular-nums">
          {percent}%
        </span>
      </div>
      <div className="text-xs min-w-0">
        <p className="font-semibold text-white">Etapa {stepNum} de 3</p>
        <p className="text-zinc-500 text-[11px] truncate">{label}</p>
      </div>
    </div>
  );
};

interface LocationSelectProps {
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
  searchable?: boolean;
  loading?: boolean;
}

const LocationSelect: React.FC<LocationSelectProps> = ({
  label,
  value,
  options,
  onChange,
  searchable = false,
  loading = false,
}) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter((opt) => opt.toLowerCase().includes(q));
  }, [options, query]);

  return (
    <div ref={containerRef} className="relative space-y-1.5 min-w-0">
      <span className="block text-[10px] font-mono uppercase tracking-[0.14em] text-zinc-400">
        {label} {loading ? '• carregando...' : ''}
      </span>
      <button
        type="button"
        onClick={() => {
          setOpen((prev) => !prev);
          setQuery('');
        }}
        aria-expanded={open}
        className="w-full flex items-center justify-between gap-2 rounded-xl bg-[#050508] border border-white/12 px-3.5 py-2.5 text-xs text-white hover:border-white/25 transition-colors"
      >
        <span className="truncate">{value || 'Selecione'}</span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-zinc-400 shrink-0 transition-transform ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          className="absolute left-0 right-0 top-full mt-1.5 z-40 rounded-xl bg-[#0c0c11] border border-white/15 p-1.5 shadow-2xl max-h-64 overflow-y-auto space-y-1"
        >
          {searchable && (
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Filtrar (${options.length})...`}
              className="w-full rounded-lg bg-[#050508] border border-white/10 px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-white/25"
            />
          )}
          {filtered.map((opt) => {
            const active = opt === value;
            return (
              <button
                key={opt}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => {
                  onChange(opt);
                  setOpen(false);
                }}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs text-left transition-colors ${
                  active
                    ? 'bg-white/[0.12] text-white font-medium'
                    : 'text-zinc-300 hover:bg-white/[0.06] hover:text-white'
                }`}
              >
                <span className="truncate">{opt}</span>
                {active && <Check className="w-3.5 h-3.5 text-white shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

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
    <div ref={containerRef} className="relative space-y-1.5 min-w-0">
      <span className="block text-[10px] font-mono uppercase tracking-[0.14em] text-zinc-400">
        {label}
      </span>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="w-full flex items-center justify-between gap-2 rounded-xl bg-[#050508] border border-white/12 px-3.5 py-2.5 text-xs text-white hover:border-white/25 transition-colors"
      >
        <span className="flex items-center gap-2 min-w-0">
          <span
            className="w-3.5 h-3.5 rounded-full shrink-0 border border-white/25"
            style={{ backgroundColor: selected.hex }}
          />
          <span className="truncate font-mono">{selected.hex}</span>
          <span className="text-zinc-400 truncate">• {selected.label}</span>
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
    `Localização: ${[draft.neighborhood, draft.city, draft.state, draft.country].filter(Boolean).join(', ')}`,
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
  excludeNicheLabels = [],
  locations = DEFAULT_LOCATIONS,
}) => {
  const initialAny = (initialProject ?? {}) as Record<string, unknown>;

  const [started, setStarted] = useState<boolean>(Boolean(initialProject));
  const [projectType, setProjectType] = useState<'site' | 'app'>('site');
  const [stepIndex, setStepIndex] = useState(0);

  const countries = useMemo(() => Object.keys(locations), [locations]);
  const [searchNiche, setSearchNiche] = useState('');
  const [niche, setNiche] = useState(String(initialAny.niche ?? ''));
  const [nicheConfirmed, setNicheConfirmed] = useState(false);
  const [prospectMode, setProspectMode] = useState<'smart' | 'maps'>('maps');

  const [country, setCountry] = useState(countries[0] ?? 'Brasil');
  const statesForCountry = useMemo(
    () => Object.keys(locations[country] ?? {}),
    [locations, country],
  );
  const [stateRegion, setStateRegion] = useState('Paraná');
  const [ibgeCities, setIbgeCities] = useState<Record<string, string[]>>({});
  const [loadingCities, setLoadingCities] = useState(false);

  useEffect(() => {
    if (country !== 'Brasil') return;
    const uf = STATE_UF_MAP[stateRegion];
    if (!uf || ibgeCities[uf]) return;

    let cancelled = false;
    setLoadingCities(true);
    fetch(`https://servicodados.ibge.gov.br/api/v1/localidades/estados/${uf}/municipios`)
      .then((res) => (res.ok ? res.json() : []))
      .then((data: Array<{ nome?: string }>) => {
        if (cancelled || !Array.isArray(data)) return;
        const names = data
          .map((m) => m.nome)
          .filter((n): n is string => Boolean(n))
          .sort((a, b) => a.localeCompare(b, 'pt-BR'));
        if (names.length > 0) {
          setIbgeCities((prev) => ({ ...prev, [uf]: names }));
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoadingCities(false);
      });

    return () => {
      cancelled = true;
    };
  }, [country, stateRegion, ibgeCities]);

  const citiesForState = useMemo(() => {
    const fallback = locations[country]?.[stateRegion] ?? [];
    if (country !== 'Brasil') return fallback;
    const uf = STATE_UF_MAP[stateRegion];
    const full = uf ? ibgeCities[uf] : undefined;
    if (!full || full.length === 0) return fallback;
    return Array.from(new Set([...fallback, ...full]));
  }, [locations, country, stateRegion, ibgeCities]);

  const [city, setCity] = useState('Londrina');
  const [neighborhood, setNeighborhood] = useState('');

  const [mapsLeads, setMapsLeads] = useState<LocalLead[]>([]);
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
  const [stepByStep, setStepByStep] = useState(true);
  const [readyLink, setReadyLink] = useState('');
  const [selectedLang, setSelectedLang] = useState<WorldLanguageOption>(() =>
    findLanguageOption('Português (Brasil)'),
  );
  const [translating, setTranslating] = useState(false);
  const [translationError, setTranslationError] = useState<string | null>(null);
  const [translatedScript, setTranslatedScript] = useState<Record<string, string>>({});
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const [terminalOpen, setTerminalOpen] = useState(false);
  const [compiledPrompt, setCompiledPrompt] = useState('');

  useEffect(() => {
    setTranslatedScript({});
    setTranslationError(null);
  }, [projectName, niche, city, clientName, sendHighReady, readyLink, currentSiteUrl]);

  const catalogNiches = useMemo(
    () => mergeAndDedupeNiches(niches, excludeNicheLabels),
    [niches, excludeNicheLabels],
  );

  const filteredNiches = useMemo(() => {
    const q = searchNiche.trim().toLowerCase();
    if (!q) return catalogNiches;
    return catalogNiches.filter((item) => item.label.toLowerCase().includes(q));
  }, [catalogNiches, searchNiche]);

  const primaryPalette =
    EXTENDED_PALETTES.find((p) => p.id === primaryColorId) ?? EXTENDED_PALETTES[0];
  const secondaryPalette =
    EXTENDED_PALETTES.find((p) => p.id === secondaryColorId) ?? EXTENDED_PALETTES[1];

  const currentStep = STEPS[stepIndex];

  const mapsSearchUrl = useMemo(
    () =>
      `https://www.google.com/maps/search/${encodeURIComponent(
        [niche, neighborhood, city, stateRegion, country].filter(Boolean).join(' '),
      )}`,
    [niche, neighborhood, city, stateRegion, country],
  );

  const handleSelectLocalLead = (lead: LocalLead) => {
    setSelectedLeadId(lead.id);
    setProjectName(lead.name);
    setAddress(lead.address);
    if (lead.phone) setPhone(lead.phone);
    if (lead.website) setCurrentSiteUrl(lead.website);
  };

  const handleExportLeadsCsv = () => {
    if (mapsLeads.length === 0) return;
    const rows = [
      ['Nome', 'Categoria', 'Endereco', 'Telefone', 'Avaliacao', 'Google Maps'],
      ...mapsLeads.map((l) => [
        l.name,
        l.category,
        l.address,
        l.phone,
        l.rating,
        l.googleMapsUri ?? '',
      ]),
    ];
    const csv = rows
      .map((r) => r.map((cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `leads-${slugifyNiche(niche || 'nexo')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const baseBlocks = useMemo(() => {
    const empresa = projectName.trim() || 'sua empresa';
    const segmento = (niche || 'seu segmento').toLowerCase();
    const cidadeTxt = city.trim() ? `em ${city.trim()}` : 'em sua cidade';
    const linkValue = (readyLink || currentSiteUrl).trim();
    const extraLink = sendHighReady && linkValue ? `\n\nPrévia: ${linkValue}` : '';

    return [
      {
        key: '1',
        title: '1. Abertura',
        hint: 'Quebre o gelo com cordialidade',
        text: `Olá! Tudo bem? Falo com o responsável pela ${empresa}?`,
      },
      {
        key: '2',
        title: '2. Apresentação',
        hint: 'Quem é você e o que faz',
        text: `Meu nome é ${clientName.trim() || '[Seu Nome]'} e trabalho criando sites profissionais de alta conversão para empresas do segmento de ${segmento} aqui ${cidadeTxt}.`,
      },
      {
        key: '3',
        title: '3. Diagnóstico',
        hint: 'Mostre que estudou o cliente',
        text: `Analisei rapidamente a presença digital da ${empresa} e identifiquei pontos importantes que estão fazendo a empresa perder clientes todos os dias para a concorrência.`,
      },
      {
        key: '4',
        title: '4. Proposta de valor',
        hint: 'As 3 entregas principais',
        text: [
          `Preparei uma proposta exclusiva de site profissional pensada especificamente para a ${empresa}, com foco em três entregas claras:`,
          '',
          '✅ Captação ativa de novos clientes pelo Google e redes sociais',
          '✅ Autoridade e credibilidade que justificam um ticket maior',
          '✅ Atendimento integrado ao WhatsApp, 24h por dia, sem perder lead',
          extraLink,
        ]
          .join('\n')
          .trim(),
      },
      {
        key: '5',
        title: '5. Fechamento',
        hint: 'Chamada para ação direta',
        text: 'Já deixei uma prévia do projeto pronta para você visualizar. Posso te enviar agora mesmo para agendar uma conversa?',
      },
    ];
  }, [projectName, niche, city, clientName, sendHighReady, readyLink, currentSiteUrl]);

  const hasTranslatedScript = Object.keys(translatedScript).length > 0;

  const fullWhatsappMessage = useMemo(
    () => baseBlocks.map((b) => translatedScript[b.key] ?? b.text).join('\n\n'),
    [baseBlocks, translatedScript],
  );

  const handleTranslate = async () => {
    setTranslationError(null);
    if (selectedLang.code === 'pt-BR') {
      setTranslatedScript({});
      return;
    }

    setTranslating(true);
    try {
      const translated = await translateApproachBlocks(
        baseBlocks.map((b) => ({ key: b.key, text: b.text })),
        selectedLang.code,
      );
      setTranslatedScript(translated);
    } catch {
      setTranslationError('Não foi possível traduzir a abordagem no momento.');
    } finally {
      setTranslating(false);
    }
  };

  const handleResetToPortuguese = () => {
    setSelectedLang(findLanguageOption('Português (Brasil)'));
    setTranslatedScript({});
    setTranslationError(null);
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
      niche: niche || 'Serviços',
      prospectMode,
      country,
      state: stateRegion,
      city,
      neighborhood,
      projectName,
      clientName,
      primaryColorId,
      secondaryColorId,
      address,
      phone,
      currentSiteUrl,
      sendHighReady,
      readyLink: (readyLink || currentSiteUrl).trim(),
      language: selectedLang.label,
      translatedScript,
      offerSummary,
    });
    setCompiledPrompt(prompt);
    setTerminalOpen(true);
  };

  if (!started) {
    return (
      <div className="nexo-wizard-root nexo-noise-off min-h-[calc(100dvh-6rem)] w-full flex flex-col justify-center space-y-8 py-8 px-2">
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/12 bg-white/[0.03] text-[10px] font-mono uppercase tracking-[0.16em] text-zinc-300">
            <Sparkles className="w-3 h-3" />
            SITE BUILDER
          </div>
          <h1 className="text-[clamp(1.75rem,3.4vw,3rem)] font-bold text-white tracking-tight">
            O que vamos criar hoje?
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400">
            Escolha o tipo de projeto. O processo seguinte — nicho, leads, negócio e abordagem — é o mesmo nos dois.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 w-full max-w-5xl mx-auto">
          <div className="rounded-2xl border border-white/12 bg-[#08080c] p-6 sm:p-7 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="w-11 h-11 rounded-xl border border-white/15 bg-white/[0.05] flex items-center justify-center">
                  <Globe className="w-5 h-5 text-white" />
                </div>
                <span className="px-2.5 py-1 rounded-md border border-white/12 bg-white/[0.04] text-[10px] font-mono uppercase tracking-wider text-zinc-300">
                  LANDING PAGE
                </span>
              </div>
              <div className="space-y-1.5">
                <h2 className="text-2xl font-bold text-white">Site</h2>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Página profissional para captar clientes, mostrar serviços e converter visitantes em vendas reais.
                </p>
              </div>
              <ul className="space-y-2 pt-1 text-xs text-zinc-300">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                  <span>Hero + seções de conversão</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                  <span>WhatsApp integrado</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                  <span>SEO local pronto</span>
                </li>
              </ul>
            </div>
            <button
              type="button"
              onClick={() => {
                setProjectType('site');
                setStepIndex(0);
                setStarted(true);
              }}
              className="w-full flex items-center justify-between px-4 py-3.5 rounded-xl bg-white/[0.07] border border-white/15 text-sm font-semibold text-white hover:bg-white hover:text-zinc-950 transition-colors"
            >
              <span>Continuar</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="rounded-2xl border border-white/12 bg-[#08080c] p-6 sm:p-7 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="w-11 h-11 rounded-xl border border-white/15 bg-white/[0.05] flex items-center justify-center">
                  <Smartphone className="w-5 h-5 text-white" />
                </div>
                <span className="px-2.5 py-1 rounded-md border border-white/12 bg-white/[0.04] text-[10px] font-mono uppercase tracking-wider text-zinc-300">
                  MOBILE • PWA
                </span>
              </div>
              <div className="space-y-1.5">
                <h2 className="text-2xl font-bold text-white">App</h2>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Aplicativo instalável no celular para delivery, cardápio digital ou agendamento de horários 24h.
                </p>
              </div>
              <ul className="space-y-2 pt-1 text-xs text-zinc-300">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                  <span>Instalável no celular</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                  <span>Carrinho ou agenda</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                  <span>Sem comissão de marketplace</span>
                </li>
              </ul>
            </div>
            <button
              type="button"
              onClick={() => {
                setProjectType('app');
                setStepIndex(0);
                setStarted(true);
              }}
              className="w-full flex items-center justify-between px-4 py-3.5 rounded-xl bg-white/[0.07] border border-white/15 text-sm font-semibold text-white hover:bg-white hover:text-zinc-950 transition-colors"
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
    <div className="nexo-wizard-root nexo-noise-off space-y-4 w-full">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-4 items-start">
        <aside className="lg:col-span-4 xl:col-span-3 rounded-2xl border border-white/10 bg-[#07070b] p-4 sm:p-5 space-y-4 min-w-0">
          <div className="rounded-xl border border-white/10 bg-[#0b0b10] p-4 space-y-3.5">
            <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.14em] text-zinc-400">
              {projectType === 'app' ? (
                <Smartphone className="w-3.5 h-3.5 text-white" />
              ) : (
                <Globe className="w-3.5 h-3.5 text-white" />
              )}
              <span>SITE BUILDER</span>
            </div>
            <p className="text-sm font-bold text-white">
              Criando um {projectType === 'app' ? 'App' : 'Site'}
            </p>
            <ProgressRing
              percent={currentStep.percent}
              stepNum={currentStep.num}
              label={currentStep.label}
            />
          </div>

          <div className="space-y-2">
            {STEPS.map((st, idx) => {
              const active = idx === stepIndex;
              const done = idx < stepIndex;
              return (
                <button
                  key={st.code}
                  type="button"
                  onClick={() => setStepIndex(idx)}
                  className={`w-full flex items-start gap-3 px-3.5 py-2.5 rounded-xl border text-left transition-colors ${
                    active
                      ? 'bg-white/[0.09] border-white/25 text-white'
                      : 'bg-[#0b0b10] border-white/[0.05] text-zinc-400 hover:text-white'
                  }`}
                >
                  <span
                    className={`w-6 h-6 rounded-full border flex items-center justify-center text-[11px] font-mono shrink-0 mt-0.5 ${
                      active
                        ? 'bg-white text-zinc-950 border-white font-bold'
                        : done
                        ? 'border-emerald-400/40 text-emerald-300'
                        : 'border-white/15 text-zinc-500'
                    }`}
                  >
                    {st.num}
                  </span>
                  <div className="min-w-0">
                    <span className="block text-[9px] font-mono uppercase tracking-[0.14em] text-zinc-500">
                      ETAPA {st.num}
                    </span>
                    <span className="text-xs font-semibold block truncate">{st.label}</span>
                    <span className="block text-[10px] text-zinc-500">
                      {active ? 'Em andamento' : done ? 'Concluída' : 'A seguir'}
                    </span>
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

          <div className="rounded-xl border border-white/10 bg-[#0b0b10] p-4 space-y-2.5 text-xs">
            <p className="text-[10px] font-mono uppercase tracking-[0.16em] text-zinc-500">
              SEU PROJETO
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
                  className="w-3 h-3 rounded-full border border-white/20"
                  style={{ backgroundColor: primaryPalette.hex }}
                />
                <span
                  className="w-3 h-3 rounded-full border border-white/20"
                  style={{ backgroundColor: secondaryPalette.hex }}
                />
              </span>
            </div>
          </div>
        </aside>

        <section className="lg:col-span-8 xl:col-span-9 relative rounded-2xl border border-white/10 bg-[#07070b] p-4 sm:p-6 xl:p-8 min-h-0 flex flex-col justify-between min-w-0">
          <div className="nexo-watermark-layer" aria-hidden="true">
            <span className="font-mono font-bold text-[clamp(72px,11vw,156px)] leading-none text-white/[0.035] absolute top-4 right-6">
              {currentStep.code}
            </span>
          </div>

          <div className="relative z-10 space-y-5 min-w-0">
            {stepIndex === 0 && !nicheConfirmed && (
              <>
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <span className="inline-block px-2.5 py-0.5 rounded-md border border-white/12 bg-white/[0.04] text-[10px] font-mono uppercase tracking-[0.14em] text-zinc-300">
                      ETAPA 1 DE 3
                    </span>
                    <h1 className="text-[clamp(1.35rem,2.4vw,1.875rem)] font-bold text-white">
                      Qual é o seu negócio?
                    </h1>
                    <p className="text-xs text-zinc-400">
                      Escolha o nicho para buscar leads reais no Google Maps.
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
                    placeholder="Buscar nicho... (ex: joias, barbearia, pizzaria)"
                    className="w-full rounded-xl bg-[#0c0c11] border border-white/12 pl-10 pr-4 py-3 text-xs text-white focus:outline-none focus:border-white/30"
                  />
                </div>

                <div className="nexo-niches-grid pr-1 grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3">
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
                        }}
                        className={`rounded-xl border p-4 text-left min-h-[100px] flex flex-col justify-between gap-3 transition-colors min-w-0 ${
                          selected
                            ? 'bg-white/[0.12] border-white/35'
                            : 'bg-[#0b0b10] border-white/[0.08] hover:border-white/25 hover:bg-white/[0.05]'
                        }`}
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
                <div className="space-y-1">
                  <span className="inline-block px-2.5 py-0.5 rounded-md border border-white/12 bg-white/[0.04] text-[10px] font-mono uppercase tracking-[0.14em] text-zinc-300">
                    ETAPA 1 DE 3
                  </span>
                  <h1 className="text-[clamp(1.35rem,2.4vw,1.875rem)] font-bold text-white">
                    Qual é o seu negócio?
                  </h1>
                  <p className="text-xs text-zinc-400">
                    Nicho selecionado. Agora busque seus leads abaixo.
                  </p>
                </div>

                <div className="rounded-xl border border-white/12 bg-[#0b0b10] p-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl border border-white/12 bg-white/[0.04] flex items-center justify-center shrink-0">
                      <NicheIcon label={niche} />
                    </div>
                    <div className="min-w-0">
                      <span className="text-[10px] font-mono uppercase text-zinc-500">
                        NICHO SELECIONADO
                      </span>
                      <p className="text-base font-bold text-white truncate">{niche}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setNicheConfirmed(false)}
                    className="px-3.5 py-1.5 rounded-lg border border-white/15 text-xs text-zinc-200 hover:bg-white/[0.06]"
                  >
                    TROCAR
                  </button>
                </div>

                <div className="rounded-xl border border-white/10 bg-[#0b0b10] p-4 sm:p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="text-sm font-bold text-white">Encontre seus clientes</h2>
                      <p className="text-xs text-zinc-400">
                        Busca direta via Places API (New) do Google Maps.
                      </p>
                    </div>
                    <div className="inline-flex rounded-lg border border-white/12 p-0.5 bg-[#060609]">
                      <button
                        type="button"
                        onClick={() => setProspectMode('maps')}
                        className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-md text-xs font-medium ${
                          prospectMode === 'maps'
                            ? 'bg-white text-zinc-950 font-semibold'
                            : 'text-zinc-400 hover:text-white'
                        }`}
                      >
                        <MapPin className="w-3.5 h-3.5" />
                        Google Maps
                      </button>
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
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <LocationSelect
                      label="PAÍS"
                      value={country}
                      options={countries}
                      onChange={(nextCountry) => {
                        setCountry(nextCountry);
                        const nextStates = Object.keys(locations[nextCountry] ?? {});
                        const firstState = nextStates[0] ?? '';
                        setStateRegion(firstState);
                        setCity((locations[nextCountry]?.[firstState] ?? [])[0] ?? '');
                      }}
                    />

                    <LocationSelect
                      label="ESTADO / REGIÃO"
                      value={stateRegion}
                      options={statesForCountry}
                      onChange={(nextState) => {
                        setStateRegion(nextState);
                        const uf = STATE_UF_MAP[nextState];
                        const nextList =
                          (uf && ibgeCities[uf]) || locations[country]?.[nextState] || [];
                        setCity(nextList.includes('Londrina') ? 'Londrina' : nextList[0] ?? '');
                      }}
                    />

                    <LocationSelect
                      label="CIDADE"
                      value={city}
                      options={citiesForState}
                      onChange={setCity}
                      searchable
                      loading={loadingCities}
                    />

                    <div className="space-y-1.5 min-w-0">
                      <span className="block text-[10px] font-mono uppercase tracking-[0.14em] text-zinc-400">
                        BAIRRO (OPCIONAL)
                      </span>
                      <input
                        type="text"
                        value={neighborhood}
                        onChange={(e) => setNeighborhood(e.target.value)}
                        placeholder="Ex: Centro, Gleba Palhano"
                        className="w-full rounded-xl bg-[#050508] border border-white/12 px-3.5 py-2.5 text-xs text-white"
                      />
                    </div>
                  </div>

                  <GoogleMapsLeadsPanel
                    niche={niche}
                    country={country}
                    state={stateRegion}
                    city={city}
                    neighborhood={neighborhood}
                    leads={mapsLeads}
                    selectedLeadId={selectedLeadId}
                    onLeadsChange={setMapsLeads}
                    onSelectLead={handleSelectLocalLead}
                    onExportCsv={handleExportLeadsCsv}
                    googleMapsUrl={mapsSearchUrl}
                  />
                </div>
              </>
            )}

            {stepIndex === 1 && (
              <>
                <div className="space-y-1">
                  <span className="inline-block px-2.5 py-0.5 rounded-md border border-white/12 bg-white/[0.04] text-[10px] font-mono uppercase tracking-[0.14em] text-zinc-300">
                    ETAPA 2 DE 3
                  </span>
                  <h1 className="text-[clamp(1.35rem,2.4vw,1.875rem)] font-bold text-white">
                    Conte sobre o seu negócio
                  </h1>
                  <p className="text-xs text-zinc-400">
                    Preencha os dados abaixo para gerarmos um site sob medida.
                  </p>
                </div>

                <div className="rounded-xl border border-white/10 bg-[#0b0b10] p-4 sm:p-5 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                  <div className="md:col-span-4 flex items-start gap-3">
                    <div className="w-9 h-9 rounded-lg border border-white/12 bg-white/[0.04] flex items-center justify-center shrink-0">
                      <Building2 className="w-4 h-4 text-zinc-200" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-white">Identidade</p>
                      <p className="text-[11px] text-zinc-500">O nome que aparece no site.</p>
                    </div>
                  </div>
                  <label className="md:col-span-8 block space-y-1.5">
                    <span className="text-[10px] font-mono uppercase tracking-[0.14em] text-zinc-400">
                      NOME DO SITE *
                    </span>
                    <input
                      type="text"
                      value={projectName}
                      onChange={(e) => setProjectName(e.target.value)}
                      placeholder="Ex: Forno & Massa"
                      className="w-full rounded-xl bg-[#050508] border border-white/12 px-3.5 py-2.5 text-xs text-white"
                    />
                  </label>
                </div>

                <div className="rounded-xl border border-white/10 bg-[#0b0b10] p-4 sm:p-5 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
                    <div className="md:col-span-4 flex items-start gap-3">
                      <div className="w-9 h-9 rounded-lg border border-white/12 bg-white/[0.04] flex items-center justify-center shrink-0">
                        <Layers className="w-4 h-4 text-zinc-200" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-white">Identidade visual</p>
                        <p className="text-[11px] text-zinc-500">
                          Escolha as duas cores principais da marca.
                        </p>
                      </div>
                    </div>
                    <div className="md:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <ColorSelect
                        label="COR PRINCIPAL *"
                        value={primaryColorId}
                        options={EXTENDED_PALETTES}
                        onChange={setPrimaryColorId}
                      />
                      <ColorSelect
                        label="COR SECUNDÁRIA *"
                        value={secondaryColorId}
                        options={EXTENDED_PALETTES}
                        onChange={setSecondaryColorId}
                      />
                    </div>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-[#050508] p-3 space-y-2">
                    <span className="block text-[9px] font-mono uppercase tracking-[0.16em] text-zinc-500">
                      PRÉ-VISUALIZAÇÃO DA PALETA
                    </span>
                    <div className="h-12 w-full rounded-lg overflow-hidden grid grid-cols-2 border border-white/10">
                      <div style={{ backgroundColor: primaryPalette.hex }} />
                      <div style={{ backgroundColor: secondaryPalette.hex }} />
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-white/10 bg-[#0b0b10] p-4 sm:p-5 grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
                  <div className="md:col-span-4 flex items-start gap-3">
                    <div className="w-9 h-9 rounded-lg border border-white/12 bg-white/[0.04] flex items-center justify-center shrink-0">
                      <MapPin className="w-4 h-4 text-zinc-200" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-white">Contato e localização</p>
                      <p className="text-[11px] text-zinc-500">
                        Como os clientes encontram e falam com você.
                      </p>
                    </div>
                  </div>
                  <div className="md:col-span-8 space-y-3">
                    <input
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Ex: Rua das Flores, 123 — Centro, Londrina"
                      className="w-full rounded-xl bg-[#050508] border border-white/12 px-3.5 py-2.5 text-xs text-white"
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="(43) 99999-9999"
                        className="rounded-xl bg-[#050508] border border-white/12 px-3.5 py-2.5 text-xs text-white"
                      />
                      <input
                        type="url"
                        value={currentSiteUrl}
                        onChange={(e) => setCurrentSiteUrl(e.target.value)}
                        placeholder="https://..."
                        className="rounded-xl bg-[#050508] border border-white/12 px-3.5 py-2.5 text-xs text-white"
                      />
                    </div>
                    <input
                      type="text"
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      placeholder="Seu nome para assinatura (opcional)"
                      className="w-full rounded-xl bg-[#050508] border border-white/12 px-3.5 py-2.5 text-xs text-white"
                    />
                    <textarea
                      rows={2}
                      value={offerSummary}
                      onChange={(e) => setOfferSummary(e.target.value)}
                      placeholder="Observações extras para o prompt..."
                      className="w-full rounded-xl bg-[#050508] border border-white/12 px-3.5 py-2.5 text-xs text-white"
                    />
                  </div>
                </div>
              </>
            )}

            {stepIndex === 2 && (
              <>
                <div className="space-y-1">
                  <span className="inline-block px-2.5 py-0.5 rounded-md border border-white/12 bg-white/[0.04] text-[10px] font-mono uppercase tracking-[0.14em] text-zinc-300">
                    ETAPA 3 DE 3 • PRÉ-VENDA
                  </span>
                  <h1 className="text-[clamp(1.35rem,2.4vw,1.875rem)] font-bold text-white">
                    Sua abordagem profissional
                  </h1>
                  <p className="text-xs text-zinc-400">
                    Script de pré-venda dividido em blocos estratégicos. Use por completo ou copie por etapas.
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <div className="rounded-xl border border-white/10 bg-[#0b0b10] px-3.5 py-2.5 min-w-0">
                    <span className="block text-[9px] font-mono uppercase text-zinc-500">EMPRESA</span>
                    <span className="text-xs font-semibold text-white truncate block">
                      {projectName || '—'}
                    </span>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-[#0b0b10] px-3.5 py-2.5 min-w-0">
                    <span className="block text-[9px] font-mono uppercase text-zinc-500">NICHO</span>
                    <span className="text-xs font-semibold text-white truncate block">
                      {niche || '—'}
                    </span>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-[#0b0b10] px-3.5 py-2.5 min-w-0">
                    <span className="block text-[9px] font-mono uppercase text-zinc-500">CIDADE</span>
                    <span className="text-xs font-semibold text-white truncate block">
                      {city || 'sua cidade'}
                    </span>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-[#0b0b10] px-3.5 py-2.5 min-w-0">
                    <span className="block text-[9px] font-mono uppercase text-zinc-500">OBJETIVO</span>
                    <span className="text-xs font-semibold text-white truncate block">
                      agendar uma conversa
                    </span>
                  </div>
                </div>

                <div className="rounded-xl border border-white/10 bg-[#0b0b10] p-4 space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-xs font-semibold text-white">Enviar com site pronto</p>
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
                      placeholder="https://..."
                      className="w-full rounded-xl bg-[#050508] border border-white/12 px-3.5 py-2.5 text-xs text-white"
                    />
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#0b0b10] px-4 py-3">
                  <label className="inline-flex items-center gap-2 text-xs text-zinc-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={stepByStep}
                      onChange={(e) => setStepByStep(e.target.checked)}
                      className="rounded border-white/20 bg-[#050508]"
                    />
                    <span>Por etapas</span>
                  </label>

                  <button
                    type="button"
                    onClick={() => openWhatsapp(fullWhatsappMessage)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-emerald-400/50 bg-emerald-500/10 text-emerald-300 text-xs font-semibold hover:bg-emerald-500/20"
                  >
                    <Send className="w-3.5 h-3.5" />
                    Enviar no WhatsApp
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 rounded-xl border border-white/10 bg-[#0b0b10] p-3.5">
                  <Languages className="w-4 h-4 text-zinc-400 shrink-0" />
                  <span className="text-[11px] font-mono text-zinc-400">Idioma da abordagem</span>
                  <LanguageSelectPanel
                    value={selectedLang.label}
                    onChange={(option) => {
                      setSelectedLang(option);
                      if (option.code === 'pt-BR') {
                        setTranslatedScript({});
                        setTranslationError(null);
                      }
                    }}
                  />
                  <button
                    type="button"
                    disabled={translating}
                    onClick={() => void handleTranslate()}
                    className="px-3.5 py-2 rounded-xl border border-white/15 bg-white/[0.04] text-xs font-medium text-white hover:bg-white/[0.1] disabled:opacity-50 transition-colors"
                  >
                    {translating ? 'Traduzindo...' : 'Traduzir'}
                  </button>
                  {(hasTranslatedScript || selectedLang.code !== 'pt-BR') && (
                    <button
                      type="button"
                      onClick={handleResetToPortuguese}
                      className="px-3 py-2 rounded-xl border border-white/10 text-xs text-zinc-300 hover:text-white hover:bg-white/[0.05] transition-colors"
                    >
                      Voltar PT-BR
                    </button>
                  )}
                  {translationError && (
                    <span className="text-[11px] text-amber-300">{translationError}</span>
                  )}
                </div>

                {stepByStep ? (
                  <div className="space-y-3">
                    {baseBlocks.map((block) => {
                      const text = translatedScript[block.key] ?? block.text;
                      return (
                        <div
                          key={block.key}
                          className="rounded-xl border border-white/10 bg-[#0b0b10] p-4 space-y-2.5"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span className="w-6 h-6 rounded-full border border-white/15 bg-white/[0.04] flex items-center justify-center text-[11px] font-mono text-zinc-200 shrink-0">
                                {block.key}
                              </span>
                              <div className="min-w-0">
                                <span className="text-xs font-semibold text-white">
                                  {block.title}
                                </span>
                                <span className="text-[11px] text-zinc-500 ml-2">
                                  {block.hint}
                                </span>
                              </div>
                            </div>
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
                          </div>
                          <p className="text-xs text-zinc-300 whitespace-pre-line sm:pl-8 break-words">
                            {text}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="rounded-xl border border-white/10 bg-[#0b0b10] p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-white">Mensagem completa</span>
                      <button
                        type="button"
                        onClick={() => copyBlock('full', fullWhatsappMessage)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-white/10 text-[11px] text-zinc-300 hover:text-white"
                      >
                        {copiedKey === 'full' ? (
                          <Check className="w-3 h-3 text-emerald-400" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                        {copiedKey === 'full' ? 'Copiado' : 'Copiar tudo'}
                      </button>
                    </div>
                    <p className="text-xs text-zinc-300 whitespace-pre-line break-words">
                      {fullWhatsappMessage}
                    </p>
                  </div>
                )}

                <div className="rounded-xl border border-amber-400/20 bg-amber-500/[0.05] p-3.5 flex items-start gap-2.5">
                  <Lightbulb className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                  <p className="text-xs text-zinc-300">
                    <strong className="text-white">Dica de ouro:</strong> envie os blocos em ordem e só cole o link quando o lead responder.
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