import React, { useEffect, useState } from 'react';
import {
  Plus,
  FolderKanban,
  LayoutDashboard,
  Sparkles,
  Search,
  Rocket,
  Bot,
  Gift,
  User,
  Menu,
  X,
  LogOut,
  ArrowUpRight,
  PanelLeft,
  ChevronUp,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import type { AppSection, ProjectItem } from '../types/nexo';
import { getDaysRemaining } from '../utils/nexoLogic';
import { NexoLogo } from './NexoLogo';
import { DashboardAdmin } from './DashboardAdmin';
import { ProjectWizard } from './ProjectWizard';
import { ProjectsView } from './ProjectsView';
import { SiteAnalysisView } from './SiteAnalysisView';
import { PortfolioAiView } from './PortfolioAiView';
import { MentorAiView } from './MentorAiView';
import { OrderBumpView } from './OrderBumpView';
import { ProfileView } from './ProfileView';
import { InfiniteCreditsView } from './InfiniteCreditsView';

const SECTION_TITLES: Record<AppSection, string> = {
  dashboard: 'Dashboard',
  'new-project': 'Novo Projeto',
  projects: 'Meus Projetos',
  'infinite-credits': 'Créditos Infinitos',
  'site-analysis': 'Análise de Site',
  'portfolio-ai': 'Portfólio IA',
  'mentor-ai': 'Mentor IA Nexo',
  'order-bump': 'Order Bump',
  profile: 'Perfil',
};

export const AppShell: React.FC = () => {
  const { profile, isAdmin, signOut } = useAuth();
  const [section, setSection] = useState<AppSection>(() =>
    isAdmin ? 'dashboard' : 'new-project',
  );
  const [editingProject, setEditingProject] = useState<ProjectItem | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  // Protect admin-only Dashboard route when switching roles and reset scroll position
  useEffect(() => {
    if (!isAdmin && section === 'dashboard') {
      setSection('new-project');
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [isAdmin, section]);

  const navigate = (next: AppSection) => {
    if (next === 'dashboard' && !isAdmin) return;
    if (next !== 'new-project') {
      setEditingProject(null);
    }
    setSection(next);
    setMobileMenuOpen(false);
    setUserMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleEditProject = (project: ProjectItem) => {
    setEditingProject(project);
    setSection('new-project');
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const daysLeft = getDaysRemaining(profile?.expires_at ?? null);
  const initials = (profile?.full_name || profile?.email || 'NX')
    .split(/\s+/)
    .map((s) => s[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const navItems: {
    id: AppSection;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    adminOnly?: boolean;
  }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, adminOnly: true },
    { id: 'infinite-credits', label: 'Créditos Infinitos', icon: Sparkles },
    { id: 'site-analysis', label: 'Análise de Site', icon: Search },
    { id: 'portfolio-ai', label: 'Portfólio IA', icon: Rocket },
    { id: 'mentor-ai', label: 'Mentor IA', icon: Bot },
    { id: 'order-bump', label: 'Order Bump', icon: Gift },
  ];

  const visibleItems = navItems.filter((item) => !item.adminOnly || isAdmin);

  const sidebarContent = (
    <div className="flex flex-col h-full relative bg-[#030305] overflow-hidden">
      {/* Perspective horizon grid fading behind bottom items */}
      <div className="sidebar-perspective-grid" aria-hidden="true" />

      {/* Brand */}
      <div className="px-5 pt-5 pb-4 relative z-10">
        <NexoLogo size={26} showWordmark />
      </div>

      {/* Primary White Action CTA matching reference */}
      <div className="px-3.5 pb-2 relative z-10">
        <button
          type="button"
          onClick={() => navigate('new-project')}
          className={`nexo-btn-shimmer w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-white text-zinc-950 font-semibold text-sm hover:bg-zinc-200 transition-all active:scale-[0.98] shadow-[0_0_24px_rgba(255,255,255,0.12)] ${
            section === 'new-project' ? 'ring-2 ring-white/30' : ''
          }`}
        >
          <span className="inline-flex items-center gap-2.5">
            <span className="w-6 h-6 rounded-full bg-zinc-950/10 flex items-center justify-center">
              <Plus className="w-3.5 h-3.5" />
            </span>
            <span>Novo Projeto</span>
          </span>
          <ArrowUpRight className="w-3.5 h-3.5 opacity-60" />
        </button>

        <button
          type="button"
          onClick={() => navigate('projects')}
          className={`w-full mt-2 flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-[13px] font-medium transition-colors border ${
            section === 'projects'
              ? 'text-white bg-white/[0.06] border-white/[0.18]'
              : 'text-zinc-400 border-transparent hover:text-white hover:bg-white/[0.04]'
          }`}
        >
          <span className="inline-flex items-center gap-3">
            <FolderKanban className="w-4 h-4 shrink-0" />
            <span>Meus Projetos</span>
          </span>
          <ArrowUpRight className="w-3.5 h-3.5 opacity-50" />
        </button>
      </div>

      {/* Divider */}
      <div className="mx-4 my-2 h-px bg-white/[0.06] relative z-10" />

      {/* Main Nav */}
      <nav
        className="flex-1 px-3.5 py-1 space-y-1 overflow-y-auto relative z-10"
        aria-label="Menu principal"
      >
        {visibleItems.map((item) => {
          const Icon = item.icon;
          const active = section === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => navigate(item.id)}
              className={`relative w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13px] font-medium transition-all duration-200 whitespace-nowrap border ${
                active
                  ? 'text-white bg-white/[0.05] border-white/[0.2] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
                  : 'text-zinc-400 border-transparent hover:text-white hover:bg-white/[0.03] hover:translate-x-0.5'
              }`}
            >
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute left-0 top-2.5 bottom-2.5 w-[2px] rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.8)] animate-nexo-in"
                />
              )}
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Bottom Profile + Account Chip */}
      <div className="p-3.5 relative z-10 space-y-1.5">
        <button
          type="button"
          onClick={() => navigate('profile')}
          className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13px] font-medium transition-all border ${
            section === 'profile'
              ? 'text-white bg-white/[0.06] border-white/[0.2]'
              : 'text-zinc-400 border-transparent hover:text-white hover:bg-white/[0.04]'
          }`}
        >
          <User className="w-4 h-4 shrink-0" />
          <span>Perfil</span>
        </button>

        {userMenuOpen && (
          <div className="rounded-xl bg-[#0C0C10] border border-white/[0.12] p-1.5 animate-nexo-modal">
            <p className="px-2.5 py-1.5 text-[11px] text-zinc-500 truncate">
              {profile?.plan_name} ·{' '}
              <span className="font-mono tabular-nums text-zinc-300">
                {isAdmin ? 'Admin' : `${daysLeft}d`}
              </span>
            </p>
            <button
              type="button"
              onClick={() => void signOut()}
              className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs text-zinc-300 hover:text-white hover:bg-white/[0.06] transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sair da conta
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={() => setUserMenuOpen((prev) => !prev)}
          className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl hover:bg-white/[0.04] transition-colors text-left"
        >
          <span className="relative w-9 h-9 rounded-full bg-zinc-200 text-zinc-950 font-display font-bold text-xs flex items-center justify-center shrink-0">
            {initials}
            <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 text-emerald-400 ring-2 ring-[#030305] nexo-ping-ring" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-xs font-semibold text-white truncate">
              {profile?.full_name}
            </span>
            <span className="block text-[10px] tracking-[0.1em] text-zinc-500 truncate uppercase">
              {isAdmin ? 'Administrador' : 'Membro Ativo'}
            </span>
          </span>
          <ChevronUp
            className={`w-3.5 h-3.5 text-zinc-500 transition-transform ${
              userMenuOpen ? 'rotate-180' : ''
            }`}
          />
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#030305] bg-nexo-grid text-zinc-100 flex relative overflow-x-clip">
      <div
        className="nexo-ambient-glow pointer-events-none fixed top-0 left-1/2 -translate-x-1/2 w-[780px] h-[280px] rounded-full bg-white/[0.045] blur-3xl z-[1]"
        aria-hidden="true"
      />

      {/* Desktop fixed sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-60 lg:fixed lg:inset-y-0 lg:left-0 bg-[#030305] border-r border-white/[0.07] z-30">
        {sidebarContent}
      </aside>

      {/* Mobile topbar */}
      <div className="lg:hidden fixed top-0 inset-x-0 z-40 h-14 bg-[#030305]/95 backdrop-blur border-b border-white/[0.07] px-4 flex items-center justify-between">
        <NexoLogo size={24} showWordmark />
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-label={mobileMenuOpen ? 'Fechar menu' : 'Abrir menu'}
          className="p-2 rounded-lg text-zinc-300 hover:bg-white/[0.06]"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/80"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative w-64 max-w-[82vw] bg-[#030305] border-r border-white/10 h-full z-10 animate-nexo-drawer">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main area */}
      <div className="flex-1 lg:pl-60 pt-14 lg:pt-0 min-w-0 flex flex-col min-h-screen relative z-10">
        {/* Desktop Top Breadcrumb Strip matching reference */}
        <header className="hidden lg:flex items-center gap-3 h-12 px-6 border-b border-white/[0.06] bg-[#030305]/80 backdrop-blur-sm sticky top-0 z-20">
          <PanelLeft className="w-4 h-4 text-zinc-500" />
          <span className="h-4 w-px bg-white/10" aria-hidden="true" />
          <span className="text-[13px] font-semibold text-white">
            {SECTION_TITLES[section]}
          </span>
        </header>

        <main className="flex-1 w-full max-w-[1260px] mx-auto px-5 sm:px-8 py-7 sm:py-9">
          <div key={section} className="animate-nexo-in nexo-animate-in">
            {section === 'dashboard' && isAdmin && <DashboardAdmin />}
            {section === 'new-project' && (
              <ProjectWizard
                key={editingProject?.id ?? 'new'}
                initialProject={editingProject}
                onProjectSaved={() => {
                  setEditingProject(null);
                  setSection('projects');
                }}
              />
            )}
            {section === 'projects' && (
              <ProjectsView
                mode="projects"
                onNewProject={() => {
                  setEditingProject(null);
                  setSection('new-project');
                }}
                onEditProject={handleEditProject}
              />
            )}
            {section === 'infinite-credits' && (
              <InfiniteCreditsView
                onNewProject={() => {
                  setEditingProject(null);
                  setSection('new-project');
                }}
                onOpenProjects={() => navigate('projects')}
              />
            )}
            {section === 'site-analysis' && (
              <SiteAnalysisView
                onStartProject={() => {
                  setEditingProject(null);
                  setSection('new-project');
                }}
              />
            )}
            {section === 'portfolio-ai' && <PortfolioAiView />}
            {section === 'mentor-ai' && <MentorAiView />}
            {section === 'order-bump' && <OrderBumpView />}
            {section === 'profile' && (
              <ProfileView
                onOpenProjects={() => navigate('projects')}
              />
            )}
          </div>
        </main>
      </div>
    </div>
  );
};