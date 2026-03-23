import { useMemo, useState } from "react"
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native"
import { Ionicons } from "@expo/vector-icons"
import AsyncStorage from "@react-native-async-storage/async-storage"
import { supabase } from "../services/supabase"
import AppDialog from "../components/AppDialog"

export default function LoginScreen({ navigation }: any) {
  const [identifier, setIdentifier] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [secure, setSecure] = useState(true)

  const [dialogVisible, setDialogVisible] = useState(false)
  const [dialogTitle, setDialogTitle] = useState("")
  const [dialogMessage, setDialogMessage] = useState("")

  const helperText = useMemo(() => {
    if (!identifier.trim()) return "Masuk pakai email atau username."
    return identifier.includes("@")
      ? "Login akan langsung pakai email ini."
      : "Username akan dicari aman lewat Supabase RPC."
  }, [identifier])

  function showDialog(title: string, message: string) {
    setDialogTitle(title)
    setDialogMessage(message)
    setDialogVisible(true)
  }

  async function resolveEmail(identifierValue: string) {
    const cleanIdentifier = identifierValue.trim().toLowerCase()

    if (cleanIdentifier.includes("@")) {
      return cleanIdentifier
    }

    const { data, error } = await supabase.rpc("resolve_login_email", {
      lookup_username: cleanIdentifier,
    })

    if (error) {
      throw new Error(error.message || "Gagal mencari username")
    }

    const email = typeof data === "string" ? data : data?.email

    if (!email) {
      throw new Error("Username tidak ditemukan")
    }

    return String(email).toLowerCase()
  }

  async function login() {
    if (!identifier.trim() || !password.trim()) {
      showDialog("Error", "Email atau username dan password wajib diisi")
      return
    }

    setLoading(true)

    try {
      const finalEmail = await resolveEmail(identifier)

      const { data, error } = await supabase.auth.signInWithPassword({
        email: finalEmail,
        password,
      })

      if (error) {
        showDialog("Login gagal", error.message)
        return
      }

      const userId = data.user?.id
      if (!userId) {
        showDialog("Login gagal", "User tidak ditemukan")
        return
      }

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("role, is_banned, banned_reason")
        .eq("id", userId)
        .maybeSingle()

      if (profileError) {
        await supabase.auth.signOut()
        showDialog("Error", "Gagal mengecek profil user")
        return
      }

      if (profile?.is_banned) {
        await supabase.auth.signOut()
        await AsyncStorage.removeItem("app_role")
        showDialog(
          "Tidak Bisa Masuk",
          profile?.banned_reason
            ? `Akun kamu sementara tidak dapat mengakses aplikasi.\n\nAlasan: ${profile.banned_reason}`
            : "Akun kamu sementara tidak dapat mengakses aplikasi. Silakan hubungi admin."
        )
        return
      }

      const role = profile?.role === "admin" ? "admin" : "user"
      await AsyncStorage.setItem("app_role", role)
    } catch (error: any) {
      console.log("LOGIN CATCH:", error)
      showDialog("Login gagal", error?.message || "Terjadi error pas login")
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <KeyboardAvoidingView
        style={styles.screen}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.heroCard}>
            <View style={styles.blobOne} />
            <View style={styles.blobTwo} />

            <View style={styles.badge}>
              <Text style={styles.badgeText}>Welcome Back</Text>
            </View>

            <Text style={styles.title}>Masuk ke akunmu</Text>
            <Text style={styles.subtitle}>
              Lanjut cari, simpan, beli, dan bagikan resep favoritmu.
            </Text>

            <View style={styles.heroStatsRow}>
              <View style={styles.heroStatCard}>
                <Text style={styles.heroStatValue}>Realtime</Text>
                <Text style={styles.heroStatLabel}>Komentar aktif</Text>
              </View>
              <View style={styles.heroStatCard}>
                <Text style={styles.heroStatValue}>Secure</Text>
                <Text style={styles.heroStatLabel}>Session login</Text>
              </View>
            </View>
          </View>

          <View style={styles.formCard}>
            <Text style={styles.label}>Email atau Username</Text>
            <View style={styles.inputWrap}>
              <Ionicons name="person-outline" size={18} color="#6B7280" />
              <TextInput
                placeholder="Masukkan email atau username"
                placeholderTextColor="#9CA3AF"
                value={identifier}
                onChangeText={setIdentifier}
                autoCapitalize="none"
                autoCorrect={false}
                style={styles.input}
              />
            </View>
            <Text style={styles.helperText}>{helperText}</Text>

            <Text style={styles.label}>Password</Text>
            <View style={styles.inputWrap}>
              <Ionicons name="lock-closed-outline" size={18} color="#6B7280" />
              <TextInput
                placeholder="Masukkan password"
                placeholderTextColor="#9CA3AF"
                secureTextEntry={secure}
                value={password}
                onChangeText={setPassword}
                style={styles.input}
                onSubmitEditing={login}
              />
              <TouchableOpacity onPress={() => setSecure((prev) => !prev)}>
                <Ionicons
                  name={secure ? "eye-off-outline" : "eye-outline"}
                  size={18}
                  color="#6B7280"
                />
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={[styles.primaryButton, loading && { opacity: 0.75 }]}
              onPress={login}
              disabled={loading}
              activeOpacity={0.9}
            >
              {loading ? (
                <View style={styles.buttonContent}>
                  <ActivityIndicator color="#fff" />
                  <Text style={styles.primaryButtonText}>Memproses login...</Text>
                </View>
              ) : (
                <Text style={styles.primaryButtonText}>Masuk Sekarang</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.secondaryButton}
              onPress={() => navigation.navigate("Register")}
              activeOpacity={0.9}
            >
              <Text style={styles.secondaryButtonText}>Buat akun baru</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <AppDialog
        visible={dialogVisible}
        title={dialogTitle}
        message={dialogMessage}
        onClose={() => setDialogVisible(false)}
      />
    </>
  )
}

const styles = StyleSheet.create({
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
})
