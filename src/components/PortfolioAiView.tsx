import React, { useState } from 'react';
import { Sparkles, Copy, Check, Download, X } from 'lucide-react';
import { SpotlightCard } from './SpotlightCard';

const SITE_TYPES = [
  'Portfólio Pessoal',
  'Agência / Studio',
  'Landing Page Freelancer',
  'Vitrine de Projetos',
];

const VISUAL_STYLES = [
  'Dark Minimalista',
  'Editorial Sofisticado',
  'Clean Corporativo',
  'Moderno com Contraste',
];

const SECTION_OPTIONS = [
  'Hero de Impacto',
  'Sobre Mim',
  'Serviços',
  'Portfólio / Projetos',
  'Diferenciais',
  'Como Funciona',
  'Depoimentos',
  'Perguntas Frequentes',
  'Contato & WhatsApp',
];

const COLOR_PRESETS = [
  { label: 'Obsidian & Gelo', hex: '#E4E4E7' },
  { label: 'Céu Elétrico', hex: '#38BDF8' },
  { label: 'Esmeralda', hex: '#10B981' },
  { label: 'Âmbar Luxo', hex: '#F59E0B' },
  { label: 'Violeta', hex: '#8B5CF6' },
];

export const PortfolioAiView: React.FC = () => {
  const [siteType, setSiteType] = useState(SITE_TYPES[0]);
  const [name, setName] = useState('');
  const [profession, setProfession] = useState('Web Designer & Criador de Sites com IA');
  const [headline, setHeadline] = useState(
    'Transformo negócios locais em marcas digitais que vendem todos os dias.',
  );
  const [about, setAbout] = useState(
    'Especialista em páginas rápidas, responsivas e focadas em conversão direta pelo WhatsApp.',
  );
  const [services, setServices] = useState(
    'Landing pages de alta conversão, cardápios digitais PWA, sites institucionais e otimização de presença local.',
  );
  const [differentials, setDifferentials] = useState(
    'Entrega rápida, design sob medida sem templates genéricos, suporte próximo e estrutura pronta para celular.',
  );
  const [audience, setAudience] = useState(
    'Barbearias, clínicas, restaurantes, hamburguerias e prestadores de serviços locais.',
  );
  const [city, setCity] = useState('São Paulo, SP (atendimento online para todo o Brasil)');
  const [primaryAction, setPrimaryAction] = useState('Pedir orçamento no WhatsApp');
  const [visualStyle, setVisualStyle] = useState(VISUAL_STYLES[0]);
  const [accentColor, setAccentColor] = useState('#E4E4E7');
  const [selectedSections, setSelectedSections] = useState<string[]>([
    'Hero de Impacto',
    'Serviços',
    'Portfólio / Projetos',
    'Como Funciona',
    'Contato & WhatsApp',
  ]);
  const [whatsapp, setWhatsapp] = useState('');
  const [instagram, setInstagram] = useState('');
  const [notes, setNotes] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [promptText, setPromptText] = useState('');
  const [copied, setCopied] = useState(false);

  const toggleSection = (section: string) => {
    setSelectedSections((prev) =>
      prev.includes(section) ? prev.filter((item) => item !== section) : [...prev, section],
    );
  };

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    const displayName = name.trim() || 'Seu Nome / Agência';
    const sectionsFormatted =
      selectedSections.length > 0
        ? selectedSections.map((s) => `- ${s}`).join('\n')
        : '- Hero, Serviços, Portfólio, Sobre e Contato';

    const generated = [
      `Atue como um designer de produto e desenvolvedor front-end sênior.`,
      `Crie um ${siteType} completo e responsivo para "${displayName}".`,
      ``,
      `1. POSICIONAMENTO E COPY`,
      `- Nome / Marca: ${displayName}`,
      `- Profissão / Segmento: ${profession.trim()}`,
      `- Título / Frase de impacto (Hero): "${headline.trim()}"`,
      `- Sobre: ${about.trim()}`,
      `- Público-alvo: ${audience.trim()}`,
      `- Cidade / Região: ${city.trim()}`,
      ``,
      `2. SERVIÇOS E DIFERENCIAIS`,
      `- Serviços oferecidos: ${services.trim()}`,
      `- Diferenciais competitivos: ${differentials.trim()}`,
      `- Ação principal (CTA): ${primaryAction}`,
      ``,
      `3. DIREÇÃO VISUAL`,
      `- Estilo visual: ${visualStyle}`,
      `- Cor de destaque: ${accentColor} (garanta alto contraste WCAG AA)`,
      `- Layout limpo, tipografia editorial nítida, bordas finas e transições suaves.`,
      ``,
      `4. SEÇÕES OBRIGATÓRIAS`,
      sectionsFormatted,
      ``,
      `5. CONTATOS REAIS`,
      `- WhatsApp: ${whatsapp.trim() || '(00) 00000-0000'}`,
      `- Instagram / Link: ${instagram.trim() || '@seuinstagram'}`,
      notes.trim() ? `- Observações adicionais: ${notes.trim()}` : '',
      ``,
      `6. REQUISITOS TÉCNICOS`,
      `- React + TypeScript + Tailwind CSS.`,
      `- 100% responsivo (390px a 1440px), sem erros de console.`,
      `- Textos diretos em português do Brasil, persuasivos e sem clichês.`,
    ]
      .filter((line) => line !== '')
      .join('\n');

    setPromptText(generated);
    setModalOpen(true);
    setCopied(false);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(promptText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleDownload = () => {
    const blob = new Blob([promptText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `prompt-portfolio-${(name.trim() || 'nexo').toLowerCase().replace(/\s+/g, '-')}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const inputClass =
    'w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#050507] border border-white/[0.1] text-white placeholder:text-zinc-600 focus:outline-none focus:border-white/30 transition-colors';

  const labelClass =
    'flex items-center gap-2 text-[10px] font-mono tracking-[0.14em] text-zinc-400 uppercase mb-2';

  return (
    <div className="max-w-3xl mx-auto py-4 space-y-8 animate-nexo-in">
      {/* Centered Header matching video 01:04 */}
      <div className="text-center">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-md border border-white/[0.1] bg-white/[0.02] text-[10px] tracking-[0.16em] text-zinc-400 mb-5">
          <span className="w-1 h-1 rounded-full bg-zinc-400" />
          GERADOR DE PORTFÓLIO
        </div>
        <h1 className="text-3xl sm:text-5xl font-display font-bold tracking-tight text-white">
          Monte seu portfólio perfeito
        </h1>
        <div className="heading-underline-glow" aria-hidden="true" />
        <p className="mt-4 text-sm text-zinc-400 max-w-md mx-auto leading-relaxed">
          Preencha os 12 blocos abaixo e gere o prompt completo para colocar sua vitrine comercial
          no ar em minutos.
        </p>
      </div>

      {/* Framed 01-12 Form matching video 01:04 */}
      <SpotlightCard className="p-6 sm:p-8">
        <form onSubmit={handleGenerate} className="space-y-6">
          {/* 01 TIPO DE SITE */}
          <div>
            <label className={labelClass}>
              <span className="text-zinc-500">01</span>
              TIPO DE SITE
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {SITE_TYPES.map((type) => {
                const active = siteType === type;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setSiteType(type)}
                    className={`px-3 py-2.5 rounded-xl border text-xs font-medium transition-colors text-center ${
                      active
                        ? 'bg-white text-zinc-950 border-white font-semibold'
                        : 'bg-[#050507] border-white/[0.09] text-zinc-300 hover:border-white/25 hover:text-white'
                    }`}
                  >
                    {type}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {/* 02 */}
            <div>
              <label htmlFor="pf-name" className={labelClass}>
                <span className="text-zinc-500">02</span>
                SEU NOME OU NOME DA AGÊNCIA
              </label>
              <input
                id="pf-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex.: Rafael Santos Studio"
                className={inputClass}
              />
            </div>

            {/* 03 */}
            <div>
              <label htmlFor="pf-profession" className={labelClass}>
                <span className="text-zinc-500">03</span>
                PROFISSÃO / SEGMENTO
              </label>
              <input
                id="pf-profession"
                type="text"
                required
                value={profession}
                onChange={(e) => setProfession(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          {/* 04 */}
          <div>
            <label htmlFor="pf-headline" className={labelClass}>
              <span className="text-zinc-500">04</span>
              TÍTULO / FRASE DE IMPACTO
            </label>
            <input
              id="pf-headline"
              type="text"
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              className={inputClass}
            />
          </div>

          {/* 05 */}
          <div>
            <label htmlFor="pf-about" className={labelClass}>
              <span className="text-zinc-500">05</span>
              SOBRE VOCÊ
            </label>
            <textarea
              id="pf-about"
              rows={2}
              value={about}
              onChange={(e) => setAbout(e.target.value)}
              className={inputClass}
            />
          </div>

          {/* 06 */}
          <div>
            <label htmlFor="pf-services" className={labelClass}>
              <span className="text-zinc-500">06</span>
              SERVIÇOS
            </label>
            <textarea
              id="pf-services"
              rows={2}
              value={services}
              onChange={(e) => setServices(e.target.value)}
              className={inputClass}
            />
          </div>

          {/* 07 */}
          <div>
            <label htmlFor="pf-diff" className={labelClass}>
              <span className="text-zinc-500">07</span>
              DIFERENCIAIS
            </label>
            <textarea
              id="pf-diff"
              rows={2}
              value={differentials}
              onChange={(e) => setDifferentials(e.target.value)}
              className={inputClass}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {/* 08 */}
            <div>
              <label htmlFor="pf-audience" className={labelClass}>
                <span className="text-zinc-500">08</span>
                PÚBLICO-ALVO
              </label>
              <input
                id="pf-audience"
                type="text"
                value={audience}
                onChange={(e) => setAudience(e.target.value)}
                className={inputClass}
              />
            </div>

            {/* 09 */}
            <div>
              <label htmlFor="pf-city" className={labelClass}>
                <span className="text-zinc-500">09</span>
                CIDADE / REGIÃO
              </label>
              <input
                id="pf-city"
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          {/* 10 */}
          <div>
            <label htmlFor="pf-action" className={labelClass}>
              <span className="text-zinc-500">10</span>
              AÇÃO PRINCIPAL
            </label>
            <select
              id="pf-action"
              value={primaryAction}
              onChange={(e) => setPrimaryAction(e.target.value)}
              className={inputClass}
            >
              <option value="Pedir orçamento no WhatsApp">Pedir orçamento no WhatsApp</option>
              <option value="Agendar reunião estratégica">Agendar reunião estratégica</option>
              <option value="Ver projetos e contratar">Ver projetos e contratar</option>
              <option value="Solicitar proposta comercial">Solicitar proposta comercial</option>
            </select>
          </div>

          {/* 11 */}
          <div>
            <label className={labelClass}>
              <span className="text-zinc-500">11</span>
              ESTILO VISUAL
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {VISUAL_STYLES.map((style) => {
                const active = visualStyle === style;
                return (
                  <button
                    key={style}
                    type="button"
                    onClick={() => setVisualStyle(style)}
                    className={`px-3 py-2.5 rounded-xl border text-xs font-medium transition-colors text-center ${
                      active
                        ? 'bg-white text-zinc-950 border-white font-semibold'
                        : 'bg-[#050507] border-white/[0.09] text-zinc-300 hover:border-white/25 hover:text-white'
                    }`}
                  >
                    {style}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 12 */}
          <div>
            <label className={labelClass}>
              <span className="text-zinc-500">12</span>
              PALETA DE CORES
            </label>
            <div className="flex flex-wrap items-center gap-2 mb-3">
              {COLOR_PRESETS.map((preset) => (
                <button
                  key={preset.hex}
                  type="button"
                  onClick={() => setAccentColor(preset.hex)}
                  className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs transition-colors ${
                    accentColor.toLowerCase() === preset.hex.toLowerCase()
                      ? 'border-white/40 bg-white/[0.08] text-white'
                      : 'border-white/[0.08] bg-[#050507] text-zinc-400 hover:text-white'
                  }`}
                >
                  <span
                    className="w-3 h-3 rounded-full border border-white/20"
                    style={{ backgroundColor: preset.hex }}
                  />
                  {preset.label}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2.5 max-w-xs">
              <input
                type="color"
                value={accentColor}
                onChange={(e) => setAccentColor(e.target.value)}
                aria-label="Cor de destaque do portfólio"
                className="w-11 h-10 rounded-lg border border-white/15 bg-transparent cursor-pointer shrink-0"
              />
              <input
                type="text"
                value={accentColor}
                onChange={(e) => setAccentColor(e.target.value)}
                className="w-full px-3 py-2 text-xs font-mono rounded-xl bg-[#050507] border border-white/[0.1] text-white"
              />
            </div>
          </div>

          {/* Multi-select sections */}
          <div className="pt-2 border-t border-white/[0.06]">
            <label className={labelClass}>SEÇÕES QUE O SITE DEVE TER</label>
            <div className="flex flex-wrap gap-2">
              {SECTION_OPTIONS.map((sec) => {
                const selected = selectedSections.includes(sec);
                return (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => toggleSection(sec)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs transition-colors ${
                      selected
                        ? 'bg-white/[0.1] border-white/30 text-white font-medium'
                        : 'bg-[#050507] border-white/[0.08] text-zinc-400 hover:text-white'
                    }`}
                  >
                    {selected && <Check className="w-3 h-3 text-emerald-400" />}
                    {sec}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Contact & Notes */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-white/[0.06]">
            <div>
              <label htmlFor="pf-whatsapp" className={labelClass}>
                WHATSAPP
              </label>
              <input
                id="pf-whatsapp"
                type="text"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="(11) 99999-9999"
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="pf-instagram" className={labelClass}>
                INSTAGRAM
              </label>
              <input
                id="pf-instagram"
                type="text"
                value={instagram}
                onChange={(e) => setInstagram(e.target.value)}
                placeholder="@seuperfil"
                className={inputClass}
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="pf-notes" className={labelClass}>
                OBSERVAÇÕES (OPCIONAL)
              </label>
              <textarea
                id="pf-notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Ex.: Incluir botão flutuante de WhatsApp e dark mode nativo."
                className={inputClass}
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white text-zinc-950 font-bold text-xs tracking-[0.1em] uppercase hover:bg-zinc-200 transition-colors shadow-[0_0_28px_rgba(255,255,255,0.12)]"
          >
            <Sparkles className="w-4 h-4" />
            GERAR MEU PORTFÓLIO PROFISSIONAL
          </button>
        </form>
      </SpotlightCard>

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="portfolio-modal-title"
        >
          <div className="w-full max-w-2xl bg-[#09090B] border border-white/15 rounded-2xl overflow-hidden animate-nexo-modal">
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.08] bg-[#07070A]">
              <h2 id="portfolio-modal-title" className="text-sm font-semibold text-white">
                Prompt do seu Portfólio IA
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Fechar modal"
                className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.06]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <textarea
                rows={13}
                value={promptText}
                onChange={(e) => setPromptText(e.target.value)}
                className="w-full p-4 rounded-xl bg-[#050507] border border-white/10 text-xs font-mono text-zinc-200 leading-relaxed focus:outline-none focus:border-white/30"
              />
              <div className="flex flex-wrap items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={handleDownload}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-white/15 text-xs font-medium text-zinc-200 hover:bg-white/[0.06] transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  Baixar .txt
                </button>
                <button
                  type="button"
                  onClick={() => void handleCopy()}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-white text-zinc-950 font-semibold text-xs hover:bg-zinc-200 transition-colors"
                >
                  {copied ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  {copied ? 'Copiado!' : 'Copiar prompt'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
