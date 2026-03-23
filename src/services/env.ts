declare const process: any

export const env = {
  supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL?.trim() || "https://wszhylfvrvdfdzmcfpqi.supabase.co",
  supabaseAnonKey:
    process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY?.trim() || "sb_publishable_cmWB9oZx13UIXk2og-N3mg_2s5QaO50",
}

export function validateEnv() {
  if (!env.supabaseUrl || !env.supabaseAnonKey) {
    throw new Error(
      "Supabase environment variable belum di-set. Isi EXPO_PUBLIC_SUPABASE_URL dan EXPO_PUBLIC_SUPABASE_ANON_KEY di file .env"
    )
  }
}
