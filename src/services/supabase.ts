import "react-native-url-polyfill/auto";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";
import { createClient } from "@supabase/supabase-js";
import { env, validateEnv } from "./env";

validateEnv();

// Storage handling (native vs web)
const storage =
  Platform.OS === "web"
    ? undefined // web pakai localStorage otomatis
    : AsyncStorage;

export const supabase = createClient(
  env.supabaseUrl,
  env.supabaseAnonKey,
  {
    auth: {
      storage,
      autoRefreshToken: true,
      persistSession: true,

      // ⚠️ penting untuk Expo Web
      detectSessionInUrl: Platform.OS === "web",

      // PKCE untuk keamanan (bagus 👍)
      flowType: "pkce",
    },
    global: {
      headers: {
        "X-Client-Info": "resep-marketplace",
      },
    },
  }
);