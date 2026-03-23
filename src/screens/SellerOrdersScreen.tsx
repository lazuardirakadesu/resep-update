import { useEffect, useState } from "react"
import {
  ActivityIndicator,
  FlatList,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native"
import { supabase } from "../services/supabase"
import AppDialog from "../components/AppDialog"

type OrderItem = {
  id: string
  recipe_id: string
  buyer_id: string
  seller_id: string
  payment_type: "coin" | "manual"
  payment_method: "qris" | "dana" | "gopay" | "ovo" | "shopeepay" | "bank" | null
  amount: number
  coin_amount: number
  status: "pending_payment" | "pending_review" | "approved" | "rejected" | "cancelled"
  buyer_note: string | null
  seller_note: string | null
  proof_image_url: string | null
  created_at: string
  recipeTitle?: string
  buyerName?: string
}

export default function SellerOrdersScreen() {
  const [loading, setLoading] = useState(true)
  const [items, setItems] = useState<OrderItem[]>([])
  const [processingId, setProcessingId] = useState<string | null>(null)

  const [dialogVisible, setDialogVisible] = useState(false)
  const [dialogTitle, setDialogTitle] = useState("")
  const [dialogMessage, setDialogMessage] = useState("")

  function showDialog(title: string, message: string) {
    setDialogTitle(title)
    setDialogMessage(message)
    setDialogVisible(true)
  }

  const loadOrders = async () => {
    setLoading(true)

    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      setLoading(false)
      return
    }

    const { data: orderRows, error } = await supabase
      .from("recipe_orders")
      .select("*")
      .eq("seller_id", user.id)
      .order("created_at", { ascending: false })

    if (error || !orderRows) {
      setItems([])
      setLoading(false)
      return
    }

    const recipeIds = [...new Set(orderRows.map((item) => item.recipe_id))]
    const buyerIds = [...new Set(orderRows.map((item) => item.buyer_id))]

    const { data: recipeRows } = await supabase
      .from("recipes")
      .select("id, title")
      .in("id", recipeIds)

    const { data: buyerRows } = await supabase
      .from("profiles")
      .select("id, username")
      .in("id", buyerIds)

    const recipeMap = new Map((recipeRows || []).map((r) => [r.id, r.title]))
    const buyerMap = new Map((buyerRows || []).map((b) => [b.id, b.username]))

    const merged = orderRows.map((item) => ({
      ...item,
      recipeTitle: recipeMap.get(item.recipe_id) || "Resep",
      buyerName: buyerMap.get(item.buyer_id) || "User",
    }))

    setItems(merged)
    setLoading(false)
  }

  useEffect(() => {
    loadOrders()
  }, [])

  const reviewOrder = async (order: OrderItem, nextStatus: "approved" | "rejected") => {
    try {
      setProcessingId(order.id)

      const { error } = await supabase
        .from("recipe_orders")
        .update({
          status: nextStatus,
          updated_at: new Date().toISOString(),
        })
        .eq("id", order.id)

      if (error) {
        showDialog("Error", error.message)
        return
      }

      await supabase.rpc("create_notification", {
        p_user_id: order.buyer_id,
        p_actor_id: order.seller_id,
        p_type: "payment_review",
        p_title: nextStatus === "approved" ? "Pembayaran disetujui" : "Pembayaran ditolak",
        p_body:
          nextStatus === "approved"
            ? "Pembayaran resep kamu sudah disetujui seller."
            : "Pembayaran resep kamu ditolak seller.",
        p_data: {
          orderId: order.id,
          recipeId: order.recipe_id,
          userId: order.seller_id,
        },
      })

      await loadOrders()
    } catch (error) {
      console.log(error)
      showDialog("Error", "Gagal memproses pesanan")
    } finally {
      setProcessingId(null)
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
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.container}
        ListEmptyComponent={
          <View style={styles.emptyWrap}>
            <Text style={styles.emptyText}>Belum ada pesanan masuk</Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.title}>{item.recipeTitle}</Text>
            <Text style={styles.meta}>Pembeli: {item.buyerName}</Text>
            <Text style={styles.meta}>Metode: {item.payment_type === "coin" ? "Coin" : item.payment_method?.toUpperCase()}</Text>
            <Text style={styles.meta}>
              Nominal: {item.payment_type === "coin" ? `${item.coin_amount} coin` : `Rp ${Number(item.amount || 0).toLocaleString("id-ID")}`}
            </Text>
            <Text style={styles.meta}>Status: {item.status}</Text>

            {item.buyer_note ? (
              <Text style={styles.note}>Catatan: {item.buyer_note}</Text>
            ) : null}

            {item.proof_image_url ? (
              <Image source={{ uri: item.proof_image_url }} style={styles.proofImage} />
            ) : null}

            {item.status === "pending_review" ? (
              <View style={styles.actionRow}>
                <TouchableOpacity
                  style={[styles.approveButton, processingId === item.id && { opacity: 0.7 }]}
                  onPress={() => reviewOrder(item, "approved")}
                  disabled={processingId === item.id}
                >
                  <Text style={styles.buttonText}>Approve</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.rejectButton, processingId === item.id && { opacity: 0.7 }]}
                  onPress={() => reviewOrder(item, "rejected")}
                  disabled={processingId === item.id}
                >
                  <Text style={styles.buttonText}>Reject</Text>
                </TouchableOpacity>
              </View>
            ) : null}
          </View>
        )}
      />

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
  center: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#F8FAFC" },
  container: { padding: 16, paddingBottom: 30, backgroundColor: "#F8FAFC", flexGrow: 1 },
  emptyWrap: { paddingTop: 80, alignItems: "center" },
  emptyText: { color: "#6B7280" },
  card: { backgroundColor: "#FFF", borderRadius: 20, padding: 16, marginBottom: 12 },
  title: { fontSize: 18, fontWeight: "900", color: "#111827", marginBottom: 8 },
  meta: { color: "#4B5563", marginBottom: 4, fontWeight: "700" },
  note: { color: "#374151", marginTop: 8, marginBottom: 10 },
  proofImage: { width: "100%", height: 220, borderRadius: 14, marginTop: 8, marginBottom: 12 },
  actionRow: { flexDirection: "row", gap: 10 },
  approveButton: {
    flex: 1,
    minHeight: 48,
    borderRadius: 14,
    backgroundColor: "#16A34A",
    alignItems: "center",
    justifyContent: "center",
  },
  rejectButton: {
    flex: 1,
    minHeight: 48,
    borderRadius: 14,
    backgroundColor: "#DC2626",
    alignItems: "center",
    justifyContent: "center",
  },
  buttonText: { color: "#FFF", fontWeight: "800" },
})