import React, { useState } from 'react';
import { ArrowLeft, LogIn, Eye, EyeOff, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { NexoLogo } from './NexoLogo';

interface LoginModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({ open, onClose, onSuccess }) => {
  const { signInWithPassword } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [successToast, setSuccessToast] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!open) return null;

  const finishWithTransition = () => {
    setSuccessToast(true);
    setTimeout(() => {
      setSuccessToast(false);
      onSuccess();
    }, 520);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    const { error } = await signInWithPassword(email, password);
    setSubmitting(false);
    if (error) {
      setErrorMsg(error);
      return;
    }
    finishWithTransition();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#030305] bg-nexo-grid p-4 overflow-y-auto animate-nexo-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="login-modal-title"
    >
      <div className="w-full max-w-sm relative my-8">
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white mb-5 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Voltar
        </button>

        <div className="bg-[#0B0B0F] border border-white/[0.1] rounded-2xl p-7 sm:p-8 shadow-[0_24px_80px_rgba(0,0,0,0.7)] animate-nexo-modal">
          <div className="text-center mb-5">
            <div className="flex justify-center mb-4">
              <NexoLogo size={38} showWordmark />
            </div>
            <h2
              id="login-modal-title"
              className="text-xl font-display font-bold tracking-tight text-white"
            >
              Entrar
            </h2>
            <p className="text-xs text-zinc-400 mt-1">
              Bem-vindo de volta à Nexo IA.
            </p>
          </div>

          <div
            role="alert"
            className="mb-5 rounded-xl border-2 border-amber-400 bg-amber-500/15 px-3.5 py-3 text-left text-amber-100"
          >
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-amber-300">
              Comprou na Cakto? Leia antes de entrar
            </p>
            <p className="mt-1 text-xs leading-relaxed">
              Use o <strong className="text-white underline">mesmo e-mail da compra</strong> e a senha inicial{' '}
              <kbd className="rounded bg-amber-400 px-1.5 py-0.5 font-mono text-xs font-extrabold text-zinc-950">
                12345678
              </kbd>
              .
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="login-email" className="block text-[11px] font-medium text-zinc-400 mb-1.5">
                Email
              </label>
              <input
                id="login-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="seuemail@empresa.com"
                className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-lg bg-zinc-200 text-zinc-950 placeholder:text-zinc-500 border border-white/20 focus:outline-none focus:ring-2 focus:ring-white/40"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="login-password" className="text-[11px] font-medium text-zinc-400">
                  Senha
                </label>
                <span className="text-[10px] text-zinc-500">Esqueceu a senha?</span>
              </div>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 pr-10 text-xs sm:text-sm rounded-lg bg-zinc-200 text-zinc-950 placeholder:text-zinc-500 border border-white/20 focus:outline-none focus:ring-2 focus:ring-white/40"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-600 hover:text-zinc-900"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {errorMsg && (
              <p className="text-xs text-rose-300 bg-rose-500/10 border border-rose-500/25 rounded-lg px-3 py-2">
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting || successToast}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-white/[0.08] border border-white/[0.16] text-white font-semibold text-xs sm:text-sm hover:bg-white hover:text-zinc-950 transition-all disabled:opacity-60"
            >
              <LogIn className="w-4 h-4" />
              {submitting ? 'Entrando...' : 'Entrar'}
            </button>
          </form>
        </div>
      </div>

      {/* Bottom-right success toast matching video 00:53 */}
      {successToast && (
        <div className="fixed bottom-5 right-5 z-50 inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-[#0D0D12] border border-emerald-500/40 text-xs text-white shadow-xl animate-nexo-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          Login realizado com sucesso!
        </div>
      )}
    </div>
  );
};