import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { DemoBuyerAccount, Profile, ProjectItem, UserRole, CaktoSale } from '../types/nexo';
import { isDemoSimulatorEnabled, isSupabaseConfigured, supabase } from '../lib/supabase';
import { addDaysToExpiry, isProfileExpired } from '../utils/nexoLogic';
import { INITIAL_DEMO_PROJECTS, INITIAL_DEMO_SALES } from '../lib/nexoData';

const STORAGE_KEYS = {
  sessionProfileId: 'nexo_demo_session_profile_id',
  demoBuyers: 'nexo_demo_buyers_v1',
  demoAdminProfile: 'nexo_demo_admin_profile_v1',
  projects: 'nexo_projects_v1',
  sales: 'nexo_cakto_sales_v1',
};

const ADMIN_EMAILS = new Set([
  'acessoadmnexoia@gmail.com',
  'acessoadmnexoia2@gmail.com',
]);

function normalizeAdminProfile(profile: Profile): Profile {
  const email = profile.email?.trim().toLowerCase() ?? '';
  if (ADMIN_EMAILS.has(email) || profile.role === 'admin') {
    return {
      ...profile,
      role: 'admin',
      plan_name: 'Administração',
      subscription_status: 'active',
      expires_at: profile.expires_at ?? addDaysToExpiry(null, 3650),
    };
  }
  return profile;
}

const DEFAULT_ADMIN_PROFILE: Profile = {
  id: 'demo-admin',
  email: 'admin@nexoia.com.br',
  full_name: 'Administrador Nexo',
  role: 'admin',
  plan_name: 'Administração',
  subscription_status: 'active',
  expires_at: addDaysToExpiry(null, 3650),
  created_at: new Date().toISOString(),
};

const DEFAULT_BUYER_PROFILE: Profile = {
  id: 'demo-buyer-1',
  email: 'cliente@nexoia.com.br',
  full_name: 'Lucas Mendes',
  role: 'member',
  plan_name: 'Plano Anual',
  subscription_status: 'active',
  expires_at: addDaysToExpiry(null, 365),
  created_at: new Date().toISOString(),
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors in restricted sandboxes
  }
}

export interface AuthContextValue {
  profile: Profile | null;
  loading: boolean;
  isDemoMode: boolean;
  isAdmin: boolean;
  isExpired: boolean;
  demoBuyers: DemoBuyerAccount[];
  projects: ProjectItem[];
  sales: CaktoSale[];
  signInWithPassword: (email: string, password: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  // Project CRUD (localStorage + optional Supabase sync)
  saveProject: (project: Omit<ProjectItem, 'id' | 'user_id' | 'created_at' | 'updated_at'>) => ProjectItem;
  updateProject: (id: string, patch: Partial<ProjectItem>) => void;
  duplicateProject: (id: string) => ProjectItem | null;
  deleteProject: (id: string) => void;
  // Demo Buyer Simulator helpers (only active when isDemoSimulatorEnabled)
  demoCreateBuyer: (params: {
    email: string;
    password: string;
    fullName: string;
    plan: 'mensal' | 'anual';
  }) => DemoBuyerAccount;
  demoApplyExtraDays: (buyerId: string, days: number, label: string, amountCents?: number) => void;
  demoSimulateExpiration: (buyerId: string, status?: 'expired' | 'canceled' | 'refunded') => void;
  demoSwitchToProfile: (profileId: string) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  const [demoBuyers, setDemoBuyers] = useState<DemoBuyerAccount[]>(() => {
    const stored = readStorage<DemoBuyerAccount[]>(STORAGE_KEYS.demoBuyers, []);
    if (stored.length > 0) return stored;
    return [{ profile: DEFAULT_BUYER_PROFILE, password: 'demo123' }];
  });

  const [projects, setProjects] = useState<ProjectItem[]>(() => {
    const stored = readStorage<ProjectItem[]>(STORAGE_KEYS.projects, []);
    return stored.length > 0 ? stored : INITIAL_DEMO_PROJECTS;
  });

  const [sales, setSales] = useState<CaktoSale[]>(() => {
    const stored = readStorage<CaktoSale[]>(STORAGE_KEYS.sales, []);
    return stored.length > 0 ? stored : INITIAL_DEMO_SALES;
  });

  useEffect(() => {
    writeStorage(STORAGE_KEYS.demoBuyers, demoBuyers);
  }, [demoBuyers]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.projects, projects);
  }, [projects]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.sales, sales);
  }, [sales]);

  const loadSupabaseProfile = useCallback(async (userId: string, fallbackEmail?: string) => {
    if (!supabase) return null;
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();

    if (error || !data) {
      const normalizedEmail = fallbackEmail?.trim().toLowerCase() ?? '';
      const isKnownAdmin = ADMIN_EMAILS.has(normalizedEmail);
      return {
        id: userId,
        email: fallbackEmail ?? '',
        full_name: isKnownAdmin
          ? 'Administrador Nexo'
          : (fallbackEmail?.split('@')[0] ?? 'Membro Nexo'),
        role: (isKnownAdmin ? 'admin' : 'member') as UserRole,
        plan_name: isKnownAdmin ? 'Administração' : 'Plano Mensal',
        subscription_status: isKnownAdmin ? 'active' : 'pending',
        expires_at: isKnownAdmin ? addDaysToExpiry(null, 3650) : null,
        created_at: new Date().toISOString(),
      } satisfies Profile;
    }

    return normalizeAdminProfile(data as Profile);
  }, []);

  const refreshProfile = useCallback(async () => {
    if (isSupabaseConfigured && supabase) {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        const fetched = await loadSupabaseProfile(user.id, user.email);
        setProfile(fetched);
      } else {
        setProfile(null);
      }
      return;
    }

    const sessionId = readStorage<string | null>(STORAGE_KEYS.sessionProfileId, null);
    if (!sessionId) {
      setProfile(null);
      return;
    }
    if (sessionId === DEFAULT_ADMIN_PROFILE.id) {
      const admin = readStorage<Profile>(STORAGE_KEYS.demoAdminProfile, DEFAULT_ADMIN_PROFILE);
      setProfile(admin);
      return;
    }
    const buyer = demoBuyers.find((b) => b.profile.id === sessionId);
    setProfile(buyer ? buyer.profile : null);
  }, [demoBuyers, loadSupabaseProfile]);

  useEffect(() => {
    let active = true;

    async function bootstrap() {
      if (isSupabaseConfigured && supabase) {
        const {
          data: { session },
        } = await supabase.auth.getSession();
        if (active && session?.user) {
          const fetched = await loadSupabaseProfile(session.user.id, session.user.email);
          if (active) setProfile(fetched);

          // Optional Supabase sync for projects and admin sales
          const { data: dbProjects } = await supabase
            .from('projects')
            .select('*')
            .eq('user_id', session.user.id)
            .order('created_at', { ascending: false });
          if (active && dbProjects && dbProjects.length > 0) {
            setProjects(dbProjects as ProjectItem[]);
          }

          if (fetched?.role === 'admin') {
            const { data: dbSales } = await supabase
              .from('cakto_sales')
              .select('*')
              .order('created_at', { ascending: false });
            if (active && dbSales) {
              setSales(dbSales as CaktoSale[]);
            }
          }
        }
        if (active) setLoading(false);
        return;
      }

      const sessionId = readStorage<string | null>(STORAGE_KEYS.sessionProfileId, null);
      if (sessionId === DEFAULT_ADMIN_PROFILE.id) {
        setProfile(readStorage<Profile>(STORAGE_KEYS.demoAdminProfile, DEFAULT_ADMIN_PROFILE));
      } else if (sessionId) {
        const buyers = readStorage<DemoBuyerAccount[]>(STORAGE_KEYS.demoBuyers, [
          { profile: DEFAULT_BUYER_PROFILE, password: 'demo123' },
        ]);
        const found = buyers.find((b) => b.profile.id === sessionId);
        setProfile(found ? found.profile : null);
      }
      if (active) setLoading(false);
    }

    bootstrap();

    if (isSupabaseConfigured && supabase) {
      const { data: listener } = supabase.auth.onAuthStateChange(async (_event, session) => {
        if (session?.user) {
          const fetched = await loadSupabaseProfile(session.user.id, session.user.email);
          if (active) setProfile(fetched);
        } else if (active) {
          setProfile(null);
        }
      });
      return () => {
        active = false;
        listener.subscription.unsubscribe();
      };
    }

    return () => {
      active = false;
    };
  }, [loadSupabaseProfile]);

  const signInWithPassword = useCallback(
    async (email: string, password: string): Promise<{ error: string | null }> => {
      const normalizedEmail = email.trim().toLowerCase();
      if (!normalizedEmail || !password.trim()) {
        return { error: 'Informe e-mail e senha para entrar.' };
      }

      if (isSupabaseConfigured && supabase) {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: normalizedEmail,
          password,
        });
        if (error) {
          return { error: error.message || 'Credenciais inválidas.' };
        }
        if (data.user) {
          const fetched = await loadSupabaseProfile(data.user.id, data.user.email);
          setProfile(fetched);
        }
        return { error: null };
      }

      // Explicit Demo/Local mode authentication
      if (normalizedEmail === DEFAULT_ADMIN_PROFILE.email && password === 'admin123') {
        writeStorage(STORAGE_KEYS.sessionProfileId, DEFAULT_ADMIN_PROFILE.id);
        setProfile(DEFAULT_ADMIN_PROFILE);
        return { error: null };
      }

      const matchedBuyer = demoBuyers.find(
        (b) => b.profile.email.toLowerCase() === normalizedEmail && b.password === password,
      );
      if (matchedBuyer) {
        writeStorage(STORAGE_KEYS.sessionProfileId, matchedBuyer.profile.id);
        setProfile(matchedBuyer.profile);
        return { error: null };
      }

      return {
        error:
          'Conta não encontrada no modo demo. Use admin@nexoia.com.br / admin123 ou cliente@nexoia.com.br / demo123.',
      };
    },
    [demoBuyers, loadSupabaseProfile],
  );

  const signOut = useCallback(async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    try {
      localStorage.removeItem(STORAGE_KEYS.sessionProfileId);
    } catch {
      // Ignore
    }
    setProfile(null);
  }, []);

  const saveProject = useCallback(
    (input: Omit<ProjectItem, 'id' | 'user_id' | 'created_at' | 'updated_at'>): ProjectItem => {
      const nowIso = new Date().toISOString();
      const newItem: ProjectItem = {
        ...input,
        id: `proj-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        user_id: profile?.id ?? 'demo-admin',
        created_at: nowIso,
        updated_at: nowIso,
      };
      setProjects((prev) => [newItem, ...prev]);

      if (isSupabaseConfigured && supabase && profile) {
        void supabase.from('projects').insert({
          user_id: profile.id,
          name: newItem.name,
          type: newItem.type,
          niche: newItem.niche,
          city: newItem.city,
          primary_color: newItem.primary_color,
          secondary_color: newItem.secondary_color,
          phone: newItem.phone,
          address: newItem.address,
          current_website: newItem.current_website,
          prompt: newItem.prompt,
        });
      }

      return newItem;
    },
    [profile],
  );

  const updateProject = useCallback((id: string, patch: Partial<ProjectItem>) => {
    const updatedAt = new Date().toISOString();
    setProjects((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch, updated_at: updatedAt } : item)),
    );
    if (isSupabaseConfigured && supabase) {
      void supabase
        .from('projects')
        .update({ ...patch, updated_at: updatedAt })
        .eq('id', id);
    }
  }, []);

  const duplicateProject = useCallback(
    (id: string): ProjectItem | null => {
      const source = projects.find((p) => p.id === id);
      if (!source) return null;
      return saveProject({
        name: `${source.name} (Cópia)`,
        type: source.type,
        niche: source.niche,
        city: source.city,
        primary_color: source.primary_color,
        secondary_color: source.secondary_color,
        phone: source.phone,
        address: source.address,
        current_website: source.current_website,
        prompt: source.prompt,
      });
    },
    [projects, saveProject],
  );

  const deleteProject = useCallback((id: string) => {
    setProjects((prev) => prev.filter((item) => item.id !== id));
    if (isSupabaseConfigured && supabase) {
      void supabase.from('projects').delete().eq('id', id);
    }
  }, []);

  const demoCreateBuyer = useCallback(
    ({
      email,
      password,
      fullName,
      plan,
    }: {
      email: string;
      password: string;
      fullName: string;
      plan: 'mensal' | 'anual';
    }): DemoBuyerAccount => {
      const days = plan === 'anual' ? 365 : 30;
      const amountCents = plan === 'anual' ? 49799 : 12089;
      const nowIso = new Date().toISOString();
      const newProfile: Profile = {
        id: `demo-buyer-${Date.now()}`,
        email: email.trim().toLowerCase(),
        full_name: fullName.trim() || 'Comprador Demo',
        role: 'member',
        plan_name: plan === 'anual' ? 'Plano Anual' : 'Plano Mensal',
        subscription_status: 'active',
        expires_at: addDaysToExpiry(null, days),
        created_at: nowIso,
      };
      const account: DemoBuyerAccount = {
        profile: newProfile,
        password: password || 'demo123',
      };
      setDemoBuyers((prev) => [account, ...prev]);

      // Register simulated Cakto sale
      setSales((prev) => [
        {
          id: `sale-${Date.now()}`,
          order_id: `CKT-DEMO-${Math.floor(1000 + Math.random() * 8999)}`,
          event_type: 'purchase_approved',
          customer_email: newProfile.email,
          customer_name: newProfile.full_name,
          product_id: plan === 'anual' ? 'nexo_anual' : 'nexo_mensal',
          product_name: `Nexo IA — ${newProfile.plan_name}`,
          amount_cents: amountCents,
          status: 'paid',
          days_added: days,
          created_at: nowIso,
        },
        ...prev,
      ]);

      return account;
    },
    [],
  );

  const demoApplyExtraDays = useCallback(
    (buyerId: string, days: number, label: string, amountCents = 8799) => {
      let targetEmail = '';
      let targetName = '';
      setDemoBuyers((prev) =>
        prev.map((acc) => {
          if (acc.profile.id !== buyerId) return acc;
          targetEmail = acc.profile.email;
          targetName = acc.profile.full_name;
          const nextProfile: Profile = {
            ...acc.profile,
            subscription_status: 'active',
            expires_at: addDaysToExpiry(acc.profile.expires_at, days),
          };
          if (profile?.id === buyerId) {
            setProfile(nextProfile);
          }
          return { ...acc, profile: nextProfile };
        }),
      );

      if (targetEmail) {
        setSales((prev) => [
          {
            id: `sale-bump-${Date.now()}`,
            order_id: `CKT-BUMP-${Math.floor(1000 + Math.random() * 8999)}`,
            event_type: 'order_bump_approved',
            customer_email: targetEmail,
            customer_name: targetName,
            product_id: days >= 365 ? 'nexo_bump_extra' : 'nexo_renovacao',
            product_name: label,
            amount_cents: amountCents,
            status: 'paid',
            days_added: days,
            created_at: new Date().toISOString(),
          },
          ...prev,
        ]);
      }
    },
    [profile?.id],
  );

  const demoSimulateExpiration = useCallback(
    (buyerId: string, status: 'expired' | 'canceled' | 'refunded' = 'expired') => {
      const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
      setDemoBuyers((prev) =>
        prev.map((acc) => {
          if (acc.profile.id !== buyerId) return acc;
          const nextProfile: Profile = {
            ...acc.profile,
            subscription_status: status,
            expires_at: yesterday,
          };
          if (profile?.id === buyerId) {
            setProfile(nextProfile);
          }
          return { ...acc, profile: nextProfile };
        }),
      );
    },
    [profile?.id],
  );

  const demoSwitchToProfile = useCallback(
    (profileId: string) => {
      if (profileId === DEFAULT_ADMIN_PROFILE.id) {
        writeStorage(STORAGE_KEYS.sessionProfileId, DEFAULT_ADMIN_PROFILE.id);
        setProfile(DEFAULT_ADMIN_PROFILE);
        return;
      }
      const buyer = demoBuyers.find((b) => b.profile.id === profileId);
      if (buyer) {
        writeStorage(STORAGE_KEYS.sessionProfileId, buyer.profile.id);
        setProfile(buyer.profile);
      }
    },
    [demoBuyers],
  );

  const normalizedEmail = profile?.email?.trim().toLowerCase() ?? '';
  const isAdmin = profile?.role === 'admin' || ADMIN_EMAILS.has(normalizedEmail);
  const isExpired = isAdmin ? false : isProfileExpired(profile);

  const value = useMemo<AuthContextValue>(
    () => ({
      profile,
      loading,
      isDemoMode: !isSupabaseConfigured || isDemoSimulatorEnabled,
      isAdmin,
      isExpired,
      demoBuyers,
      projects,
      sales,
      signInWithPassword,
      signOut,
      refreshProfile,
      saveProject,
      updateProject,
      duplicateProject,
      deleteProject,
      demoCreateBuyer,
      demoApplyExtraDays,
      demoSimulateExpiration,
      demoSwitchToProfile,
    }),
    [
      profile,
      loading,
      isAdmin,
      isExpired,
      demoBuyers,
      projects,
      sales,
      signInWithPassword,
      signOut,
      refreshProfile,
      saveProject,
      updateProject,
      duplicateProject,
      deleteProject,
      demoCreateBuyer,
      demoApplyExtraDays,
      demoSimulateExpiration,
      demoSwitchToProfile,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth deve ser usado dentro de AuthProvider.');
  return ctx;
}