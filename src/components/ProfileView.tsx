import React, { useState } from 'react';
import {
  LogOut,
  User,
  Lock,
  Globe,
  Calendar,
  FlaskConical,
  Check,
  Rocket,
  FolderKanban,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { isDemoSimulatorEnabled } from '../lib/supabase';
import { getDaysRemaining } from '../utils/nexoLogic';
import { DemoBuyerSimulator } from './DemoBuyerSimulator';
import { SpotlightCard } from './SpotlightCard';

interface ProfileViewProps {
  onOpenProjects?: () => void;
}

type ProfileTab = 'dados' | 'senha' | 'projetos' | 'validade' | 'simulador';

const SITE_STYLES = [
  { id: 'padrao', label: 'Padrão', desc: 'Equilíbrio entre clareza, contraste e velocidade.' },
  { id: 'simples', label: 'Simples', desc: 'Estrutura enxuta e direta para conversão imediata.' },
  { id: 'ultra', label: 'Ultra mega bonito demais', desc: 'Acabamento editorial com microinterações e spotlight.' },
];

export const ProfileView: React.FC<ProfileViewProps> = ({ onOpenProjects }) => {
  const { profile, projects, signOut } = useAuth();
  const [activeTab, setActiveTab] = useState<ProfileTab>('dados');
  const [siteStyle, setSiteStyle] = useState(() => {
    try {
      return localStorage.getItem('nexo_preferred_site_style') || 'padrao';
    } catch {
      return 'padrao';
    }
  });
  const [savedNotice, setSavedNotice] = useState(false);

  if (!profile) return null;

  const daysRemaining = getDaysRemaining(profile.expires_at);
  const formattedExpiry = profile.expires_at
    ? new Date(profile.expires_at).toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      })
    : 'Não definida';

  const signupMonth = new Date(profile.created_at).toLocaleDateString('pt-BR', {
    month: 'long',
    year: 'numeric',
  });

  const initials = (profile.full_name || profile.email || 'NX')
    .split(/\s+/)
    .map((s) => s[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleStyleSelect = (id: string) => {
    setSiteStyle(id);
    try {
      localStorage.setItem('nexo_preferred_site_style', id);
    } catch {
      // Ignore
    }
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 1800);
  };

  const tabs: { id: ProfileTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'dados', label: 'Dados', icon: User },
    { id: 'senha', label: 'Senha', icon: Lock },
    { id: 'projetos', label: 'Meus Projetos', icon: FolderKanban },
    { id: 'validade', label: 'Validade', icon: Calendar },
    ...(isDemoSimulatorEnabled
      ? [{ id: 'simulador' as ProfileTab, label: 'Simulador Demo', icon: FlaskConical }]
      : []),
  ];

  return (
    <div className="space-y-5 max-w-5xl mx-auto">
      {/* Top Hero Card matching reference (NO Sorteio banner) */}
      <SpotlightCard className="p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-6">
          <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-full border border-white/20 bg-gradient-to-br from-white/[0.08] to-transparent flex items-center justify-center shrink-0">
            <span className="font-display font-bold text-3xl text-white tracking-tight">
              {initials}
            </span>
            <span className="absolute bottom-1 right-1 w-3.5 h-3.5 rounded-full bg-emerald-400 ring-2 ring-[#09090B]" />
          </div>

          <div>
            <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-white">
              {profile.full_name}
            </h1>
            <p className="text-sm text-zinc-400 mt-0.5">{profile.email}</p>
            <div className="flex flex-wrap items-center gap-2 mt-3">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-200 text-zinc-950 text-[10px] font-bold tracking-[0.08em]">
                <Check className="w-3 h-3" />
                {profile.role === 'admin' ? 'ADMINISTRADOR' : 'MEMBRO ATIVO'}
              </span>
              <span className="inline-flex items-center px-3 py-1 rounded-full border border-white/15 bg-white/[0.03] text-[10px] font-semibold tracking-[0.08em] text-zinc-300 uppercase">
                {profile.plan_name}
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void signOut()}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-white/15 text-xs font-medium text-zinc-200 hover:bg-white/[0.08] transition-colors whitespace-nowrap shrink-0 self-start sm:self-center"
        >
          <LogOut className="w-4 h-4" />
          Sair
        </button>
      </SpotlightCard>

      {/* Account Summary Strip matching reference */}
      <SpotlightCard className="p-5 sm:p-6">
        <div className="flex items-center gap-2 text-xs font-semibold text-zinc-300 mb-5">
          <Rocket className="w-3.5 h-3.5 text-zinc-400" />
          Resumo da Conta
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
          <div>
            <p className="text-[10px] tracking-[0.14em] text-zinc-500 mb-1">CADASTRO</p>
            <p className="text-lg font-display font-bold text-white capitalize">{signupMonth}</p>
          </div>
          <div>
            <p className="text-[10px] tracking-[0.14em] text-zinc-500 mb-1">STATUS</p>
            <p className="text-lg font-display font-bold text-emerald-400">
              {profile.subscription_status === 'active' ? 'Ativo' : profile.subscription_status}
            </p>
          </div>
          <div>
            <p className="text-[10px] tracking-[0.14em] text-zinc-500 mb-1">PROJETOS</p>
            <p className="text-lg font-display font-bold text-white font-mono tabular-nums">
              {projects.length}
            </p>
          </div>
          <div>
            <p className="text-[10px] tracking-[0.14em] text-zinc-500 mb-1">VALIDADE</p>
            <p className="text-lg font-display font-bold text-white font-mono tabular-nums">
              {profile.role === 'admin' ? 'Permanente' : `${daysRemaining} dias`}
            </p>
          </div>
        </div>
      </SpotlightCard>

      {/* 2-Column Split Panel matching reference */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
        <div className="md:col-span-3 rounded-2xl border border-white/[0.08] bg-[#09090B] p-2.5 space-y-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-medium transition-all border ${
                  active
                    ? 'bg-white/[0.06] border-white/[0.16] text-white'
                    : 'border-transparent text-zinc-400 hover:text-white hover:bg-white/[0.03]'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <SpotlightCard className="md:col-span-9 p-6 sm:p-7 space-y-6">
          {activeTab === 'dados' && (
            <>
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-display font-bold text-white inline-flex items-center gap-2">
                  <User className="w-4 h-4 text-zinc-400" />
                  Dados
                </h2>
                {savedNotice && (
                  <span className="text-[11px] text-emerald-400">Preferência salva</span>
                )}
              </div>

              <div className="space-y-3">
                <p className="text-[10px] tracking-[0.14em] text-zinc-500 font-semibold">
                  CONFIGURAÇÕES DO SITE
                </p>
                <div className="space-y-2">
                  {SITE_STYLES.map((opt) => {
                    const selected = siteStyle === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleStyleSelect(opt.id)}
                        className={`w-full flex items-center justify-between gap-4 px-4 py-3 rounded-xl text-left transition-all border ${
                          selected
                            ? 'bg-white text-zinc-950 border-white font-semibold'
                            : 'bg-[#050507] border-white/[0.08] text-zinc-200 hover:border-white/25'
                        }`}
                      >
                        <div>
                          <p className="text-sm">{opt.label}</p>
                          <p
                            className={`text-[11px] mt-0.5 ${
                              selected ? 'text-zinc-700' : 'text-zinc-500'
                            }`}
                          >
                            {opt.desc}
                          </p>
                        </div>
                        {selected && <Check className="w-4 h-4 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-4 border-t border-white/[0.07] grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <p className="text-[10px] tracking-[0.14em] text-zinc-500 mb-1">EMAIL</p>
                  <p className="text-zinc-200 bg-[#050507] border border-white/[0.08] rounded-lg px-3.5 py-2.5 truncate">
                    {profile.email}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] tracking-[0.14em] text-zinc-500 mb-1">CARGO</p>
                  <p className="text-zinc-200 bg-[#050507] border border-white/[0.08] rounded-lg px-3.5 py-2.5">
                    {profile.role === 'admin' ? 'Administrador (admin)' : 'Membro (member)'}
                  </p>
                </div>
              </div>
            </>
          )}

          {activeTab === 'senha' && (
            <div className="space-y-3">
              <h2 className="text-base font-display font-bold text-white">Senha e acesso</h2>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Quando o Supabase Auth estiver conectado via variáveis de ambiente, você poderá
                solicitar redefinição de senha diretamente pelo seu e-mail cadastrado ({profile.email}
                ).
              </p>
            </div>
          )}

          {activeTab === 'projetos' && (
            <div className="space-y-4">
              <h2 className="text-base font-display font-bold text-white">Meus Projetos salvos</h2>
              <p className="text-xs text-zinc-400">
                Você possui <span className="text-white font-semibold tabular-nums">{projects.length}</span>{' '}
                projeto(s) preservados na sua conta.
              </p>
              {onOpenProjects && (
                <button
                  type="button"
                  onClick={onOpenProjects}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-zinc-950 font-semibold text-xs hover:bg-zinc-200 transition-colors"
                >
                  <Globe className="w-3.5 h-3.5" />
                  Abrir Meus Projetos
                </button>
              )}
            </div>
          )}

          {activeTab === 'validade' && (
            <div className="space-y-3">
              <h2 className="text-base font-display font-bold text-white">Validade da assinatura</h2>
              <div className="rounded-xl bg-[#050507] border border-white/[0.08] p-4 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-zinc-400">Plano atual</span>
                  <span className="text-white font-medium">{profile.plan_name}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-zinc-400">Expira em</span>
                  <span className="text-white font-mono tabular-nums">
                    {profile.role === 'admin' ? 'Acesso permanente' : formattedExpiry}
                  </span>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'simulador' && isDemoSimulatorEnabled && (
            <DemoBuyerSimulator compact />
          )}
        </SpotlightCard>
      </div>
    </div>
  );
};
