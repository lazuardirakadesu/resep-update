import { useCallback, useEffect, useState } from "react"
import {
  ActivityIndicator,
  FlatList,
  Image,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { supabase } from "../services/supabase"

type ProfileData = {
  id: string
  username: string | null
  email: string | null
  bio: string | null
  avatar_url: string | null
}

type RecipeItem = {
  id: string
  title: string
  description: string
  image_url: string | null
  average_rating: number | null
  coin_price?: number | null
  price?: number | null
  status?: "published" | "coming_soon" | "scheduled"
}

export default function UserProfileScreen({ route, navigation }: any) {
  const userId = route?.params?.userId

  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [currentUserId, setCurrentUserId] = useState<string | null>(null)
  const [profile, setProfile] = useState<ProfileData | null>(null)
  const [recipes, setRecipes] = useState<RecipeItem[]>([])
  const [followersCount, setFollowersCount] = useState(0)
  const [followingCount, setFollowingCount] = useState(0)
  const [isFollowing, setIsFollowing] = useState(false)
  const [actionLoading, setActionLoading] = useState(false)

  const loadData = useCallback(async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      setCurrentUserId(user?.id || null)

      const { data: profileRow, error: profileError } = await supabase
        .from("profiles")
        .select("id, username, email, bio, avatar_url")
        .eq("id", userId)
        .single()

      if (profileError) {
        console.log("loadData profileError:", profileError)
      } else {
        setProfile(profileRow)
      }

      const { data: recipeRows, error: recipeError } = await supabase
        .from("recipes")
        .select("id, title, description, image_url, average_rating, coin_price, price, status")
        .eq("user_id", userId)
        .eq("status", "published")
        .order("created_at", { ascending: false })

      if (recipeError) {
        console.log("loadData recipeError:", recipeError)
      } else {
        setRecipes(recipeRows || [])
      }

      const { count: followers } = await supabase
        .from("user_follows")
        .select("*", { count: "exact", head: true })
        .eq("following_id", userId)

      const { count: following } = await supabase
        .from("user_follows")
        .select("*", { count: "exact", head: true })
        .eq("follower_id", userId)

      setFollowersCount(followers || 0)
      setFollowingCount(following || 0)

      if (user?.id && user.id !== userId) {
        const { data: followRow } = await supabase
          .from("user_follows")
          .select("id")
          .eq("follower_id", user.id)
          .eq("following_id", userId)
          .maybeSingle()

        setIsFollowing(!!followRow)
      } else {
        setIsFollowing(false)
      }
    } catch (error) {
      console.log("loadData catch:", error)
    }
  }, [userId])

  useEffect(() => {
    ;(async () => {
      setLoading(true)
      await loadData()
      setLoading(false)
    })()
  }, [loadData])

  const onRefresh = async () => {
    setRefreshing(true)
    await loadData()
    setRefreshing(false)
  }

  const toggleFollow = async () => {
    if (!currentUserId || currentUserId === userId) return

    try {
      setActionLoading(true)

      const { data: myProfile } = await supabase
        .from("profiles")
        .select("username")
        .eq("id", currentUserId)
        .maybeSingle()

      if (isFollowing) {
        const { error } = await supabase.rpc("unfollow_user", {
          target_user_id: userId,
        })

        if (error) {
          console.log("unfollow error:", error)
          return
        }

        setIsFollowing(false)
      } else {
        const { error } = await supabase.rpc("follow_user", {
          target_user_id: userId,
        })

        if (error) {
          console.log("follow error:", error)
          return
        }

        await supabase.rpc("create_notification", {
          p_user_id: userId,
          p_actor_id: currentUserId,
          p_type: "follow",
          p_title: "Follower baru",
          p_body: `${myProfile?.username || "Seseorang"} mulai mengikuti kamu.`,
          p_data: {
            userId: currentUserId,
          },
        })

        setIsFollowing(true)
      }

      await loadData()
    } catch (error) {
      console.log("toggleFollow catch:", error)
    } finally {
      setActionLoading(false)
    }
  }

  function renderRecipeItem({ item }: { item: RecipeItem }) {
    const priceValue = Number(item.coin_price || item.price || 0)
    const isPremium = priceValue > 0

    return (
      <TouchableOpacity
        style={styles.recipeCard}
        onPress={() =>
          navigation.navigate("RecipeDetail", {
            recipeId: item.id,
          })
        }
      >
        {item.image_url ? (
          <Image source={{ uri: item.image_url }} style={styles.recipeImage} />
        ) : (
          <View style={[styles.recipeImage, styles.recipeImageFallback]}>
            <Ionicons name="image-outline" size={24} color="#9CA3AF" />
          </View>
        )}

        <View style={styles.recipeContent}>
          <Text style={styles.recipeTitle} numberOfLines={1}>
            {item.title}
          </Text>
          <Text style={styles.recipeDescription} numberOfLines={2}>
            {item.description}
          </Text>

          <View style={styles.recipeFooter}>
            <View
              style={[
                styles.priceBadge,
                { backgroundColor: isPremium ? "#FFF7ED" : "#ECFDF5" },
              ]}
            >
              <Text
                style={[
                  styles.priceBadgeText,
                  { color: isPremium ? "#F59E0B" : "#16A34A" },
                ]}
              >
                {isPremium ? `${priceValue} Coins` : "Gratis"}
              </Text>
            </View>

            <View style={styles.ratingWrap}>
              <Ionicons name="star" size={14} color="#F59E0B" />
              <Text style={styles.ratingText}>
                {Number(item.average_rating || 0).toFixed(1)}
              </Text>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    )
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#16A34A" />
      </View>
    )
  }

  const isMe = currentUserId === userId

  return (
    <FlatList
      data={recipes}
      keyExtractor={(item) => item.id}
      renderItem={renderRecipeItem}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      ListHeaderComponent={
        <View style={styles.container}>
          <View style={styles.headerCard}>
            {profile?.avatar_url ? (
              <Image source={{ uri: profile.avatar_url }} style={styles.avatar} />
            ) : (
              <View style={styles.avatarFallback}>
                <Ionicons name="person" size={34} color="#6B7280" />
              </View>
            )}

            <Text style={styles.name}>{profile?.username || "User"}</Text>
            <Text style={styles.bio}>
              {profile?.bio?.trim() || "Belum ada bio."}
            </Text>

            <View style={styles.statsRow}>
              <View style={styles.statBox}>
                <Text style={styles.statNumber}>{recipes.length}</Text>
                <Text style={styles.statLabel}>Resep</Text>
              </View>
              <View style={styles.statBox}>
                <Text style={styles.statNumber}>{followersCount}</Text>
                <Text style={styles.statLabel}>Followers</Text>
              </View>
              <View style={styles.statBox}>
                <Text style={styles.statNumber}>{followingCount}</Text>
                <Text style={styles.statLabel}>Following</Text>
              </View>
            </View>

            {!isMe ? (
              <TouchableOpacity
                style={[styles.followButton, isFollowing && styles.followingButton]}
                onPress={toggleFollow}
                disabled={actionLoading}
              >
                <Text
                  style={[
                    styles.followButtonText,
                    isFollowing && styles.followingButtonText,
                  ]}
                >
                  {actionLoading
                    ? "Memproses..."
                    : isFollowing
                    ? "Following"
                    : "Follow"}
                </Text>
              </TouchableOpacity>
            ) : null}
          </View>

          <Text style={styles.sectionTitle}>Resep</Text>
        </View>
      }
      ListEmptyComponent={
        <View style={styles.emptyWrap}>
          <Text style={styles.emptyText}>User ini belum upload resep.</Text>
        </View>
      }
      contentContainerStyle={styles.listContent}
      style={styles.screen}
      showsVerticalScrollIndicator={false}
    />
  )
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  listContent: {
    paddingBottom: 30,
    flexGrow: 1,
  },
  container: {
    padding: 20,
    paddingBottom: 12,
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F8FAFC",
  },
  headerCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 28,
    padding: 20,
    alignItems: "center",
    marginBottom: 14,
  },
  avatar: {
    width: 92,
    height: 92,
    borderRadius: 46,
  },
  avatarFallback: {
    width: 92,
    height: 92,
    borderRadius: 46,
    backgroundColor: "#E5E7EB",
    alignItems: "center",
    justifyContent: "center",
  },
  name: {
    marginTop: 14,
    fontSize: 22,
    fontWeight: "900",
    color: "#111827",
  },
  bio: {
    marginTop: 10,
    textAlign: "center",
    color: "#4B5563",
    lineHeight: 22,
  },
  statsRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 18,
    width: "100%",
  },
  statBox: {
    flex: 1,
    backgroundColor: "#F9FAFB",
    borderRadius: 18,
    paddingVertical: 14,
    alignItems: "center",
  },
  statNumber: {
    fontSize: 22,
    fontWeight: "900",
    color: "#111827",
  },
  statLabel: {
    color: "#6B7280",
    marginTop: 4,
    fontWeight: "700",
    fontSize: 12,
  },
  followButton: {
    marginTop: 18,
    backgroundColor: "#16A34A",
    minHeight: 52,
    borderRadius: 18,
    alignSelf: "stretch",
    alignItems: "center",
    justifyContent: "center",
  },
  followingButton: {
    backgroundColor: "#E5E7EB",
  },
  followButtonText: {
    color: "#FFFFFF",
    fontWeight: "900",
    fontSize: 15,
  },
  followingButtonText: {
    color: "#111827",
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: "900",
    color: "#111827",
    marginBottom: 12,
  },
  recipeCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    overflow: "hidden",
    marginHorizontal: 20,
    marginBottom: 14,
  },
  recipeImage: {
    width: "100%",
    height: 170,
    backgroundColor: "#E5E7EB",
  },
  recipeImageFallback: {
    alignItems: "center",
    justifyContent: "center",
  },
  recipeContent: {
    padding: 14,
  },
  recipeTitle: {
    fontSize: 18,
    fontWeight: "900",
    color: "#111827",
  },
  recipeDescription: {
    marginTop: 6,
    color: "#6B7280",
    lineHeight: 21,
  },
  recipeFooter: {
    marginTop: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  priceBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  priceBadgeText: {
    fontSize: 12,
    fontWeight: "800",
  },
  ratingWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  ratingText: {
    color: "#111827",
    fontWeight: "800",
  },
  emptyWrap: {
    paddingHorizontal: 20,
    alignItems: "center",
  },
  emptyText: {
    color: "#6B7280",
  },
})