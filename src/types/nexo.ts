export type UserRole = 'admin' | 'member';

export type SubscriptionStatus =
  | 'active'
  | 'pending'
  | 'expired'
  | 'canceled'
  | 'refunded'
  | 'chargeback';

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  plan_name: string;
  subscription_status: SubscriptionStatus;
  expires_at: string | null;
  created_at: string;
  updated_at?: string;
}

export interface CaktoSale {
  id: string;
  order_id: string;
  event_type: string;
  customer_email: string;
  customer_name: string;
  product_id: string;
  product_name: string;
  amount_cents: number;
  status: 'paid' | 'pending' | 'refunded' | 'chargeback' | 'canceled';
  days_added: number;
  created_at: string;
}

export type ProjectType = 'site' | 'app';

export interface LocalLead {
  id: string;
  name: string;
  category: string;
  address: string;
  phone: string;
  website: string;
  rating: string;
  userRatingCount?: number;
  googleMapsUri?: string;
  lat?: number;
  lng?: number;
  businessStatus?: string;
}

export interface WizardState {
  type: ProjectType;
  niche: string;
  country: string;
  state: string;
  city: string;
  mapsMode: boolean;
  selectedLeadId: string | null;
  siteName: string;
  primaryColor: string;
  secondaryColor: string;
  address: string;
  phone: string;
  currentWebsite: string;
  scriptLanguage: 'pt-BR' | 'en-US' | 'es-ES';
}

export interface ProjectItem {
  id: string;
  user_id: string;
  name: string;
  type: ProjectType;
  niche: string;
  city: string;
  primary_color: string;
  secondary_color: string;
  phone: string;
  address: string;
  current_website: string;
  prompt: string;
  created_at: string;
  updated_at: string;
}

export interface DemoBuyerAccount {
  profile: Profile;
  password: string;
}

export type AppSection =
  | 'dashboard'
  | 'new-project'
  | 'projects'
  | 'infinite-credits'
  | 'site-analysis'
  | 'portfolio-ai'
  | 'mentor-ai'
  | 'order-bump'
  | 'profile';
