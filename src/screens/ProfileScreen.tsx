import { useState, useCallback, useEffect } from "react"
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  FlatList,
  ActivityIndicator,
  StyleSheet,
  RefreshControl,
} from "react-native"
import { useFocusEffect } from "@react-navigation/native"
import { supabase } from "../services/supabase"
import { Ionicons } from "@expo/vector-icons"
import AppDialog from "../components/AppDialog"
import { logoutAndRedirect } from "../services/authLogout"
import { resetToLogin } from "../services/navigationService"
import { registerWebPush } from "../services/webPush"

type Profile = {
  id: string
  username: string
  email: string | null
  avatar_url: string | null
  bio: string | null
}

type Recipe = {
  id: string
  title: string
  description: string
  image_url: string | null
  price: number
  coin_price?: number | null
  average_rating?: number | null
  status?: "published" | "coming_soon" | "scheduled"
}

type NotificationItem = {
  id: string
  is_read: boolean
}

export default function ProfileScreen({ navigation }: any) {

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

  const [profile, setProfile] = useState<Profile | null>(null)
  const [recipes, setRecipes] = useState<Recipe[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const [totalRecipes, setTotalRecipes] = useState(0)
  const [totalBookmarks, setTotalBookmarks] = useState(0)
  const [totalPurchases, setTotalPurchases] = useState(0)
  const [followersCount, setFollowersCount] = useState(0)
  const [followingCount, setFollowingCount] = useState(0)
  const [unreadCount, setUnreadCount] = useState(0)

  const [dialogVisible, setDialogVisible] = useState(false)
  const [dialogTitle, setDialogTitle] = useState("")
  const [dialogMessage, setDialogMessage] = useState("")
  const [dialogConfirmText, setDialogConfirmText] = useState("Lanjut")
  const [dialogShowCancel, setDialogShowCancel] = useState(false)
  const [dialogAction, setDialogAction] = useState<null | (() => void)>(null)

  useFocusEffect(
    useCallback(() => {
      loadProfileData()
    }, []),
  )

  function showDialog(title: string, message: string) {
    setDialogTitle(title)
    setDialogMessage(message)
    setDialogAction(null)
    setDialogShowCancel(false)
    setDialogVisible(true)
  }

  function showConfirm(
    title: string,
    message: string,
    onConfirm: () => void,
    confirmText = "Lanjut",
  ) {
    setDialogTitle(title)
    setDialogMessage(message)
    setDialogAction(() => onConfirm)
    setDialogConfirmText(confirmText)
    setDialogShowCancel(true)
    setDialogVisible(true)
  }

  function closeDialog() {
    setDialogVisible(false)
    setDialogAction(null)
    setDialogShowCancel(false)
  }

  async function loadProfileData() {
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

    const { data: profileData, error: profileError } = await supabase
      .from("profiles")
      .select("id, username, email, avatar_url, bio")
      .eq("id", user.id)
      .single()

    if (profileError) {
      console.log("profile error:", profileError)
    } else {
      setProfile(profileData)
    }

    const { data: recipeData, error: recipeError } = await supabase
      .from("recipes")
      .select("id, title, description, image_url, price, coin_price, average_rating, status")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })

    if (recipeError) {
      console.log("recipe error:", recipeError)
      setRecipes([])
      setTotalRecipes(0)
      setTotalBookmarks(0)
      setTotalPurchases(0)
      setFollowersCount(0)
      setFollowingCount(0)
      setUnreadCount(0)
      setLoading(false)
      return
    }

    const myRecipes = recipeData || []
    setRecipes(myRecipes)
    setTotalRecipes(myRecipes.length)

    const recipeIds = myRecipes.map((item) => item.id)

    const [
      { count: bookmarkCount, error: bookmarkError },
      { count: purchaseCount, error: purchaseError },
      { count: followers, error: followersError },
      { count: following, error: followingError },
      { count: unread, error: unreadError },
    ] = await Promise.all([
      recipeIds.length > 0
        ? supabase
            .from("bookmarks")
            .select("*", { count: "exact", head: true })
            .in("recipe_id", recipeIds)
        : Promise.resolve({ count: 0, error: null } as any),

      recipeIds.length > 0
        ? supabase
            .from("purchases")
            .select("*", { count: "exact", head: true })
            .in("recipe_id", recipeIds)
        : Promise.resolve({ count: 0, error: null } as any),

      supabase
        .from("user_follows")
        .select("*", { count: "exact", head: true })
        .eq("following_id", user.id),

      supabase
        .from("user_follows")
        .select("*", { count: "exact", head: true })
        .eq("follower_id", user.id),

      supabase
        .from("notifications")
        .select("*", { count: "exact", head: true })
        .eq("user_id", user.id)
        .eq("is_read", false),
    ])

    if (bookmarkError) console.log("bookmark count error:", bookmarkError)
    if (purchaseError) console.log("purchase count error:", purchaseError)
    if (followersError) console.log("followers count error:", followersError)
    if (followingError) console.log("following count error:", followingError)
    if (unreadError) console.log("unread count error:", unreadError)

    setTotalBookmarks(bookmarkCount || 0)
    setTotalPurchases(purchaseCount || 0)
    setFollowersCount(followers || 0)
    setFollowingCount(following || 0)
    setUnreadCount(unread || 0)
    setLoading(false)
  }

  async function onRefresh() {
    setRefreshing(true)
    await loadProfileData()
    setRefreshing(false)
  }

  function confirmDeleteRecipe(recipeId: string) {
    showConfirm(
      "Hapus Resep",
      "Yakin mau hapus resep ini?",
      () => {
        closeDialog()
        deleteRecipe(recipeId)
      },
      "Hapus",
    )
  }

  async function deleteRecipe(recipeId: string) {
    try {
      setDeletingId(recipeId)

      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser()

      if (userError || !user) {
        setDeletingId(null)
        showDialog("Error", "User belum login")
        return
      }

      const { error: deleteError } = await supabase
        .from("recipes")
        .delete()
        .eq("id", recipeId)
        .eq("user_id", user.id)

      setDeletingId(null)

      if (deleteError) {
        showDialog("Error", deleteError.message)
        return
      }

      showDialog("Sukses", "Resep berhasil dihapus")
      loadProfileData()
    } catch (error) {
      console.log("DELETE CATCH:", error)
      setDeletingId(null)
      showDialog("Error", "Gagal hapus resep")
    }
  }

  async function handleLogout() {
    setIsLoggingOut(true)
    try {
      await logoutAndRedirect()
      resetToLogin()
    } catch (error) {
      console.error(error)
    } finally {
      setTimeout(() => setIsLoggingOut(false), 1000)
    }
  }

  function renderRecipeItem({ item }: { item: Recipe }) {
    const isDeleting = deletingId === item.id
    const priceValue = Number(item.coin_price || item.price || 0)
    const isPremium = priceValue > 0
    const isComingSoon = item.status === "coming_soon" || item.status === "scheduled"

    return (
      <View style={styles.recipeCard}>
        <TouchableOpacity
          activeOpacity={0.88}
          onPress={() =>
            navigation.navigate("RecipeDetail", { recipeId: item.id })
          }
        >
          {item.image_url ? (
            <Image
              source={{ uri: item.image_url }}
              style={styles.recipeImage}
            />
          ) : (
            <View style={[styles.recipeImage, styles.imagePlaceholder]}>
              <Text style={styles.imagePlaceholderText}>No Image</Text>
            </View>
          )}

          <View style={styles.recipeContent}>
            <View style={styles.recipeTopRow}>
              <Text style={styles.recipeTitle}>{item.title}</Text>

              {isComingSoon ? (
                <View style={styles.comingSoonBadge}>
                  <Text style={styles.comingSoonBadgeText}>Soon</Text>
                </View>
              ) : null}
            </View>

            <Text numberOfLines={2} style={styles.recipeDesc}>
              {item.description}
            </Text>

            <View style={styles.recipeInfoRow}>
              <View
                style={[
                  styles.priceBadge,
                  {
                    backgroundColor: isPremium ? "#FFF7ED" : "#ECFDF5",
                  },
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

        <View style={styles.recipeActionRow}>
          <TouchableOpacity
            style={styles.detailButton}
            onPress={() =>
              navigation.navigate("RecipeDetail", { recipeId: item.id })
            }
          >
            <Text style={styles.detailButtonText}>Lihat</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.editRecipeButton}
            onPress={() =>
              navigation.navigate("EditRecipe", { recipeId: item.id })
            }
          >
            <Text style={styles.editRecipeButtonText}>Edit</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.deleteRecipeButton, isDeleting && { opacity: 0.75 }]}
            onPress={() => confirmDeleteRecipe(item.id)}
            disabled={isDeleting}
          >
            <Text style={styles.deleteRecipeButtonText}>
              {isDeleting ? "Menghapus..." : "Hapus"}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    )
  }

  if (loading && !isLoggingOut) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#16A34A" />
      </View>
    )
  }

  const username = profile?.username ?? "User"
  const email = profile?.email ?? "-"
  const bio = profile?.bio ?? ""
  const avatar = profile?.avatar_url

  return (
    <>
      <View style={styles.screen}>
        <FlatList
          data={recipes}
          keyExtractor={(item) => item.id}
          renderItem={renderRecipeItem}
          ListHeaderComponent={
            <View style={styles.container}>
              <View style={styles.header}>
                <TouchableOpacity
                  style={styles.settingsIconButton}
                  onPress={() => navigation.navigate("Settings")}
                  activeOpacity={0.9}
                >
                  <Ionicons name="settings-outline" size={20} color="#111827" />
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.bellIconButton}
                  onPress={() => navigation.navigate("Notifications")}
                  activeOpacity={0.9}
                >
                  <Ionicons name="notifications-outline" size={20} color="#111827" />
                  {unreadCount > 0 ? (
                    <View style={styles.badge}>
                      <Text style={styles.badgeText}>
                        {unreadCount > 9 ? "9+" : unreadCount}
                      </Text>
                    </View>
                  ) : null}
                </TouchableOpacity>

                {avatar ? (
                  <Image source={{ uri: avatar }} style={styles.avatar} />
                ) : (
                  <View style={styles.avatarPlaceholder}>
                    <Text style={styles.avatarText}>
                      {username.charAt(0).toUpperCase()}
                    </Text>
                  </View>
                )}

                <Text style={styles.username}>{username}</Text>
                <Text style={styles.email}>{email}</Text>

                {bio ? <Text style={styles.bio}>{bio}</Text> : null}

                <View style={styles.headerActionRow}>
                  <TouchableOpacity
                    style={styles.editButton}
                    onPress={() => navigation.navigate("EditProfile")}
                    activeOpacity={0.9}
                  >
                    <Text style={styles.editButtonText}>Edit Profile</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.settingsButton}
                    onPress={() => navigation.navigate("Settings")}
                    activeOpacity={0.9}
                  >
                    <Text style={styles.settingsButtonText}>Pengaturan</Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.statsRow}>
                <View style={styles.statCard}>
                  <Text style={styles.statNumber}>{totalRecipes}</Text>
                  <Text style={styles.statLabel}>Resep</Text>
                </View>

                <View style={styles.statCard}>
                  <Text style={styles.statNumber}>{followersCount}</Text>
                  <Text style={styles.statLabel}>Followers</Text>
                </View>

                <View style={styles.statCard}>
                  <Text style={styles.statNumber}>{followingCount}</Text>
                  <Text style={styles.statLabel}>Following</Text>
                </View>
              </View>

              <View style={styles.secondaryStatsRow}>
                <View style={styles.secondaryStatCard}>
                  <Text style={styles.secondaryStatNumber}>{totalBookmarks}</Text>
                  <Text style={styles.secondaryStatLabel}>Bookmark</Text>
                </View>

                <View style={styles.secondaryStatCard}>
                  <Text style={styles.secondaryStatNumber}>{totalPurchases}</Text>
                  <Text style={styles.secondaryStatLabel}>Terjual</Text>
                </View>
              </View>

              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Resep Buatan Kamu</Text>
                <TouchableOpacity
                  onPress={() => navigation.navigate("CreateRecipe")}
                >
                  <Text style={styles.sectionAction}>+ Buat Resep</Text>
                </TouchableOpacity>
              </View>
            </View>
          }
          ListEmptyComponent={
            <View style={styles.emptyWrap}>
              <Text style={styles.emptyText}>Kamu belum bikin resep</Text>
              <TouchableOpacity
                style={styles.emptyButton}
                onPress={() => navigation.navigate("CreateRecipe")}
              >
                <Text style={styles.emptyButtonText}>Upload Resep Pertama</Text>
              </TouchableOpacity>
            </View>
          }
          ListFooterComponent={
            <TouchableOpacity
              style={[
                styles.logoutButton,
                isLoggingOut && styles.logoutButtonDisabled,
              ]}
              onPress={handleLogout}
              disabled={isLoggingOut || loading}
            >
              <Text style={styles.logoutText}>
                {isLoggingOut ? "Logging out..." : "Logout"}
              </Text>
            </TouchableOpacity>
          }
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        />

        <TouchableOpacity
          style={styles.fab}
          onPress={() => navigation.navigate("CreateRecipe")}
          activeOpacity={0.9}
        >
          <Ionicons name="add" size={30} color="#fff" />
        </TouchableOpacity>
      </View>

      <AppDialog
        visible={dialogVisible}
        title={dialogTitle}
        message={dialogMessage}
        onClose={closeDialog}
        onConfirm={dialogAction || undefined}
        confirmText={dialogConfirmText}
        showCancel={dialogShowCancel}
      />
    </>
  )
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
  },
  container: {
    padding: 16,
    paddingBottom: 8,
  },
  listContent: {
    paddingBottom: 130,
    backgroundColor: "#F8FAFC",
    flexGrow: 1,
  },
  header: {
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    padding: 22,
    alignItems: "center",
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.05,
    shadowRadius: 16,
    elevation: 3,
  },
  settingsIconButton: {
    position: "absolute",
    top: 16,
    right: 16,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#F3F4F6",
    alignItems: "center",
    justifyContent: "center",
  },
  bellIconButton: {
    position: "absolute",
    top: 16,
    right: 64,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#F3F4F6",
    alignItems: "center",
    justifyContent: "center",
  },
  badge: {
    position: "absolute",
    top: -4,
    right: -4,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: "#DC2626",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 4,
  },
  badgeText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "900",
  },
  avatar: {
    width: 92,
    height: 92,
    borderRadius: 46,
    marginBottom: 12,
  },
  avatarPlaceholder: {
    width: 92,
    height: 92,
    borderRadius: 46,
    backgroundColor: "#16A34A",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  avatarText: {
    color: "#fff",
    fontSize: 30,
    fontWeight: "800",
  },
  username: {
    fontSize: 24,
    fontWeight: "800",
    color: "#111827",
    marginBottom: 4,
  },
  email: {
    fontSize: 14,
    color: "#6B7280",
  },
  bio: {
    fontSize: 14,
    color: "#4B5563",
    marginTop: 10,
    textAlign: "center",
    lineHeight: 20,
  },
  headerActionRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 16,
  },
  editButton: {
    backgroundColor: "#16A34A",
    paddingVertical: 11,
    paddingHorizontal: 18,
    borderRadius: 14,
  },
  editButtonText: {
    color: "#fff",
    fontWeight: "800",
  },
  settingsButton: {
    backgroundColor: "#F3F4F6",
    paddingVertical: 11,
    paddingHorizontal: 18,
    borderRadius: 14,
  },
  settingsButtonText: {
    color: "#111827",
    fontWeight: "800",
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
    paddingHorizontal: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    paddingVertical: 18,
    marginHorizontal: 4,
    borderRadius: 18,
    alignItems: "center",
    elevation: 2,
  },
  statNumber: {
    fontSize: 22,
    fontWeight: "800",
    color: "#111827",
  },
  statLabel: {
    marginTop: 4,
    color: "#6B7280",
    fontSize: 13,
    fontWeight: "700",
  },
  secondaryStatsRow: {
    flexDirection: "row",
    gap: 10,
    paddingHorizontal: 12,
    marginBottom: 18,
  },
  secondaryStatCard: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    paddingVertical: 16,
    alignItems: "center",
  },
  secondaryStatNumber: {
    fontSize: 20,
    fontWeight: "800",
    color: "#111827",
  },
  secondaryStatLabel: {
    marginTop: 4,
    color: "#6B7280",
    fontSize: 12,
    fontWeight: "700",
  },
  sectionHeader: {
    marginBottom: 12,
    paddingHorizontal: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: "#111827",
  },
  sectionAction: {
    color: "#16A34A",
    fontWeight: "800",
  },
  recipeCard: {
    backgroundColor: "#fff",
    borderRadius: 20,
    overflow: "hidden",
    marginHorizontal: 16,
    marginBottom: 14,
    elevation: 2,
  },
  recipeImage: {
    width: "100%",
    height: 190,
  },
  imagePlaceholder: {
    backgroundColor: "#E5E7EB",
    alignItems: "center",
    justifyContent: "center",
  },
  imagePlaceholderText: {
    color: "#6B7280",
    fontWeight: "700",
  },
  recipeContent: {
    paddingHorizontal: 14,
    paddingTop: 14,
    paddingBottom: 10,
  },
  recipeTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 10,
  },
  recipeTitle: {
    flex: 1,
    fontSize: 20,
    fontWeight: "800",
    color: "#111827",
  },
  comingSoonBadge: {
    backgroundColor: "#FEF3C7",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  comingSoonBadgeText: {
    color: "#B45309",
    fontWeight: "800",
    fontSize: 11,
  },
  recipeDesc: {
    marginTop: 6,
    color: "#6B7280",
    lineHeight: 20,
    fontSize: 14,
  },
  recipeInfoRow: {
    flexDirection: "row",
    marginTop: 12,
    justifyContent: "space-between",
    alignItems: "center",
  },
  priceBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    alignSelf: "flex-start",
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
  recipeActionRow: {
    flexDirection: "row",
    paddingHorizontal: 12,
    paddingBottom: 14,
    gap: 8,
  },
  detailButton: {
    flex: 1,
    backgroundColor: "#374151",
    paddingVertical: 11,
    borderRadius: 12,
    alignItems: "center",
  },
  detailButtonText: {
    color: "#fff",
    fontWeight: "800",
  },
  editRecipeButton: {
    flex: 1,
    backgroundColor: "#F59E0B",
    paddingVertical: 11,
    borderRadius: 12,
    alignItems: "center",
  },
  editRecipeButtonText: {
    color: "#fff",
    fontWeight: "800",
  },
  deleteRecipeButton: {
    flex: 1,
    backgroundColor: "#DC2626",
    paddingVertical: 11,
    borderRadius: 12,
    alignItems: "center",
  },
  deleteRecipeButtonText: {
    color: "#fff",
    fontWeight: "800",
    fontSize: 13,
  },
  emptyWrap: {
    paddingHorizontal: 16,
    paddingTop: 12,
    alignItems: "center",
  },
  emptyText: {
    textAlign: "center",
    color: "#6B7280",
    marginBottom: 12,
  },
  emptyButton: {
    backgroundColor: "#16A34A",
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 14,
  },
  emptyButtonText: {
    color: "#fff",
    fontWeight: "800",
  },
  logoutButton: {
    backgroundColor: "#DC2626",
    marginHorizontal: 16,
    marginTop: 8,
    marginBottom: 6,
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: "center",
  },
  logoutButtonDisabled: {
    backgroundColor: "#9F1239",
    opacity: 0.7,
  },
  logoutText: {
    color: "#fff",
    fontWeight: "800",
  },
  fab: {
    position: "absolute",
    right: 20,
    bottom: 95,
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: "#16A34A",
    alignItems: "center",
    justifyContent: "center",
    elevation: 10,
    borderWidth: 3,
    borderColor: "#fff",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.22,
    shadowRadius: 12,
  },
})