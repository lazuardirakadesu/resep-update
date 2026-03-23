import { useEffect, useRef, useState } from "react"
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Image,
  ActivityIndicator,
  ScrollView,
} from "react-native"
import * as ImagePicker from "expo-image-picker"
import { supabase } from "../services/supabase"
import AppDialog from "../components/AppDialog"

export default function EditProfileScreen({ navigation }: any) {
  const [userId, setUserId] = useState("")
  const [username, setUsername] = useState("")
  const [bio, setBio] = useState("")
  const [email, setEmail] = useState("")
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null)

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [usernameStatus, setUsernameStatus] = useState<
    "idle" | "checking" | "available" | "taken" | "invalid"
  >("idle")

  const initialUsernameRef = useRef("")

  const [dialogVisible, setDialogVisible] = useState(false)
  const [dialogTitle, setDialogTitle] = useState("")
  const [dialogMessage, setDialogMessage] = useState("")

  useEffect(() => {
    loadProfile()
  }, [])

  useEffect(() => {
    if (!userId) return

    const trimmed = username.trim().toLowerCase()

    if (!trimmed) {
      setUsernameStatus("idle")
      return
    }

    if (!isValidUsername(trimmed)) {
      setUsernameStatus("invalid")
      return
    }

    if (trimmed === initialUsernameRef.current) {
      setUsernameStatus("idle")
      return
    }

    const timeout = setTimeout(() => {
      checkUsername(trimmed)
    }, 500)

    return () => clearTimeout(timeout)
  }, [username, userId])

  function showDialog(title: string, message: string) {
    setDialogTitle(title)
    setDialogMessage(message)
    setDialogVisible(true)
  }

  function handleDialogClose() {
    setDialogVisible(false)
    if (dialogTitle === "Sukses") {
      navigation.goBack()
    }
  }

  function isValidUsername(value: string) {
    return /^[a-z0-9_]+$/.test(value)
  }

  function handleChangeUsername(value: string) {
    setUsername(value.toLowerCase())
  }

  async function loadProfile() {
    setLoading(true)

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser()

    if (userError || !user) {
      setLoading(false)
      navigation.replace("Login")
      return
    }

    setUserId(user.id)

    const { data, error } = await supabase
      .from("profiles")
      .select("username, bio, email, avatar_url")
      .eq("id", user.id)
      .single()

    if (error) {
      console.log("load profile error:", error)
      showDialog("Error", "Gagal ambil profile")
      setLoading(false)
      return
    }

    const loadedUsername = (data?.username ?? "").toLowerCase()

    setUsername(loadedUsername)
    setBio(data?.bio ?? "")
    setEmail(data?.email ?? "")
    setAvatarUrl(data?.avatar_url ?? null)
    initialUsernameRef.current = loadedUsername

    setLoading(false)
  }

  async function checkUsername(value: string) {
    setUsernameStatus("checking")

    const { data, error } = await supabase
      .from("profiles")
      .select("id")
      .eq("username", value)
      .neq("id", userId)
      .limit(1)

    if (error) {
      console.log("check username error:", error)
      setUsernameStatus("idle")
      return
    }

    if (data && data.length > 0) {
      setUsernameStatus("taken")
      return
    }

    setUsernameStatus("available")
  }

  async function pickImage() {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    })

    if (!result.canceled) {
      await uploadAvatar(result.assets[0].uri)
    }
  }

  async function uploadAvatar(uri: string) {
    try {
      setSaving(true)

      const response = await fetch(uri)
      const blob = await response.blob()

      const ext = uri.split(".").pop() || "jpg"
      const fileName = `avatars/${userId}-${Date.now()}.${ext}`

      const { error: uploadError } = await supabase.storage
        .from("avatars")
        .upload(fileName, blob, {
          contentType: blob.type || "image/jpeg",
          upsert: true,
        })

      if (uploadError) {
        console.log("upload avatar error:", uploadError)
        showDialog("Error", "Gagal upload avatar")
        setSaving(false)
        return
      }

      const { data } = supabase.storage
        .from("avatars")
        .getPublicUrl(fileName)

      setAvatarUrl(data.publicUrl)
      setSaving(false)
    } catch (error) {
      console.log("upload avatar catch:", error)
      showDialog("Error", "Gagal upload avatar")
      setSaving(false)
    }
  }

  async function saveProfile() {
    const finalUsername = username.trim().toLowerCase()

    if (!finalUsername) {
      showDialog("Error", "Username wajib diisi")
      return
    }

    if (!isValidUsername(finalUsername)) {
      showDialog("Error", "Username cuma boleh huruf kecil, angka, underscore")
      return
    }

    if (usernameStatus === "checking") {
      showDialog("Tunggu", "Username lagi dicek")
      return
    }

    if (usernameStatus === "taken") {
      showDialog("Error", "Username udah dipake")
      return
    }

    setSaving(true)

    const { error } = await supabase
      .from("profiles")
      .update({
        username: finalUsername,
        bio: bio.trim(),
        avatar_url: avatarUrl,
      })
      .eq("id", userId)

    setSaving(false)

    if (error) {
      console.log("save profile error:", error)
      showDialog("Error", "Gagal update profile")
      return
    }

    showDialog("Sukses", "Profile berhasil diupdate")
  }

  function renderUsernameStatus() {
    if (usernameStatus === "checking") {
      return <Text style={styles.checkingText}>Ngecek username...</Text>
    }

    if (usernameStatus === "available") {
      return <Text style={styles.availableText}>Username tersedia</Text>
    }

    if (usernameStatus === "taken") {
      return <Text style={styles.takenText}>Username udah dipake</Text>
    }

    if (usernameStatus === "invalid") {
      return (
        <Text style={styles.takenText}>
          Cuma boleh huruf kecil, angka, underscore
        </Text>
      )
    }

    return null
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    )
  }

  return (
    <>
      <ScrollView
        style={styles.container}
        contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
      >
        <View style={styles.avatarWrap}>
          {avatarUrl ? (
            <Image source={{ uri: avatarUrl }} style={styles.avatar} />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <Text style={styles.avatarText}>
                {username?.charAt(0)?.toUpperCase() || "U"}
              </Text>
            </View>
          )}

          <TouchableOpacity style={styles.avatarButton} onPress={pickImage}>
            <Text style={styles.avatarButtonText}>
              {saving ? "Loading..." : "Pilih Avatar"}
            </Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.label}>Username</Text>
        <TextInput
          value={username}
          onChangeText={handleChangeUsername}
          autoCapitalize="none"
          autoCorrect={false}
          style={styles.input}
          placeholder="Masukkan username"
        />
        {renderUsernameStatus()}

        <Text style={styles.helper}>
          Username cuma boleh huruf kecil, angka, underscore
        </Text>

        <Text style={styles.label}>Email</Text>
        <TextInput
          value={email}
          editable={false}
          style={[styles.input, styles.disabledInput]}
        />

        <Text style={styles.label}>Bio</Text>
        <TextInput
          value={bio}
          onChangeText={setBio}
          multiline
          textAlignVertical="top"
          style={[styles.input, { minHeight: 100 }]}
          placeholder="Tulis bio singkat"
        />

        <TouchableOpacity
          style={[
            styles.saveButton,
            (saving || usernameStatus === "checking") && { opacity: 0.7 },
          ]}
          onPress={saveProfile}
          disabled={saving || usernameStatus === "checking"}
        >
          <Text style={styles.saveButtonText}>
            {saving ? "Loading..." : "Simpan Perubahan"}
          </Text>
        </TouchableOpacity>
      </ScrollView>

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
    flex: 1,
    backgroundColor: "#fff",
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  avatarWrap: {
    alignItems: "center",
    marginBottom: 24,
  },
  avatar: {
    width: 96,
    height: 96,
    borderRadius: 48,
    marginBottom: 12,
  },
  avatarPlaceholder: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: "#bbb",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  avatarText: {
    color: "#fff",
    fontSize: 30,
    fontWeight: "700",
  },
  avatarButton: {
    backgroundColor: "#2563eb",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
  },
  avatarButtonText: {
    color: "#fff",
    fontWeight: "700",
  },
  label: {
    fontSize: 15,
    fontWeight: "600",
    marginBottom: 8,
    color: "#111",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 12,
    marginBottom: 8,
  },
  disabledInput: {
    backgroundColor: "#f3f4f6",
    color: "#666",
  },
  helper: {
    color: "#666",
    marginBottom: 16,
    fontSize: 12,
  },
  checkingText: {
    color: "#d97706",
    marginBottom: 8,
    fontSize: 13,
  },
  availableText: {
    color: "#16a34a",
    marginBottom: 8,
    fontSize: 13,
  },
  takenText: {
    color: "#dc2626",
    marginBottom: 8,
    fontSize: 13,
  },
  saveButton: {
    backgroundColor: "#16a34a",
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 8,
  },
  saveButtonText: {
    color: "#fff",
    fontWeight: "700",
  },
})