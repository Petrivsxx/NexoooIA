import type { CaktoSale, ProjectItem } from '../types/nexo';

export const NICHE_OPTIONS = [
  'Açaiteria',
  'Hamburgueria',
  'Barbearia',
  'Design de Sobrancelhas',
  'Clínica Odontológica',
  'Estética e Harmonização',
  'Pizzaria',
  'Restaurante Japonês',
  'Academia e Personal',
  'Pet Shop e Veterinária',
  'Escritório de Advocacia',
  'Contabilidade',
  'Imobiliária',
  'Auto Center e Mecânica',
  'Loja de Celulares',
  'Cafeteria Artesanal',
  'Fisioterapia',
  'Studio de Pilates',
  'Salão de Beleza',
  'Construtora e Reformas',
  'Hotel e Pousada',
];

export const BRAZIL_STATE_UF: Record<string, string> = {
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

export const COUNTRIES_DATA: Record<string, Record<string, string[]>> = {
  Brasil: {
    Acre: ['Rio Branco', 'Cruzeiro do Sul'],
    Alagoas: ['Maceió', 'Arapiraca'],
    Amapá: ['Macapá', 'Santana'],
    Amazonas: ['Manaus', 'Parintins', 'Itacoatiara'],
    Bahia: ['Salvador', 'Feira de Santana', 'Vitória da Conquista', 'Camaçari', 'Itabuna'],
    Ceará: ['Fortaleza', 'Juazeiro do Norte', 'Sobral', 'Caucaia'],
    'Distrito Federal': ['Brasília'],
    'Espírito Santo': ['Vitória', 'Vila Velha', 'Serra', 'Cariacica'],
    Goiás: ['Goiânia', 'Aparecida de Goiânia', 'Anápolis', 'Rio Verde'],
    Maranhão: ['São Luís', 'Imperatriz', 'Caxias'],
    'Mato Grosso': ['Cuiabá', 'Várzea Grande', 'Rondonópolis', 'Sinop'],
    'Mato Grosso do Sul': ['Campo Grande', 'Dourados', 'Três Lagoas'],
    'Minas Gerais': ['Belo Horizonte', 'Uberlândia', 'Juiz de Fora', 'Contagem', 'Betim'],
    Pará: ['Belém', 'Ananindeua', 'Santarém', 'Marabá'],
    Paraíba: ['João Pessoa', 'Campina Grande', 'Santa Rita'],
    Paraná: ['Curitiba', 'Londrina', 'Maringá', 'Ponta Grossa', 'Cascavel'],
    Pernambuco: ['Recife', 'Jaboatão dos Guararapes', 'Olinda', 'Caruaru', 'Petrolina'],
    Piauí: ['Teresina', 'Parnaíba', 'Picos'],
    'Rio de Janeiro': ['Rio de Janeiro', 'Niterói', 'Duque de Caxias', 'Petrópolis', 'Volta Redonda'],
    'Rio Grande do Norte': ['Natal', 'Mossoró', 'Parnamirim'],
    'Rio Grande do Sul': ['Porto Alegre', 'Caxias do Sul', 'Canoas', 'Pelotas', 'Gramado'],
    Rondônia: ['Porto Velho', 'Ji-Paraná', 'Ariquemes'],
    Roraima: ['Boa Vista', 'Rorainópolis'],
    'Santa Catarina': ['Florianópolis', 'Joinville', 'Blumenau', 'Balneário Camboriú', 'Chapecó'],
    'São Paulo': ['São Paulo', 'Campinas', 'Guarulhos', 'Santos', 'Sorocaba', 'Ribeirão Preto'],
    Sergipe: ['Aracaju', 'Nossa Senhora do Socorro', 'Lagarto'],
    Tocantins: ['Palmas', 'Araguaína', 'Gurupi'],
  },
  Portugal: {
    Lisboa: ['Lisboa', 'Cascais', 'Sintra'],
    Porto: ['Porto', 'Vila Nova de Gaia', 'Matosinhos'],
  },
  'Estados Unidos': {
    Florida: ['Miami', 'Orlando', 'Tampa'],
    California: ['Los Angeles', 'San Diego', 'San Francisco'],
  },
};

export const INITIAL_DEMO_SALES: CaktoSale[] = [
  {
    id: 'sale-1',
    order_id: 'CKT-2026-8941',
    event_type: 'purchase_approved',
    customer_email: 'ricardo.almeida@estudio.com.br',
    customer_name: 'Ricardo Almeida',
    product_id: 'nexo_anual',
    product_name: 'Nexo IA — Plano Anual',
    amount_cents: 49799,
    status: 'paid',
    days_added: 365,
    created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'sale-2',
    order_id: 'CKT-2026-8938',
    event_type: 'purchase_approved',
    customer_email: 'camila.rocha@agenciapulse.com',
    customer_name: 'Camila Rocha',
    product_id: 'nexo_mensal',
    product_name: 'Nexo IA — Plano Mensal',
    amount_cents: 12089,
    status: 'paid',
    days_added: 30,
    created_at: new Date(Date.now() - 7 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'sale-3',
    order_id: 'CKT-2026-8924',
    event_type: 'order_bump_approved',
    customer_email: 'camila.rocha@agenciapulse.com',
    customer_name: 'Camila Rocha',
    product_id: 'nexo_bump_vip',
    product_name: 'Order Bump — Grupo VIP',
    amount_cents: 3990,
    status: 'paid',
    days_added: 0,
    created_at: new Date(Date.now() - 6.5 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'sale-4',
    order_id: 'CKT-2026-8912',
    event_type: 'pix_generated',
    customer_email: 'bruno.costa@digital.com.br',
    customer_name: 'Bruno Costa',
    product_id: 'nexo_anual',
    product_name: 'Nexo IA — Plano Anual',
    amount_cents: 49799,
    status: 'pending',
    days_added: 0,
    created_at: new Date(Date.now() - 26 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'sale-5',
    order_id: 'CKT-2026-8899',
    event_type: 'purchase_approved',
    customer_email: 'fernanda.lima@studiofl.com.br',
    customer_name: 'Fernanda Lima',
    product_id: 'nexo_bump_extra',
    product_name: '+1 Acesso Anual Extra',
    amount_cents: 8799,
    status: 'paid',
    days_added: 365,
    created_at: new Date(Date.now() - 52 * 60 * 60 * 1000).toISOString(),
  },
];

export const INITIAL_DEMO_PROJECTS: ProjectItem[] = [
  {
    id: 'proj-demo-1',
    user_id: 'demo-admin',
    name: 'Açaí do Parque',
    type: 'app',
    niche: 'Açaiteria',
    city: 'São Paulo',
    primary_color: '#6D28D9',
    secondary_color: '#10B981',
    phone: '(11) 98412-3310',
    address: 'Av. Ibirapuera, 840 - São Paulo, SP',
    current_website: '',
    prompt:
      'Crie um aplicativo Mobile PWA para Açaí do Parque com cardápio interativo, escolha de complementos e fechamento direto no WhatsApp.',
    created_at: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'proj-demo-2',
    user_id: 'demo-admin',
    name: 'Navalha Imperial',
    type: 'site',
    niche: 'Barbearia',
    city: 'Curitiba',
    primary_color: '#D4A574',
    secondary_color: '#111827',
    phone: '(41) 99124-8821',
    address: 'Rua XV de Novembro, 412 - Curitiba, PR',
    current_website: '',
    prompt:
      'Crie uma landing page premium para Navalha Imperial com tabela de cortes, galeria de estilo, horários e botão direto de agendamento no WhatsApp.',
    created_at: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
  },
];

export interface OrderBumpItem {
  id: string;
  title: string;
  priceLabel: string;
  description: string;
  deliverables: string[];
  extraDays: number;
  slotKey: 'bumpNichos' | 'bumpSuporte' | 'bumpAcessoExtra';
}

export const ORDER_BUMP_ITEMS: OrderBumpItem[] = [
  {
    id: 'bump-nichos',
    title: 'Melhores nichos',
    priceLabel: 'R$ 10,89',
    description:
      'Lista curada com os nichos locais que fecham mais rápido e pagam ticket maior por sites e apps.',
    deliverables: [
      'Ranking de conversão por ticket médio',
      'Objeções mais comuns e como quebrar',
      'Paletas recomendadas por segmento',
    ],
    extraDays: 0,
    slotKey: 'bumpNichos',
  },
  {
    id: 'bump-suporte',
    title: 'Suporte Exclusivo Direcionado',
    priceLabel: 'R$ 14,89',
    description:
      'Canal prioritário para destravar ajustes de prompt, publicação e dúvidas de precificação na hora.',
    deliverables: [
      'Revisão guiada de proposta comercial',
      'Ajustes rápidos em prompts complexos',
      'Orientação de fechamento no WhatsApp',
    ],
    extraDays: 0,
    slotKey: 'bumpSuporte',
  },
  {
    id: 'bump-acesso-extra',
    title: '+1 acesso anual extra',
    priceLabel: 'R$ 87,99',
    description:
      'Estenda sua validade em +365 dias ou libere um acesso anual adicional para seu sócio ou equipe.',
    deliverables: [
      '+365 dias somados automaticamente na conta',
      'Mantém todos os projetos e histórico',
      'Melhor custo por mês da plataforma',
    ],
    extraDays: 365,
    slotKey: 'bumpAcessoExtra',
  },
];

export function generateMentorReply(userMessage: string): string {
  const lower = userMessage.toLowerCase();

  if (lower.includes('preço') || lower.includes('preco') || lower.includes('cobrar') || lower.includes('valor')) {
    return [
      'Para precificar sem perder o cliente, use a régua de 3 níveis da aba Análise de Site:',
      '',
      '• Site Simples (R$ 200–500): página única enxuta, foco em WhatsApp e negócios menores (açaiteria, barbearia de bairro).',
      '• Site Médio (R$ 500–1.000): seções estratégicas, prova social, cardápio/serviços e SEO local (hamburgueria artesanal, estética).',
      '• Site Premium (R$ 1.000–2.500): identidade reforçada, copy consultiva, múltiplos CTAs ou PWA instalável (clínicas, advocacia, imobiliária).',
      '',
      'Dica prática: ancore primeiro o valor de perder clientes no Google, depois entregue 50% de entrada para iniciar e 50% na entrega.',
    ].join('\n');
  }

  if (lower.includes('abord') || lower.includes('whatsapp') || lower.includes('script') || lower.includes('prospec')) {
    return [
      'Evite mandar texto gigante na primeira mensagem. Use a sequência de 2 tempos:',
      '',
      '1) Pergunta curta de abertura: "Olá! Encontrei a [Empresa] buscando referências de [Nicho] em [Cidade]. Vocês atendem novos clientes pelo WhatsApp?"',
      '2) Assim que responderem, envie a prévia pronta: "Rascunhei uma versão mobile da [Empresa] para facilitar pedidos e passar mais autoridade. Posso mandar o link para você ver sem compromisso?"',
      '',
      'Quando o dono vê o nome e as cores do próprio negócio antes de comprar, a taxa de resposta dobra.',
    ].join('\n');
  }

  if (lower.includes('prompt') || lower.includes('ia') || lower.includes('estrutura')) {
    return [
      'Um prompt que gera resultados profissionais tem 4 pilares obrigatórios:',
      '',
      '1) Contexto e formato: especifique se é Landing Page ou App Mobile PWA e qual a conversão principal (ex: pedido no WhatsApp).',
      '2) Cores e contraste: informe hex principal, secundário e exija contraste legível (WCAG AA).',
      '3) Dados reais: nome da marca, cidade, endereço e telefone do cliente já no cabeçalho e rodapé.',
      '4) Seções objetivas: evite pedir "site bonito"; peça exatamente Hero, Serviços/Cardápio, Diferenciais, Depoimentos, FAQ e Contato.',
      '',
      'No Novo Projeto você já gera esse prompt completo pronto para copiar.',
    ].join('\n');
  }

  if (lower.includes('objeç') || lower.includes('objec') || lower.includes('caro') || lower.includes('depois')) {
    return [
      'Para a objeção "está caro", devolva mostrando retorno simples:',
      '',
      '"Entendo totalmente. Mas pensa comigo: se o novo site trouxer apenas 3 clientes extras no mês, ele já se paga logo nas primeiras semanas e continua trabalhando 24h por dia para vocês."',
      '',
      'Se ainda assim travar, ofereça uma versão enxuta (Site Simples) mantendo a opção de evoluir depois.',
    ].join('\n');
  }

  return [
    'Entendi seu ponto. Para acelerar seu resultado hoje, recomendo focar em uma ação direta:',
    '',
    '1) Escolha um nicho de retorno rápido (Açaiteria, Hamburgueria ou Barbearia).',
    '2) Gere 10 leads na etapa de Prospecção do Novo Projeto e exporte o CSV.',
    '3) Aborde os que ainda não têm site com o script de 5 blocos e ofereça ver a prévia sem compromisso.',
    '',
    'Se quiser, me diga qual nicho ou dúvida específica (precificação, abordagem, objeções ou prompts) quer destravar agora.',
  ].join('\n');
}
