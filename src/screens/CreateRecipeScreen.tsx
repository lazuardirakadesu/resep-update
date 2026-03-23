import { useMemo, useState } from "react"
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native"
import * as ImagePicker from "expo-image-picker"
import { Ionicons } from "@expo/vector-icons"
import { supabase } from "../services/supabase"
import AppDialog from "../components/AppDialog"

type IngredientItem = {
  name: string
  quantity: string
}

type StepItem = {
  instruction: string
}

type PublishMode = "published" | "coming_soon" | "scheduled"

export default function CreateRecipeScreen({ navigation }: any) {
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [imageUri, setImageUri] = useState<string | null>(null)

  const [ingredients, setIngredients] = useState<IngredientItem[]>([
    { name: "", quantity: "" },
  ])
  const [steps, setSteps] = useState<StepItem[]>([{ instruction: "" }])

  const [publishMode, setPublishMode] = useState<PublishMode>("published")
  const [scheduleDate, setScheduleDate] = useState("")
  const [scheduleTime, setScheduleTime] = useState("")

  const [isFree, setIsFree] = useState(true)
  const [allowCoinPurchase, setAllowCoinPurchase] = useState(false)
  const [allowManualPayment, setAllowManualPayment] = useState(false)
  const [coinPrice, setCoinPrice] = useState("")
  const [cashPrice, setCashPrice] = useState("")

  const [loading, setLoading] = useState(false)

  const [dialogVisible, setDialogVisible] = useState(false)
  const [dialogTitle, setDialogTitle] = useState("")
  const [dialogMessage, setDialogMessage] = useState("")

  function showDialog(titleText: string, messageText: string) {
    setDialogTitle(titleText)
    setDialogMessage(messageText)
    setDialogVisible(true)
  }

  function normalizeNumber(value: string) {
    return value.replace(/[^0-9.]/g, "")
  }

  function combineScheduleToISO(dateValue: string, timeValue: string) {
    const date = dateValue.trim()
    const time = timeValue.trim()

    if (!date || !time) return null

    const isoLike = `${date}T${time}:00`
    const parsed = new Date(isoLike)

    if (Number.isNaN(parsed.getTime())) return null

    return parsed.toISOString()
  }

  const validIngredients = useMemo(() => {
    return ingredients.filter(
      (item) => item.name.trim() && item.quantity.trim()
    )
  }, [ingredients])

  const validSteps = useMemo(() => {
    return steps.filter((item) => item.instruction.trim())
  }, [steps])

  const pickImage = async () => {
    try {
      const permissionResult =
        await ImagePicker.requestMediaLibraryPermissionsAsync()

      if (!permissionResult.granted) {
        showDialog("Akses Ditolak", "Izin galeri dibutuhkan untuk memilih gambar.")
        return
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      })

      if (!result.canceled && result.assets?.length > 0) {
        setImageUri(result.assets[0].uri)
      }
    } catch (error) {
      console.log("pickImage error:", error)
      showDialog("Error", "Gagal memilih gambar")
    }
  }

  const uploadImage = async (uri: string, userId: string) => {
    const response = await fetch(uri)
    const blob = await response.blob()

    const fileExt = uri.split(".").pop()?.toLowerCase() || "jpg"
    const safeExt = fileExt === "png" ? "png" : "jpg"
    const fileName = `${userId}/${Date.now()}-${Math.random()
      .toString(36)
      .slice(2)}.${safeExt}`

    const contentType = safeExt === "png" ? "image/png" : "image/jpeg"

    const { error: uploadError } = await supabase.storage
      .from("recipe-images")
      .upload(fileName, blob, {
        contentType,
        upsert: true,
      })

    if (uploadError) {
      throw uploadError
    }

    const { data } = supabase.storage
      .from("recipe-images")
      .getPublicUrl(fileName)

    return data.publicUrl
  }

  const addIngredient = () => {
    setIngredients((prev) => [...prev, { name: "", quantity: "" }])
  }

  const updateIngredient = (
    index: number,
    field: keyof IngredientItem,
    value: string
  ) => {
    setIngredients((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: value } : item))
    )
  }

  const removeIngredient = (index: number) => {
    setIngredients((prev) => prev.filter((_, i) => i !== index))
  }

  const addStep = () => {
    setSteps((prev) => [...prev, { instruction: "" }])
  }

  const updateStep = (index: number, value: string) => {
    setSteps((prev) =>
      prev.map((item, i) => (i === index ? { instruction: value } : item))
    )
  }

  const removeStep = (index: number) => {
    setSteps((prev) => prev.filter((_, i) => i !== index))
  }

  const applyPricingMode = (mode: "free" | "coin" | "manual" | "both") => {
    if (mode === "free") {
      setIsFree(true)
      setAllowCoinPurchase(false)
      setAllowManualPayment(false)
      setCoinPrice("")
      setCashPrice("")
    }

    if (mode === "coin") {
      setIsFree(false)
      setAllowCoinPurchase(true)
      setAllowManualPayment(false)
      setCashPrice("")
    }

    if (mode === "manual") {
      setIsFree(false)
      setAllowCoinPurchase(false)
      setAllowManualPayment(true)
      setCoinPrice("")
    }

    if (mode === "both") {
      setIsFree(false)
      setAllowCoinPurchase(true)
      setAllowManualPayment(true)
    }
  }

  const handleSubmit = async () => {
    const cleanTitle = title.trim()
    const cleanDescription = description.trim()

    if (!cleanTitle || !cleanDescription) {
      showDialog("Error", "Judul dan deskripsi wajib diisi")
      return
    }

    if (!imageUri) {
      showDialog("Error", "Gambar resep wajib dipilih")
      return
    }

    if (validIngredients.length === 0) {
      showDialog("Error", "Minimal isi 1 bahan")
      return
    }

    if (validSteps.length === 0) {
      showDialog("Error", "Minimal isi 1 langkah")
      return
    }

    if (!isFree) {
      if (!allowCoinPurchase && !allowManualPayment) {
        showDialog("Error", "Pilih minimal satu metode pembayaran")
        return
      }

      if (allowCoinPurchase && Number(coinPrice || 0) <= 0) {
        showDialog("Error", "Coin price harus lebih dari 0")
        return
      }

      if (allowManualPayment && Number(cashPrice || 0) <= 0) {
        showDialog("Error", "Harga manual harus lebih dari 0")
        return
      }
    }

    let recipeStatus: PublishMode = publishMode
    let scheduledFor: string | null = null

    if (publishMode === "scheduled") {
      const isoSchedule = combineScheduleToISO(scheduleDate, scheduleTime)

      if (!isoSchedule) {
        showDialog("Error", "Format tanggal atau jam tidak valid")
        return
      }

      const scheduledDateObj = new Date(isoSchedule)

      if (scheduledDateObj.getTime() <= Date.now()) {
        showDialog("Error", "Jadwal publish harus lebih dari waktu sekarang")
        return
      }

      scheduledFor = isoSchedule
    }

    try {
      setLoading(true)

      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        showDialog("Error", "Kamu harus login dulu")
        return
      }

      const uploadedImageUrl = await uploadImage(imageUri, user.id)

      const { data: insertedRecipe, error: recipeError } = await supabase
        .from("recipes")
        .insert({
          user_id: user.id,
          title: cleanTitle,
          description: cleanDescription,
          image_url: uploadedImageUrl,

          is_free: isFree,
          coin_price: Number(coinPrice || 0),
          cash_price: Number(cashPrice || 0),
          allow_coin_purchase: allowCoinPurchase,
          allow_manual_payment: allowManualPayment,

          status: recipeStatus,
          scheduled_for: scheduledFor,
        })
        .select("id")
        .single()

      if (recipeError) {
        showDialog("Error", recipeError.message)
        return
      }

      const recipeId = insertedRecipe.id

      const ingredientPayload = validIngredients.map((item) => ({
        recipe_id: recipeId,
        name: item.name.trim(),
        quantity: item.quantity.trim(),
      }))

      const stepPayload = validSteps.map((item, index) => ({
        recipe_id: recipeId,
        step_number: index + 1,
        instruction: item.instruction.trim(),
      }))

      const { error: ingredientError } = await supabase
        .from("ingredients")
        .insert(ingredientPayload)

      if (ingredientError) {
        showDialog("Error", "Gagal menyimpan bahan")
        return
      }

      const { error: stepError } = await supabase
        .from("recipe_steps")
        .insert(stepPayload)

      if (stepError) {
        showDialog("Error", "Gagal menyimpan langkah")
        return
      }

      showDialog("Sukses", "Resep berhasil disimpan")
    } catch (error) {
      console.log("handleSubmit error:", error)
      showDialog("Error", "Terjadi kesalahan saat upload resep")
    } finally {
      setLoading(false)
    }
  }

  const handleDialogClose = () => {
    setDialogVisible(false)
    if (dialogTitle === "Sukses") {
      navigation.goBack()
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
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Foto Resep</Text>
            <TouchableOpacity style={styles.imagePicker} onPress={pickImage}>
              {imageUri ? (
                <Image source={{ uri: imageUri }} style={styles.previewImage} />
              ) : (
                <View style={styles.imagePlaceholder}>
                  <Ionicons name="image-outline" size={30} color="#6B7280" />
                  <Text style={styles.imagePlaceholderText}>Pilih gambar</Text>
                </View>
              )}
            </TouchableOpacity>

            <Text style={styles.label}>Judul Resep</Text>
            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder="Masukkan judul resep"
              style={styles.input}
            />

            <Text style={styles.label}>Deskripsi</Text>
            <TextInput
              value={description}
              onChangeText={setDescription}
              placeholder="Tulis deskripsi resep"
              multiline
              style={styles.textArea}
            />
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Monetisasi</Text>

            <View style={styles.rowWrap}>
              <TouchableOpacity style={styles.modeButton} onPress={() => applyPricingMode("free")}>
                <Text style={styles.modeButtonText}>Gratis</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.modeButton} onPress={() => applyPricingMode("coin")}>
                <Text style={styles.modeButtonText}>Premium Coin</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.rowWrap}>
              <TouchableOpacity style={styles.modeButton} onPress={() => applyPricingMode("manual")}>
                <Text style={styles.modeButtonText}>Premium Manual</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.modeButton} onPress={() => applyPricingMode("both")}>
                <Text style={styles.modeButtonText}>Keduanya</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>Resep Gratis</Text>
              <TouchableOpacity
                style={[styles.switchPill, isFree && styles.switchPillActive]}
                onPress={() => setIsFree((prev) => !prev)}
              >
                <Text style={[styles.switchPillText, isFree && styles.switchPillTextActive]}>
                  {isFree ? "Aktif" : "Nonaktif"}
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>Izinkan Coin</Text>
              <TouchableOpacity
                style={[styles.switchPill, allowCoinPurchase && styles.switchPillActive]}
                onPress={() => {
                  setIsFree(false)
                  setAllowCoinPurchase((prev) => !prev)
                }}
              >
                <Text
                  style={[
                    styles.switchPillText,
                    allowCoinPurchase && styles.switchPillTextActive,
                  ]}
                >
                  {allowCoinPurchase ? "Aktif" : "Nonaktif"}
                </Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.label}>Coin Price</Text>
            <TextInput
              value={coinPrice}
              onChangeText={(v) => setCoinPrice(normalizeNumber(v))}
              placeholder="Contoh: 10"
              keyboardType="numeric"
              style={styles.input}
            />

            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>Pembayaran Manual</Text>
              <TouchableOpacity
                style={[styles.switchPill, allowManualPayment && styles.switchPillActive]}
                onPress={() => {
                  setIsFree(false)
                  setAllowManualPayment((prev) => !prev)
                }}
              >
                <Text
                  style={[
                    styles.switchPillText,
                    allowManualPayment && styles.switchPillTextActive,
                  ]}
                >
                  {allowManualPayment ? "Aktif" : "Nonaktif"}
                </Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.label}>Harga (opsional)</Text>
            <TextInput
              value={cashPrice}
              onChangeText={(v) => setCashPrice(normalizeNumber(v))}
              placeholder="0"
              keyboardType="numeric"
              style={styles.input}
            />
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Mode Publish</Text>

            <View style={styles.rowWrap}>
              <TouchableOpacity
                style={[
                  styles.modeButton,
                  publishMode === "published" && styles.modeButtonActive,
                ]}
                onPress={() => setPublishMode("published")}
              >
                <Text
                  style={[
                    styles.modeButtonText,
                    publishMode === "published" && styles.modeButtonTextActive,
                  ]}
                >
                  Publish Sekarang
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.modeButton,
                  publishMode === "coming_soon" && styles.modeButtonActive,
                ]}
                onPress={() => setPublishMode("coming_soon")}
              >
                <Text
                  style={[
                    styles.modeButtonText,
                    publishMode === "coming_soon" && styles.modeButtonTextActive,
                  ]}
                >
                  Coming Soon
                </Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={[
                styles.scheduleButton,
                publishMode === "scheduled" && styles.scheduleButtonActive,
              ]}
              onPress={() => setPublishMode("scheduled")}
            >
              <Ionicons
                name="time-outline"
                size={18}
                color={publishMode === "scheduled" ? "#FFFFFF" : "#111827"}
              />
              <Text
                style={[
                  styles.scheduleButtonText,
                  publishMode === "scheduled" && styles.scheduleButtonTextActive,
                ]}
              >
                Jadwalkan Otomatis
              </Text>
            </TouchableOpacity>

            {publishMode === "scheduled" ? (
              <>
                <Text style={styles.label}>Tanggal Publish</Text>
                <TextInput
                  value={scheduleDate}
                  onChangeText={setScheduleDate}
                  placeholder="YYYY-MM-DD"
                  style={styles.input}
                />

                <Text style={styles.label}>Jam Publish</Text>
                <TextInput
                  value={scheduleTime}
                  onChangeText={setScheduleTime}
                  placeholder="HH:mm"
                  style={styles.input}
                />
              </>
            ) : null}
          </View>

          <View style={styles.card}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Bahan</Text>
              <TouchableOpacity onPress={addIngredient}>
                <Text style={styles.linkText}>+ Tambah</Text>
              </TouchableOpacity>
            </View>

            {ingredients.map((item, index) => (
              <View key={index} style={styles.blockItem}>
                <TextInput
                  value={item.name}
                  onChangeText={(v) => updateIngredient(index, "name", v)}
                  placeholder={`Nama bahan ${index + 1}`}
                  style={styles.input}
                />
                <TextInput
                  value={item.quantity}
                  onChangeText={(v) => updateIngredient(index, "quantity", v)}
                  placeholder={`Takaran ${index + 1}`}
                  style={styles.input}
                />

                {ingredients.length > 1 ? (
                  <TouchableOpacity
                    style={styles.removeButton}
                    onPress={() => removeIngredient(index)}
                  >
                    <Text style={styles.removeButtonText}>Hapus bahan</Text>
                  </TouchableOpacity>
                ) : null}
              </View>
            ))}
          </View>

          <View style={styles.card}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Langkah</Text>
              <TouchableOpacity onPress={addStep}>
                <Text style={styles.linkText}>+ Tambah</Text>
              </TouchableOpacity>
            </View>

            {steps.map((item, index) => (
              <View key={index} style={styles.blockItem}>
                <TextInput
                  value={item.instruction}
                  onChangeText={(v) => updateStep(index, v)}
                  placeholder={`Langkah ${index + 1}`}
                  multiline
                  style={styles.textArea}
                />

                {steps.length > 1 ? (
                  <TouchableOpacity
                    style={styles.removeButton}
                    onPress={() => removeStep(index)}
                  >
                    <Text style={styles.removeButtonText}>Hapus langkah</Text>
                  </TouchableOpacity>
                ) : null}
              </View>
            ))}
          </View>

          <TouchableOpacity
            style={[styles.submitButton, loading && { opacity: 0.75 }]}
            onPress={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <View style={styles.submitContent}>
                <ActivityIndicator color="#FFFFFF" />
                <Text style={styles.submitText}>Menyimpan...</Text>
              </View>
            ) : (
              <Text style={styles.submitText}>Simpan Resep</Text>
            )}
          </TouchableOpacity>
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
  screen: { flex: 1, backgroundColor: "#F8FAFC" },
  container: { padding: 20, paddingBottom: 40 },
  card: { backgroundColor: "#FFFFFF", borderRadius: 22, padding: 16, marginBottom: 14 },
  sectionTitle: { fontSize: 18, fontWeight: "900", color: "#111827", marginBottom: 10 },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 },
  label: { fontSize: 14, fontWeight: "800", color: "#374151", marginBottom: 8, marginTop: 8 },
  input: {
    minHeight: 52,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 14,
    color: "#111827",
    marginBottom: 12,
  },
  textArea: {
    minHeight: 100,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 14,
    paddingTop: 14,
    color: "#111827",
    marginBottom: 12,
    textAlignVertical: "top",
  },
  imagePicker: {
    width: "100%",
    height: 220,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    overflow: "hidden",
    marginBottom: 8,
    backgroundColor: "#F9FAFB",
  },
  previewImage: { width: "100%", height: "100%" },
  imagePlaceholder: { flex: 1, alignItems: "center", justifyContent: "center", gap: 10 },
  imagePlaceholderText: { color: "#6B7280", fontWeight: "700" },
  rowWrap: { flexDirection: "row", gap: 10, marginBottom: 10 },
  modeButton: {
    flex: 1,
    minHeight: 48,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    backgroundColor: "#F9FAFB",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 10,
  },
  modeButtonActive: {
    backgroundColor: "#16A34A",
    borderColor: "#16A34A",
  },
  modeButtonText: { fontWeight: "800", color: "#111827", textAlign: "center", fontSize: 12 },
  modeButtonTextActive: { color: "#FFF" },
  switchRow: {
    minHeight: 48,
    borderRadius: 14,
    backgroundColor: "#F9FAFB",
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  switchLabel: { color: "#111827", fontWeight: "800" },
  switchPill: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: "#E5E7EB",
  },
  switchPillActive: {
    backgroundColor: "#16A34A",
  },
  switchPillText: { color: "#111827", fontWeight: "800", fontSize: 12 },
  switchPillTextActive: { color: "#FFF" },
  scheduleButton: {
    minHeight: 50,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 8,
    marginBottom: 8,
  },
  scheduleButtonActive: { backgroundColor: "#111827", borderColor: "#111827" },
  scheduleButtonText: { color: "#111827", fontWeight: "800" },
  scheduleButtonTextActive: { color: "#FFFFFF" },
  linkText: { color: "#16A34A", fontWeight: "800" },
  blockItem: { marginBottom: 8, paddingBottom: 10, borderBottomWidth: 1, borderBottomColor: "#F3F4F6" },
  removeButton: {
    minHeight: 42,
    borderRadius: 14,
    backgroundColor: "#FEE2E2",
    alignItems: "center",
    justifyContent: "center",
  },
  removeButtonText: { color: "#DC2626", fontWeight: "800" },
  submitButton: {
    backgroundColor: "#16A34A",
    minHeight: 56,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 6,
  },
  submitContent: { flexDirection: "row", alignItems: "center", gap: 10 },
  submitText: { color: "#FFFFFF", fontWeight: "900", fontSize: 16 },
})