interface Props {
  email?: string;
  reason: string;
  expiresAt?: string | null;
  renewUrl: string;
  onLogout: () => void;
}

export function SubscriptionLockScreen({
  email,
  reason,
  expiresAt,
  renewUrl,
  onLogout,
}: Props) {
  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center p-6">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-zinc-950 p-6 space-y-4">
        <div className="flex items-center gap-3">
          <img src="/logo-nexo-ia.png" alt="Nexo IA" className="h-9 w-9 object-contain" />
          <div>
            <h1 className="text-lg font-semibold">Assinatura pendente</h1>
            <p className="text-xs text-zinc-400">{email}</p>
          </div>
        </div>

        <p className="text-sm text-zinc-300">
          Seu acesso ao <strong>Nexo IA</strong> está bloqueado ({reason}).
          {expiresAt ? ` Vencimento: ${new Date(expiresAt).toLocaleDateString("pt-BR")}.` : ""}
        </p>

        <div className="flex flex-col gap-2 pt-2">
          <a
            href={renewUrl}
            target="_blank"
            rel="noreferrer"
            className="w-full text-center rounded-xl bg-white text-black font-medium py-2.5 text-sm hover:bg-zinc-200 transition"
          >
            Renovar na Cakto
          </a>
          <button
            type="button"
            onClick={onLogout}
            className="w-full rounded-xl border border-white/15 py-2.5 text-sm text-zinc-300 hover:bg-white/5 transition"
          >
            Sair da conta
          </button>
        </div>
      </div>
    </div>
  );
}