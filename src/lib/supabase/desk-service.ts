import { createSupabaseBrowserClient, isSupabaseConfigured } from "@/lib/supabase/client";

/**
 * Production Supabase Auth & Database helper layer aligned with
 * supabase/migrations/0002_business_desk_v1.sql.
 * Automatically activates when NEXT_PUBLIC_SUPABASE_URL &
 * NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY are configured in .env.local / Vercel.
 */
export const deskSupabase = {
  isEnabled: isSupabaseConfigured,

  async signUpOwner(email: string, password: string, fullName: string) {
    const sb = createSupabaseBrowserClient();
    if (!sb) return { user: null, error: null };
    const { data, error } = await sb.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } },
    });
    return { user: data.user, error };
  },

  async signInPassword(email: string, password: string) {
    const sb = createSupabaseBrowserClient();
    if (!sb) return { user: null, error: null };
    const { data, error } = await sb.auth.signInWithPassword({ email, password });
    return { user: data.user, error };
  },

  async sendEmailOtp(email: string) {
    const sb = createSupabaseBrowserClient();
    if (!sb) return { error: null };
    const { error } = await sb.auth.signInWithOtp({ email });
    return { error };
  },

  async signOut() {
    const sb = createSupabaseBrowserClient();
    if (!sb) return;
    await sb.auth.signOut();
  },

  async getSessionUser() {
    const sb = createSupabaseBrowserClient();
    if (!sb) return null;
    const { data } = await sb.auth.getUser();
    return data.user ?? null;
  },
};
