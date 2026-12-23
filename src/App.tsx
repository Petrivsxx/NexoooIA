/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LandingPage } from './components/LandingPage';
import { LoginModal } from './components/LoginModal';
import { LockScreen } from './components/LockScreen';
import { AppShell } from './components/AppShell';
import { NexoLogo } from './components/NexoLogo';

const ADMIN_EMAILS = new Set([
  'acessoadmnexoia@gmail.com',
  'acessoadmnexoia2@gmail.com',
]);

const NexoRoot: React.FC = () => {
  const { profile, loading, isExpired } = useAuth();
  const [loginOpen, setLoginOpen] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#050507] flex items-center justify-center relative overflow-hidden">
        <div
          className="nexo-ambient-glow pointer-events-none fixed -top-32 left-1/2 -translate-x-1/2 w-[520px] h-[260px] rounded-full bg-white/[0.06] blur-3xl"
          aria-hidden="true"
        />
        <div className="relative z-10 flex flex-col items-center gap-3 nexo-animate-in">
          <NexoLogo size={42} />
          <p className="text-xs text-zinc-500">Carregando workspace...</p>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <>
        <LandingPage onOpenLogin={() => setLoginOpen(true)} />
        <LoginModal
          open={loginOpen}
          onClose={() => setLoginOpen(false)}
          onSuccess={() => setLoginOpen(false)}
        />
      </>
    );
  }

  const profileWithRole = profile as typeof profile & {
    funcao?: string | null;
    role?: string | null;
  };

  const normalizedEmail = profile.email?.trim().toLowerCase() ?? '';
  const isAdmin =
    profileWithRole.funcao === 'admin' ||
    profileWithRole.role === 'admin' ||
    ADMIN_EMAILS.has(normalizedEmail);

  if (isExpired && !isAdmin) {
    return <LockScreen />;
  }

  return <AppShell />;
};

export default function App() {
  const [gmpQuotaExceeded, setGmpQuotaExceeded] = useState(false);

  useEffect(() => {
    const handleQuota = () => setGmpQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', handleQuota);
  }, []);

  return (
    <AuthProvider>
      <div className="nexo-vignette-overlay" aria-hidden="true" />
      <div className="nexo-grain-overlay" aria-hidden="true" />
      {gmpQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}
      <NexoRoot />
    </AuthProvider>
  );
}