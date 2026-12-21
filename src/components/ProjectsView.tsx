import React, { useState } from 'react';
import {
  Copy,
  Edit3,
  Trash2,
  ExternalLink,
  Plus,
  Infinity as InfinityIcon,
  Globe,
  Smartphone,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import type { ProjectItem } from '../types/nexo';
import { TerminalModal } from './TerminalModal';

interface ProjectsViewProps {
  mode: 'projects' | 'infinite-credits';
  onNewProject: () => void;
  onEditProject: (project: ProjectItem) => void;
}

export const ProjectsView: React.FC<ProjectsViewProps> = ({
  mode,
  onNewProject,
  onEditProject,
}) => {
  const { projects, duplicateProject, deleteProject, updateProject } = useAuth();
  const [handoffProject, setHandoffProject] = useState<ProjectItem | null>(null);
  const [query, setQuery] = useState('');

  const filtered = projects.filter((p) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      p.niche.toLowerCase().includes(q) ||
      p.city.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-8 animate-nexo-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/[0.08] pb-6">
        <div>
          {mode === 'infinite-credits' && (
            <p className="inline-flex items-center gap-1.5 text-xs font-mono text-sky-300 mb-2">
              <InfinityIcon className="w-3.5 h-3.5" />
              Geração ilimitada ativa
            </p>
          )}
          <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-white">
            {mode === 'infinite-credits' ? 'Créditos Infinitos' : 'Meus Projetos'}
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            {mode === 'infinite-credits'
              ? 'Crie, duplique e reabra quantos projetos quiser sem consumo de créditos.'
              : 'Histórico salvo localmente com sincronização opcional no Supabase.'}
          </p>
        </div>

        <button
          type="button"
          onClick={onNewProject}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-zinc-950 font-semibold text-sm hover:bg-zinc-200 transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          Novo Projeto
        </button>
      </div>

      {mode === 'infinite-credits' && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-[#0C0C11] border border-white/[0.08] rounded-2xl p-5">
            <p className="text-xs text-zinc-400">Saldo atual</p>
            <p className="text-2xl font-display font-bold text-white mt-1">Ilimitado</p>
          </div>
          <div className="bg-[#0C0C11] border border-white/[0.08] rounded-2xl p-5">
            <p className="text-xs text-zinc-400">Projetos salvos</p>
            <p className="text-2xl font-display font-bold text-white font-mono tabular-nums mt-1">
              {projects.length}
            </p>
          </div>
          <div className="bg-[#0C0C11] border border-white/[0.08] rounded-2xl p-5">
            <p className="text-xs text-zinc-400">Status de handoff</p>
            <p className="text-2xl font-display font-bold text-emerald-400 mt-1">Liberado</p>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between gap-4">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filtrar projetos por nome, nicho ou cidade..."
          className="w-full max-w-md px-3.5 py-2.5 text-sm rounded-xl bg-[#0C0C11] border border-white/10 text-white placeholder:text-zinc-600 focus:outline-none focus:border-sky-400/60"
        />
        <span className="text-xs text-zinc-500 font-mono tabular-nums whitespace-nowrap shrink-0">
          {filtered.length} item(s)
        </span>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-[#0C0C11] border border-dashed border-white/15 rounded-2xl p-12 text-center">
          <p className="text-sm text-zinc-400 mb-4">Nenhum projeto encontrado.</p>
          <button
            type="button"
            onClick={onNewProject}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-zinc-950 font-semibold text-sm hover:bg-zinc-200 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Criar primeiro projeto
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((project) => (
            <div
              key={project.id}
              className="bg-[#0C0C11] border border-white/[0.08] rounded-2xl p-5 flex flex-col justify-between gap-5"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs text-zinc-400 mb-1">
                      {project.type === 'app' ? (
                        <Smartphone className="w-3.5 h-3.5 text-sky-400" />
                      ) : (
                        <Globe className="w-3.5 h-3.5 text-sky-400" />
                      )}
                      <span>{project.type === 'app' ? 'App PWA' : 'Site'}</span>
                      <span>·</span>
                      <span>{project.niche}</span>
                    </div>
                    <h3 className="text-base font-display font-bold text-white truncate">
                      {project.name}
                    </h3>
                    <p className="text-xs text-zinc-500 mt-0.5 truncate">
                      {project.city || 'Brasil'} · Atualizado em{' '}
                      {new Date(project.updated_at).toLocaleDateString('pt-BR')}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <span
                      className="w-4 h-4 rounded-full border border-white/20"
                      style={{ backgroundColor: project.primary_color }}
                      title={`Principal: ${project.primary_color}`}
                    />
                    <span
                      className="w-4 h-4 rounded-full border border-white/20"
                      style={{ backgroundColor: project.secondary_color }}
                      title={`Secundária: ${project.secondary_color}`}
                    />
                  </div>
                </div>

                <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed">
                  {project.prompt}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-white/[0.06]">
                <button
                  type="button"
                  onClick={() => setHandoffProject(project)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white text-zinc-950 font-semibold text-xs hover:bg-zinc-200 transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Reabrir handoff
                </button>
                <button
                  type="button"
                  onClick={() => onEditProject(project)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/10 text-xs text-zinc-200 hover:bg-white/[0.06] transition-colors"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  Editar
                </button>
                <button
                  type="button"
                  onClick={() => duplicateProject(project.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/10 text-xs text-zinc-200 hover:bg-white/[0.06] transition-colors"
                >
                  <Copy className="w-3.5 h-3.5" />
                  Duplicar
                </button>
                <button
                  type="button"
                  onClick={() => deleteProject(project.id)}
                  aria-label={`Excluir ${project.name}`}
                  className="ml-auto inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-rose-500/20 text-xs text-rose-300 hover:bg-rose-500/10 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Excluir
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <TerminalModal
        open={Boolean(handoffProject)}
        projectName={handoffProject?.name ?? ''}
        initialPrompt={handoffProject?.prompt ?? ''}
        skipAnimation
        onClose={() => setHandoffProject(null)}
        onFinalize={(editedPrompt) => {
          if (handoffProject) {
            updateProject(handoffProject.id, { prompt: editedPrompt });
          }
        }}
      />
    </div>
  );
};
