import React, { useState } from 'react';
import { Send, Bot, Sparkles } from 'lucide-react';
import { generateMentorReply } from '../lib/nexoData';
import { SpotlightCard } from './SpotlightCard';

interface ChatMessage {
  id: string;
  role: 'assistant' | 'user';
  text: string;
}

const QUICK_PROMPTS = [
  'Como precificar um site para barbearia?',
  'Qual abordagem usar no WhatsApp?',
  'Como estruturar um prompt profissional?',
  'Como responder "está caro"?',
];

export const MentorAiView: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');

  const sendMessage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };
    const replyMsg: ChatMessage = {
      id: `a-${Date.now() + 1}`,
      role: 'assistant',
      text: generateMentorReply(trimmed),
    };
    setMessages((prev) => [...prev, userMsg, replyMsg]);
    setInput('');
  };

  return (
    <div className="max-w-4xl mx-auto py-4">
      <SpotlightCard className="flex flex-col h-[calc(100vh-140px)] min-h-[540px]">
        {/* Header bar matching reference */}
        <div className="px-6 py-4 border-b border-white/[0.07] flex items-center gap-3.5">
          <span className="w-10 h-10 rounded-full border border-white/[0.14] bg-white/[0.04] flex items-center justify-center shrink-0">
            <Bot className="w-4.5 h-4.5 text-zinc-200" />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-sm sm:text-base font-display font-bold text-white">
                Mentor IA Nexo
              </h1>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-white/[0.12] bg-white/[0.04] text-[10px] tracking-[0.1em] text-zinc-300">
                <Sparkles className="w-2.5 h-2.5" />
                DISPONÍVEL
              </span>
            </div>
            <p className="text-xs text-zinc-500 mt-0.5 truncate">
              Tire dúvidas sobre como usar o Nexo IA e suas funcionalidades
            </p>
          </div>
        </div>

        {/* Thread or centered empty state matching reference */}
        <div className="flex-1 overflow-y-auto px-6 py-6 flex flex-col">
          {messages.length === 0 ? (
            <div className="my-auto flex flex-col items-center justify-center text-center py-8 max-w-md mx-auto">
              <span className="w-14 h-14 rounded-2xl border border-white/[0.12] bg-white/[0.03] flex items-center justify-center mb-5">
                <Sparkles className="w-6 h-6 text-zinc-200" />
              </span>
              <h2 className="text-xl font-display font-bold text-white mb-2">
                Como posso te ajudar hoje?
              </h2>
              <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed mb-6">
                O Mentor IA ajuda você a navegar pelo Nexo IA: precificação, como gerar o prompt
                do site, scripts de abordagem, prospecção e quebra de objeções.
              </p>

              <div className="flex flex-wrap justify-center gap-2">
                {QUICK_PROMPTS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => sendMessage(q)}
                    className="px-3 py-1.5 rounded-lg border border-white/[0.1] bg-[#050507] text-[11px] text-zinc-300 hover:text-white hover:border-white/25 transition-colors"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-nexo-in`}
                >
                  <div
                    className={`max-w-[82%] rounded-2xl px-4 py-3 text-xs sm:text-sm leading-relaxed whitespace-pre-line ${
                      msg.role === 'user'
                        ? 'bg-white text-zinc-950 font-medium'
                        : 'bg-[#050507] border border-white/[0.1] text-zinc-200'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Input bar matching reference */}
        <div className="px-6 pt-3 pb-4 border-t border-white/[0.06] bg-[#060608]/80">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="flex items-center gap-2.5"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ex: como gero o prompt do site?"
              className="flex-1 px-4 py-3 text-xs sm:text-sm rounded-xl bg-[#050507] border border-white/[0.12] text-white placeholder:text-zinc-600 focus:outline-none focus:border-white/30"
            />
            <button
              type="submit"
              aria-label="Enviar mensagem"
              className="w-11 h-11 rounded-xl bg-zinc-200 text-zinc-950 hover:bg-white flex items-center justify-center transition-colors shrink-0 disabled:opacity-40"
              disabled={!input.trim()}
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
          <p className="text-center text-[10px] text-zinc-600 mt-2.5">
            O Mentor IA pode cometer erros. Confira informações importantes.
          </p>
        </div>
      </SpotlightCard>
    </div>
  );
};
