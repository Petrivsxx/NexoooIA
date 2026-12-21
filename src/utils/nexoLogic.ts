import type { CaktoSale, LocalLead, Profile, WizardState } from '../types/nexo';

export const AI_STUDIO_APPS_URL =
  'https://aistudio.google.com/apps?utm_source=organic&utm_campaign=&utm_medium=&utm_content=&utm_term=';

/**
 * Computes whether a profile is currently expired/blocked from the workspace.
 * Admins are never locked out by subscription expiration.
 */
export function isProfileExpired(profile: Profile | null, now: Date = new Date()): boolean {
  if (!profile) return true;
  if (profile.role === 'admin') return false;
  if (profile.subscription_status !== 'active') return true;
  if (!profile.expires_at) return true;
  const expiry = new Date(profile.expires_at);
  if (Number.isNaN(expiry.getTime())) return true;
  return expiry.getTime() <= now.getTime();
}

/**
 * Adds subscription days on top of the greater of (currentExpiresAt, now).
 * Matches the Cakto webhook renewal/order-bump stacking logic.
 */
export function addDaysToExpiry(
  currentExpiresAt: string | null,
  daysToAdd: number,
  now: Date = new Date(),
): string {
  const safeDays = Math.max(0, Math.floor(daysToAdd));
  const baseDate = (() => {
    if (!currentExpiresAt) return new Date(now.getTime());
    const parsed = new Date(currentExpiresAt);
    if (Number.isNaN(parsed.getTime())) return new Date(now.getTime());
    return parsed.getTime() > now.getTime() ? parsed : new Date(now.getTime());
  })();
  baseDate.setUTCDate(baseDate.getUTCDate() + safeDays);
  return baseDate.toISOString();
}

export function getDaysRemaining(expiresAt: string | null, now: Date = new Date()): number {
  if (!expiresAt) return 0;
  const expiry = new Date(expiresAt);
  if (Number.isNaN(expiry.getTime())) return 0;
  const diffMs = expiry.getTime() - now.getTime();
  return diffMs <= 0 ? 0 : Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}

export function getLockReasonLabel(profile: Profile): string {
  switch (profile.subscription_status) {
    case 'refunded':
      return 'Pagamento estornado na Cakto';
    case 'chargeback':
      return 'Contestaçao / chargeback registrado';
    case 'canceled':
      return 'Assinatura cancelada';
    case 'pending':
      return 'Pagamento pendente de confirmação';
    case 'expired':
      return 'Período de acesso expirado';
    default:
      return profile.expires_at
        ? 'Vigência da assinatura encerrada'
        : 'Nenhuma data de validade ativa vinculada';
  }
}

export function formatCurrencyBRL(cents: number): string {
  return (cents / 100).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}

export interface DashboardKpis {
  paidRevenueCents: number;
  pendingRevenueCents: number;
  averageTicketCents: number;
  salesThisMonth: number;
}

export function calculateDashboardKpis(
  sales: CaktoSale[],
  referenceDate: Date = new Date(),
): DashboardKpis {
  const paidSales = sales.filter((s) => s.status === 'paid');
  const pendingSales = sales.filter((s) => s.status === 'pending');

  const paidRevenueCents = paidSales.reduce((acc, s) => acc + s.amount_cents, 0);
  const pendingRevenueCents = pendingSales.reduce((acc, s) => acc + s.amount_cents, 0);
  const averageTicketCents =
    paidSales.length > 0 ? Math.round(paidRevenueCents / paidSales.length) : 0;

  const currentYear = referenceDate.getFullYear();
  const currentMonth = referenceDate.getMonth();
  const salesThisMonth = paidSales.filter((s) => {
    const dt = new Date(s.created_at);
    return dt.getFullYear() === currentYear && dt.getMonth() === currentMonth;
  }).length;

  return {
    paidRevenueCents,
    pendingRevenueCents,
    averageTicketCents,
    salesThisMonth,
  };
}

const SOCIAL_OR_BIO_HOSTS = [
  'instagram.com',
  'instagr.am',
  'wa.me',
  'api.whatsapp.com',
  'whatsapp.com',
  'chat.whatsapp.com',
  'linktr.ee',
  'beacons.ai',
  'bio.site',
  'campsite.bio',
  'msha.ke',
  'taplink.cc',
  'facebook.com',
  'fb.com',
];

function extractHost(url: string): string {
  const raw = url.trim().toLowerCase();
  if (!raw) return '';
  try {
    const parsed = new URL(raw.startsWith('http') ? raw : `https://${raw}`);
    return parsed.hostname.replace(/^www\./, '');
  } catch {
    return raw.replace(/^https?:\/\//, '').replace(/^www\./, '').split('/')[0] ?? '';
  }
}

export function isInstagramUrl(url: string): boolean {
  const host = extractHost(url);
  return host === 'instagram.com' || host.endsWith('.instagram.com') || host === 'instagr.am';
}

export function isWhatsAppUrl(url: string): boolean {
  const host = extractHost(url);
  return (
    host === 'wa.me' ||
    host === 'api.whatsapp.com' ||
    host === 'whatsapp.com' ||
    host.endsWith('.whatsapp.com')
  );
}

/**
 * Returns true only when the URL points to a standalone website (not Instagram,
 * WhatsApp, Facebook, or link-in-bio pages).
 */
export function hasOwnWebsite(url: string): boolean {
  const host = extractHost(url);
  if (!host) return false;
  return !SOCIAL_OR_BIO_HOSTS.some((social) => host === social || host.endsWith(`.${social}`));
}

/**
 * Returns true when the phone number matches a Brazilian mobile/WhatsApp pattern
 * (DDD + 9 + 8 digits, with or without +55), or a valid international mobile number.
 */
export function isWhatsAppPhone(phone: string): boolean {
  const digits = phone.replace(/\D/g, '');
  if (!digits) return false;
  // Brazil with DDI 55: 55 + 2-digit DDD + 9 + 8 digits = 13 digits
  if (digits.startsWith('55') && digits.length === 13 && digits[4] === '9') return true;
  // Brazil local mobile: 2-digit DDD + 9 + 8 digits = 11 digits
  if (digits.length === 11 && digits[2] === '9') return true;
  // Fallback for non-BR international phones returned from PT/US searches
  if (!digits.startsWith('55') && (digits.startsWith('3519') || digits.startsWith('1'))) {
    return digits.length >= 11;
  }
  return false;
}

export function getLeadChannels(lead: Pick<LocalLead, 'phone' | 'website'>): {
  hasWebsite: boolean;
  hasInstagram: boolean;
  hasWhatsApp: boolean;
  instagramUrl: string;
  whatsappUrl: string;
} {
  const hasWebsite = hasOwnWebsite(lead.website);
  const hasInstagram = isInstagramUrl(lead.website);
  const whatsappLink = isWhatsAppUrl(lead.website);
  const mobilePhone = isWhatsAppPhone(lead.phone);
  const hasWhatsApp = whatsappLink || mobilePhone;

  const instagramUrl = hasInstagram
    ? lead.website.startsWith('http')
      ? lead.website
      : `https://${lead.website}`
    : '';
  const whatsappUrl = whatsappLink
    ? lead.website.startsWith('http')
      ? lead.website
      : `https://${lead.website}`
    : mobilePhone
      ? `https://wa.me/${sanitizePhoneForWhatsApp(lead.phone)}`
      : '';

  return {
    hasWebsite,
    hasInstagram,
    hasWhatsApp,
    instagramUrl,
    whatsappUrl,
  };
}

/**
 * Strict qualification filter: keeps ONLY businesses with NO standalone website
 * AND at least one direct channel (WhatsApp or Instagram).
 */
export function isQualifiedLeadWithoutWebsite(lead: Pick<LocalLead, 'phone' | 'website'>): boolean {
  const { hasWebsite, hasInstagram, hasWhatsApp } = getLeadChannels(lead);
  return !hasWebsite && (hasInstagram || hasWhatsApp);
}

export function leadsToCsv(leads: LocalLead[]): string {
  const header = [
    'Nome',
    'Categoria',
    'Endereço',
    'Telefone',
    'WhatsApp',
    'Instagram',
    'Avaliação',
    'Total Avaliações',
    'Google Maps',
  ];
  const escape = (val: string | number | undefined) =>
    `"${String(val ?? '').replace(/"/g, '""')}"`;
  const rows = leads.map((lead) => {
    const channels = getLeadChannels(lead);
    return [
      lead.name,
      lead.category,
      lead.address,
      lead.phone,
      channels.whatsappUrl,
      channels.instagramUrl,
      lead.rating,
      lead.userRatingCount ?? '',
      lead.googleMapsUri ?? '',
    ]
      .map(escape)
      .join(',');
  });
  return [header.map(escape).join(','), ...rows].join('\n');
}

export function buildProjectPrompt(wizard: WizardState): string {
  const formatLabel =
    wizard.type === 'app'
      ? 'Aplicativo Mobile PWA instalável (mobile-first, barra de navegação inferior, foco em conversão rápida)'
      : 'Landing Page profissional de alta conversão (desktop + mobile responsiva)';

  const currentSiteNote = wizard.currentWebsite.trim()
    ? `Site atual do cliente para referência de contexto e melhoria: ${wizard.currentWebsite.trim()}`
    : 'O cliente ainda não possui um site otimizado para conversão — crie toda a estrutura comercial do zero.';

  const locationLine = [wizard.city, wizard.state, wizard.country].filter(Boolean).join(', ');

  return [
    `Atue como um engenheiro full-stack e designer de produto sênior.`,
    `Crie um projeto completo para "${wizard.siteName.trim() || `Negócio de ${wizard.niche}`}".`,
    ``,
    `1. FORMATO E OBJETIVO`,
    `- Tipo: ${formatLabel}`,
    `- Nicho: ${wizard.niche || 'Comércio Local'}`,
    `- Região de atuação: ${locationLine || 'Brasil'}`,
    `- ${currentSiteNote}`,
    ``,
    `2. IDENTIDADE VISUAL`,
    `- Cor principal: ${wizard.primaryColor}`,
    `- Cor secundária: ${wizard.secondaryColor}`,
    `- Aplique contraste WCAG AA em todos os botões, títulos e seções.`,
    `- Design limpo, tipografia moderna, bordas sutis, transições suaves e zero poluição visual.`,
    ``,
    `3. INFORMAÇÕES REAIS DO CLIENTE`,
    `- Nome da marca: ${wizard.siteName.trim() || wizard.niche}`,
    `- Endereço: ${wizard.address.trim() || locationLine || 'A definir'}`,
    `- Telefone / WhatsApp: ${wizard.phone.trim() || '(00) 00000-0000'}`,
    `- Integre botões de ação direta para WhatsApp (wa.me) com mensagem pré-preenchida.`,
    ``,
    `4. ESTRUTURA OBRIGATÓRIA`,
    wizard.type === 'app'
      ? `- Tela inicial com destaque da oferta principal e CTA de pedido/agendamento\n- Catálogo ou lista de serviços com filtros rápidos e detalhes\n- Carrinho ou resumo de agendamento pronto para finalizar no WhatsApp\n- Aba de contato com endereço, horário de funcionamento e mapa\n- Manifest PWA e responsividade pensada para polegar`
      : `- Barra de navegação fixa e limpa com CTA principal\n- Hero de impacto com proposta de valor clara e prova social\n- Seção de serviços/cardápio/diferenciais organizados em grade equilibrada\n- Depoimentos reais/estruturados e seção de dúvidas frequentes (FAQ)\n- Bloco final de conversão com endereço, telefone, horário e botão do WhatsApp`,
    ``,
    `5. REQUISITOS TÉCNICOS`,
    `- React + TypeScript + Tailwind CSS.`,
    `- Código modular, responsivo (390px a 1440px), sem erros de console.`,
    `- Textos 100% em português do Brasil, persuasivos e naturais para o nicho de ${wizard.niche}.`,
  ].join('\n');
}

export interface PreSaleScriptBlock {
  number: string;
  title: string;
  content: string;
}

export function buildPreSaleScript(wizard: WizardState): PreSaleScriptBlock[] {
  const brand = wizard.siteName.trim() || `sua empresa`;
  const niche = wizard.niche.trim() ? wizard.niche.trim().toLowerCase() : 'seu segmento';
  const city = wizard.city.trim() || 'sua região';
  const isApp = wizard.type === 'app';

  if (wizard.scriptLanguage === 'en-US') {
    const solutionPlural = isApp ? 'professional apps' : 'professional websites';
    const solutionSingular = isApp ? 'professional app (PWA)' : 'professional website';
    return [
      {
        number: '01',
        title: 'Opening',
        content: `Hello! How are you? Am I speaking with the person in charge at ${brand}?`,
      },
      {
        number: '02',
        title: 'Introduction',
        content: `My name is [Your Name] and I build high-converting ${solutionPlural} for ${niche} businesses here in ${city}.`,
      },
      {
        number: '03',
        title: 'Diagnosis',
        content: `I took a quick look at ${brand}'s digital presence and spotted key gaps that are causing the business to lose clients to competitors every single day.`,
      },
      {
        number: '04',
        title: 'Value proposition',
        content: `I prepared an exclusive ${solutionSingular} proposal tailored specifically for ${brand}, focused on three clear deliverables:\n\n✅ Active acquisition of new clients through Google and social media\n✅ Authority and credibility that justify a higher ticket\n✅ 24/7 WhatsApp-integrated service so you never lose a lead`,
      },
      {
        number: '05',
        title: 'Closing',
        content: `I already have a live preview of the project ready for you to see. Can I send it over right now so we can schedule a quick chat?`,
      },
    ];
  }

  if (wizard.scriptLanguage === 'es-ES') {
    const solutionPlural = isApp ? 'aplicaciones profesionales' : 'sitios web profesionales';
    const solutionSingular = isApp ? 'aplicación profesional (PWA)' : 'sitio web profesional';
    return [
      {
        number: '01',
        title: 'Apertura',
        content: `¡Hola! ¿Todo bien? ¿Hablo con el responsable de ${brand}?`,
      },
      {
        number: '02',
        title: 'Presentación',
        content: `Me llamo [Tu Nombre] y trabajo creando ${solutionPlural} de alta conversión para empresas del segmento de ${niche} aquí en ${city}.`,
      },
      {
        number: '03',
        title: 'Diagnóstico',
        content: `Analicé rápidamente la presencia digital de ${brand} e identifiqué puntos importantes que están haciendo que la empresa pierda clientes todos los días frente a la competencia.`,
      },
      {
        number: '04',
        title: 'Propuesta de valor',
        content: `Preparé una propuesta exclusiva de ${solutionSingular} pensada específicamente para ${brand}, con foco en tres entregas claras:\n\n✅ Captación activa de nuevos clientes por Google y redes sociales\n✅ Autoridad y credibilidad que justifican un ticket más alto\n✅ Atención integrada a WhatsApp, 24h al día, sin perder ningún lead`,
      },
      {
        number: '05',
        title: 'Cierre',
        content: `Ya dejé una vista previa del proyecto lista para que la veas. ¿Te la puedo enviar ahora mismo para agendar una conversación?`,
      },
    ];
  }

  const solutionPlural = isApp ? 'aplicativos profissionais' : 'sites profissionais';
  const solutionSingular = isApp ? 'aplicativo profissional (PWA)' : 'site profissional';

  return [
    {
      number: '01',
      title: 'Abertura',
      content: `Olá! Tudo bem? Falo com o responsável pela ${brand}?`,
    },
    {
      number: '02',
      title: 'Apresentação',
      content: `Meu nome é [Seu Nome] e trabalho criando ${solutionPlural} de alta conversão para empresas do segmento de ${niche} aqui em ${city}.`,
    },
    {
      number: '03',
      title: 'Diagnóstico',
      content: `Analisei rapidamente a presença digital da ${brand} e identifiquei pontos importantes que estão fazendo a empresa perder clientes todos os dias para a concorrência.`,
    },
    {
      number: '04',
      title: 'Proposta de valor',
      content: `Preparei uma proposta exclusiva de ${solutionSingular} pensada especificamente para a ${brand}, com foco em três entregas claras:\n\n✅ Captação ativa de novos clientes pelo Google e redes sociais\n✅ Autoridade e credibilidade que justificam um ticket maior\n✅ Atendimento integrado ao WhatsApp, 24h por dia, sem perder lead`,
    },
    {
      number: '05',
      title: 'Fechamento',
      content: `Já deixei uma prévia do projeto pronta para você visualizar. Posso te enviar agora mesmo para agendar uma conversa?`,
    },
  ];
}

export function sanitizePhoneForWhatsApp(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.length >= 12) return digits;
  return `55${digits}`;
}
