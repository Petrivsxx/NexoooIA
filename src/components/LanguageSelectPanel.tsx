import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Globe2, Search, X } from 'lucide-react';
import { WORLD_LANGUAGES, type WorldLanguageOption } from '../data/worldLanguages';

interface LanguageSelectPanelProps {
  value: string;
  onChange: (option: WorldLanguageOption) => void;
}

export const LanguageSelectPanel: React.FC<LanguageSelectPanelProps> = ({ value, onChange }) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const selected = useMemo(
    () =>
      WORLD_LANGUAGES.find((item) => item.label === value || item.code === value) ??
      WORLD_LANGUAGES[0],
    [value],
  );

  useEffect(() => {
    const onOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  useEffect(() => {
    if (open) {
      window.setTimeout(() => inputRef.current?.focus(), 20);
    } else {
      setQuery('');
    }
  }, [open]);

  const trimmed = query.trim().toLowerCase();

  const filtered = useMemo(() => {
    if (!trimmed) return WORLD_LANGUAGES;
    return WORLD_LANGUAGES.filter(
      (item) =>
        item.label.toLowerCase().includes(trimmed) ||
        item.nativeName.toLowerCase().includes(trimmed) ||
        item.code.toLowerCase().includes(trimmed) ||
        item.iso.toLowerCase().includes(trimmed),
    );
  }, [trimmed]);

  const popularList = useMemo(
    () => filtered.filter((item) => item.popular),
    [filtered],
  );

  const renderRow = (item: WorldLanguageOption) => {
    const active = item.code === selected.code;
    return (
      <button
        key={`${item.code}-${item.label}`}
        type="button"
        role="option"
        aria-selected={active}
        onClick={() => {
          onChange(item);
          setOpen(false);
        }}
        className={`w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-lg text-left transition-colors ${
          active
            ? 'bg-white/[0.14] text-white border border-white/15'
            : 'text-zinc-300 hover:bg-white/[0.06] hover:text-white border border-transparent'
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="text-base leading-none shrink-0" aria-hidden="true">
            {item.flag}
          </span>
          <div className="min-w-0">
            <span className="block text-xs font-medium truncate">{item.label}</span>
            <span className="block text-[10px] text-zinc-500 truncate">{item.nativeName}</span>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-[10px] font-mono text-zinc-500">{item.code}</span>
          {active && <Check className="w-3.5 h-3.5 text-emerald-400" />}
        </div>
      </button>
    );
  };

  return (
    <div ref={containerRef} className="relative min-w-[220px] sm:min-w-[260px]">
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="listbox"
        onClick={() => setOpen((prev) => !prev)}
        className="w-full flex items-center justify-between gap-3 rounded-xl bg-[#050508] border border-white/15 px-3.5 py-2 text-xs text-white hover:border-white/30 transition-colors"
      >
        <span className="flex items-center gap-2.5 min-w-0">
          <span className="text-sm leading-none shrink-0" aria-hidden="true">
            {selected.flag}
          </span>
          <span className="truncate font-medium">{selected.label}</span>
          <span className="hidden sm:inline-block px-1.5 py-0.5 rounded bg-white/[0.06] text-[10px] font-mono text-zinc-400 shrink-0">
            {selected.iso}
          </span>
        </span>
        <ChevronDown
          className={`w-4 h-4 text-zinc-400 shrink-0 transition-transform ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          className="absolute left-0 sm:left-auto sm:right-0 top-full mt-2 z-50 w-[min(92vw,370px)] rounded-2xl bg-[#0b0b10] border border-white/15 shadow-2xl overflow-hidden"
        >
          <div className="p-2.5 border-b border-white/10 bg-[#08080c] space-y-2">
            <div className="flex items-center justify-between px-1">
              <span className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-[0.14em] text-zinc-400">
                <Globe2 className="w-3.5 h-3.5 text-zinc-300" />
                Idiomas do mundo
              </span>
              <span className="text-[10px] font-mono text-zinc-500">
                {filtered.length} opções
              </span>
            </div>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar idioma, código ou nome nativo..."
                className="w-full rounded-xl bg-[#050508] border border-white/12 pl-8 pr-8 py-2 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-white/30"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Limpar busca"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          <div className="max-h-72 overflow-y-auto p-2 space-y-3">
            {filtered.length === 0 ? (
              <div className="py-8 text-center text-xs text-zinc-500">
                Nenhum idioma encontrado para &ldquo;{query}&rdquo;.
              </div>
            ) : (
              <>
                {!trimmed && popularList.length > 0 && (
                  <div className="space-y-1">
                    <p className="px-2 text-[10px] font-mono uppercase tracking-[0.14em] text-zinc-500">
                      Em destaque
                    </p>
                    <div className="space-y-0.5">{popularList.map(renderRow)}</div>
                  </div>
                )}

                <div className="space-y-1">
                  {!trimmed && (
                    <p className="px-2 text-[10px] font-mono uppercase tracking-[0.14em] text-zinc-500">
                      Todos os idiomas
                    </p>
                  )}
                  <div className="space-y-0.5">{filtered.map(renderRow)}</div>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};