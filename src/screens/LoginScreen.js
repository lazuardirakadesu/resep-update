"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = LoginScreen;
var react_1 = require("react");
var react_native_1 = require("react-native");
var vector_icons_1 = require("@expo/vector-icons");
var async_storage_1 = require("@react-native-async-storage/async-storage");
var supabase_1 = require("../services/supabase");
var AppDialog_1 = require("../components/AppDialog");
function LoginScreen(_a) {
    var navigation = _a.navigation;
    var _b = (0, react_1.useState)(""), identifier = _b[0], setIdentifier = _b[1];
    var _c = (0, react_1.useState)(""), password = _c[0], setPassword = _c[1];
    var _d = (0, react_1.useState)(false), loading = _d[0], setLoading = _d[1];
    var _e = (0, react_1.useState)(true), secure = _e[0], setSecure = _e[1];
    var _f = (0, react_1.useState)(false), dialogVisible = _f[0], setDialogVisible = _f[1];
    var _g = (0, react_1.useState)(""), dialogTitle = _g[0], setDialogTitle = _g[1];
    var _h = (0, react_1.useState)(""), dialogMessage = _h[0], setDialogMessage = _h[1];
    var helperText = (0, react_1.useMemo)(function () {
        if (!identifier.trim())
            return "Masuk pakai email atau username.";
        return identifier.includes("@")
            ? "Login akan langsung pakai email ini."
            : "Username akan dicari aman lewat Supabase RPC.";
    }, [identifier]);
    function showDialog(title, message) {
        setDialogTitle(title);
        setDialogMessage(message);
        setDialogVisible(true);
    }
    function resolveEmail(identifierValue) {
        return __awaiter(this, void 0, void 0, function () {
            var cleanIdentifier, _a, data, error, email;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        cleanIdentifier = identifierValue.trim().toLowerCase();
                        if (cleanIdentifier.includes("@")) {
                            return [2 /*return*/, cleanIdentifier];
                        }
                        return [4 /*yield*/, supabase_1.supabase.rpc("resolve_login_email", {
                                lookup_username: cleanIdentifier,
                            })];
                    case 1:
                        _a = _b.sent(), data = _a.data, error = _a.error;
                        if (error) {
                            throw new Error(error.message || "Gagal mencari username");
                        }
                        email = typeof data === "string" ? data : data === null || data === void 0 ? void 0 : data.email;
                        if (!email) {
                            throw new Error("Username tidak ditemukan");
                        }
                        return [2 /*return*/, String(email).toLowerCase()];
                }
            });
        });
    }
    function login() {
        return __awaiter(this, void 0, void 0, function () {
            var finalEmail, _a, data, error, userId, _b, profile, profileError, role, error_1;
            var _c;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        if (!identifier.trim() || !password.trim()) {
                            showDialog("Error", "Email atau username dan password wajib diisi");
                            return [2 /*return*/];
                        }
                        setLoading(true);
                        _d.label = 1;
                    case 1:
                        _d.trys.push([1, 11, 12, 13]);
                        return [4 /*yield*/, resolveEmail(identifier)];
                    case 2:
                        finalEmail = _d.sent();
                        return [4 /*yield*/, supabase_1.supabase.auth.signInWithPassword({
                                email: finalEmail,
                                password: password,
                            })];
                    case 3:
                        _a = _d.sent(), data = _a.data, error = _a.error;
                        if (error) {
                            showDialog("Login gagal", error.message);
                            return [2 /*return*/];
                        }
                        userId = (_c = data.user) === null || _c === void 0 ? void 0 : _c.id;
                        if (!userId) {
                            showDialog("Login gagal", "User tidak ditemukan");
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, supabase_1.supabase
                                .from("profiles")
                                .select("role, is_banned, banned_reason")
                                .eq("id", userId)
                                .maybeSingle()];
                    case 4:
                        _b = _d.sent(), profile = _b.data, profileError = _b.error;
                        if (!profileError) return [3 /*break*/, 6];
                        return [4 /*yield*/, supabase_1.supabase.auth.signOut()];
                    case 5:
                        _d.sent();
                        showDialog("Error", "Gagal mengecek profil user");
                        return [2 /*return*/];
                    case 6:
                        if (!(profile === null || profile === void 0 ? void 0 : profile.is_banned)) return [3 /*break*/, 9];
                        return [4 /*yield*/, supabase_1.supabase.auth.signOut()];
                    case 7:
                        _d.sent();
                        return [4 /*yield*/, async_storage_1.default.removeItem("app_role")];
                    case 8:
                        _d.sent();
                        showDialog("Tidak Bisa Masuk", (profile === null || profile === void 0 ? void 0 : profile.banned_reason)
                            ? "Akun kamu sementara tidak dapat mengakses aplikasi.\n\nAlasan: ".concat(profile.banned_reason)
                            : "Akun kamu sementara tidak dapat mengakses aplikasi. Silakan hubungi admin.");
                        return [2 /*return*/];
                    case 9:
                        role = (profile === null || profile === void 0 ? void 0 : profile.role) === "admin" ? "admin" : "user";
                        return [4 /*yield*/, async_storage_1.default.setItem("app_role", role)];
                    case 10:
                        _d.sent();
                        return [3 /*break*/, 13];
                    case 11:
                        error_1 = _d.sent();
                        console.log("LOGIN CATCH:", error_1);
                        showDialog("Login gagal", (error_1 === null || error_1 === void 0 ? void 0 : error_1.message) || "Terjadi error pas login");
                        return [3 /*break*/, 13];
                    case 12:
                        setLoading(false);
                        return [7 /*endfinally*/];
                    case 13: return [2 /*return*/];
                }
            });
        });
    }
    return (<>
      <react_native_1.KeyboardAvoidingView style={styles.screen} behavior={react_native_1.Platform.OS === "ios" ? "padding" : undefined}>
        <react_native_1.ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <react_native_1.View style={styles.heroCard}>
            <react_native_1.View style={styles.blobOne}/>
            <react_native_1.View style={styles.blobTwo}/>

            <react_native_1.View style={styles.badge}>
              <react_native_1.Text style={styles.badgeText}>Welcome Back</react_native_1.Text>
            </react_native_1.View>

            <react_native_1.Text style={styles.title}>Masuk ke akunmu</react_native_1.Text>
            <react_native_1.Text style={styles.subtitle}>
              Lanjut cari, simpan, beli, dan bagikan resep favoritmu.
            </react_native_1.Text>

            <react_native_1.View style={styles.heroStatsRow}>
              <react_native_1.View style={styles.heroStatCard}>
                <react_native_1.Text style={styles.heroStatValue}>Realtime</react_native_1.Text>
                <react_native_1.Text style={styles.heroStatLabel}>Komentar aktif</react_native_1.Text>
              </react_native_1.View>
              <react_native_1.View style={styles.heroStatCard}>
                <react_native_1.Text style={styles.heroStatValue}>Secure</react_native_1.Text>
                <react_native_1.Text style={styles.heroStatLabel}>Session login</react_native_1.Text>
              </react_native_1.View>
            </react_native_1.View>
          </react_native_1.View>

          <react_native_1.View style={styles.formCard}>
            <react_native_1.Text style={styles.label}>Email atau Username</react_native_1.Text>
            <react_native_1.View style={styles.inputWrap}>
              <vector_icons_1.Ionicons name="person-outline" size={18} color="#6B7280"/>
              <react_native_1.TextInput placeholder="Masukkan email atau username" placeholderTextColor="#9CA3AF" value={identifier} onChangeText={setIdentifier} autoCapitalize="none" autoCorrect={false} style={styles.input}/>
            </react_native_1.View>
            <react_native_1.Text style={styles.helperText}>{helperText}</react_native_1.Text>

            <react_native_1.Text style={styles.label}>Password</react_native_1.Text>
            <react_native_1.View style={styles.inputWrap}>
              <vector_icons_1.Ionicons name="lock-closed-outline" size={18} color="#6B7280"/>
              <react_native_1.TextInput placeholder="Masukkan password" placeholderTextColor="#9CA3AF" secureTextEntry={secure} value={password} onChangeText={setPassword} style={styles.input} onSubmitEditing={login}/>
              <react_native_1.TouchableOpacity onPress={function () { return setSecure(function (prev) { return !prev; }); }}>
                <vector_icons_1.Ionicons name={secure ? "eye-off-outline" : "eye-outline"} size={18} color="#6B7280"/>
              </react_native_1.TouchableOpacity>
            </react_native_1.View>

            <react_native_1.TouchableOpacity style={[styles.primaryButton, loading && { opacity: 0.75 }]} onPress={login} disabled={loading} activeOpacity={0.9}>
              {loading ? (<react_native_1.View style={styles.buttonContent}>
                  <react_native_1.ActivityIndicator color="#fff"/>
                  <react_native_1.Text style={styles.primaryButtonText}>Memproses login...</react_native_1.Text>
                </react_native_1.View>) : (<react_native_1.Text style={styles.primaryButtonText}>Masuk Sekarang</react_native_1.Text>)}
            </react_native_1.TouchableOpacity>

            <react_native_1.TouchableOpacity style={styles.secondaryButton} onPress={function () { return navigation.navigate("Register"); }} activeOpacity={0.9}>
              <react_native_1.Text style={styles.secondaryButtonText}>Buat akun baru</react_native_1.Text>
            </react_native_1.TouchableOpacity>
          </react_native_1.View>
        </react_native_1.ScrollView>
      </react_native_1.KeyboardAvoidingView>

      <AppDialog_1.default visible={dialogVisible} title={dialogTitle} message={dialogMessage} onClose={function () { return setDialogVisible(false); }}/>
    </>);
}
var styles = react_native_1.StyleSheet.create({
    screen: {
        flex: 1,
        backgroundColor: "#F8FAFC",
    },
    container: {
        flexGrow: 1,
        padding: 20,
        justifyContent: "center",
    },
    heroCard: {
        backgroundColor: "#F0FDF4",
        borderRadius: 30,
        padding: 22,
        marginBottom: 18,
        overflow: "hidden",
        borderWidth: 1,
        borderColor: "#DCFCE7",
    },
    blobOne: {
        position: "absolute",
        top: -25,
        right: -30,
        width: 150,
        height: 90,
        backgroundColor: "#BBF7D0",
        borderBottomLeftRadius: 90,
        borderBottomRightRadius: 60,
        borderTopLeftRadius: 70,
    },
    blobTwo: {
        position: "absolute",
        bottom: -25,
        left: -35,
        width: 170,
        height: 85,
        backgroundColor: "#DCFCE7",
        borderTopRightRadius: 90,
        borderBottomRightRadius: 80,
    },
    badge: {
        alignSelf: "flex-start",
        backgroundColor: "#DCFCE7",
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 999,
        marginBottom: 14,
    },
    badgeText: {
        color: "#166534",
        fontWeight: "800",
        fontSize: 12,
    },
    title: {
        fontSize: 30,
        lineHeight: 36,
        fontWeight: "800",
        color: "#111827",
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 14,
        lineHeight: 22,
        color: "#4B5563",
        width: "84%",
        marginBottom: 18,
    },
    heroStatsRow: {
        flexDirection: "row",
        gap: 12,
    },
    heroStatCard: {
        flex: 1,
        backgroundColor: "rgba(255,255,255,0.72)",
        borderRadius: 18,
        padding: 14,
        borderWidth: 1,
        borderColor: "#DCFCE7",
    },
    heroStatValue: {
        fontSize: 16,
        fontWeight: "800",
        color: "#111827",
        marginBottom: 4,
    },
    heroStatLabel: {
        fontSize: 12,
        color: "#6B7280",
        fontWeight: "700",
    },
    formCard: {
        backgroundColor: "#FFFFFF",
        borderRadius: 26,
        padding: 18,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.05,
        shadowRadius: 16,
        elevation: 3,
    },
    label: {
        fontSize: 13,
        fontWeight: "800",
        color: "#374151",
        marginBottom: 8,
    },
    inputWrap: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        backgroundColor: "#F9FAFB",
        borderRadius: 16,
        borderWidth: 1,
        borderColor: "#E5E7EB",
        paddingHorizontal: 14,
        minHeight: 56,
        marginBottom: 8,
    },
    input: {
        flex: 1,
        color: "#111827",
        fontSize: 14,
        paddingVertical: 14,
    },
    helperText: {
        fontSize: 12,
        lineHeight: 18,
        color: "#6B7280",
        marginBottom: 16,
    },
    primaryButton: {
        backgroundColor: "#16A34A",
        minHeight: 56,
        borderRadius: 18,
        alignItems: "center",
        justifyContent: "center",
        marginTop: 8,
    },
    buttonContent: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
    },
    primaryButtonText: {
        color: "#fff",
        fontWeight: "800",
        fontSize: 15,
    },
    secondaryButton: {
        minHeight: 52,
        borderRadius: 18,
        alignItems: "center",
        justifyContent: "center",
        marginTop: 12,
        backgroundColor: "#F3F4F6",
    },
    secondaryButtonText: {
        color: "#111827",
        fontWeight: "800",
    },
});
