"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.supabase = void 0;
require("react-native-url-polyfill/auto");
var async_storage_1 = require("@react-native-async-storage/async-storage");
var react_native_1 = require("react-native");
var supabase_js_1 = require("@supabase/supabase-js");
var env_1 = require("./env");
(0, env_1.validateEnv)();
var storage = react_native_1.Platform.OS === "web"
    ? undefined
    : async_storage_1.default;
exports.supabase = (0, supabase_js_1.createClient)(env_1.env.supabaseUrl, env_1.env.supabaseAnonKey, {
    auth: {
        storage: storage,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: react_native_1.Platform.OS === "web",
        flowType: "pkce",
    },
});
