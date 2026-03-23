import { useCallback, useEffect, useMemo, useState } from "react"
import {
  ActivityIndicator,
  Image,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { supabase } from "../services/supabase"
import { registerWebPush } from "../services/webPush"

type ProfileItem = {
  id: string
  username: string | null
  avatar_url: string | null
}

type RecipeItem = {
  id: string
  user_id: string
  title: string
  description: string
  image_url: string | null
  average_rating: number | null
  ratings_count: number | null
  created_at: string
  coin_price?: number | null
  price?: number | null
  status?: "published" | "coming_soon" | "scheduled"
  scheduled_for?: string | null
  profile?: ProfileItem | null
}

type FilterTab = "all" | "published" | "coming_soon"

export default function HomeScreen({ navigation }: any) {

  useEffect(() => {
    if (typeof window === "undefined") return

    const vapidKey = process.env.EXPO_PUBLIC_VAPID_PUBLIC_KEY || ""

    if (!vapidKey) {
      console.log("VAPID public key belum diisi")
      return
    }

    registerWebPush(vapidKey).catch((error) => {
      console.log("registerWebPush error:", error)
    })
  }, [])
  
  const [recipes, setRecipes] = useState<RecipeItem[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [search, setSearch] = useState("")
  const [username, setUsername] = useState("Chef")
  const [activeTab, setActiveTab] = useState<FilterTab>("all")

  const loadCurrentUser = useCallback(async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        setUsername("Chef")
        return
      }

      const { data, error } = await supabase
        .from("profiles")
        .select("username")
        .eq("id", user.id)
        .maybeSingle()

      if (error) {
        console.log("loadCurrentUser error:", error)
        setUsername("Chef")
        return
      }

      setUsername(data?.username || "Chef")
    } catch (error) {
      console.log("loadCurrentUser catch:", error)
      setUsername("Chef")
    }
  }, [])

  const loadRecipes = useCallback(async () => {
    try {
      await supabase.rpc("publish_scheduled_recipes")

      const { data: recipeRows, error: recipeError } = await supabase
        .from("recipes")
        .select(
          "id, user_id, title, description, image_url, average_rating, ratings_count, created_at, coin_price, price, status, scheduled_for"
        )
        .order("created_at", { ascending: false })

      if (recipeError) {
        console.log("loadRecipes recipeError:", recipeError)
        setRecipes([])
        return
      }

      const rows = recipeRows || []

      if (rows.length === 0) {
        setRecipes([])
        return
      }

      const uniqueUserIds = [...new Set(rows.map((item) => item.user_id).filter(Boolean))]

      let profileMap = new Map<string, ProfileItem>()

      if (uniqueUserIds.length > 0) {
        const { data: profileRows, error: profileError } = await supabase
          .from("profiles")
          .select("id, username, avatar_url")
          .in("id", uniqueUserIds)

        if (profileError) {
          console.log("loadRecipes profileError:", profileError)
        } else {
          profileMap = new Map(
            (profileRows || []).map((profile) => [profile.id, profile])
          )
        }
      }

      const merged: RecipeItem[] = rows.map((recipe) => ({
        ...recipe,
        profile: profileMap.get(recipe.user_id) || null,
      }))

      setRecipes(merged)
    } catch (error) {
      console.log("loadRecipes catch:", error)
      setRecipes([])
    }
  }, [])

  const initialLoad = useCallback(async () => {
    setLoading(true)
    await Promise.all([loadCurrentUser(), loadRecipes()])
    setLoading(false)
  }, [loadCurrentUser, loadRecipes])

  useEffect(() => {
    initialLoad()
  }, [initialLoad])

  const onRefresh = async () => {
    setRefreshing(true)
    await loadRecipes()
    setRefreshing(false)
  }

  const searchedRecipes = useMemo(() => {
    const q = search.trim().toLowerCase()

    if (!q) return recipes

    return recipes.filter((item) => {
      return (
        item.title?.toLowerCase().includes(q) ||
        item.description?.toLowerCase().includes(q) ||
        item.profile?.username?.toLowerCase().includes(q)
      )
    })
  }, [recipes, search])

  const publishedRecipes = useMemo(() => {
    return searchedRecipes.filter(
      (item) => (item.status || "published") === "published"
    )
  }, [searchedRecipes])

  const comingSoonRecipes = useMemo(() => {
    return searchedRecipes.filter(
      (item) => item.status === "coming_soon" || item.status === "scheduled"
    )
  }, [searchedRecipes])

  const displayedPublished = useMemo(() => {
    if (activeTab === "coming_soon") return []
    return publishedRecipes
  }, [activeTab, publishedRecipes])

  const displayedComingSoon = useMemo(() => {
    if (activeTab === "published") return []
    return comingSoonRecipes
  }, [activeTab, comingSoonRecipes])

  const freeRecipeCount = useMemo(() => {
    return publishedRecipes.filter((item) => Number(item.coin_price || 0) === 0).length
  }, [publishedRecipes])

  const formatSchedule = (value?: string | null) => {
    if (!value) return ""

    try {
      return new Date(value).toLocaleString("id-ID", {
        dateStyle: "medium",
        timeStyle: "short",
      })
    } catch {
      return value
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
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.heroCard}>
        <View style={styles.heroBlobTop} />
        <View style={styles.heroBlobBottom} />

        <Text style={styles.greeting}>Halo, {username}</Text>
        <Text style={styles.heroTitle}>Hari ini mau masak apa?</Text>
        <Text style={styles.heroSubtitle}>
          Cari resep enak, simpan favorit, terus gas masak.
        </Text>

        <View style={styles.searchWrap}>
          <Ionicons name="search-outline" size={18} color="#94A3B8" />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Cari resep, bahan, atau keyword..."
            placeholderTextColor="#94A3B8"
            style={styles.searchInput}
          />
        </View>
      </View>

      <View style={styles.filterRow}>
        <TouchableOpacity
          style={[styles.filterChip, activeTab === "all" && styles.filterChipActive]}
          onPress={() => setActiveTab("all")}
        >
          <Text
            style={[
              styles.filterChipText,
              activeTab === "all" && styles.filterChipTextActive,
            ]}
          >
            Semua
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.filterChip,
            activeTab === "published" && styles.filterChipActive,
          ]}
          onPress={() => setActiveTab("published")}
        >
          <Text
            style={[
              styles.filterChipText,
              activeTab === "published" && styles.filterChipTextActive,
            ]}
          >
            Resep
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.filterChip,
            activeTab === "coming_soon" && styles.filterChipActive,
          ]}
          onPress={() => setActiveTab("coming_soon")}
        >
          <Text
            style={[
              styles.filterChipText,
              activeTab === "coming_soon" && styles.filterChipTextActive,
            ]}
          >
            Coming Soon
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{publishedRecipes.length}</Text>
          <Text style={styles.statLabel}>Resep</Text>
        </View>

        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{freeRecipeCount}</Text>
          <Text style={styles.statLabel}>Gratis</Text>
        </View>

        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{comingSoonRecipes.length}</Text>
          <Text style={styles.statLabel}>Soon</Text>
        </View>
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Resep Terbaru</Text>
        <TouchableOpacity onPress={loadRecipes}>
          <Text style={styles.sectionAction}>Cari lagi</Text>
        </TouchableOpacity>
      </View>

      {displayedPublished.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>Belum ada resep</Text>
          <Text style={styles.emptySubtitle}>
            Coba upload resep baru atau ubah kata pencarian.
          </Text>
        </View>
      ) : (
        displayedPublished.map((item) => (
          <TouchableOpacity
            key={item.id}
            style={styles.recipeCard}
            activeOpacity={0.92}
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
                <Ionicons name="image-outline" size={28} color="#9CA3AF" />
              </View>
            )}

            <View style={styles.recipeContent}>
              <Text style={styles.recipeTitle} numberOfLines={1}>
                {item.title}
              </Text>

              <Text style={styles.recipeDescription} numberOfLines={2}>
                {item.description}
              </Text>

              <View style={styles.recipeMetaRow}>
                <TouchableOpacity
                  style={styles.authorWrap}
                  onPress={(e) => {
                    e.stopPropagation?.()
                    navigation.navigate("UserProfile", {
                      userId: item.user_id,
                    })
                  }}
                >
                  <Ionicons name="person-circle-outline" size={16} color="#6B7280" />
                  <Text style={styles.authorText}>
                    {item.profile?.username || "Unknown"}
                  </Text>
                </TouchableOpacity>

                <View style={styles.ratingWrap}>
                  <Ionicons name="star" size={14} color="#F59E0B" />
                  <Text style={styles.ratingText}>
                    {Number(item.average_rating || 0).toFixed(1)}
                  </Text>
                </View>
              </View>
            </View>
          </TouchableOpacity>
        ))
      )}

      {displayedComingSoon.length > 0 ? (
        <>
          <View style={[styles.sectionHeader, { marginTop: 10 }]}>
            <Text style={styles.sectionTitle}>Coming Soon</Text>
          </View>

          {displayedComingSoon.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={styles.soonCard}
              activeOpacity={0.9}
              onPress={() =>
                navigation.navigate("UserProfile", {
                  userId: item.user_id,
                })
              }
            >
              <View style={styles.soonTopRow}>
                <View style={styles.soonBadge}>
                  <Text style={styles.soonBadgeText}>
                    {item.status === "scheduled" ? "Terjadwal" : "Coming Soon"}
                  </Text>
                </View>

                <Ionicons name="lock-closed-outline" size={16} color="#B45309" />
              </View>

              <Text style={styles.soonTitle}>{item.title}</Text>

              <Text style={styles.soonDescription} numberOfLines={2}>
                {item.description}
              </Text>

              <View style={styles.soonMetaRow}>
                <Text style={styles.authorText}>
                  {item.profile?.username || "Unknown"}
                </Text>

                {item.status === "scheduled" && item.scheduled_for ? (
                  <Text style={styles.soonHint}>
                    Publish: {formatSchedule(item.scheduled_for)}
                  </Text>
                ) : (
                  <Text style={styles.soonHint}>Belum bisa dibuka</Text>
                )}
              </View>
            </TouchableOpacity>
          ))}
        </>
      ) : null}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  container: {
    padding: 20,
    paddingBottom: 32,
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F8FAFC",
  },
  heroCard: {
    backgroundColor: "#EAF8EE",
    borderRadius: 28,
    padding: 20,
    marginBottom: 18,
    overflow: "hidden",
  },
  heroBlobTop: {
    position: "absolute",
    top: -30,
    right: -30,
    width: 140,
    height: 90,
    backgroundColor: "#BFE7C8",
    borderBottomLeftRadius: 100,
  },
  heroBlobBottom: {
    position: "absolute",
    bottom: -22,
    left: -25,
    width: 120,
    height: 70,
    backgroundColor: "#D9F3DF",
    borderTopRightRadius: 90,
  },
  greeting: {
    color: "#15803D",
    fontWeight: "800",
    marginBottom: 8,
  },
  heroTitle: {
    fontSize: 22,
    lineHeight: 30,
    fontWeight: "900",
    color: "#0F172A",
    width: "72%",
  },
  heroSubtitle: {
    marginTop: 10,
    color: "#475569",
    lineHeight: 22,
    width: "72%",
  },
  searchWrap: {
    marginTop: 16,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    minHeight: 52,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  searchInput: {
    flex: 1,
    color: "#111827",
  },
  filterRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 16,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 999,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  filterChipActive: {
    backgroundColor: "#16A34A",
    borderColor: "#16A34A",
  },
  filterChipText: {
    color: "#374151",
    fontWeight: "700",
    fontSize: 12,
  },
  filterChipTextActive: {
    color: "#FFFFFF",
  },
  statsRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 18,
  },
  statCard: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    paddingVertical: 18,
    alignItems: "center",
  },
  statNumber: {
    fontSize: 24,
    fontWeight: "900",
    color: "#111827",
  },
  statLabel: {
    marginTop: 6,
    color: "#6B7280",
    fontWeight: "700",
    fontSize: 12,
  },
  sectionHeader: {
    marginBottom: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: "900",
    color: "#111827",
  },
  sectionAction: {
    color: "#16A34A",
    fontWeight: "800",
  },
  emptyCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    padding: 20,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#111827",
    marginBottom: 6,
  },
  emptySubtitle: {
    color: "#6B7280",
    lineHeight: 22,
  },
  recipeCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    marginBottom: 14,
    overflow: "hidden",
  },
  recipeImage: {
    width: "100%",
    height: 180,
    backgroundColor: "#E5E7EB",
  },
  recipeImageFallback: {
    alignItems: "center",
    justifyContent: "center",
  },
  recipeContent: {
    padding: 16,
  },
  recipeTitle: {
    fontSize: 18,
    fontWeight: "900",
    color: "#111827",
  },
  recipeDescription: {
    marginTop: 8,
    color: "#6B7280",
    lineHeight: 21,
  },
  recipeMetaRow: {
    marginTop: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  authorWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  authorText: {
    color: "#4B5563",
    fontWeight: "700",
  },
  ratingWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  ratingText: {
    fontWeight: "800",
    color: "#111827",
  },
  soonCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  soonTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  soonBadge: {
    alignSelf: "flex-start",
    backgroundColor: "#FEF3C7",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  soonBadgeText: {
    color: "#B45309",
    fontWeight: "800",
    fontSize: 11,
  },
  soonTitle: {
    fontSize: 17,
    fontWeight: "900",
    color: "#111827",
  },
  soonDescription: {
    marginTop: 6,
    color: "#6B7280",
    lineHeight: 21,
  },
  soonMetaRow: {
    marginTop: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
  },
  soonHint: {
    color: "#B45309",
    fontWeight: "800",
    fontSize: 12,
    flexShrink: 1,
    textAlign: "right",
  },
})