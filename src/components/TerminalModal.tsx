import React, { useEffect, useState } from 'react';
import { X, CheckCircle2, Copy, Check, ExternalLink, Terminal } from 'lucide-react';
import { AI_STUDIO_APPS_URL } from '../utils/nexoLogic';

interface TerminalModalProps {
  open: boolean;
  projectName: string;
  initialPrompt: string;
  skipAnimation?: boolean;
  onClose: () => void;
  onFinalize: (editedPrompt: string) => void;
}

const LOG_LINES = [
  'Validando formato do projeto e arquitetura responsiva...',
  'Aplicando paleta de cores e contraste WCAG AA...',
  'Estruturando dados de contato, endereço e CTA WhatsApp...',
  'Compilando blueprint técnico e seções de conversão...',
  'Finalizando prompt de handoff otimizado...',
];

export const TerminalModal: React.FC<TerminalModalProps> = ({
  open,
  projectName,
  initialPrompt,
  skipAnimation = false,
  onClose,
  onFinalize,
}) => {
  const [progress, setProgress] = useState(skipAnimation ? 100 : 0);
  const [visibleLogs, setVisibleLogs] = useState(skipAnimation ? LOG_LINES.length : 0);
  const [promptText, setPromptText] = useState(initialPrompt);
  const [copied, setCopied] = useState(false);
  const [copyFallbackVisible, setCopyFallbackVisible] = useState(false);
  const [finalized, setFinalized] = useState(false);

  useEffect(() => {
    if (!open) return;
    setPromptText(initialPrompt);
    setCopied(false);
    setCopyFallbackVisible(false);
    setFinalized(false);

    if (skipAnimation) {
      setProgress(100);
      setVisibleLogs(LOG_LINES.length);
      return;
    }

    setProgress(0);
    setVisibleLogs(1);

    const interval = window.setInterval(() => {
      setProgress((prev) => {
        const next = Math.min(100, prev + 8);
        const logIdx = Math.min(
          LOG_LINES.length,
          Math.max(1, Math.ceil((next / 100) * LOG_LINES.length)),
        );
        setVisibleLogs(logIdx);
        if (next >= 100) {
          window.clearInterval(interval);
        }
        return next;
      });
    }, 110);

    return () => window.clearInterval(interval);
  }, [open, initialPrompt, skipAnimation]);

  if (!open) return null;

  const isReady = progress >= 100;

  const tryCopyPrompt = async (): Promise<boolean> => {
    try {
      await navigator.clipboard.writeText(promptText);
      setCopied(true);
      setCopyFallbackVisible(false);
      setTimeout(() => setCopied(false), 2500);
      return true;
    } catch {
      setCopyFallbackVisible(true);
      return false;
    }
  };

  const handleFinalizeClick = async () => {
    await tryCopyPrompt();
    if (!finalized) {
      onFinalize(promptText);
      setFinalized(true);
    }
    const anchor = document.createElement('a');
    anchor.href = AI_STUDIO_APPS_URL;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="terminal-modal-title"
    >
      <div className="w-full max-w-2xl bg-[#09090B] border border-white/15 rounded-2xl overflow-hidden animate-nexo-modal my-6">
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.08] bg-[#07070A]">
          <div className="flex items-center gap-2.5 min-w-0">
            <Terminal className="w-4 h-4 text-sky-400 shrink-0" />
            <h2
              id="terminal-modal-title"
              className="text-sm font-semibold text-white truncate"
            >
              Preparando handoff · {projectName || 'Novo Projeto'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar terminal"
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.06] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          {/* Progress bar */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className={isReady ? 'text-emerald-400 font-semibold' : 'text-zinc-300'}>
                {isReady ? 'Tudo pronto! Finalização liberada' : 'Processando estrutura do projeto...'}
              </span>
              <span className="font-mono text-white tabular-nums">{progress}%</span>
            </div>
            <div className="h-2 w-full bg-white/[0.06] rounded-full overflow-hidden">
              <div
                style={{ width: `${progress}%` }}
                className={`h-full transition-all duration-150 ${
                  isReady ? 'bg-emerald-400' : 'bg-sky-400'
                }`}
              />
            </div>
          </div>

          {/* Staggered logs */}
          <div className="bg-[#050507] border border-white/[0.08] rounded-xl p-4 font-mono text-xs space-y-1.5 max-h-40 overflow-y-auto">
            {LOG_LINES.slice(0, visibleLogs).map((line, i) => (
              <div key={line} className="flex items-start gap-2 text-zinc-300">
                <span className="text-sky-400 shrink-0 tabular-nums">
                  [0{i + 1}]
                </span>
                <span>{line}</span>
              </div>
            ))}
            {isReady && (
              <div className="flex items-center gap-2 text-emerald-400 pt-1">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span>Blueprint pronto para revisão, cópia e abertura no Google AI Studio.</span>
              </div>
            )}
          </div>

          {/* Editable prompt */}
          {isReady && (
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="handoff-prompt-editor" className="text-xs font-medium text-zinc-300">
                  Prompt revisável (você pode editar antes de copiar)
                </label>
                <button
                  type="button"
                  onClick={() => void tryCopyPrompt()}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-white/10 text-xs text-zinc-200 hover:bg-white/[0.08] transition-colors"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? 'Copiado!' : 'Copiar prompt'}
                </button>
              </div>
              <textarea
                id="handoff-prompt-editor"
                value={promptText}
                onChange={(e) => setPromptText(e.target.value)}
                rows={9}
                className="w-full p-3.5 text-xs font-mono leading-relaxed rounded-xl bg-[#050507] border border-white/10 text-zinc-200 focus:outline-none focus:border-sky-400/60"
              />
              {copyFallbackVisible && (
                <p className="text-[11px] text-amber-300">
                  Não foi possível copiar automaticamente neste navegador. Selecione o texto acima
                  e pressione Ctrl+C / Cmd+C.
                </p>
              )}
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-3 pt-2 border-t border-white/[0.08]">
            <button
              type="button"
              onClick={() => {
                if (isReady && !finalized) {
                  onFinalize(promptText);
                  setFinalized(true);
                }
                onClose();
              }}
              className="px-4 py-2.5 rounded-xl border border-white/10 text-xs font-medium text-zinc-300 hover:bg-white/[0.06] transition-colors"
            >
              {finalized ? 'Fechar' : 'Salvar e fechar'}
            </button>
            <button
              type="button"
              disabled={!isReady}
              onClick={() => void handleFinalizeClick()}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-white text-zinc-950 font-semibold text-xs sm:text-sm hover:bg-zinc-200 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Finalizar meu site profissional
              <ExternalLink className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
