import { useEffect, useState } from "react"
import {
  ActivityIndicator,
  Image,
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

export default function SubmitPaymentProofScreen({ route, navigation }: any) {
  const orderId = route?.params?.orderId

  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [order, setOrder] = useState<any>(null)
  const [proofUri, setProofUri] = useState<string | null>(null)
  const [buyerNote, setBuyerNote] = useState("")

  const [dialogVisible, setDialogVisible] = useState(false)
  const [dialogTitle, setDialogTitle] = useState("")
  const [dialogMessage, setDialogMessage] = useState("")

  function showDialog(title: string, message: string) {
    setDialogTitle(title)
    setDialogMessage(message)
    setDialogVisible(true)
  }

  useEffect(() => {
    ;(async () => {
      setLoading(true)

      const { data, error } = await supabase
        .from("recipe_orders")
        .select("*")
        .eq("id", orderId)
        .single()

      if (error || !data) {
        showDialog("Error", "Pesanan tidak ditemukan")
        setLoading(false)
        return
      }

      setOrder(data)
      setLoading(false)
    })()
  }, [orderId])

  const pickImage = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync()

    if (!permissionResult.granted) {
      showDialog("Error", "Izin galeri dibutuhkan")
      return
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      quality: 0.8,
    })

    if (!result.canceled && result.assets?.length > 0) {
      setProofUri(result.assets[0].uri)
    }
  }

  const uploadProof = async (uri: string, userId: string) => {
    const response = await fetch(uri)
    const blob = await response.blob()

    const fileExt = uri.split(".").pop()?.toLowerCase() || "jpg"
    const safeExt = fileExt === "png" ? "png" : "jpg"
    const fileName = `${userId}/${Date.now()}-${Math.random()
      .toString(36)
      .slice(2)}.${safeExt}`

    const contentType = safeExt === "png" ? "image/png" : "image/jpeg"

    const { error: uploadError } = await supabase.storage
      .from("payment-proofs")
      .upload(fileName, blob, {
        contentType,
        upsert: true,
      })

    if (uploadError) {
      throw uploadError
    }

    const { data } = supabase.storage
      .from("payment-proofs")
      .getPublicUrl(fileName)

    return data.publicUrl
  }

  const submitProof = async () => {
    try {
      if (!proofUri) {
        showDialog("Error", "Bukti pembayaran wajib dipilih")
        return
      }

      setSubmitting(true)

      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user || !order) {
        showDialog("Error", "Data tidak valid")
        return
      }

      const proofUrl = await uploadProof(proofUri, user.id)

      const { error: updateError } = await supabase
        .from("recipe_orders")
        .update({
          proof_image_url: proofUrl,
          buyer_note: buyerNote.trim() || null,
          status: "pending_review",
          updated_at: new Date().toISOString(),
        })
        .eq("id", orderId)

      if (updateError) {
        showDialog("Error", updateError.message)
        return
      }

      await supabase.rpc("create_notification", {
        p_user_id: order.seller_id,
        p_actor_id: order.buyer_id,
        p_type: "payment",
        p_title: "Bukti pembayaran baru",
        p_body: "Ada pembeli yang mengirim bukti pembayaran resep kamu.",
        p_data: {
          orderId,
          recipeId: order.recipe_id,
          userId: order.buyer_id,
        },
      })

      showDialog("Sukses", "Bukti pembayaran berhasil dikirim")
    } catch (error) {
      console.log(error)
      showDialog("Error", "Gagal mengirim bukti pembayaran")
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#16A34A" />
      </View>
    )
  }

  return (
    <>
      <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
        <View style={styles.card}>
          <Text style={styles.title}>Upload Bukti Pembayaran</Text>

          <TouchableOpacity style={styles.imagePicker} onPress={pickImage}>
            {proofUri ? (
              <Image source={{ uri: proofUri }} style={styles.previewImage} />
            ) : (
              <View style={styles.placeholder}>
                <Ionicons name="receipt-outline" size={28} color="#6B7280" />
                <Text style={styles.placeholderText}>Pilih bukti pembayaran</Text>
              </View>
            )}
          </TouchableOpacity>

          <Text style={styles.label}>Catatan (opsional)</Text>
          <TextInput
            style={styles.textArea}
            value={buyerNote}
            onChangeText={setBuyerNote}
            placeholder="Contoh: sudah transfer jam 10:20"
            multiline
          />

          <TouchableOpacity
            style={[styles.submitButton, submitting && { opacity: 0.75 }]}
            onPress={submitProof}
            disabled={submitting}
          >
            <Text style={styles.submitButtonText}>
              {submitting ? "Mengirim..." : "Kirim Bukti Pembayaran"}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <AppDialog
        visible={dialogVisible}
        title={dialogTitle}
        message={dialogMessage}
        onClose={() => {
          setDialogVisible(false)
          if (dialogTitle === "Sukses") {
            navigation.goBack()
          }
        }}
      />
    </>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#F8FAFC" },
  container: { padding: 16, paddingBottom: 30 },
  center: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#F8FAFC" },
  card: { backgroundColor: "#FFFFFF", borderRadius: 20, padding: 16 },
  title: { fontSize: 20, fontWeight: "900", color: "#111827", marginBottom: 12 },
  label: { fontSize: 14, fontWeight: "800", color: "#374151", marginBottom: 8 },
  imagePicker: {
    width: "100%",
    height: 240,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    overflow: "hidden",
    marginBottom: 14,
  },
  previewImage: { width: "100%", height: "100%" },
  placeholder: { flex: 1, alignItems: "center", justifyContent: "center", gap: 10 },
  placeholderText: { color: "#6B7280", fontWeight: "700" },
  textArea: {
    minHeight: 120,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    padding: 14,
    textAlignVertical: "top",
    marginBottom: 14,
  },
  submitButton: {
    minHeight: 54,
    borderRadius: 18,
    backgroundColor: "#16A34A",
    alignItems: "center",
    justifyContent: "center",
  },
  submitButtonText: { color: "#FFF", fontWeight: "800" },
})