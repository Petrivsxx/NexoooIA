import React from 'react';

export interface NicheItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface NicheGridBlockProps {
  stepNumber?: string;
  niches: NicheItem[];
  selectedNiche: string;
  onSelect: (id: string) => void;
}

export const NicheGridBlock: React.FC<NicheGridBlockProps> = ({
  stepNumber = '01',
  niches,
  selectedNiche,
  onSelect,
}) => (
  <div className="relative rounded-2xl border border-white/10 bg-[#07070a]/90 p-5 overflow-hidden">
    <span className="nexo-step-watermark" aria-hidden="true">
      {stepNumber}
    </span>

    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 relative z-10">
      {niches.map((niche) => {
        const Icon = niche.icon;
        const selected = selectedNiche === niche.id;
        return (
          <button
            key={niche.id}
            type="button"
            data-selected={selected}
            onClick={() => onSelect(niche.id)}
            className="nexo-niche-card aspect-square p-3 flex flex-col items-center justify-center gap-2 text-center"
          >
            <Icon className="w-5 h-5 text-zinc-200" />
            <span className="text-xs font-medium text-zinc-100 leading-tight">
              {niche.label}
            </span>
          </button>
        );
      })}
    </div>
  </div>
);

interface WhatsappShareBlockProps {
  message: string;
  siteUrl?: string;
  includeSiteLink: boolean;
  onToggleIncludeSiteLink: (value: boolean) => void;
}

export function buildWhatsappMessage(
  baseText: string,
  includeSiteLink: boolean,
  siteUrl?: string,
): string {
  if (!includeSiteLink || !siteUrl) return baseText;
  return `${baseText}\n\nPrévia do site: ${siteUrl}`;
}

export const WhatsappShareBlock: React.FC<WhatsappShareBlockProps> = ({
  message,
  siteUrl,
  includeSiteLink,
  onToggleIncludeSiteLink,
}) => {
  const finalText = buildWhatsappMessage(message, includeSiteLink, siteUrl);

  return (
    <div className="rounded-2xl border border-white/10 bg-[#07070a]/90 p-4 space-y-3">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-white">
            Enviar mensagem com o link do site
          </p>
          <p className="text-[11px] text-zinc-400">
            Anexa a prévia do site junto com a abordagem no WhatsApp.
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={includeSiteLink}
          onClick={() => onToggleIncludeSiteLink(!includeSiteLink)}
          className={`w-11 h-6 rounded-full transition-colors p-0.5 ${
            includeSiteLink ? 'bg-white' : 'bg-white/15'
          }`}
        >
          <span
            className={`block w-5 h-5 rounded-full transition-transform ${
              includeSiteLink
                ? 'translate-x-5 bg-zinc-950'
                : 'translate-x-0 bg-zinc-300'
            }`}
          />
        </button>
      </div>

      <pre className="rounded-xl bg-[#040406] border border-white/10 p-3 text-xs text-zinc-300 whitespace-pre-wrap font-sans">
        {finalText}
      </pre>
    </div>
  );
};

export default NicheGridBlock;