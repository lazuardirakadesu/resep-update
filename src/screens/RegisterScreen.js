"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = RegisterScreen;
var react_1 = require("react");
var react_native_1 = require("react-native");
var vector_icons_1 = require("@expo/vector-icons");
var supabase_1 = require("../services/supabase");
var AppDialog_1 = require("../components/AppDialog");

function RegisterScreen(_a) {
    var navigation = _a.navigation;
    var _b = (0, react_1.useState)(""), username = _b[0], setUsername = _b[1];
    var _c = (0, react_1.useState)(""), email = _c[0], setEmail = _c[1];
    var _d = (0, react_1.useState)(""), password = _d[0], setPassword = _d[1];
    var _e = (0, react_1.useState)(false), loading = _e[0], setLoading = _e[1];
    var _f = (0, react_1.useState)(true), secure = _f[0], setSecure = _f[1];
    var _g = (0, react_1.useState)(false), dialogVisible = _g[0], setDialogVisible = _g[1];
    var _h = (0, react_1.useState)(""), dialogTitle = _h[0], setDialogTitle = _h[1];
    var _j = (0, react_1.useState)(""), dialogMessage = _j[0], setDialogMessage = _j[1];

    function showDialog(title, message) {
        setDialogTitle(title);
        setDialogMessage(message);
        setDialogVisible(true);
    }

    function normalizeUsername(value) {
        return value.trim().toLowerCase();
    }

    function normalizeEmail(value) {
        return value.trim().toLowerCase();
    }

    function isValidEmail(value) {
        return /\S+@\S+\.\S+/.test(value);
    }

    function isValidUsername(value) {
        return /^[a-z0-9._]+$/.test(value);
    }

    function checkUsernameAvailable(value) {
        return Promise.resolve().then(function () {
            var cleanUsername = normalizeUsername(value);
            return supabase_1.supabase
                .from("profiles")
                .select("id")
                .ilike("username", cleanUsername)
                .limit(1)
                .then(function (_a) {
                var data = _a.data, error = _a.error;
                if (error) {
                    console.log("checkUsernameAvailable error:", error);
                    throw new Error("Gagal cek username");
                }
                return !data || data.length === 0;
            });
        });
    }

    function checkEmailAvailable(value) {
        return Promise.resolve().then(function () {
            var cleanEmail = normalizeEmail(value);
            return supabase_1.supabase
                .from("profiles")
                .select("id")
                .ilike("email", cleanEmail)
                .limit(1)
                .then(function (_a) {
                var data = _a.data, error = _a.error;
                if (error) {
                    console.log("checkEmailAvailable error:", error);
                    throw new Error("Gagal cek email");
                }
                return !data || data.length === 0;
            });
        });
    }

    function register() {
        return Promise.resolve().then(function () {
            var cleanUsername = normalizeUsername(username);
            var cleanEmail = normalizeEmail(email);

            if (!cleanUsername || !cleanEmail || !password.trim()) {
                showDialog("Error", "Username, email, dan password wajib diisi");
                return;
            }

            if (cleanUsername.length < 3) {
                showDialog("Error", "Username minimal 3 karakter");
                return;
            }

            if (!isValidUsername(cleanUsername)) {
                showDialog("Error", "Username hanya boleh huruf kecil, angka, titik, dan underscore");
                return;
            }

            if (!isValidEmail(cleanEmail)) {
                showDialog("Error", "Format email tidak valid");
                return;
            }

            if (password.length < 6) {
                showDialog("Error", "Password minimal 6 karakter");
                return;
            }

            setLoading(true);

            return checkUsernameAvailable(cleanUsername)
                .then(function (usernameAvailable) {
                if (!usernameAvailable) {
                    showDialog("Error", "Username udah dipake");
                    return null;
                }
                return checkEmailAvailable(cleanEmail);
            })
                .then(function (emailAvailable) {
                if (emailAvailable === null) return null;
                if (!emailAvailable) {
                    showDialog("Error", "Email udah terdaftar");
                    return null;
                }
                return supabase_1.supabase.auth.signUp({
                    email: cleanEmail,
                    password: password,
                    options: {
                        data: {
                            username: cleanUsername,
                        },
                    },
                });
            })
                .then(function (result) {
                if (!result) return;

                var data = result.data, error = result.error;

                if (error) {
                    if (error.status === 429) {
                        showDialog("Terlalu sering", "Kebanyakan request. Tunggu bentar terus coba lagi.");
                        return;
                    }
                    showDialog("Register gagal", error.message);
                    return;
                }

                if (data && data.user && data.user.id) {
                    return supabase_1.supabase.from("profiles").upsert({
                        id: data.user.id,
                        username: cleanUsername,
                        email: cleanEmail,
                    }, { onConflict: "id" }).then(function (_a) {
                        var error = _a.error;
                        if (error) {
                            console.log("profile upsert error:", error);
                        }
                        showDialog("Sukses", "Akun berhasil dibuat, lanjut login");
                    });
                }

                showDialog("Sukses", "Akun berhasil dibuat, lanjut login");
            })
                .catch(function (err) {
                console.log("register error:", err);
                showDialog("Error", (err === null || err === void 0 ? void 0 : err.message) || "Terjadi kesalahan saat register");
            })
                .finally(function () {
                setLoading(false);
            });
        });
    }

    function handleDialogClose() {
        setDialogVisible(false);
        if (dialogTitle === "Sukses") {
            navigation.replace("Login");
        }
    }

    return (
        <>
            <react_native_1.KeyboardAvoidingView
                style={{ flex: 1, backgroundColor: "#F8FAFC" }}
                behavior={react_native_1.Platform.OS === "ios" ? "padding" : undefined}
            >
                <react_native_1.ScrollView
                    contentContainerStyle={styles.container}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                >
                    <react_native_1.View style={styles.heroCard}>
                        <react_native_1.View style={styles.blobOne} />
                        <react_native_1.View style={styles.blobTwo} />

                        <react_native_1.View style={styles.badge}>
                            <react_native_1.Text style={styles.badgeText}>Create Account</react_native_1.Text>
                        </react_native_1.View>

                        <react_native_1.Text style={styles.title}>Bikin akun baru</react_native_1.Text>
                        <react_native_1.Text style={styles.subtitle}>
                            Simpan resep favoritmu, kasih rating, dan ikut obrolan komunitas.
                        </react_native_1.Text>
                    </react_native_1.View>

                    <react_native_1.View style={styles.formCard}>
                        <react_native_1.Text style={styles.label}>Username</react_native_1.Text>
                        <react_native_1.View style={styles.inputWrap}>
                            <vector_icons_1.Ionicons name="at-outline" size={18} color="#6B7280" />
                            <react_native_1.TextInput
                                placeholder="Masukkan username"
                                placeholderTextColor="#9CA3AF"
                                value={username}
                                onChangeText={setUsername}
                                autoCapitalize="none"
                                autoCorrect={false}
                                style={styles.input}
                            />
                        </react_native_1.View>

                        <react_native_1.Text style={styles.label}>Email</react_native_1.Text>
                        <react_native_1.View style={styles.inputWrap}>
                            <vector_icons_1.Ionicons name="mail-outline" size={18} color="#6B7280" />
                            <react_native_1.TextInput
                                placeholder="Masukkan email"
                                placeholderTextColor="#9CA3AF"
                                value={email}
                                onChangeText={setEmail}
                                autoCapitalize="none"
                                autoCorrect={false}
                                keyboardType="email-address"
                                style={styles.input}
                            />
                        </react_native_1.View>

                        <react_native_1.Text style={styles.label}>Password</react_native_1.Text>
                        <react_native_1.View style={styles.inputWrap}>
                            <vector_icons_1.Ionicons name="lock-closed-outline" size={18} color="#6B7280" />
                            <react_native_1.TextInput
                                placeholder="Masukkan password"
                                placeholderTextColor="#9CA3AF"
                                secureTextEntry={secure}
                                value={password}
                                onChangeText={setPassword}
                                style={styles.input}
                            />
                            <react_native_1.TouchableOpacity onPress={function () { return setSecure(function (prev) { return !prev; }); }}>
                                <vector_icons_1.Ionicons
                                    name={secure ? "eye-off-outline" : "eye-outline"}
                                    size={18}
                                    color="#6B7280"
                                />
                            </react_native_1.TouchableOpacity>
                        </react_native_1.View>

                        <react_native_1.TouchableOpacity
                            style={[styles.primaryButton, loading && { opacity: 0.75 }]}
                            onPress={register}
                            disabled={loading}
                            activeOpacity={0.9}
                        >
                            {loading ? (
                                <react_native_1.View style={styles.buttonContent}>
                                    <react_native_1.ActivityIndicator color="#fff" />
                                    <react_native_1.Text style={styles.primaryButtonText}>Membuat akun...</react_native_1.Text>
                                </react_native_1.View>
                            ) : (
                                <react_native_1.Text style={styles.primaryButtonText}>Daftar Sekarang</react_native_1.Text>
                            )}
                        </react_native_1.TouchableOpacity>

                        <react_native_1.TouchableOpacity
                            style={styles.secondaryButton}
                            onPress={function () { return navigation.navigate("Login"); }}
                            activeOpacity={0.9}
                        >
                            <react_native_1.Text style={styles.secondaryButtonText}>Udah punya akun? Masuk</react_native_1.Text>
                        </react_native_1.TouchableOpacity>
                    </react_native_1.View>
                </react_native_1.ScrollView>
            </react_native_1.KeyboardAvoidingView>

            <AppDialog_1.default
                visible={dialogVisible}
                title={dialogTitle}
                message={dialogMessage}
                onClose={handleDialogClose}
            />
        </>
    );
}

var styles = react_native_1.StyleSheet.create({
    container: {
        flexGrow: 1,
        padding: 20,
        justifyContent: "center",
    },
    heroCard: {
        backgroundColor: "#F0FDF4",
        borderRadius: 28,
        padding: 22,
        marginBottom: 16,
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
        width: "82%",
    },
    subtitle: {
        fontSize: 14,
        lineHeight: 22,
        color: "#4B5563",
        width: "86%",
    },
    formCard: {
        backgroundColor: "#FFFFFF",
        borderRadius: 24,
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
        marginBottom: 14,
    },
    input: {
        flex: 1,
        color: "#111827",
        fontSize: 14,
        paddingVertical: 14,
    },
    primaryButton: {
        backgroundColor: "#16A34A",
        minHeight: 56,
        borderRadius: 18,
        alignItems: "center",
        justifyContent: "center",
        marginTop: 6,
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