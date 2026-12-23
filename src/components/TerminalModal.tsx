import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ExternalLink, Sparkles, X } from 'lucide-react';

interface TerminalModalProps {
  open: boolean;
  onClose: () => void;
  initialPrompt: string;
  projectName: string;
  onFinalize: (editedPrompt: string) => void;
}

const STAGES = [
  { min: 0, title: 'A analisar o teu nicho...', subtitle: 'A ler o mercado do cliente' },
  { min: 22, title: 'A estruturar o projeto...', subtitle: 'A mapear as secções' },
  { min: 52, title: 'A otimizar para vendas...', subtitle: 'A aplicar gatilhos de conversão' },
  { min: 82, title: 'A finalizar o prompt...', subtitle: 'A compilar regras e tokens' },
  { min: 100, title: 'Tudo pronto!', subtitle: 'Prompt copiado e finalização liberada' },
];

async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback abaixo
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    textarea.setAttribute('readonly', '');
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
  onClose,
  initialPrompt,
  projectName,
  onFinalize,
}) => {
  const [progress, setProgress] = useState(0);
  const [visibleLines, setVisibleLines] = useState<string[]>([]);
  const [autoCopied, setAutoCopied] = useState(false);
  const [toastVisible, setToastVisible] = useState(false);
  const hasCopiedRef = useRef(false);
  const logContainerRef = useRef<HTMLDivElement | null>(null);

  const cliLines = useMemo(
    () => [
      '$ initializing nexo-ia engine....',
      '- loading neural prompt model v4.2',
      '- context window: 128k tokens ready',
      "import { NexoEngine } from '@nexo-ia/core';",
      `const project = new NexoEngine({ name: "${projectName || 'Projeto'}", mode: "pro" });`,
      '- resolving niche typography & semantic tokens....',
      '- validating anti-hallucination & contact rules....',
      '- structuring sections: hero, catalog, proof, cta',
      '- generating responsive layout grid (360px / 768px / 1440px)....',
      '- injecting framer-motion reduced-motion guards....',
      '✓ prompt compiled & clipboard ready',
    ],
    [projectName],
  );

  useEffect(() => {
    if (!open) {
      setProgress(0);
      setVisibleLines([]);
      setAutoCopied(false);
      setToastVisible(false);
      hasCopiedRef.current = false;
      return;
    }

    const start = performance.now();
    const durationMs = 10_000;
    let toastTimer: number | undefined;

    setProgress(1);
    setVisibleLines([cliLines[0]]);

    const timer = window.setInterval(() => {
      const elapsed = performance.now() - start;
      const ratio = Math.min(1, elapsed / durationMs);
      const eased = 1 - Math.pow(1 - ratio, 1.35);
      const nextProgress = ratio >= 1 ? 100 : Math.max(1, Math.min(99, Math.round(eased * 100)));

      setProgress(nextProgress);

      const lineCount = Math.max(1, Math.ceil((nextProgress / 100) * cliLines.length));
      setVisibleLines(cliLines.slice(0, lineCount));

      if (logContainerRef.current) {
        logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
      }

      if (nextProgress >= 100) {
        window.clearInterval(timer);
        setVisibleLines(cliLines);

        if (!hasCopiedRef.current) {
          hasCopiedRef.current = true;
          void copyToClipboard(initialPrompt).then((copied) => {
            setAutoCopied(copied);
            setToastVisible(true);
            toastTimer = window.setTimeout(() => setToastVisible(false), 5000);
          });
        }
      }
    }, 200);

    return () => {
      window.clearInterval(timer);
      if (toastTimer) window.clearTimeout(toastTimer);
    };
  }, [open, cliLines, initialPrompt]);

  if (!open) return null;

  const isDone = progress >= 100;
  const currentStage =
    [...STAGES].reverse().find((stage) => progress >= stage.min) ?? STAGES[0];

  const handleFinalizeClick = async () => {
    if (!hasCopiedRef.current) {
      hasCopiedRef.current = true;
      const copied = await copyToClipboard(initialPrompt);
      setAutoCopied(copied);
    }
    window.open('https://aistudio.google.com/', '_blank', 'noopener,noreferrer');
    onFinalize(initialPrompt);
  };

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
        <div className="w-full max-w-2xl rounded-2xl border border-white/[0.12] bg-[#090A0F] p-5 sm:p-6 shadow-2xl ring-1 ring-inset ring-white/[0.04] space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl border border-white/[0.1] bg-white/[0.03] flex items-center justify-center">
                {isDone ? (
                  <Check className="w-5 h-5 text-emerald-400" />
                ) : (
                  <Sparkles className="w-5 h-5 text-zinc-200 animate-pulse" />
                )}
              </div>
              <div>
                <h2 className="text-lg sm:text-xl font-bold text-white">
                  {currentStage.title}
                </h2>
                <p className="text-xs text-zinc-400">{currentStage.subtitle}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="text-right tabular-nums">
                <div className="text-xl sm:text-2xl font-mono font-bold text-white leading-none">
                  {progress}%
                </div>
                <div className="text-[10px] font-mono tracking-[0.14em] text-zinc-500 mt-1">
                  PROCESSADOS
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.06]"
                aria-label="Fechar modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-white/[0.1] bg-[#050508] overflow-hidden">
            <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/[0.06] bg-[#0C0D12]">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#FF5F56]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#FFBD2E]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#27C93F]" />
              </div>
              <span className="text-[11px] font-mono text-zinc-500">
                site-ia-engine — generating
              </span>
              <span className="w-10" />
            </div>

            <div className="h-[2px] w-full bg-white/[0.06] overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-zinc-500 via-white to-emerald-400 transition-[width] duration-200 ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>

            <div
              ref={logContainerRef}
              className="p-4 sm:p-5 min-h-[230px] max-h-[300px] overflow-y-auto font-mono text-xs leading-relaxed text-zinc-300 space-y-1.5"
            >
              {visibleLines.map((line, index) => (
                <div
                  key={`${index}-${line}`}
                  className={
                    line.startsWith('✓')
                      ? 'text-emerald-400'
                      : line.startsWith('$')
                        ? 'text-white font-semibold'
                        : 'text-zinc-300'
                  }
                >
                  {line}
                </div>
              ))}
              {!isDone && (
                <div className="inline-block w-2 h-4 bg-zinc-300 animate-pulse align-middle" />
              )}
            </div>
          </div>

          {!isDone ? (
            <p className="text-center text-[11px] font-mono tracking-[0.14em] text-zinc-500 uppercase">
              [ NÃO FECHE ESTA JANELA - a preparar o teu prompt ]
            </p>
          ) : (
            <div className="space-y-3 pt-1">
              <p className="text-center text-xs text-zinc-300">
                {autoCopied
                  ? 'Prompt copiado automaticamente! Abre o Google AI Studio e cola (Ctrl+V).'
                  : 'Abre o Google AI Studio para criar o teu site e cola o prompt copiado.'}
              </p>

              <button
                type="button"
                onClick={handleFinalizeClick}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3.5 text-sm font-semibold text-zinc-950 hover:bg-zinc-200 transition-colors"
              >
                <Sparkles className="w-4 h-4" />
                Finalizar o meu site profissional
                <ExternalLink className="w-4 h-4" />
              </button>

              <div className="text-center">
                <button
                  type="button"
                  onClick={onClose}
                  className="text-xs text-zinc-500 hover:text-zinc-300 transition-colors"
                >
                  Fechar
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {toastVisible && (
        <div className="fixed bottom-5 right-5 z-[60] max-w-sm rounded-xl border border-white/[0.14] bg-[#0B0C11] px-4 py-3 shadow-2xl flex items-start gap-3">
          <span className="mt-0.5 w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
          <div className="text-xs leading-snug text-zinc-200">
            <p className="font-semibold text-white">
              {autoCopied ? 'Prompt copiado automaticamente!' : 'Prompt pronto!'}
            </p>
            <p className="text-zinc-400 mt-0.5">
              Texto preparado para criar o teu site no Google AI Studio.
            </p>
          </div>
        </div>
      )}
    </>
  );
};