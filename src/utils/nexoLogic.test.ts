import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addDaysToExpiry,
  buildPreSaleScript,
  buildProjectPrompt,
  calculateDashboardKpis,
  hasOwnWebsite,
  isInstagramUrl,
  isProfileExpired,
  isQualifiedLeadWithoutWebsite,
  isWhatsAppPhone,
  leadsToCsv,
  sanitizePhoneForWhatsApp,
} from './nexoLogic';
import type { CaktoSale, Profile } from '../types/nexo';

test('isProfileExpired blocks expired/canceled/refunded members and never blocks admins', () => {
  const now = new Date('2026-12-21T12:00:00.000Z');

  const admin: Profile = {
    id: 'a1',
    email: 'admin@nexoia.com.br',
    full_name: 'Admin',
    role: 'admin',
    plan_name: 'Admin',
    subscription_status: 'expired',
    expires_at: '2020-01-01T00:00:00.000Z',
    created_at: '2025-01-01T00:00:00.000Z',
  };
  assert.equal(isProfileExpired(admin, now), false);

  const activeMember: Profile = {
    ...admin,
    id: 'm1',
    role: 'member',
    subscription_status: 'active',
    expires_at: '2027-01-20T00:00:00.000Z',
  };
  assert.equal(isProfileExpired(activeMember, now), false);

  const expiredMember: Profile = {
    ...activeMember,
    expires_at: '2026-12-20T00:00:00.000Z',
  };
  assert.equal(isProfileExpired(expiredMember, now), true);

  const refundedMember: Profile = {
    ...activeMember,
    subscription_status: 'refunded',
  };
  assert.equal(isProfileExpired(refundedMember, now), true);
});

test('addDaysToExpiry stacks extra days on top of future expiry or now', () => {
  const now = new Date('2026-12-21T12:00:00.000Z');

  // When current expiry is in the past, base is now
  const fromPast = addDaysToExpiry('2026-11-01T00:00:00.000Z', 30, now);
  assert.equal(fromPast, '2027-01-20T12:00:00.000Z');

  // When current expiry is in the future, stack on top of current expiry
  const fromFuture = addDaysToExpiry('2027-01-20T12:00:00.000Z', 365, now);
  assert.equal(fromFuture, '2028-01-20T12:00:00.000Z');
});

test('calculateDashboardKpis accurately computes paid, pending, average ticket, and month count', () => {
  const now = new Date('2026-12-21T12:00:00.000Z');
  const sampleSales: CaktoSale[] = [
    {
      id: '1',
      order_id: 'O1',
      event_type: 'purchase_approved',
      customer_email: 'a@test.com',
      customer_name: 'A',
      product_id: 'nexo_anual',
      product_name: 'Anual',
      amount_cents: 24000,
      status: 'paid',
      days_added: 365,
      created_at: '2026-12-10T10:00:00.000Z',
    },
    {
      id: '2',
      order_id: 'O2',
      event_type: 'purchase_approved',
      customer_email: 'b@test.com',
      customer_name: 'B',
      product_id: 'nexo_mensal',
      product_name: 'Mensal',
      amount_cents: 16000,
      status: 'paid',
      days_added: 30,
      created_at: '2026-11-10T10:00:00.000Z',
    },
    {
      id: '3',
      order_id: 'O3',
      event_type: 'pix_generated',
      customer_email: 'c@test.com',
      customer_name: 'C',
      product_id: 'nexo_anual',
      product_name: 'Anual',
      amount_cents: 24000,
      status: 'pending',
      days_added: 0,
      created_at: '2026-12-20T10:00:00.000Z',
    },
  ];

  const kpis = calculateDashboardKpis(sampleSales, now);
  assert.equal(kpis.paidRevenueCents, 40000);
  assert.equal(kpis.pendingRevenueCents, 24000);
  assert.equal(kpis.averageTicketCents, 20000);
  assert.equal(kpis.salesThisMonth, 1);
});

test('leadsToCsv escapes quotes and includes header row', () => {
  const csv = leadsToCsv([
    {
      id: '1',
      name: 'Barbearia "Elite"',
      category: 'Barbearia',
      address: 'Rua A, 10',
      phone: '(11) 99999-0000',
      website: '',
      rating: '4.9',
    },
  ]);
  const lines = csv.split('\n');
  assert.equal(lines.length, 2);
  assert.ok(lines[1].includes('"Barbearia ""Elite"""'));
});

test('buildPreSaleScript returns 5 numbered blocks in the requested style for site and app', () => {
  const baseWizard = {
    type: 'site' as const,
    niche: 'Design de Sobrancelhas',
    country: 'Brasil',
    state: 'São Paulo',
    city: 'Campinas',
    mapsMode: true,
    selectedLeadId: null,
    siteName: 'Studio Bela',
    primaryColor: '#6D28D9',
    secondaryColor: '#10B981',
    address: 'Av. Brasil, 100',
    phone: '(19) 98888-1111',
    currentWebsite: '',
    scriptLanguage: 'pt-BR' as const,
  };

  const ptSite = buildPreSaleScript(baseWizard);
  assert.equal(ptSite.length, 5);
  assert.equal(ptSite[0].number, '01');
  assert.equal(ptSite[0].content, 'Olá! Tudo bem? Falo com o responsável pela Studio Bela?');
  assert.ok(ptSite[1].content.includes('sites profissionais de alta conversão'));
  assert.ok(ptSite[1].content.includes('design de sobrancelhas'));
  assert.ok(ptSite[3].content.includes('✅ Captação ativa de novos clientes'));
  assert.ok(ptSite[3].content.includes('✅ Autoridade e credibilidade'));
  assert.ok(ptSite[3].content.includes('✅ Atendimento integrado ao WhatsApp'));
  assert.ok(ptSite[4].content.includes('Já deixei uma prévia do projeto pronta'));

  const ptApp = buildPreSaleScript({ ...baseWizard, type: 'app' });
  assert.ok(ptApp[1].content.includes('aplicativos profissionais de alta conversão'));
  assert.ok(ptApp[3].content.includes('aplicativo profissional (PWA)'));

  const en = buildPreSaleScript({ ...baseWizard, scriptLanguage: 'en-US' });
  assert.equal(en[0].title, 'Opening');

  const prompt = buildProjectPrompt(baseWizard);
  assert.ok(prompt.includes('Studio Bela'));
  assert.ok(prompt.includes('#6D28D9'));
});

test('sanitizePhoneForWhatsApp adds Brazil DDI when missing', () => {
  assert.equal(sanitizePhoneForWhatsApp('(11) 98765-4321'), '5511987654321');
  assert.equal(sanitizePhoneForWhatsApp('+55 21 98888-1111'), '5521988881111');
  assert.equal(sanitizePhoneForWhatsApp(''), '');
});

test('isQualifiedLeadWithoutWebsite keeps only businesses without standalone site and with WhatsApp or Instagram', () => {
  assert.equal(hasOwnWebsite('https://minhaempresa.com.br'), true);
  assert.equal(hasOwnWebsite('https://www.instagram.com/studiobela/'), false);
  assert.equal(hasOwnWebsite('https://wa.me/5511999998888'), false);
  assert.equal(hasOwnWebsite('https://linktr.ee/studiobela'), false);
  assert.equal(isInstagramUrl('https://www.instagram.com/studiobela/'), true);
  assert.equal(isWhatsAppPhone('(11) 99999-8888'), true);
  assert.equal(isWhatsAppPhone('(11) 3333-4444'), false);

  // Own website -> EXCLUDED
  assert.equal(
    isQualifiedLeadWithoutWebsite({
      phone: '(11) 99999-8888',
      website: 'https://studiobela.com.br',
    }),
    false,
  );
  // No website + WhatsApp mobile -> INCLUDED
  assert.equal(
    isQualifiedLeadWithoutWebsite({ phone: '(11) 99999-8888', website: '' }),
    true,
  );
  // Only Instagram URL (even without phone) -> INCLUDED
  assert.equal(
    isQualifiedLeadWithoutWebsite({
      phone: '',
      website: 'https://instagram.com/studiobela',
    }),
    true,
  );
  // No website + only landline (no Instagram/WhatsApp) -> EXCLUDED
  assert.equal(
    isQualifiedLeadWithoutWebsite({ phone: '(11) 3333-4444', website: '' }),
    false,
  );
  // No website + no contact -> EXCLUDED
  assert.equal(isQualifiedLeadWithoutWebsite({ phone: '', website: '' }), false);
});
