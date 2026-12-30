/**
 * Supabase client configuration boundary.
 *
 * Never expose the Supabase service-role key in client applications.
 * When VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are not set, the app
 * cleanly runs against the clearly labeled local demo data adapter in
 * `src/services/mock/seedData.ts`.
 */

export interface BackendModeInfo {
  isLiveSupabase: boolean;
  providerLabel: string;
  paymentMode: 'test_mode';
}

const supabaseUrl = (import.meta.env?.VITE_SUPABASE_URL as string | undefined)?.trim();
const supabaseAnonKey = (import.meta.env?.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim();

export const backendConfig: BackendModeInfo = {
  isLiveSupabase: Boolean(supabaseUrl && supabaseAnonKey),
  providerLabel: supabaseUrl && supabaseAnonKey ? 'Supabase Connected' : 'Local Demo Data Adapter',
  paymentMode: 'test_mode',
};

export const SUPABASE_ENV_KEYS = {
  url: 'VITE_SUPABASE_URL',
  anonKey: 'VITE_SUPABASE_ANON_KEY',
} as const;
