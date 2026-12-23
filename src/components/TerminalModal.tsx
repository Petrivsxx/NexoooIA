import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, Copy, ExternalLink, X } from 'lucide-react';

export interface TerminalModalProps {
  open: boolean;
  initialPrompt: string;
  projectName: string;
  skipAnimation?: boolean;
  onClose: () => void;
  onFinalize: (editedPrompt: string) => void;
  onFinish?: () => void;
}

const GOOGLE_AI_STUDIO_URL = 'https://aistudio.google.com/apps';
const TOTAL_DURATION_MS = 10000;

const TERMINAL_LINES = [
  { at: 0, text: '$ initializing site ia engine...' },
  { at: 8, text: '  ▸ loading neural prompt model v3.2' },
  { at: 18, text: '  ▸ context window: 128k tokens ready' },
  { at: 30, text: "import { SiteIA } from '@site-ia/core';" },
  { at: 44, text: 'const project = new SiteIA({ tier: "pro" });' },
  { at: 58, text: '  ▸ analyzing niche keywords...' },
  { at: 70, text: '  ▸ optimizing conversion structure...' },
  { at: 82, text: '  ▸ building sections: hero, features, cta' },
  { at: 92, text: '  ▸ injecting motion & responsive grid...' },
  { at: 100, text: '✓ tokens & prompt compiled' },
];

async function copyToClipboard(text: string): Promise<boolean> {
  if (!text) return false;
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below for restricted contexts
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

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
  const [copied, setCopied] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const autoCopiedRef = useRef(false);

  useEffect(() => {
    setPrompt(initialPrompt);
  }, [initialPrompt, open]);

  useEffect(() => {
    if (!open) {
      autoCopiedRef.current = false;
      setCopied(false);
      setShowToast(false);
      setProgress(skipAnimation ? 100 : 0);
      return;
    }

    if (!autoCopiedRef.current && initialPrompt) {
      autoCopiedRef.current = true;
      void copyToClipboard(initialPrompt).then((ok) => {
        if (ok) {
          setCopied(true);
          setShowToast(true);
          window.setTimeout(() => setShowToast(false), 4500);
        }
      });
    }

    if (skipAnimation) {
      setProgress(100);
      return;
    }

    setProgress(0);
    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const ratio = Math.min(1, (now - start) / TOTAL_DURATION_MS);
      setProgress(Math.round(ratio * 100));
      if (ratio < 1) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [open, initialPrompt, skipAnimation]);

  const stage = useMemo(() => {
    if (progress < 30) {
      return {
        title: 'Analisando seu nicho...',
        subtitle: 'Lendo o mercado do cliente',
      };
    }
    if (progress < 55) {
      return {
        title: 'Estruturando o projeto...',
        subtitle: 'Montando as seções',
      };
    }
    if (progress < 80) {
      return {
        title: 'Otimizando para vendas...',
        subtitle: 'Aplicando quebras e prova',
      };
    }
    if (progress < 100) {
      return {
        title: 'Finalizando o prompt...',
        subtitle: 'Ajustando os últimos detalhes',
      };
    }
    return {
      title: 'Tudo pronto!',
      subtitle: 'Finalização liberada',
    };
  }, [progress]);

  if (!open) return null;

  const isDone = progress >= 100;
  const visibleLines = TERMINAL_LINES.filter((line) => progress >= line.at);
  const slugName = (projectName || 'nexo-ia')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

  const handleManualCopy = async () => {
    const ok = await copyToClipboard(prompt);
    if (ok) {
      setCopied(true);
      setShowToast(true);
      window.setTimeout(() => setShowToast(false), 3000);
    }
  };

  const handleFinalizeClick = async () => {
    if (!isDone) return;
    await copyToClipboard(prompt);
    setCopied(true);

    const popup = window.open(
      GOOGLE_AI_STUDIO_URL,
      '_blank',
      'noopener,noreferrer',
    );
    if (!popup) {
      window.location.assign(GOOGLE_AI_STUDIO_URL);
    }

    onFinalize(prompt);
    onFinish?.();
  };

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4">
        <div className="w-full max-w-2xl rounded-2xl bg-[#09090c] border border-white/15 p-6 shadow-2xl nexo-route-enter">
          {/* Header */}
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold text-white tracking-tight">
                {stage.title}
              </h2>
              <p className="text-xs text-zinc-400 mt-0.5">{stage.subtitle}</p>
            </div>

            <div className="flex items-center gap-3">
              <div className="text-right">
                <span className="block font-mono text-2xl font-bold text-white tabular-nums leading-none">
                  {progress}%
                </span>
                <span className="block text-[10px] tracking-[0.18em] text-zinc-500 uppercase mt-1">
                  {isDone ? 'CONCLUÍDO' : 'PROCESSANDO'}
                </span>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Fechar"
                className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mt-4 h-1.5 w-full rounded-full bg-white/10 overflow-hidden relative">
            <div
              className="h-full bg-white transition-[width] duration-150 ease-out relative nexo-progress-shine"
              style={{ width: `${progress}%` }}
            />
          </div>

          {/* macOS-style Terminal Window */}
          <div className="mt-5 rounded-xl bg-[#050507] border border-white/10 overflow-hidden">
            <div className="flex items-center justify-between px-3.5 py-2.5 bg-[#0d0d11] border-b border-white/[0.07]">
              <div className="flex items-center gap-1.5" aria-hidden="true">
                <span className="w-2.5 h-2.5 rounded-full bg-[#ff5f56]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#ffbd2e]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#27c93f]" />
              </div>
              <span className="font-mono text-[11px] text-zinc-400 truncate">
                {slugName || 'nexo-ia'} — generating
              </span>
              <span className="w-10" aria-hidden="true" />
            </div>

            <div className="p-4 font-mono text-xs space-y-1.5 min-h-[175px]">
              {visibleLines.map((line) => {
                const isSuccess = line.text.startsWith('✓');
                return (
                  <div key={line.at} className="flex items-center gap-2">
                    {isSuccess ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    ) : null}
                    <span
                      className={
                        isSuccess
                          ? 'text-emerald-300'
                          : line.text.startsWith('$')
                            ? 'text-zinc-100'
                            : 'text-zinc-400'
                      }
                    >
                      {line.text}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Keep open notice */}
          <p className="mt-3 text-center font-mono text-[10px] tracking-[0.14em] uppercase text-zinc-500">
            {isDone
              ? 'Prompt copiado automaticamente para a área de transferência'
              : '[ NÃO FECHE ESTA JANELA - preparando seu prompt ]'}
          </p>

          {/* Editable Prompt */}
          <div className="mt-4">
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-[11px] uppercase tracking-wider text-zinc-500">
                Prompt final
              </label>
              <button
                type="button"
                onClick={() => void handleManualCopy()}
                className="inline-flex items-center gap-1.5 text-[11px] text-zinc-300 hover:text-white transition-colors"
              >
                <Copy className="w-3 h-3" />
                {copied ? 'Copiado' : 'Copiar prompt'}
              </button>
            </div>
            <textarea
              value={prompt}
              onChange={(e) => {
                setPrompt(e.target.value);
                setCopied(false);
              }}
              rows={4}
              className="w-full rounded-xl bg-[#040406] border border-white/10 p-3 text-xs text-zinc-200 font-mono focus:outline-none focus:border-white/30 resize-y"
            />
          </div>

          {/* Footer CTA */}
          <div className="mt-5 flex flex-col items-center gap-2">
            {isDone && (
              <p className="text-xs text-zinc-400 text-center">
                Abra o Google AI Studio para criar seu site e cole o prompt
                completo copiado.
              </p>
            )}

            <button
              type="button"
              disabled={!isDone}
              onClick={() => void handleFinalizeClick()}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl text-xs font-semibold bg-white text-zinc-950 disabled:opacity-40 hover:bg-zinc-200 transition-colors"
            >
              <span>Finalizar meu site profissional</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={onClose}
              className="px-4 py-1.5 rounded-lg text-xs text-zinc-400 hover:text-white hover:bg-white/5 transition-colors"
            >
              Fechar
            </button>
          </div>
        </div>
      </div>

      {/* Bottom-right Toast matching reference */}
      {showToast && (
        <div className="fixed bottom-5 right-5 z-[60] max-w-xs rounded-xl bg-[#0c0c10] border border-white/15 px-4 py-3 shadow-2xl nexo-route-enter">
          <p className="text-xs font-semibold text-white">
            Texto preparado para criar seu aplicativo no
          </p>
          <p className="text-xs text-zinc-400">Google AI Studio.</p>
        </div>
      )}
    </>
  );
};

export const BuildTerminalModal = TerminalModal;
export default TerminalModal;