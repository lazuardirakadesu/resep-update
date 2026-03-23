import { useCallback, useEffect, useState } from "react"
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  RefreshControl,
  TouchableOpacity,
  TextInput,
} from "react-native"
import AsyncStorage from "@react-native-async-storage/async-storage"
import { Ionicons } from "@expo/vector-icons"
import { useFocusEffect } from "@react-navigation/native"
import { supabase } from "../services/supabase"
import AppDialog from "../components/AppDialog"

type RecipeItem = {
  id: string
  title: string
  description: string
  coin_price: number
}

export default function AdminRecipesScreen({ navigation }: any) {
  const [recipes, setRecipes] = useState<RecipeItem[]>([])
  const [filteredRecipes, setFilteredRecipes] = useState<RecipeItem[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [search, setSearch] = useState("")

  const [dialogVisible, setDialogVisible] = useState(false)
  const [dialogTitle, setDialogTitle] = useState("")
  const [dialogMessage, setDialogMessage] = useState("")
  const [dialogConfirmText, setDialogConfirmText] = useState("Lanjut")
  const [dialogShowCancel, setDialogShowCancel] = useState(false)
  const [dialogAction, setDialogAction] = useState<null | (() => void)>(null)

  useEffect(() => {
    AsyncStorage.getItem("app_role").then((role) => {
      if (role !== "admin") {
        navigation.replace("Main")
      }
    })
  }, [])

  useFocusEffect(
    useCallback(() => {
      loadRecipes()
    }, [])
  )

  useEffect(() => {
    applySearch(search)
  }, [search, recipes])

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
    confirmText = "Lanjut"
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

  async function loadRecipes() {
    setLoading(true)

    const { data, error } = await supabase
      .from("recipes")
      .select("id, title, description, coin_price")
      .order("created_at", { ascending: false })

    if (error) {
      console.log("admin recipes error:", error)
      setRecipes([])
      setFilteredRecipes([])
      setLoading(false)
      return
    }

    const rows = (data as RecipeItem[]) || []
    setRecipes(rows)
    setFilteredRecipes(rows)
    setLoading(false)
  }

  async function refreshRecipes() {
    setRefreshing(true)
    await loadRecipes()
    setRefreshing(false)
  }

  function applySearch(value: string) {
    const keyword = value.trim().toLowerCase()

    if (!keyword) {
      setFilteredRecipes(recipes)
      return
    }

    const result = recipes.filter((item) => {
      const title = item.title?.toLowerCase() || ""
      const description = item.description?.toLowerCase() || ""
      const price = String(item.coin_price || 0)

      return (
        title.includes(keyword) ||
        description.includes(keyword) ||
        price.includes(keyword)
      )
    })

    setFilteredRecipes(result)
  }

  function confirmDelete(recipeId: string) {
    showConfirm(
      "Hapus Resep",
      "Yakin mau hapus resep ini?",
      () => {
        closeDialog()
        deleteRecipe(recipeId)
      },
      "Hapus"
    )
  }

  async function deleteRecipe(recipeId: string) {
    setDeletingId(recipeId)

    const { error } = await supabase
      .from("recipes")
      .delete()
      .eq("id", recipeId)

    setDeletingId(null)

    if (error) {
      showDialog("Error", "Gagal hapus resep")
      return
    }

    setRecipes((prev) => prev.filter((item) => item.id !== recipeId))
    setFilteredRecipes((prev) => prev.filter((item) => item.id !== recipeId))
  }

  function renderItem({ item }: { item: RecipeItem }) {
    const isPremium = Number(item.coin_price || 0) > 0
    const isDeleting = deletingId === item.id

    return (
      <View style={styles.card}>
        <View style={styles.rowTop}>
          <View
            style={[
              styles.iconWrap,
              { backgroundColor: isPremium ? "#FFF7ED" : "#ECFDF5" },
            ]}
          >
            <Ionicons
              name="restaurant-outline"
              size={18}
              color={isPremium ? "#F59E0B" : "#16A34A"}
            />
          </View>

          <View style={{ flex: 1 }}>
            <View style={styles.rowBetween}>
              <Text numberOfLines={1} style={styles.title}>
                {item.title}
              </Text>

              <View
                style={[
                  styles.badge,
                  { backgroundColor: isPremium ? "#FFF7ED" : "#ECFDF5" },
                ]}
              >
                <Text
                  style={[
                    styles.badgeText,
                    { color: isPremium ? "#F59E0B" : "#16A34A" },
                  ]}
                >
                  {isPremium ? `${item.coin_price} Coins` : "Gratis"}
                </Text>
              </View>
            </View>

            <Text numberOfLines={2} style={styles.desc}>
              {item.description}
            </Text>
          </View>
        </View>

        <View style={styles.actionRow}>
          <TouchableOpacity
            style={styles.detailButton}
            onPress={() =>
              navigation.navigate("RecipeDetail", { recipeId: item.id })
            }
          >
            <Text style={styles.detailButtonText}>Lihat</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.deleteButton, isDeleting && { opacity: 0.7 }]}
            onPress={() => confirmDelete(item.id)}
            disabled={isDeleting}
          >
            <Text style={styles.deleteButtonText}>
              {isDeleting ? "..." : "Hapus"}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    )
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
        data={filteredRecipes}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={refreshRecipes}
            tintColor="#16A34A"
          />
        }
        ListHeaderComponent={
          <View style={styles.headerWrap}>
            <View style={styles.searchWrap}>
              <Ionicons name="search-outline" size={18} color="#6B7280" />
              <TextInput
                placeholder="Cari resep atau harga coin"
                placeholderTextColor="#9CA3AF"
                value={search}
                onChangeText={setSearch}
                style={styles.searchInput}
              />
              {search ? (
                <TouchableOpacity onPress={() => setSearch("")}>
                  <Ionicons name="close-circle" size={18} color="#9CA3AF" />
                </TouchableOpacity>
              ) : null}
            </View>

            <Text style={styles.resultText}>
              {filteredRecipes.length} resep ketemu
            </Text>
          </View>
        }
        contentContainerStyle={{
          padding: 16,
          paddingBottom: 30,
          flexGrow: filteredRecipes.length === 0 ? 1 : 0,
          backgroundColor: "#F8FAFC",
        }}
        ListEmptyComponent={
          <View style={styles.center}>
            <Ionicons name="restaurant-outline" size={36} color="#9CA3AF" />
            <Text style={styles.emptyText}>Resep gak ketemu</Text>
          </View>
        }
        showsVerticalScrollIndicator={false}
      />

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
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  headerWrap: {
    marginBottom: 14,
  },
  searchWrap: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 18,
    paddingHorizontal: 14,
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  searchInput: {
    flex: 1,
    color: "#111827",
    paddingVertical: 14,
  },
  resultText: {
    marginTop: 10,
    color: "#6B7280",
    fontWeight: "700",
    fontSize: 12,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 14,
    marginBottom: 12,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.04,
    shadowRadius: 12,
  },
  rowTop: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 12,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
    marginBottom: 4,
  },
  title: {
    flex: 1,
    fontSize: 16,
    fontWeight: "800",
    color: "#111827",
  },
  desc: {
    color: "#6B7280",
    lineHeight: 20,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: "800",
  },
  actionRow: {
    flexDirection: "row",
    gap: 10,
  },
  detailButton: {
    flex: 1,
    backgroundColor: "#111827",
    paddingVertical: 13,
    borderRadius: 14,
    alignItems: "center",
  },
  detailButtonText: {
    color: "#fff",
    fontWeight: "800",
  },
  deleteButton: {
    flex: 1,
    backgroundColor: "#DC2626",
    paddingVertical: 13,
    borderRadius: 14,
    alignItems: "center",
  },
  deleteButtonText: {
    color: "#fff",
    fontWeight: "800",
  },
  emptyText: {
    marginTop: 10,
    color: "#6B7280",
  },
})