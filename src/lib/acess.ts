export type UserRole = "admin" | "member";
export type SubscriptionStatus = "active" | "expired" | "canceled" | "refunded" | "inactive";

export interface AccessProfile {
  id: string;
  email: string;
  role: UserRole;
  status: SubscriptionStatus;
  plan: "monthly" | "annual" | null;
  expires_at: string | null;
}

export function evaluateAccess(profile: AccessProfile | null) {
  if (!profile) {
    return { allowed: false, reason: "unauthenticated" as const, isAdmin: false };
  }

  if (profile.role === "admin") {
    return { allowed: true, reason: "admin" as const, isAdmin: true };
  }

  const notExpired =
    !profile.expires_at || new Date(profile.expires_at).getTime() > Date.now();

  if (profile.status === "active" && notExpired) {
    return { allowed: true, reason: "active_member" as const, isAdmin: false };
  }

  return {
    allowed: false,
    reason: !notExpired ? ("expired" as const) : (profile.status as SubscriptionStatus),
    isAdmin: false,
  };
}