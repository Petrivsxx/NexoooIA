import React from 'react';

export interface PaletteOption {
  id: string;
  label: string;
  hex: string;
}

export const PALETTE_OPTIONS: PaletteOption[] = [
  { id: 'verde-folha', label: 'Verde Folha', hex: '#16a34a' },
  { id: 'azul-marinho', label: 'Azul Marinho', hex: '#1d4ed8' },
  { id: 'vermelho-pepperoni', label: 'Vermelho Pepperoni', hex: '#dc2626' },
  { id: 'azul-oceano', label: 'Azul Oceano', hex: '#0284c7' },
  { id: 'roxo-profundo', label: 'Roxo Profundo', hex: '#7c3aed' },
  { id: 'laranja-queimado', label: 'Laranja Queimado', hex: '#ea580c' },
  { id: 'preto-elegante', label: 'Preto Elegante', hex: '#18181b' },
  { id: 'dourado-premium', label: 'Dourado Premium', hex: '#ca8a04' },
];

interface PalettePickerProps {
  primaryId: string;
  secondaryId: string;
  onChangePrimary: (id: string) => void;
  onChangeSecondary: (id: string) => void;
}

export const PalettePicker: React.FC<PalettePickerProps> = ({
  primaryId,
  secondaryId,
  onChangePrimary,
  onChangeSecondary,
}) => {
  const primary =
    PALETTE_OPTIONS.find((p) => p.id === primaryId) ?? PALETTE_OPTIONS[0];
  const secondary =
    PALETTE_OPTIONS.find((p) => p.id === secondaryId) ?? PALETTE_OPTIONS[1];

  const renderSelect = (
    label: string,
    value: string,
    current: PaletteOption,
    onChange: (id: string) => void,
  ) => (
    <div className="space-y-1.5">
      <span className="block text-[10px] font-semibold tracking-[0.14em] uppercase text-zinc-400">
        {label}
      </span>
      <div className="relative flex items-center rounded-xl bg-[#09090d] border border-white/10 px-3 py-2">
        <span
          className="w-3.5 h-3.5 rounded-full shrink-0 mr-2.5 border border-white/20"
          style={{ backgroundColor: current.hex }}
        />
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full bg-transparent text-xs text-white focus:outline-none cursor-pointer"
        >
          {PALETTE_OPTIONS.map((opt) => (
            <option key={opt.id} value={opt.id} className="bg-[#09090d] text-white">
              {opt.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {renderSelect('Cor principal', primaryId, primary, onChangePrimary)}
        {renderSelect('Cor secundária', secondaryId, secondary, onChangeSecondary)}
      </div>

      <div className="space-y-1">
        <span className="block text-[10px] tracking-[0.14em] uppercase text-zinc-500">
          Pré-visualização da paleta
        </span>
        <div className="h-9 w-full rounded-xl overflow-hidden border border-white/10 grid grid-cols-2">
          <div style={{ backgroundColor: primary.hex }} />
          <div style={{ backgroundColor: secondary.hex }} />
        </div>
      </div>
    </div>
  );
};

export default PalettePicker;