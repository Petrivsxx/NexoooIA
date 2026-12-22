import React, { useMemo, useState } from 'react';
import {
  TrendingUp,
  Clock,
  Receipt,
  Calendar,
  Search,
  FlaskConical,
  Radio,
  RefreshCw,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { isDemoSimulatorEnabled } from '../lib/supabase';
import { formatCurrencyBRL } from '../utils/nexoLogic';
import { useCaktoTransactions, type CaktoTransaction } from '../hooks/useCaktoTransactions';
import { DemoBuyerSimulator } from './DemoBuyerSimulator';
import { SpotlightCard } from './SpotlightCard';

const HOURS = Array.from({ length: 14 }, (_, i) => i + 8); // 08 -> 21

function formatPlanLabel(plan: string): string {
  if (plan === 'monthly') return 'Plano Mensal';
  if (plan === 'annual') return 'Plano Anual';
  return plan || 'Assinatura Cakto';
}

function getDaysAdded(tx: CaktoTransaction): number {
  if (tx.status !== 'paid' && tx.status !== 'renewed') return 0;
  if (tx.plan === 'annual') return 365;
  if (tx.plan === 'monthly') return 30;
  return 0;
}

export const DashboardAdmin: React.FC = () => {
  const { isDemoMode } = useAuth();
  const { transactions, loading, error, refresh, metrics } = useCaktoTransactions();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'paid' | 'pending' | 'refunded'>('all');
  const [showSimulator, setShowSimulator] = useState(false);

  const now = new Date();
  const currentHour = now.getHours();
  const greeting =
    currentHour < 12 ? 'Bom dia' : currentHour < 18 ? 'Boa tarde' : 'Boa noite';

  const dateLabel = now
    .toLocaleDateString('pt-BR', {
      weekday: 'long',
      day: '2-digit',
      month: 'long',
    })
    .toUpperCase();

  const paidTransactions = useMemo(
    () => transactions.filter((t) => t.status === 'paid' || t.status === 'renewed'),
    [transactions],
  );

  const todaySales = useMemo(() => {
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    return paidTransactions.filter((t) => {
      const refDate = t.paid_at ?? t.created_at;
      return new Date(refDate).getTime() >= startOfDay;
    });
  }, [paidTransactions, now.getFullYear(), now.getMonth(), now.getDate()]);

  const hourlyTotals = useMemo(() => {
    const map = new Map<number, number>();
    HOURS.forEach((h) => map.set(h, 0));
    todaySales.forEach((t) => {
      const refDate = t.paid_at ?? t.created_at;
      const h = new Date(refDate).getHours();
      if (map.has(h)) {
        map.set(h, (map.get(h) ?? 0) + (t.amount_cents || 0));
      }
    });
    return map;
  }, [todaySales]);

  const maxHourCents = Math.max(1, ...Array.from(hourlyTotals.values()));

  const filteredSales = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return transactions.filter((t) => {
      if (statusFilter !== 'all') {
        if (statusFilter === 'refunded') {
          if (!['refunded', 'chargeback', 'canceled'].includes(t.status)) return false;
        } else if (statusFilter === 'paid') {
          if (!['paid', 'renewed'].includes(t.status)) return false;
        } else if (t.status !== statusFilter) {
          return false;
        }
      }
      if (!q) return true;
      return (
        t.buyer_email.toLowerCase().includes(q) ||
        t.cakto_order_id.toLowerCase().includes(q) ||
        t.event_type.toLowerCase().includes(q) ||
        t.plan.toLowerCase().includes(q)
      );
    });
  }, [transactions, searchQuery, statusFilter]);

  return (
    <div className="space-y-6">
      {/* Greeting header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-2 border-b border-white/[0.06]">
        <div className="pb-3">
          <p className="text-[11px] tracking-[0.14em] text-zinc-500 font-medium mb-1">
            {dateLabel}
          </p>
          <h1 className="text-3xl font-display font-bold tracking-tight text-white">
            {greeting}
          </h1>
          <p className="text-xs text-zinc-500 mt-1">
            {isDemoMode
              ? 'Sincronizado com Supabase (cakto_transactions) + modo demo ativo'
              : 'Sincronizado em tempo real com a Cakto via Supabase'}
          </p>
        </div>

        <div className="mb-3 flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => void refresh()}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-white/[0.12] bg-[#0B0B0E] text-xs font-medium text-zinc-200 hover:bg-white/[0.06] hover:border-white/25 transition-colors whitespace-nowrap"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Atualizar
          </button>

          {isDemoSimulatorEnabled && (
            <button
              type="button"
              onClick={() => setShowSimulator((prev) => !prev)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-white/[0.12] bg-[#0B0B0E] text-xs font-medium text-zinc-200 hover:bg-white/[0.06] hover:border-white/25 transition-colors whitespace-nowrap"
            >
              <FlaskConical className="w-3.5 h-3.5" />
              {showSimulator ? 'Ocultar simulador' : 'Simular comprador / expiração'}
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
          Erro ao carregar transações do Supabase: {error}
        </div>
      )}

      {isDemoSimulatorEnabled && showSimulator && <DemoBuyerSimulator />}

      {/* 2-column top panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Left: VENDAS AO VIVO HOJE */}
        <SpotlightCard className="lg:col-span-7 p-6 flex flex-col justify-between min-h-[270px] animate-nexo-in stagger-1">
          <div>
            <div className="flex items-center justify-between gap-3 mb-7">
              <span className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full border border-rose-500/30 bg-rose-500/10 text-[10px] font-semibold tracking-[0.1em] text-rose-300">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-400 text-rose-400 nexo-ping-ring" />
                AO VIVO
              </span>
              <span className="inline-flex items-center gap-1.5 text-[11px] text-zinc-500">
                <Radio className="w-3 h-3" />
                atualiza a cada 30s
              </span>
            </div>

            <p className="text-[10px] tracking-[0.16em] text-zinc-500 font-medium mb-1">
              VENDAS AO VIVO HOJE
            </p>
            <p className="text-4xl sm:text-5xl font-display font-bold text-white tracking-tight font-mono tabular-nums">
              {loading ? '...' : formatCurrencyBRL(metrics.todayRevenueCents)}
            </p>
            <p className="text-xs text-zinc-500 mt-2">
              {todaySales.length === 0
                ? 'Nenhuma venda hoje ainda.'
                : `${todaySales.length} venda(s) aprovada(s) hoje.`}
            </p>
          </div>

          <div className="mt-8 grid grid-cols-14 gap-1.5 items-end">
            {HOURS.map((h) => {
              const cents = hourlyTotals.get(h) ?? 0;
              const isCurrent = h === currentHour;
              const barHeight =
                cents > 0 ? Math.max(10, Math.round((cents / maxHourCents) * 44)) : isCurrent ? 4 : 2;
              return (
                <div key={h} className="flex flex-col items-center gap-2">
                  <div className="w-full h-12 flex items-end">
                    <div
                      style={{
                        height: `${barHeight}px`,
                        animationDelay: `${(h - 8) * 35}ms`,
                      }}
                      className={`w-full rounded-[2px] nexo-bar-grow transition-all duration-300 hover:opacity-80 ${
                        isCurrent || cents > 0 ? 'bg-white' : 'bg-white/[0.12]'
                      }`}
                      title={`${String(h).padStart(2, '0')}h: ${formatCurrencyBRL(cents)}`}
                    />
                  </div>
                  <span
                    className={`text-[10px] font-mono tabular-nums ${
                      isCurrent ? 'text-white font-semibold' : 'text-zinc-600'
                    }`}
                  >
                    {String(h).padStart(2, '0')}
                  </span>
                </div>
              );
            })}
          </div>
        </SpotlightCard>

        {/* Right: Linha do tempo de hoje */}
        <SpotlightCard className="lg:col-span-5 p-6 flex flex-col min-h-[270px] animate-nexo-in stagger-2">
          <div className="flex items-center justify-between gap-2 pb-4 border-b border-white/[0.06]">
            <h2 className="text-sm font-semibold text-white">Linha do tempo de hoje</h2>
            <span className="text-[11px] text-zinc-500 font-mono tabular-nums">
              {todaySales.length} hoje
            </span>
          </div>

          {todaySales.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-8">
              <span className="w-10 h-10 rounded-full border border-white/[0.1] bg-white/[0.03] flex items-center justify-center mb-3">
                <Radio className="w-4 h-4 text-zinc-400" />
              </span>
              <p className="text-sm font-semibold text-white">
                {loading ? 'Carregando transações...' : 'Aguardando a primeira venda do dia'}
              </p>
              <p className="text-xs text-zinc-500 mt-1 max-w-xs">
                Assim que uma venda de hoje for registrada na Cakto, ela aparece aqui.
              </p>
            </div>
          ) : (
            <div className="flex-1 divide-y divide-white/[0.06] mt-1 overflow-y-auto max-h-56 pr-1">
              {todaySales.map((tx, idx) => (
                <div
                  key={tx.id}
                  style={{ animationDelay: `${idx * 55}ms` }}
                  className="py-3 flex items-center justify-between gap-3 animate-nexo-in"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-white truncate">
                      {tx.buyer_email}
                    </p>
                    <p className="text-[11px] text-zinc-500 truncate">
                      {formatPlanLabel(tx.plan)}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs font-mono font-semibold text-white tabular-nums">
                      {formatCurrencyBRL(tx.amount_cents)}
                    </p>
                    <p className="text-[10px] font-mono text-zinc-500 tabular-nums">
                      {new Date(tx.paid_at ?? tx.created_at).toLocaleTimeString('pt-BR', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </SpotlightCard>
      </div>

      {/* 4 KPI cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <SpotlightCard className="p-5 nexo-lift animate-nexo-in stagger-1">
          <div className="flex items-center gap-2.5 text-xs text-zinc-400 mb-4">
            <span className="w-7 h-7 rounded-full border border-white/[0.1] bg-white/[0.03] flex items-center justify-center">
              <TrendingUp className="w-3.5 h-3.5 text-zinc-300" />
            </span>
            <span>Receita paga</span>
          </div>
          <p className="text-2xl font-display font-bold text-white font-mono tabular-nums">
            {loading ? '...' : formatCurrencyBRL(metrics.paidRevenueCents)}
          </p>
        </SpotlightCard>

        <SpotlightCard className="p-5 nexo-lift animate-nexo-in stagger-2">
          <div className="flex items-center gap-2.5 text-xs text-zinc-400 mb-4">
            <span className="w-7 h-7 rounded-full border border-white/[0.1] bg-white/[0.03] flex items-center justify-center">
              <Clock className="w-3.5 h-3.5 text-zinc-300" />
            </span>
            <span>A receber</span>
          </div>
          <p className="text-2xl font-display font-bold text-white font-mono tabular-nums">
            {loading ? '...' : formatCurrencyBRL(metrics.pendingRevenueCents)}
          </p>
        </SpotlightCard>

        <SpotlightCard className="p-5 nexo-lift animate-nexo-in stagger-3">
          <div className="flex items-center gap-2.5 text-xs text-zinc-400 mb-4">
            <span className="w-7 h-7 rounded-full border border-white/[0.1] bg-white/[0.03] flex items-center justify-center">
              <Receipt className="w-3.5 h-3.5 text-zinc-300" />
            </span>
            <span>Ticket médio</span>
          </div>
          <p className="text-2xl font-display font-bold text-white font-mono tabular-nums">
            {loading ? '...' : formatCurrencyBRL(metrics.avgTicketCents)}
          </p>
        </SpotlightCard>

        <SpotlightCard className="p-5 nexo-lift animate-nexo-in stagger-4">
          <div className="flex items-center gap-2.5 text-xs text-zinc-400 mb-4">
            <span className="w-7 h-7 rounded-full border border-white/[0.1] bg-white/[0.03] flex items-center justify-center">
              <Calendar className="w-3.5 h-3.5 text-zinc-300" />
            </span>
            <span>Vendas no mês</span>
          </div>
          <p className="text-2xl font-display font-bold text-white font-mono tabular-nums">
            {loading ? '...' : metrics.monthCount}
          </p>
        </SpotlightCard>
      </div>

      {/* Todas as vendas table */}
      <SpotlightCard className="animate-nexo-in stagger-4">
        <div className="p-5 border-b border-white/[0.07] flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-baseline gap-3">
            <h2 className="text-sm font-semibold text-white">Todas as vendas</h2>
            <span className="text-xs text-zinc-500 font-mono tabular-nums">
              {filteredSales.length} registros
            </span>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar e-mail ou pedido..."
                className="pl-8 pr-3 py-1.5 text-xs rounded-lg bg-[#050507] border border-white/10 text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-white/30 w-full sm:w-52"
              />
            </div>

            <div className="flex items-center gap-1 p-1 bg-[#050507] border border-white/[0.08] rounded-lg">
              {(['all', 'paid', 'pending', 'refunded'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors whitespace-nowrap ${
                    statusFilter === st
                      ? 'bg-white text-zinc-950 font-semibold'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {st === 'all' && 'Todas'}
                  {st === 'paid' && 'Pagas'}
                  {st === 'pending' && 'Pendentes'}
                  {st === 'refunded' && 'Estornos'}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[740px]">
            <thead>
              <tr className="border-b border-white/[0.06] text-[10px] tracking-[0.14em] font-medium text-zinc-500">
                <th className="py-3 px-5">CLIENTE</th>
                <th className="py-3 px-4">DESCRIÇÃO</th>
                <th className="py-3 px-4 text-right">VALOR</th>
                <th className="py-3 px-4">STATUS</th>
                <th className="py-3 px-4">DATA</th>
                <th className="py-3 px-5 text-right">DIAS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05] text-xs">
              {filteredSales.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 px-5 text-center text-zinc-500">
                    {loading
                      ? 'Carregando transações...'
                      : 'Nenhuma venda registrada para este filtro.'}
                  </td>
                </tr>
              ) : (
                filteredSales.map((tx, idx) => {
                  const daysAdded = getDaysAdded(tx);
                  return (
                    <tr
                      key={tx.id}
                      style={{ animationDelay: `${idx * 40}ms` }}
                      className="hover:bg-white/[0.03] transition-colors duration-200 animate-nexo-in"
                    >
                      <td className="py-3.5 px-5">
                        <p className="text-white font-medium">{tx.buyer_email}</p>
                        <p className="text-[11px] text-zinc-500">
                          {tx.user_id ? `UID: ${tx.user_id.slice(0, 8)}...` : 'Sem perfil vinculado'}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 text-zinc-300">
                        <p>{formatPlanLabel(tx.plan)}</p>
                        <p className="text-[10px] font-mono text-zinc-600">{tx.cakto_order_id}</p>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono font-semibold text-white tabular-nums">
                        {formatCurrencyBRL(tx.amount_cents)}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={
                            tx.status === 'paid' || tx.status === 'renewed'
                              ? 'text-emerald-400 font-medium'
                              : tx.status === 'pending'
                                ? 'text-amber-300 font-medium'
                                : 'text-rose-400 font-medium'
                          }
                        >
                          {(tx.status === 'paid' || tx.status === 'renewed') && 'Aprovado'}
                          {tx.status === 'pending' && 'Pendente'}
                          {tx.status === 'refunded' && 'Estornado'}
                          {tx.status === 'chargeback' && 'Chargeback'}
                          {tx.status === 'canceled' && 'Cancelado'}
                          {!['paid', 'renewed', 'pending', 'refunded', 'chargeback', 'canceled'].includes(
                            tx.status,
                          ) && tx.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-zinc-400 tabular-nums">
                        {new Date(tx.paid_at ?? tx.created_at).toLocaleDateString('pt-BR')}
                      </td>
                      <td className="py-3.5 px-5 text-right font-mono text-zinc-400 tabular-nums">
                        {daysAdded > 0 ? `+${daysAdded}d` : '—'}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </SpotlightCard>
    </div>
  );
};