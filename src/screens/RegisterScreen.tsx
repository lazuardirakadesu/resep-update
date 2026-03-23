import { useState } from "react"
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
import { supabase } from "../services/supabase"
import AppDialog from "../components/AppDialog"

export default function RegisterScreen({ navigation }: any) {
  const [username, setUsername] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [secure, setSecure] = useState(true)

  const [dialogVisible, setDialogVisible] = useState(false)
  const [dialogTitle, setDialogTitle] = useState("")
  const [dialogMessage, setDialogMessage] = useState("")

  function showDialog(title: string, message: string) {
    setDialogTitle(title)
    setDialogMessage(message)
    setDialogVisible(true)
  }

  function normalizeUsername(value: string) {
    return value.trim().toLowerCase()
  }

  function normalizeEmail(value: string) {
    return value.trim().toLowerCase()
  }

  function isValidEmail(value: string) {
    return /\S+@\S+\.\S+/.test(value)
  }

  function isValidUsername(value: string) {
    return /^[a-z0-9._]+$/.test(value)
  }

  async function checkUsernameAvailable(value: string) {
    const cleanUsername = normalizeUsername(value)

    const { data, error } = await supabase
      .from("profiles")
      .select("id")
      .ilike("username", cleanUsername)
      .limit(1)

    if (error) {
      console.log("checkUsernameAvailable error:", error)
      throw new Error("Gagal cek username")
    }

    return !data || data.length === 0
  }

  async function checkEmailAvailable(value: string) {
    const cleanEmail = normalizeEmail(value)

    const { data, error } = await supabase
      .from("profiles")
      .select("id")
      .ilike("email", cleanEmail)
      .limit(1)

    if (error) {
      console.log("checkEmailAvailable error:", error)
      throw new Error("Gagal cek email")
    }

    return !data || data.length === 0
  }

  async function register() {
    const cleanUsername = normalizeUsername(username)
    const cleanEmail = normalizeEmail(email)

    if (!cleanUsername || !cleanEmail || !password.trim()) {
      showDialog("Error", "Username, email, dan password wajib diisi")
      return
    }

    if (cleanUsername.length < 3) {
      showDialog("Error", "Username minimal 3 karakter")
      return
    }

    if (!isValidUsername(cleanUsername)) {
      showDialog("Error", "Username hanya boleh huruf kecil, angka, titik, dan underscore")
      return
    }

    if (!isValidEmail(cleanEmail)) {
      showDialog("Error", "Format email tidak valid")
      return
    }

    if (password.length < 6) {
      showDialog("Error", "Password minimal 6 karakter")
      return
    }

    setLoading(true)

    try {
      const usernameAvailable = await checkUsernameAvailable(cleanUsername)
      if (!usernameAvailable) {
        showDialog("Error", "Username udah dipake")
        return
      }

      const emailAvailable = await checkEmailAvailable(cleanEmail)
      if (!emailAvailable) {
        showDialog("Error", "Email udah terdaftar")
        return
      }

      const { data, error } = await supabase.auth.signUp({
        email: cleanEmail,
        password,
        options: {
          data: {
            username: cleanUsername,
          },
        },
      })

      if (error) {
        if ((error as any).status === 429) {
          showDialog("Terlalu sering", "Kebanyakan request. Tunggu bentar terus coba lagi.")
          return
        }

        showDialog("Register gagal", error.message)
        return
      }

      if (data?.user?.id) {
        const { error: profileError } = await supabase.from("profiles").upsert(
          {
            id: data.user.id,
            username: cleanUsername,
            email: cleanEmail,
          },
          { onConflict: "id" }
        )

        if (profileError) {
          console.log("profile upsert error:", profileError)
        }
      }

      showDialog("Sukses", "Akun berhasil dibuat, lanjut login")
    } catch (err: any) {
      console.log("register error:", err)
      showDialog("Error", err?.message || "Terjadi kesalahan saat register")
    } finally {
      setLoading(false)
    }
  }

  function handleDialogClose() {
    setDialogVisible(false)

    if (dialogTitle === "Sukses") {
      navigation.replace("Login")
    }
  }

  return (
    <>
      <KeyboardAvoidingView
        style={{ flex: 1, backgroundColor: "#F8FAFC" }}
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
              <Text style={styles.badgeText}>Create Account</Text>
            </View>

            <Text style={styles.title}>Bikin akun baru</Text>
            <Text style={styles.subtitle}>
              Simpan resep favoritmu, kasih rating, dan ikut obrolan komunitas.
            </Text>
          </View>

          <View style={styles.formCard}>
            <Text style={styles.label}>Username</Text>
            <View style={styles.inputWrap}>
              <Ionicons name="at-outline" size={18} color="#6B7280" />
              <TextInput
                placeholder="Masukkan username"
                placeholderTextColor="#9CA3AF"
                value={username}
                onChangeText={setUsername}
                autoCapitalize="none"
                autoCorrect={false}
                style={styles.input}
              />
            </View>

            <Text style={styles.label}>Email</Text>
            <View style={styles.inputWrap}>
              <Ionicons name="mail-outline" size={18} color="#6B7280" />
              <TextInput
                placeholder="Masukkan email"
                placeholderTextColor="#9CA3AF"
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="email-address"
                style={styles.input}
              />
            </View>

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
              onPress={register}
              disabled={loading}
              activeOpacity={0.9}
            >
              {loading ? (
                <View style={styles.buttonContent}>
                  <ActivityIndicator color="#fff" />
                  <Text style={styles.primaryButtonText}>Membuat akun...</Text>
                </View>
              ) : (
                <Text style={styles.primaryButtonText}>Daftar Sekarang</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.secondaryButton}
              onPress={() => navigation.navigate("Login")}
              activeOpacity={0.9}
            >
              <Text style={styles.secondaryButtonText}>Udah punya akun? Masuk</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <AppDialog
        visible={dialogVisible}
        title={dialogTitle}
        message={dialogMessage}
        onClose={handleDialogClose}
      />
    </>
  )
}

const styles = StyleSheet.create({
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
})