import React, { useState } from 'react';

interface NexoLogoProps {
  size?: number;
  showWordmark?: boolean;
  className?: string;
}

export const NexoLogo: React.FC<NexoLogoProps> = ({
  size = 28,
  showWordmark = false,
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <span className={`inline-flex items-center gap-2.5 shrink-0 ${className}`}>
      {!imgFailed ? (
        <img
          src="/logo-nexo-ia.png"
          alt="Nexo IA"
          width={size}
          height={size}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          style={{
            width: size,
            height: size,
            filter: 'brightness(1.08) contrast(1.28)',
            maskImage: 'radial-gradient(circle, black 50%, transparent 78%)',
            WebkitMaskImage: 'radial-gradient(circle, black 50%, transparent 78%)',
          }}
          className="object-contain mix-blend-screen shrink-0 select-none"
        />
      ) : (
        <svg
          width={size}
          height={size}
          viewBox="0 0 36 36"
          fill="none"
          aria-hidden="true"
          className="shrink-0"
        >
          <path
            d="M7 27V9L18 19V9"
            stroke="#F4F4F5"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M18 27V17L29 27V9"
            stroke="#D4D4D8"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="18" cy="18" r="2.2" fill="#FFFFFF" />
        </svg>
      )}
      {showWordmark && (
        <span className="font-display font-bold tracking-tight text-white whitespace-nowrap shrink-0 text-[15px]">
          Nexo IA
        </span>
      )}
    </span>
  );
};
