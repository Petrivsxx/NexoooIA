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
  { min: 0, title: 'Analisando seu nicho...', subtitle: 'Lendo o mercado do cliente' },
  { min: 22, title: 'Estruturando o projeto...', subtitle: 'Mapeando as seções' },
  { min: 52, title: 'Otimizando para vendas...', subtitle: 'Aplicando gatilhos mentais' },
  { min: 82, title: 'Finalizando o prompt...', subtitle: 'Ajustando os últimos detalhes' },
  { min: 100, title: 'Tudo pronto!', subtitle: 'Finalização liberada' },
];

async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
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

  const cliLines = useMemo(
    () => [
      '$ initializing site ia engine....',
      '- loading neural prompt model v4.2',
      '- context window: 128k tokens ready',
      "import { SiteIA } from '@nexo-ia/core';",
      `const project = new SiteIA({ name: "${projectName || 'Projeto'}", tier: "pro" });`,
      '- analyzing niche keywords....',
      '- optimizing conversion structure....',
      '- building sections: hero, features, cta',
      '- generating responsive layout grid....',
      '- injecting framer-motion animations....',
      '✓ tailwind tokens compiled',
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

    let current = 1;
    setProgress(1);
    setVisibleLines([cliLines[0]]);

    const progressTimer = window.setInterval(() => {
      current = Math.min(100, current + Math.floor(Math.random() * 8) + 5);
      setProgress(current);

      const lineIndex = Math.min(
        cliLines.length - 1,
        Math.floor((current / 100) * cliLines.length),
      );
      setVisibleLines(cliLines.slice(0, lineIndex + 1));

      if (current >= 100) {
        window.clearInterval(progressTimer);
        setVisibleLines(cliLines);

        if (!hasCopiedRef.current) {
          hasCopiedRef.current = true;
          void copyToClipboard(initialPrompt).then((copied) => {
            setAutoCopied(copied);
            setToastVisible(true);
            window.setTimeout(() => setToastVisible(false), 5000);
          });
        }
      }
    }, 220);

    return () => {
      window.clearInterval(progressTimer);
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
        <div className="w-full max-w-2xl rounded-2xl border border-white/[0.12] bg-[#090A0F] p-5 sm:p-6 shadow-2xl space-y-5">
          {/* Topo de progresso igual ao vídeo 2 */}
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
                <h2 className="text-lg sm:text-xl font-display font-bold text-white">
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

          {/* Janela estilo macOS terminal */}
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

            <div className="p-4 sm:p-5 min-h-[230px] max-h-[300px] overflow-y-auto font-mono text-xs leading-relaxed text-zinc-300 space-y-1.5">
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

          {/* Rodapé igual ao vídeo 2 */}
          {!isDone ? (
            <p className="text-center text-[11px] font-mono tracking-[0.14em] text-zinc-500 uppercase">
              [ NÃO FECHE ESTA JANELA - preparando seu prompt ]
            </p>
          ) : (
            <div className="space-y-3 pt-1">
              <p className="text-center text-xs text-zinc-300">
                {autoCopied
                  ? 'Prompt copiado automaticamente! Abra o Google AI Studio e cole (Ctrl+V).'
                  : 'Abra o Google AI Studio para criar seu site e cole o prompt copiado.'}
              </p>

              <button
                type="button"
                onClick={handleFinalizeClick}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3.5 text-sm font-semibold text-zinc-950 hover:bg-zinc-200 transition-colors"
              >
                <Sparkles className="w-4 h-4" />
                Finalizar meu site profissional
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

      {/* Toast inferior direito */}
      {toastVisible && (
        <div className="fixed bottom-5 right-5 z-[60] max-w-sm rounded-xl border border-white/[0.14] bg-[#0B0C11] px-4 py-3 shadow-2xl flex items-start gap-3">
          <span className="mt-0.5 w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
          <div className="text-xs leading-snug text-zinc-200">
            <p className="font-semibold text-white">
              {autoCopied ? 'Prompt copiado automaticamente!' : 'Prompt pronto!'}
            </p>
            <p className="text-zinc-400 mt-0.5">
              Texto preparado para criar seu site no Google AI Studio.
            </p>
          </div>
        </div>
      )}
    </>
  );
};