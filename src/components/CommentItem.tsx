import { useEffect, useRef } from "react"
import {
  Animated,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native"
import { Ionicons } from "@expo/vector-icons"

type Profile = {
  username: string
  avatar_url: string | null
}

type Comment = {
  id: string
  recipe_id: string
  user_id: string
  comment: string
  created_at?: string
  profiles: Profile | null
}

type Props = {
  item: Comment
  currentUserId?: string
  onLongPress?: (item: Comment) => void
  index?: number
}

function timeAgo(date?: string) {
  if (!date) return ""

  const now = Date.now()
  const past = new Date(date).getTime()
  const diff = Math.floor((now - past) / 1000)

  if (diff < 60) return "baru saja"

  const minutes = Math.floor(diff / 60)
  if (minutes < 60) return `${minutes} menit`

  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours} jam`

  const days = Math.floor(hours / 24)
  if (days < 7) return `${days} hari`

  const weeks = Math.floor(days / 7)
  if (weeks < 4) return `${weeks} minggu`

  const months = Math.floor(days / 30)
  if (months < 12) return `${months} bulan`

  const years = Math.floor(days / 365)
  return `${years} tahun`
}

export default function CommentItem({
  item,
  currentUserId,
  onLongPress,
  index = 0,
}: Props) {
  const avatar = item.profiles?.avatar_url
  const username = item.profiles?.username || "User"
  const time = timeAgo(item.created_at)
  const isMine = currentUserId === item.user_id
  const translateY = useRef(new Animated.Value(10)).current
  const opacity = useRef(new Animated.Value(0)).current

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 280,
        delay: Math.min(index * 60, 240),
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: 280,
        delay: Math.min(index * 60, 240),
        useNativeDriver: true,
      }),
    ]).start()
  }, [index, opacity, translateY])

  return (
    <Animated.View style={{ opacity, transform: [{ translateY }] }}>
      <TouchableOpacity
        activeOpacity={0.9}
        onLongPress={() => {
          if (isMine && onLongPress) onLongPress(item)
        }}
      >
        <View style={styles.row}>
          {avatar ? (
            <Image source={{ uri: avatar }} style={styles.avatar} />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <Text style={styles.avatarPlaceholderText}>
                {username.charAt(0).toUpperCase()}
              </Text>
            </View>
          )}

          <View style={[styles.bubble, isMine && styles.mineBubble]}>
            <View style={styles.header}>
              <View style={styles.metaWrap}>
                <Text style={styles.username}>{username}</Text>
                {isMine ? (
                  <View style={styles.meBadge}>
                    <Text style={styles.meBadgeText}>Kamu</Text>
                  </View>
                ) : null}
              </View>
              <Text style={styles.time}>{time}</Text>
            </View>

            <Text style={styles.comment}>{item.comment}</Text>

            <View style={styles.footerRow}>
              <View style={styles.statusWrap}>
                <Ionicons name="chatbubble-ellipses-outline" size={13} color="#6B7280" />
                <Text style={styles.statusText}>Realtime discussion</Text>
              </View>

              {isMine ? <Text style={styles.mineHint}>tahan untuk edit</Text> : null}
            </View>
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 16,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    marginRight: 12,
  },
  avatarPlaceholder: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#D1FAE5",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
    borderWidth: 1,
    borderColor: "#A7F3D0",
  },
  avatarPlaceholderText: {
    fontWeight: "800",
    color: "#065F46",
  },
  bubble: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 14,
    borderWidth: 1,
    borderColor: "#F3F4F6",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.04,
    shadowRadius: 16,
    elevation: 2,
  },
  mineBubble: {
    borderColor: "#BBF7D0",
    backgroundColor: "#F0FDF4",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
    alignItems: "center",
    gap: 10,
  },
  metaWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flexShrink: 1,
  },
  username: {
    fontWeight: "800",
    color: "#111827",
  },
  meBadge: {
    backgroundColor: "#DCFCE7",
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  meBadgeText: {
    fontSize: 10,
    fontWeight: "800",
    color: "#166534",
  },
  time: {
    fontSize: 12,
    color: "#9CA3AF",
    fontWeight: "600",
  },
  comment: {
    color: "#374151",
    lineHeight: 22,
    fontSize: 14,
  },
  footerRow: {
    marginTop: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
  },
  statusWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  statusText: {
    fontSize: 11,
    color: "#6B7280",
    fontWeight: "700",
  },
  mineHint: {
    fontSize: 11,
    color: "#16A34A",
    fontWeight: "700",
  },
})
