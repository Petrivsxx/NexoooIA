import type { CaktoSale, LocalLead, Profile, WizardState } from '../types/nexo';

export interface PreSaleScriptBlock {
  number: string;
  title: string;
  content: string;
}

export interface DashboardKpis {
  paidRevenueCents: number;
  pendingRevenueCents: number;
  averageTicketCents: number;
  salesThisMonth: number;
}

export type LeadLike = Pick<LocalLead, 'phone' | 'website'> & Partial<LocalLead>;

const DAY_MS = 1000 * 60 * 60 * 24;

export function formatCurrencyBRL(cents: number): string {
  const amount = (Number.isFinite(cents) ? cents : 0) / 100;
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(amount);
}

export function getDaysRemaining(expiresAt?: string | number | Date | null): number {
  if (!expiresAt) return 0;
  const target = new Date(expiresAt).getTime();
  if (Number.isNaN(target)) return 0;

  const diffMs = target - Date.now();
  return Math.max(0, Math.ceil(diffMs / DAY_MS));
}

export function addDaysToExpiry(
  currentExpiry: string | number | Date | null | undefined,
  daysToAdd: number,
  now: Date = new Date(),
): string {
  const baseTime = currentExpiry ? new Date(currentExpiry).getTime() : now.getTime();
  const safeBase = Number.isNaN(baseTime) ? now.getTime() : Math.max(baseTime, now.getTime());
  return new Date(safeBase + daysToAdd * DAY_MS).toISOString();
}

export function isProfileExpired(
  profileOrExpiry?: Profile | string | number | Date | null,
  now: Date = new Date(),
): boolean {
  if (!profileOrExpiry) return true;

  if (typeof profileOrExpiry === 'object' && 'role' in profileOrExpiry) {
    if (profileOrExpiry.role === 'admin') return false;
    if (
      profileOrExpiry.subscription_status === 'canceled' ||
      profileOrExpiry.subscription_status === 'refunded' ||
      profileOrExpiry.subscription_status === 'chargeback' ||
      profileOrExpiry.subscription_status === 'expired'
    ) {
      return true;
    }
    if (!profileOrExpiry.expires_at) return true;
    const target = new Date(profileOrExpiry.expires_at).getTime();
    if (Number.isNaN(target)) return true;
    return target <= now.getTime();
  }

  const target = new Date(profileOrExpiry).getTime();
  if (Number.isNaN(target)) return true;
  return target <= now.getTime();
}

export function getLockReasonLabel(profile?: Profile | null): string {
  if (!profile) return 'Sessão bloqueada.';
  if (profile.role === 'admin') return '';

  switch (profile.subscription_status) {
    case 'expired':
      return 'Sua assinatura expirou. Renove para continuar usando o Nexo IA.';
    case 'canceled':
      return 'Sua assinatura foi cancelada.';
    case 'refunded':
      return 'O pagamento foi reembolsado e o acesso foi encerrado.';
    case 'chargeback':
      return 'O acesso foi suspenso por contestação de pagamento (chargeback).';
    case 'pending':
      return 'Seu pagamento está pendente de confirmação.';
    default:
      return 'Acesso bloqueado.';
  }
}

export function sanitizePhoneForWhatsApp(phone?: string): string {
  const digits = (phone ?? '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.length === 10 || digits.length === 11) {
    return `55${digits}`;
  }
  return digits;
}

export function isWhatsAppPhone(phone?: string): boolean {
  const digits = sanitizePhoneForWhatsApp(phone);
  if (!digits) return false;
  if (digits.startsWith('55')) {
    const local = digits.slice(2);
    return local.length === 11 && local[2] === '9';
  }
  return digits.length >= 10 && digits.length <= 15;
}

export function isInstagramUrl(website?: string): boolean {
  const value = (website ?? '').trim().toLowerCase();
  return value.includes('instagram.com') || value.includes('instagr.am');
}

export function hasOwnWebsite(website?: string): boolean {
  const value = (website ?? '').trim().toLowerCase();
  if (
    !value ||
    value === 'sem site' ||
    value === 'não informado' ||
    value === 'nao informado' ||
    isInstagramUrl(value) ||
    value.includes('wa.me') ||
    value.includes('api.whatsapp.com') ||
    value.includes('linktr.ee')
  ) {
    return false;
  }
  return true;
}

export function getLeadChannels(lead: LeadLike): string[] {
  const channels: string[] = [];

  if (isWhatsAppPhone(lead.phone)) {
    channels.push('WhatsApp');
  }

  if (isInstagramUrl(lead.website)) {
    channels.push('Instagram');
  }

  return channels;
}

export function isQualifiedLeadWithoutWebsite(lead: LeadLike): boolean {
  return !hasOwnWebsite(lead.website) && getLeadChannels(lead).length > 0;
}

export function calculateDashboardKpis(
  sales: CaktoSale[],
  now: Date = new Date(),
): DashboardKpis {
  const paidSales = sales.filter((sale) => sale.status === 'paid');
  const pendingSales = sales.filter((sale) => sale.status === 'pending');

  const paidRevenueCents = paidSales.reduce((acc, sale) => acc + (sale.amount_cents || 0), 0);
  const pendingRevenueCents = pendingSales.reduce(
    (acc, sale) => acc + (sale.amount_cents || 0),
    0,
  );
  const averageTicketCents =
    paidSales.length > 0 ? Math.round(paidRevenueCents / paidSales.length) : 0;

  const year = now.getUTCFullYear();
  const month = now.getUTCMonth();

  const salesThisMonth = sales.filter((sale) => {
    if (!sale.created_at) return false;
    const created = new Date(sale.created_at);
    if (Number.isNaN(created.getTime())) return false;
    return created.getUTCFullYear() === year && created.getUTCMonth() === month;
  }).length;

  return {
    paidRevenueCents,
    pendingRevenueCents,
    averageTicketCents,
    salesThisMonth,
  };
}

export function leadsToCsv(leads: LocalLead[]): string {
  const header = ['Nome', 'Telefone', 'Endereco', 'Site'];
  const rows = leads.map((lead) => [
    lead.name ?? '',
    lead.phone ?? '',
    lead.address ?? '',
    lead.website ?? '',
  ]);

  return [header, ...rows]
    .map((cols) =>
      cols.map((val) => `"${String(val).replace(/"/g, '""')}"`).join(';'),
    )
    .join('\n');
}

export function buildPreSaleScript(wizard: WizardState): PreSaleScriptBlock[] {
  const target = wizard.siteName.trim() || `${wizard.niche} em ${wizard.city}`;
  const nicheLower = wizard.niche.toLowerCase();
  const isApp = wizard.type === 'app';

  if (wizard.scriptLanguage === 'en-US') {
    return [
      {
        number: '01',
        title: 'Opening',
        content: `Hi! Is this the person in charge of ${target}?`,
      },
      {
        number: '02',
        title: 'Value proposition',
        content: `We build high-converting ${isApp ? 'apps' : 'websites'} tailored for ${nicheLower}.`,
      },
      {
        number: '03',
        title: 'Context',
        content: `I noticed ${target} in ${wizard.city} and mapped a focused conversion flow.`,
      },
      {
        number: '04',
        title: 'Benefits',
        content: `✅ Active lead capture\n✅ Authority and credibility\n✅ Direct WhatsApp integration`,
      },
      {
        number: '05',
        title: 'Next step',
        content: `I already prepared a project preview for you. Can I send it over?`,
      },
    ];
  }

  const solutionLabel = isApp
    ? 'aplicativos profissionais de alta conversão'
    : 'sites profissionais de alta conversão';
  const assetLabel = isApp ? 'aplicativo profissional (PWA)' : 'site profissional';

  return [
    {
      number: '01',
      title: 'Abertura',
      content: `Olá! Tudo bem? Falo com o responsável pela ${target}?`,
    },
    {
      number: '02',
      title: 'Apresentação',
      content: `Trabalho com a criação de ${solutionLabel} voltados para ${nicheLower}.`,
    },
    {
      number: '03',
      title: 'Observação local',
      content: `Pesquisando ${nicheLower} em ${wizard.city}, vi que a ${target} tem espaço para destacar ainda mais a operação.`,
    },
    {
      number: '04',
      title: 'Benefícios',
      content: `Com um ${assetLabel} na paleta ${wizard.primaryColor} / ${wizard.secondaryColor}, você ganha:\n✅ Captação ativa de novos clientes\n✅ Autoridade e credibilidade\n✅ Atendimento integrado ao WhatsApp`,
    },
    {
      number: '05',
      title: 'Chamada para ação',
      content: `Já deixei uma prévia do projeto pronta para a ${target}. Posso te enviar aqui?`,
    },
  ];
}

function getNicheDirection(niche: string): {
  typography: string;
  sections: string[];
  catalogLabel: string;
  interactionHint: string;
} {
  const n = niche.toLowerCase();

  if (n.includes('joal') || n.includes('ótica') || n.includes('otica') || n.includes('relógio')) {
    return {
      typography: 'Cormorant Garamond (display/títulos) + Plus Jakarta Sans (corpo)',
      sections: [
        'Hero editorial em tela cheia com peça em destaque e CTA direto',
        'Vitrine curada com filtros por categoria e modal de detalhes',
        'Bastidores de cravação/acabamento e certificação de autenticidade',
        'Atendimento privativo e solicitação de orçamento via WhatsApp',
      ],
      catalogLabel: 'Coleção & Peças',
      interactionHint: 'inspeção de acabamento com zoom suave e seletor de banho/material',
    };
  }

  if (
    n.includes('hamburg') ||
    n.includes('pizza') ||
    n.includes('açaí') ||
    n.includes('acai') ||
    n.includes('café') ||
    n.includes('restaurante') ||
    n.includes('delivery')
  ) {
    return {
      typography: 'Fraunces ou Syne (títulos) + DM Sans (corpo)',
      sections: [
        'Hero de alto apetite com horário de funcionamento e pedido rápido',
        'Cardápio interativo por abas com montagem de pedido e cálculo simples',
        'Destaques da casa, combos e prova social local verificável',
        'Localização, retirada/entrega e envio do pedido formatado no WhatsApp',
      ],
      catalogLabel: 'Cardápio Interativo',
      interactionHint: 'adição rápida ao carrinho lateral com resumo pronto para WhatsApp',
    };
  }

  if (
    n.includes('clínica') ||
    n.includes('clinica') ||
    n.includes('odont') ||
    n.includes('advoc') ||
    n.includes('contab') ||
    n.includes('imobil') ||
    n.includes('engenh')
  ) {
    return {
      typography: 'Instrument Serif ou Plus Jakarta Sans (títulos) + Inter (corpo)',
      sections: [
        'Hero sóbrio com proposta de valor objetiva e agendamento',
        'Especialidades/áreas de atuação com escopo claro e sem promessas irreais',
        'Metodologia de atendimento, corpo técnico/estrutura e FAQ técnico',
        'Canal direto de triagem/agendamento com validação de formulário',
      ],
      catalogLabel: 'Especialidades & Soluções',
      interactionHint: 'filtro por necessidade e pré-preenchimento de motivo no contato',
    };
  }

  return {
    typography: 'Space Grotesk ou Outfit (títulos) + Inter (corpo)',
    sections: [
      'Hero assimétrico com headline direta, prova de contexto local e CTA único',
      'Catálogo/serviços filtráveis com comparativo objetivo de entregáveis',
      'Processo em 3 etapas, diferenciais operacionais e FAQ sem enrolação',
      'Bloco de conversão com formulário validado e integração condicional ao WhatsApp',
    ],
    catalogLabel: 'Catálogo & Serviços',
    interactionHint: 'seleção de item que monta automaticamente a mensagem de orçamento',
  };
}

export function buildProjectPrompt(wizard: WizardState): string {
  const brandName = wizard.siteName.trim() || `${wizard.niche} ${wizard.city}`;
  const location = [wizard.city, wizard.state, wizard.country].filter(Boolean).join(', ');
  const digits = sanitizePhoneForWhatsApp(wizard.phone);
  const direction = getNicheDirection(wizard.niche);

  const isApp = wizard.type === 'app';
  const formatSpec = isApp
    ? 'Aplicativo web mobile-first (PWA) com bottom navigation no mobile, drawer/rail no desktop, estado persistente em localStorage e manifest/meta tags prontos.'
    : 'Landing page comercial de alta conversão com arquitetura editorial em ritmo alternado (nunca repetir 3 cards idênticos em sequência).';

  const contactRule = digits
    ? [
        `- Telefone informado: ${wizard.phone} (normalizado para wa.me/${digits}).`,
        `- Todos os CTAs de fechamento devem abrir https://wa.me/${digits}?text=<mensagem_codificada> em nova aba (rel="noopener noreferrer"), incluindo o resumo do item selecionado no catálogo.`,
        `- O formulário de contato deve validar campos e permitir envio direto para o WhatsApp normalizado.`,
      ].join('\n')
    : [
        '- Telefone NÃO informado: PROIBIDO criar links wa.me, botões falsos de WhatsApp ou números inventados.',
        '- Use formulário de captura com validação local, feedback de confirmação e opção de copiar briefing.',
      ].join('\n');

  const websiteRule = wizard.currentWebsite?.trim()
    ? `- Site atual informado (${wizard.currentWebsite.trim()}): trate como redesign/upgrade — preserve reconhecimento de marca, elimine gargalos de UX e eleve hierarquia visual.`
    : '- Projeto novo (sem site prévio): estruture aquisição orgânica local e conversão imediata.';

  const addressRule = wizard.address?.trim()
    ? `- Endereço confirmado: ${wizard.address.trim()} (exibir com botão copiar e link de mapa apenas se válido).`
    : '- Endereço NÃO informado: omita bloco de endereço e mapa; não invente rua, CEP ou bairro.';

  const lang = wizard.scriptLanguage || 'pt-BR';

  return [
    'Atue como Principal Frontend Engineer e Diretor de Design. Implemente o código completo em UMA entrega funcional, sem placeholders ("lorem ipsum", TODOs, links "#" vazios ou métricas/depoimentos/preços inventados).',
    '',
    '## 1. Especificação do Projeto',
    `- Marca: ${brandName}`,
    `- Nicho: ${wizard.niche}`,
    `- Formato: ${formatSpec}`,
    `- Região alvo: ${location || 'Brasil'}`,
    `- Idioma da interface e copy: ${lang}`,
    websiteRule,
    '',
    '## 2. Sistema Visual & Tokens (Sem Contradições)',
    `- Cor primária (accent/CTA): ${wizard.primaryColor}`,
    `- Cor secundária (superfície/base): ${wizard.secondaryColor}`,
    '- Declare variáveis CSS em :root / tokens semânticos e aplique-as de forma consistente; garanta contraste AA/AAA em textos e botões (nunca sacrifique legibilidade por estética).',
    `- Tipografia: ${direction.typography} (carregue via Google Fonts com fallback do sistema).`,
    '- Espaçamento: ritmo vertical amplo, container limpo, zero rolagem horizontal em 360px, 768px e 1440px.',
    '',
    '## 3. Arquitetura de Seções & Funcionalidades Obrigatórias',
    ...direction.sections.map((s, i) => `${i + 1}. ${s}`),
    `- Módulo "${direction.catalogLabel}": busca/filtro funcional, estados vazios tratados e ${direction.interactionHint}.`,
    '- Animações: Framer Motion com viewport={{ once: true, amount: "some" }} e respeito estrito a prefers-reduced-motion.',
    '',
    '## 4. Regras de Mídia (Anti-Quebra)',
    '- Nunca invente URLs soltas do Unsplash nem use search endpoints como fonte de <img>.',
    '- Centralize as mídias em um array tipado de assets com aspect-ratio fixo, alt descritivo do nicho, loading="lazy" (exceto hero) e fallback visual elegante caso a imagem falhe.',
    '',
    '## 5. Contato, Conversão & Anti-Alucinação',
    contactRule,
    addressRule,
    '- Proibido inventar avaliações com estrelas, selos de prêmio, números de clientes ou prazos não fornecidos.',
    '',
    '## 6. SEO, Acessibilidade & Critério de Aceite',
    '- Exatamente um <h1>, <title> <= 60 chars, meta description <= 160 chars, Open Graph e JSON-LD (LocalBusiness / Organization conforme o caso).',
    '- Navegação por teclado, foco visível, aria-labels em controles iconográficos e contraste verificado.',
    '- Antes de concluir, revise o próprio código para remover imports mortos, overflow mobile e seções genéricas.',
  ].join('\n');
}