import React, { useEffect, useState } from 'react';
import { CheckCircle2, Terminal, X } from 'lucide-react';

export interface TerminalModalProps {
  open: boolean;
  initialPrompt: string;
  projectName: string;
  skipAnimation?: boolean;
  onClose: () => void;
  onFinalize: (editedPrompt: string) => void;
  onFinish?: () => void;
}

const LOG_STEPS = [
  { at: 8, line: '> reading niche context & target audience...' },
  { at: 28, line: '> mapping conversion hooks & section hierarchy...' },
  { at: 54, line: 'const project = new NexoSite({ tier: "pro" });' },
  { at: 78, line: '> tuning copy, spacing & visual tokens...' },
  { at: 100, line: '✓ layout sections, tokens & copy compiled' },
];

const TOTAL_DURATION_MS = 10000;

export const TerminalModal: React.FC<TerminalModalProps> = ({
  open,
  initialPrompt,
  projectName,
  skipAnimation = false,
  onClose,
  onFinalize,
  onFinish,
}) => {
  const [progress, setProgress] = useState(skipAnimation ? 100 : 0);
  const [prompt, setPrompt] = useState(initialPrompt);

  useEffect(() => {
    setPrompt(initialPrompt);
  }, [initialPrompt, open]);

  useEffect(() => {
    if (!open) {
      setProgress(skipAnimation ? 100 : 0);
      return;
    }

    if (skipAnimation) {
      setProgress(100);
      return;
    }

    setProgress(0);
    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const ratio = Math.min(1, elapsed / TOTAL_DURATION_MS);
      const nextPct = Math.round(ratio * 100);
      setProgress(nextPct);

      if (ratio < 1) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [open, skipAnimation]);

  if (!open) return null;

  const done = progress >= 100;

  const statusMeta =
    progress < 35
      ? { title: 'Analisando seu nicho...', sub: 'Lendo o mercado do cliente' }
      : progress < 85
        ? { title: 'Otimizando para vendas...', sub: 'Estruturando copy, provas e CTAs' }
        : { title: 'Tudo pronto!', sub: 'Finalização liberada' };

  const visibleLogs = LOG_STEPS.filter((step) => progress >= step.at);

  const handleFinalizeClick = () => {
    onFinalize(prompt);
    onFinish?.();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
      <div className="w-full max-w-2xl rounded-2xl bg-[#09090c] border border-white/15 p-6 shadow-2xl nexo-route-enter">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-lg font-semibold text-white">{statusMeta.title}</p>
            <p className="text-xs text-zinc-400">{statusMeta.sub}</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-mono text-2xl font-bold text-white tabular-nums">
              {progress}%
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar"
              className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="mt-4 h-2 w-full rounded-full bg-white/10 overflow-hidden relative">
          <div
            className="h-full bg-white transition-[width] duration-150 ease-out relative nexo-progress-shine"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="mt-5 rounded-xl bg-[#040406] border border-white/10 p-4 font-mono text-xs text-zinc-300 space-y-1.5">
          <div className="flex items-center gap-2 text-zinc-500 pb-2 border-b border-white/[0.06]">
            <Terminal className="w-3.5 h-3.5" />
            <span>{projectName} — generating (10s)</span>
          </div>
          {visibleLogs.map((s) => (
            <div key={s.at} className="flex items-center gap-2">
              {s.at === 100 ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              ) : (
                <span className="text-zinc-500">$</span>
              )}
              <span className={s.at === 100 ? 'text-emerald-300' : 'text-zinc-200'}>
                {s.line}
              </span>
            </div>
          ))}
        </div>

        <div className="mt-4">
          <label className="block text-[11px] uppercase tracking-wider text-zinc-500 mb-1.5">
            Prompt final
          </label>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            rows={4}
            className="w-full rounded-xl bg-[#040406] border border-white/10 p-3 text-xs text-zinc-200 font-mono focus:outline-none focus:border-white/30 resize-y"
          />
        </div>

        <div className="mt-5 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs text-zinc-400 hover:text-white hover:bg-white/5"
          >
            Fechar
          </button>
          <button
            type="button"
            disabled={!done}
            onClick={handleFinalizeClick}
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-white text-zinc-950 disabled:opacity-40 hover:bg-zinc-200 transition-colors"
          >
            Finalizar meu site profissional
          </button>
        </div>
      </div>
    </div>
  );
};

export const BuildTerminalModal = TerminalModal;
export default TerminalModal;