import { createClient } from '@supabase/supabase-js';
import { env } from './env';

export const supabasePublic = createClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY);

// Propaga o JWT do usuário para que o PostgreSQL aplique Row Level Security (RLS)
export function createUserSupabaseClient(accessToken: string) {
  return createClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY, {
    global: {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
  });
}
