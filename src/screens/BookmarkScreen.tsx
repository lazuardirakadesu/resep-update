import { useCallback, useState } from "react"
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  StyleSheet,
} from "react-native"
import { useFocusEffect } from "@react-navigation/native"
import { supabase } from "../services/supabase"
import AppDialog from "../components/AppDialog"

type Recipe = {
  id: string
  title: string
  description: string
  image_url: string | null
  price: number
  coin_price?: number | null
  avgRating: number
  ratingCount: number
}

type BookmarkItem = {
  id: string
  recipe_id: string
  recipes:
    | {
        id: string
        title: string
        description: string
        image_url: string | null
        price: number
        coin_price?: number | null
      }
    | {
        id: string
        title: string
        description: string
        image_url: string | null
        price: number
        coin_price?: number | null
      }[]
    | null
}

export default function BookmarkScreen({ navigation }: any) {
  const [recipes, setRecipes] = useState<Recipe[]>([])
  const [loading, setLoading] = useState(true)
  const [removingId, setRemovingId] = useState<string | null>(null)

  const [dialogVisible, setDialogVisible] = useState(false)
  const [dialogTitle, setDialogTitle] = useState("")
  const [dialogMessage, setDialogMessage] = useState("")
  const [dialogConfirmText, setDialogConfirmText] = useState("Lanjut")
  const [dialogShowCancel, setDialogShowCancel] = useState(false)
  const [dialogAction, setDialogAction] = useState<null | (() => void)>(null)

  useFocusEffect(
    useCallback(() => {
      loadBookmarks()
    }, [])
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

  async function loadBookmarks() {
    setLoading(true)

    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      setRecipes([])
      setLoading(false)
      return
    }

    const { data, error } = await supabase
      .from("bookmarks")
      .select(`
        id,
        recipe_id,
        recipes (
          id,
          title,
          description,
          image_url,
          price,
          coin_price
        )
      `)
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })

    if (error) {
      console.log("bookmark error:", error)
      setRecipes([])
      setLoading(false)
      return
    }

    const recipeList = ((data as BookmarkItem[]) || [])
      .map((item) => {
        const recipe = Array.isArray(item.recipes)
          ? item.recipes[0] ?? null
          : item.recipes

        return recipe
      })
      .filter(Boolean) as {
      id: string
      title: string
      description: string
      image_url: string | null
      price: number
      coin_price?: number | null
    }[]

    const formattedRecipes: Recipe[] = await Promise.all(
      recipeList.map(async (item) => {
        const { data: ratingRows, error: ratingError } = await supabase
          .from("ratings")
          .select("rating")
          .eq("recipe_id", item.id)

        if (ratingError) {
          console.log("rating error:", ratingError)
        }

        const rows = ratingRows || []
        const ratingCount = rows.length
        const avgRating =
          ratingCount > 0
            ? rows.reduce((sum: number, row: any) => sum + Number(row.rating || 0), 0) /
              ratingCount
            : 0

        return {
          id: item.id,
          title: item.title,
          description: item.description,
          image_url: item.image_url,
          price: Number(item.price || 0),
          coin_price: Number(item.coin_price || 0),
          avgRating: Number(avgRating.toFixed(1)),
          ratingCount,
        }
      })
    )

    setRecipes(formattedRecipes)
    setLoading(false)
  }

  async function removeBookmark(recipeId: string) {
    try {
      setRemovingId(recipeId)

      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        setRemovingId(null)
        return
      }

      const { error } = await supabase
        .from("bookmarks")
        .delete()
        .eq("user_id", user.id)
        .eq("recipe_id", recipeId)

      setRemovingId(null)

      if (error) {
        console.log("remove bookmark error:", error)
        showDialog("Error", "Gagal hapus bookmark")
        return
      }

      setRecipes((prev) => prev.filter((item) => item.id !== recipeId))
    } catch (error) {
      console.log("remove bookmark catch:", error)
      setRemovingId(null)
      showDialog("Error", "Terjadi error")
    }
  }

  function confirmRemove(recipeId: string) {
    showConfirm(
      "Hapus Bookmark",
      "Yakin mau hapus bookmark ini?",
      () => {
        closeDialog()
        removeBookmark(recipeId)
      },
      "Hapus"
    )
  }

  function renderItem({ item }: { item: Recipe }) {
    const isRemoving = removingId === item.id
    const priceValue = Number(item.coin_price || item.price || 0)

    return (
      <View style={styles.card}>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() =>
            navigation.navigate("RecipeDetail", { recipeId: item.id })
          }
        >
          {item.image_url ? (
            <Image source={{ uri: item.image_url }} style={styles.image} />
          ) : (
            <View style={[styles.image, styles.imagePlaceholder]}>
              <Text style={styles.imagePlaceholderText}>No Image</Text>
            </View>
          )}

          <View style={styles.content}>
            <Text style={styles.title}>{item.title}</Text>

            <Text numberOfLines={2} style={styles.desc}>
              {item.description}
            </Text>

            <View style={styles.metaRow}>
              <Text style={styles.metaText}>
                ⭐ {item.avgRating} ({item.ratingCount})
              </Text>

              <Text style={styles.price}>
                {priceValue > 0 ? `${priceValue} Coins` : "Gratis"}
              </Text>
            </View>
          </View>
        </TouchableOpacity>

        <View style={styles.actionRow}>
          <TouchableOpacity
            style={styles.detailButton}
            onPress={() =>
              navigation.navigate("RecipeDetail", { recipeId: item.id })
            }
          >
            <Text style={styles.buttonText}>Lihat</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.removeButton, isRemoving && { opacity: 0.7 }]}
            onPress={() => confirmRemove(item.id)}
            disabled={isRemoving}
          >
            <Text style={styles.buttonText}>
              {isRemoving ? "..." : "Hapus"}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    )
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    )
  }

  return (
    <>
      <View style={styles.container}>
        <FlatList
          data={recipes}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={{
            paddingVertical: 8,
            paddingBottom: 24,
            flexGrow: recipes.length === 0 ? 1 : 0,
          }}
          ListEmptyComponent={
            <View style={styles.center}>
              <Text>Belum ada bookmark</Text>
            </View>
          }
          showsVerticalScrollIndicator={false}
          onRefresh={loadBookmarks}
          refreshing={loading}
        />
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
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  card: {
    backgroundColor: "#fff",
    marginHorizontal: 12,
    marginVertical: 8,
    borderRadius: 14,
    overflow: "hidden",
    elevation: 2,
  },
  image: {
    width: "100%",
    height: 180,
  },
  imagePlaceholder: {
    backgroundColor: "#ddd",
    alignItems: "center",
    justifyContent: "center",
  },
  imagePlaceholderText: {
    color: "#666",
  },
  content: {
    padding: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111",
  },
  desc: {
    marginTop: 6,
    color: "#666",
    lineHeight: 20,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 10,
  },
  metaText: {
    color: "#444",
    fontSize: 13,
  },
  price: {
    marginLeft: "auto",
    color: "#16a34a",
    fontWeight: "700",
    fontSize: 13,
  },
  actionRow: {
    flexDirection: "row",
    gap: 8,
    paddingHorizontal: 12,
    paddingBottom: 12,
  },
  detailButton: {
    flex: 1,
    backgroundColor: "#374151",
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: "center",
  },
  removeButton: {
    flex: 1,
    backgroundColor: "#dc2626",
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: "center",
  },
  buttonText: {
    color: "#fff",
    fontWeight: "700",
  },
})