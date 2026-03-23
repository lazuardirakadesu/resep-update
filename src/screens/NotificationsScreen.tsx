import { useCallback, useEffect, useState } from "react"
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { supabase } from "../services/supabase"

type NotificationItem = {
  id: string
  user_id: string
  actor_id: string | null
  type: "follow" | "comment" | "rating" | "recipe_published" | "system"
  title: string
  body: string
  data: any
  is_read: boolean
  created_at: string
}

export default function NotificationsScreen({ navigation }: any) {
  const [items, setItems] = useState<NotificationItem[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  const loadNotifications = useCallback(async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        setItems([])
        return
      }

      const { data, error } = await supabase
        .from("notifications")
        .select("id, user_id, actor_id, type, title, body, data, is_read, created_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })

      if (error) {
        console.log("loadNotifications error:", error)
        setItems([])
        return
      }

      setItems(data || [])
    } catch (error) {
      console.log("loadNotifications catch:", error)
      setItems([])
    }
  }, [])

  useEffect(() => {
    let channel: any

    ;(async () => {
      setLoading(true)
      await loadNotifications()
      setLoading(false)

      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) return

      channel = supabase
        .channel(`notifications-realtime-${user.id}`)
        .on(
          "postgres_changes",
          {
            event: "INSERT",
            schema: "public",
            table: "notifications",
            filter: `user_id=eq.${user.id}`,
          },
          (payload) => {
            const newItem = payload.new as NotificationItem
            setItems((prev) => {
              const exists = prev.some((item) => item.id === newItem.id)
              if (exists) return prev
              return [newItem, ...prev]
            })
          }
        )
        .on(
          "postgres_changes",
          {
            event: "UPDATE",
            schema: "public",
            table: "notifications",
            filter: `user_id=eq.${user.id}`,
          },
          (payload) => {
            const updatedItem = payload.new as NotificationItem
            setItems((prev) =>
              prev.map((item) => (item.id === updatedItem.id ? updatedItem : item))
            )
          }
        )
        .subscribe()
    })()

    return () => {
      if (channel) {
        supabase.removeChannel(channel)
      }
    }
  }, [loadNotifications])

  const onRefresh = async () => {
    setRefreshing(true)
    await loadNotifications()
    setRefreshing(false)
  }

  const markAsReadAndOpen = async (item: NotificationItem) => {
    try {
      if (!item.is_read) {
        const { error } = await supabase
          .from("notifications")
          .update({ is_read: true })
          .eq("id", item.id)

        if (!error) {
          setItems((prev) =>
            prev.map((n) => (n.id === item.id ? { ...n, is_read: true } : n))
          )
        }
      }

      const recipeId = item?.data?.recipeId
      const userId = item?.data?.userId

      if (recipeId) {
        navigation.navigate("RecipeDetail", { recipeId })
        return
      }

      if (userId) {
        navigation.navigate("UserProfile", { userId })
        return
      }
    } catch (error) {
      console.log("markAsReadAndOpen error:", error)
    }
  }

  const markAllAsRead = async () => {
    try {
      const unreadIds = items.filter((item) => !item.is_read).map((item) => item.id)

      if (unreadIds.length === 0) return

      const { error } = await supabase
        .from("notifications")
        .update({ is_read: true })
        .in("id", unreadIds)

      if (error) {
        console.log("markAllAsRead error:", error)
        return
      }

      setItems((prev) => prev.map((item) => ({ ...item, is_read: true })))
    } catch (error) {
      console.log("markAllAsRead catch:", error)
    }
  }

  const renderIcon = (type: NotificationItem["type"]) => {
    if (type === "follow") return "people-outline"
    if (type === "comment") return "chatbubble-ellipses-outline"
    if (type === "rating") return "star-outline"
    if (type === "recipe_published") return "notifications-outline"
    return "information-circle-outline"
  }

  const unreadCount = items.filter((item) => !item.is_read).length

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#16A34A" />
      </View>
    )
  }

  return (
    <FlatList
      data={items}
      keyExtractor={(item) => item.id}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      contentContainerStyle={styles.container}
      ListHeaderComponent={
        items.length > 0 ? (
          <View style={styles.headerWrap}>
            <View>
              <Text style={styles.headerTitle}>Aktivitas Terbaru</Text>
              <Text style={styles.headerSubtitle}>
                {unreadCount > 0
                  ? `${unreadCount} notifikasi belum dibaca`
                  : "Semua notifikasi sudah dibaca"}
              </Text>
            </View>

            <TouchableOpacity style={styles.markButton} onPress={markAllAsRead}>
              <Text style={styles.markButtonText}>Tandai dibaca</Text>
            </TouchableOpacity>
          </View>
        ) : null
      }
      ListEmptyComponent={
        <View style={styles.emptyWrap}>
          <Ionicons name="notifications-off-outline" size={34} color="#9CA3AF" />
          <Text style={styles.emptyTitle}>Belum ada notifikasi</Text>
          <Text style={styles.emptySubtitle}>
            Nanti aktivitas baru akan muncul di sini.
          </Text>
        </View>
      }
      renderItem={({ item }) => (
        <TouchableOpacity
          style={[styles.card, !item.is_read && styles.cardUnread]}
          onPress={() => markAsReadAndOpen(item)}
          activeOpacity={0.9}
        >
          <View style={styles.iconWrap}>
            <Ionicons name={renderIcon(item.type) as any} size={20} color="#16A34A" />
          </View>

          <View style={styles.content}>
            <View style={styles.topRow}>
              <Text style={styles.title}>{item.title}</Text>
              {!item.is_read ? <View style={styles.unreadDot} /> : null}
            </View>

            <Text style={styles.body}>{item.body}</Text>
            <Text style={styles.time}>
              {new Date(item.created_at).toLocaleString("id-ID", {
                dateStyle: "medium",
                timeStyle: "short",
              })}
            </Text>
          </View>
        </TouchableOpacity>
      )}
    />
  )
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    paddingBottom: 30,
    flexGrow: 1,
    backgroundColor: "#F8FAFC",
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F8FAFC",
  },
  headerWrap: {
    marginBottom: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "900",
    color: "#111827",
  },
  headerSubtitle: {
    marginTop: 4,
    color: "#6B7280",
  },
  markButton: {
    backgroundColor: "#ECFDF5",
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 14,
  },
  markButtonText: {
    color: "#166534",
    fontWeight: "800",
    fontSize: 12,
  },
  emptyWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 80,
  },
  emptyTitle: {
    marginTop: 12,
    fontSize: 18,
    fontWeight: "900",
    color: "#111827",
  },
  emptySubtitle: {
    marginTop: 6,
    color: "#6B7280",
    textAlign: "center",
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    padding: 14,
    marginBottom: 12,
    flexDirection: "row",
    gap: 12,
  },
  cardUnread: {
    borderWidth: 1,
    borderColor: "#BBF7D0",
  },
  iconWrap: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#ECFDF5",
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    flex: 1,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: {
    flex: 1,
    fontWeight: "900",
    color: "#111827",
    fontSize: 15,
    marginRight: 10,
  },
  unreadDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#16A34A",
  },
  body: {
    marginTop: 6,
    color: "#4B5563",
    lineHeight: 20,
  },
  time: {
    marginTop: 8,
    color: "#9CA3AF",
    fontSize: 12,
    fontWeight: "700",
  },
})