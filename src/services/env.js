"use strict";
var _a, _b;
Object.defineProperty(exports, "__esModule", { value: true });
exports.env = void 0;
exports.validateEnv = validateEnv;
exports.env = {
    supabaseUrl: ((_a = process.env.EXPO_PUBLIC_SUPABASE_URL) === null || _a === void 0 ? void 0 : _a.trim()) || "https://wszhylfvrvdfdzmcfpqi.supabase.co",
    supabaseAnonKey: ((_b = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY) === null || _b === void 0 ? void 0 : _b.trim()) || "sb_publishable_cmWB9oZx13UIXk2og-N3mg_2s5QaO50",
};
function validateEnv() {
    if (!exports.env.supabaseUrl || !exports.env.supabaseAnonKey) {
        throw new Error("Supabase environment variable belum di-set. Isi EXPO_PUBLIC_SUPABASE_URL dan EXPO_PUBLIC_SUPABASE_ANON_KEY di file .env");
    }
}
