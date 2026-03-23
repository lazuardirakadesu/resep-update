import { useEffect, useState } from "react"
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native"
import QRCode from "react-native-qrcode-svg"
import { supabase } from "../services/supabase"
import AppDialog from "../components/AppDialog"

type RecipeData = {
  id: string
  title: string
  user_id: string
  is_free: boolean
  coin_price: number
  cash_price: number
  allow_coin_purchase: boolean
  allow_manual_payment: boolean
}

type PaymentSettings = {
  qris_enabled: boolean
  qris_string: string | null
  dana_enabled: boolean
  dana_number: string | null
  gopay_enabled: boolean
  gopay_number: string | null
  ovo_enabled: boolean
  ovo_number: string | null
  shopeepay_enabled: boolean
  shopeepay_number: string | null
  bank_enabled: boolean
  bank_name: string | null
  bank_account_name: string | null
  bank_account_number: string | null
}

export default function BuyRecipeScreen({ route, navigation }: any) {
  const recipeId = route?.params?.recipeId

  const [loading, setLoading] = useState(true)
  const [buyingCoin, setBuyingCoin] = useState(false)
  const [creatingOrder, setCreatingOrder] = useState(false)
  const [recipe, setRecipe] = useState<RecipeData | null>(null)
  const [paymentSettings, setPaymentSettings] = useState<PaymentSettings | null>(null)
  const [selectedMethod, setSelectedMethod] = useState<
    "qris" | "dana" | "gopay" | "ovo" | "shopeepay" | "bank" | null
  >(null)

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

      const { data: recipeRow, error: recipeError } = await supabase
        .from("recipes")
        .select("id, title, user_id, is_free, coin_price, cash_price, allow_coin_purchase, allow_manual_payment")
        .eq("id", recipeId)
        .single()

      if (recipeError || !recipeRow) {
        showDialog("Error", "Resep tidak ditemukan")
        setLoading(false)
        return
      }

      setRecipe(recipeRow)

      const { data: paymentRow } = await supabase
        .from("profile_payment_settings")
        .select("*")
        .eq("user_id", recipeRow.user_id)
        .maybeSingle()

      setPaymentSettings(paymentRow || null)
      setLoading(false)
    })()
  }, [recipeId])

  const buyWithCoins = async () => {
    try {
      setBuyingCoin(true)

      const { data, error } = await supabase.rpc("buy_recipe_with_coins", {
        p_recipe_id: recipeId,
      })

      if (error) {
        showDialog("Error", error.message)
        return
      }

      if (!data?.success) {
        showDialog("Error", data?.message || "Gagal membeli resep")
        return
      }

      await supabase.rpc("create_notification", {
        p_user_id: recipe?.user_id,
        p_actor_id: null,
        p_type: "payment",
        p_title: "Pembelian baru",
        p_body: "Resep kamu baru saja dibeli dengan coin.",
        p_data: {
          recipeId,
        },
      })

      showDialog("Sukses", "Berhasil membeli resep dengan coin")
    } catch (error) {
      console.log(error)
      showDialog("Error", "Gagal membeli resep")
    } finally {
      setBuyingCoin(false)
    }
  }

  const createManualOrder = async () => {
    try {
      if (!selectedMethod || !recipe) {
        showDialog("Error", "Pilih metode pembayaran dulu")
        return
      }

      setCreatingOrder(true)

      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        showDialog("Error", "Kamu harus login dulu")
        return
      }

      const { data, error } = await supabase
        .from("recipe_orders")
        .insert({
          recipe_id: recipe.id,
          buyer_id: user.id,
          seller_id: recipe.user_id,
          payment_type: "manual",
          payment_method: selectedMethod,
          amount: Number(recipe.cash_price || 0),
          coin_amount: 0,
          status: "pending_payment",
        })
        .select("id")
        .single()

      if (error || !data) {
        showDialog("Error", error?.message || "Gagal membuat pesanan")
        return
      }

      navigation.navigate("SubmitPaymentProof", {
        orderId: data.id,
      })
    } catch (error) {
      console.log(error)
      showDialog("Error", "Gagal membuat pesanan")
    } finally {
      setCreatingOrder(false)
    }
  }

  if (loading || !recipe) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#16A34A" />
      </View>
    )
  }

  const manualMethods = [
    paymentSettings?.qris_enabled ? "qris" : null,
    paymentSettings?.dana_enabled ? "dana" : null,
    paymentSettings?.gopay_enabled ? "gopay" : null,
    paymentSettings?.ovo_enabled ? "ovo" : null,
    paymentSettings?.shopeepay_enabled ? "shopeepay" : null,
    paymentSettings?.bank_enabled ? "bank" : null,
  ].filter(Boolean) as Array<"qris" | "dana" | "gopay" | "ovo" | "shopeepay" | "bank">

  const renderMethodDetail = () => {
    if (!selectedMethod || !paymentSettings) return null

    if (selectedMethod === "qris" && paymentSettings.qris_string) {
      return (
        <View style={styles.detailCard}>
          <Text style={styles.detailTitle}>Scan QRIS</Text>
          <View style={styles.qrWrap}>
            <QRCode value={paymentSettings.qris_string} size={220} />
          </View>
        </View>
      )
    }

    if (selectedMethod === "dana") {
      return (
        <View style={styles.detailCard}>
          <Text style={styles.detailTitle}>Nomor Dana</Text>
          <Text style={styles.detailValue}>{paymentSettings.dana_number || "-"}</Text>
        </View>
      )
    }

    if (selectedMethod === "gopay") {
      return (
        <View style={styles.detailCard}>
          <Text style={styles.detailTitle}>Nomor GoPay</Text>
          <Text style={styles.detailValue}>{paymentSettings.gopay_number || "-"}</Text>
        </View>
      )
    }

    if (selectedMethod === "ovo") {
      return (
        <View style={styles.detailCard}>
          <Text style={styles.detailTitle}>Nomor OVO</Text>
          <Text style={styles.detailValue}>{paymentSettings.ovo_number || "-"}</Text>
        </View>
      )
    }

    if (selectedMethod === "shopeepay") {
      return (
        <View style={styles.detailCard}>
          <Text style={styles.detailTitle}>Nomor ShopeePay</Text>
          <Text style={styles.detailValue}>{paymentSettings.shopeepay_number || "-"}</Text>
        </View>
      )
    }

    if (selectedMethod === "bank") {
      return (
        <View style={styles.detailCard}>
          <Text style={styles.detailTitle}>Rekening Bank</Text>
          <Text style={styles.detailValue}>{paymentSettings.bank_name || "-"}</Text>
          <Text style={styles.detailValue}>{paymentSettings.bank_account_name || "-"}</Text>
          <Text style={styles.detailValue}>{paymentSettings.bank_account_number || "-"}</Text>
        </View>
      )
    }

    return null
  }

  return (
    <>
      <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
        <View style={styles.card}>
          <Text style={styles.recipeTitle}>{recipe.title}</Text>
          <Text style={styles.priceText}>Coin: {recipe.coin_price || 0}</Text>
          <Text style={styles.priceText}>Harga Manual: Rp {Number(recipe.cash_price || 0).toLocaleString("id-ID")}</Text>
        </View>

        {recipe.allow_coin_purchase ? (
          <TouchableOpacity
            style={[styles.buyCoinButton, buyingCoin && { opacity: 0.7 }]}
            onPress={buyWithCoins}
            disabled={buyingCoin}
          >
            <Text style={styles.buyCoinButtonText}>
              {buyingCoin ? "Memproses..." : "Beli dengan Coin"}
            </Text>
          </TouchableOpacity>
        ) : null}

        {recipe.allow_manual_payment ? (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Pilih Metode Pembayaran</Text>

            {manualMethods.length === 0 ? (
              <Text style={styles.emptyText}>Seller belum mengatur metode pembayaran.</Text>
            ) : (
              manualMethods.map((method) => (
                <TouchableOpacity
                  key={method}
                  style={[
                    styles.methodButton,
                    selectedMethod === method && styles.methodButtonActive,
                  ]}
                  onPress={() => setSelectedMethod(method)}
                >
                  <Text
                    style={[
                      styles.methodButtonText,
                      selectedMethod === method && styles.methodButtonTextActive,
                    ]}
                  >
                    {method.toUpperCase()}
                  </Text>
                </TouchableOpacity>
              ))
            )}

            {renderMethodDetail()}

            <TouchableOpacity
              style={[styles.payButton, creatingOrder && { opacity: 0.7 }]}
              onPress={createManualOrder}
              disabled={creatingOrder}
            >
              <Text style={styles.payButtonText}>
                {creatingOrder ? "Memproses..." : "Sudah Bayar / Kirim Bukti"}
              </Text>
            </TouchableOpacity>
          </View>
        ) : null}
      </ScrollView>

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
  screen: { flex: 1, backgroundColor: "#F8FAFC" },
  container: { padding: 16, paddingBottom: 30 },
  center: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#F8FAFC" },
  card: { backgroundColor: "#FFFFFF", borderRadius: 20, padding: 16, marginBottom: 14 },
  recipeTitle: { fontSize: 22, fontWeight: "900", color: "#111827", marginBottom: 10 },
  priceText: { color: "#4B5563", marginBottom: 6, fontWeight: "700" },
  sectionTitle: { fontSize: 18, fontWeight: "900", color: "#111827", marginBottom: 10 },
  buyCoinButton: {
    backgroundColor: "#16A34A",
    minHeight: 54,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  buyCoinButtonText: { color: "#FFF", fontWeight: "800" },
  methodButton: {
    minHeight: 48,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
    backgroundColor: "#FFF",
  },
  methodButtonActive: { backgroundColor: "#111827", borderColor: "#111827" },
  methodButtonText: { color: "#111827", fontWeight: "800" },
  methodButtonTextActive: { color: "#FFF" },
  detailCard: {
    backgroundColor: "#F9FAFB",
    borderRadius: 16,
    padding: 14,
    marginTop: 6,
    marginBottom: 12,
  },
  detailTitle: { fontWeight: "900", color: "#111827", marginBottom: 10 },
  detailValue: { color: "#374151", marginBottom: 6, fontWeight: "700" },
  qrWrap: { alignItems: "center", justifyContent: "center", paddingVertical: 8 },
  payButton: {
    backgroundColor: "#F59E0B",
    minHeight: 54,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  payButtonText: { color: "#FFF", fontWeight: "800" },
  emptyText: { color: "#6B7280" },
})