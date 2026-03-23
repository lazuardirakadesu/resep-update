import { useEffect, useState } from "react"
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from "react-native"
import { Ionicons } from "@expo/vector-icons"
import AsyncStorage from "@react-native-async-storage/async-storage"
import { supabase } from "../services/supabase"

type Recipe = {
  id: string
  title: string
  description: string
  price: number
}

type Props = {
  navigation: any
  onClose: () => void
}

type PriceFilter = "all" | "free" | "1-10" | "11-20"
type IngredientFilter = "all" | "ayam" | "telur" | "mie" | "nasi"
type SortFilter = "newest" | "cheapest" | "expensive"

const HISTORY_KEY = "recipe_search_history"

export default function SearchOverlay({ navigation, onClose }: Props) {
  const [query, setQuery] = useState("")
  const [results, setResults] = useState<Recipe[]>([])
  const [recommended, setRecommended] = useState<Recipe[]>([])
  const [history, setHistory] = useState<string[]>([])
  const [loading, setLoading] = useState(false)

  const [priceFilter, setPriceFilter] = useState<PriceFilter>("all")
  const [ingredientFilter, setIngredientFilter] = useState<IngredientFilter>("all")
  const [sortFilter, setSortFilter] = useState<SortFilter>("newest")

  useEffect(() => {
    loadHistory()
  }, [])

  useEffect(() => {
    if (query.trim()) {
      const t = setTimeout(() => {
        searchRecipes(query.trim())
      }, 300)

      return () => clearTimeout(t)
    } else {
      loadRecommended()
    }
  }, [query, priceFilter, ingredientFilter, sortFilter])

  async function loadHistory() {
    try {
      const raw = await AsyncStorage.getItem(HISTORY_KEY)
      if (raw) {
        setHistory(JSON.parse(raw))
      }
    } catch (error) {
      console.log("history load error:", error)
    }
  }

  async function saveHistory(value: string) {
    try {
      const cleaned = value.trim()
      if (!cleaned) return

      const updated = [cleaned, ...history.filter((item) => item !== cleaned)].slice(0, 6)
      setHistory(updated)
      await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(updated))
    } catch (error) {
      console.log("history save error:", error)
    }
  }

  async function clearHistory() {
    try {
      await AsyncStorage.removeItem(HISTORY_KEY)
      setHistory([])
    } catch (error) {
      console.log("history clear error:", error)
    }
  }

  async function getRecipeIdsByIngredient() {
    if (ingredientFilter === "all") return null

    const { data, error } = await supabase
      .from("ingredients")
      .select("recipe_id")
      .ilike("name", `%${ingredientFilter}%`)

    if (error) {
      console.log("ingredient filter error:", error)
      return []
    }

    const ids = [...new Set((data || []).map((item: any) => item.recipe_id))]
    return ids
  }

  function applyPriceFilter(q: any) {
    let queryBuilder = q

    if (priceFilter === "free") queryBuilder = queryBuilder.eq("price", 0)
    if (priceFilter === "1-10") queryBuilder = queryBuilder.gte("price", 1).lte("price", 10000)
    if (priceFilter === "11-20") queryBuilder = queryBuilder.gte("price", 11000).lte("price", 20000)

    return queryBuilder
  }

  function applySort(q: any) {
    let queryBuilder = q

    if (sortFilter === "newest") queryBuilder = queryBuilder.order("created_at", { ascending: false })
    if (sortFilter === "cheapest") queryBuilder = queryBuilder.order("price", { ascending: true })
    if (sortFilter === "expensive") queryBuilder = queryBuilder.order("price", { ascending: false })

    return queryBuilder
  }

  async function loadRecommended() {
    setLoading(true)

    const ingredientRecipeIds = await getRecipeIdsByIngredient()

    if (ingredientRecipeIds && ingredientRecipeIds.length === 0) {
      setRecommended([])
      setLoading(false)
      return
    }

    let q = supabase
      .from("recipes")
      .select("id,title,description,price")
      .limit(8)

    q = applyPriceFilter(q)

    if (ingredientRecipeIds) {
      q = q.in("id", ingredientRecipeIds)
    }

    q = applySort(q)

    const { data, error } = await q

    setLoading(false)

    if (error) {
      console.log("recommended error:", error)
      setRecommended([])
      return
    }

    setRecommended(data || [])
  }

  async function searchRecipes(keyword: string) {
    setLoading(true)

    const ingredientRecipeIds = await getRecipeIdsByIngredient()

    if (ingredientRecipeIds && ingredientRecipeIds.length === 0) {
      setResults([])
      setLoading(false)
      return
    }

    let q = supabase
      .from("recipes")
      .select("id,title,description,price")
      .or(`title.ilike.%${keyword}%,description.ilike.%${keyword}%`)

    q = applyPriceFilter(q)

    if (ingredientRecipeIds) {
      q = q.in("id", ingredientRecipeIds)
    }

    q = applySort(q)

    const { data, error } = await q.limit(10)

    setLoading(false)

    if (error) {
      console.log("search error:", error)
      setResults([])
      return
    }

    setResults(data || [])
  }

  function openRecipe(id: string) {
    if (query.trim()) {
      saveHistory(query.trim())
    }

    onClose()
    navigation.navigate("RecipeDetail", { recipeId: id })
  }

  function chip(
    label: string,
    value: string,
    state: string,
    setState: (value: any) => void
  ) {
    const active = state === value

    return (
      <TouchableOpacity
        onPress={() => setState(value)}
        style={[styles.chip, active && styles.chipActive]}
      >
        <Text style={[styles.chipText, active && styles.chipTextActive]}>
          {label}
        </Text>
      </TouchableOpacity>
    )
  }

  function renderRecipe(item: Recipe) {
    const isFree = !item.price || item.price <= 0

    return (
      <TouchableOpacity style={styles.item} onPress={() => openRecipe(item.id)}>
        <View style={{ flex: 1 }}>
          <Text numberOfLines={1} style={styles.title}>
            {item.title}
          </Text>

          <Text numberOfLines={1} style={styles.desc}>
            {item.description}
          </Text>

          <View style={styles.resultMetaRow}>
            <View
              style={[
                styles.resultBadge,
                { backgroundColor: isFree ? "#ECFDF5" : "#FFF7ED" },
              ]}
            >
              <Text
                style={[
                  styles.resultBadgeText,
                  { color: isFree ? "#16A34A" : "#F59E0B" },
                ]}
              >
                {isFree ? "Gratis" : "Coming Soon"}
              </Text>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    )
  }

  const displayData = query.trim() ? results : recommended

  return (
    <View style={styles.overlay}>
      <TouchableOpacity
        style={styles.backdrop}
        activeOpacity={1}
        onPress={onClose}
      />

      <View style={styles.container}>
        <View style={styles.searchInputWrap}>
          <Ionicons name="search" size={18} color="#9CA3AF" />
          <TextInput
            placeholder="Cari resep..."
            placeholderTextColor="#9CA3AF"
            value={query}
            onChangeText={setQuery}
            autoFocus
            style={styles.input}
          />
          <TouchableOpacity onPress={onClose}>
            <Ionicons name="close" size={18} color="#6B7280" />
          </TouchableOpacity>
        </View>

        {!query.trim() && history.length > 0 ? (
          <View style={{ marginBottom: 14 }}>
            <View style={styles.headerRow}>
              <Text style={styles.section}>Riwayat</Text>
              <TouchableOpacity onPress={clearHistory}>
                <Text style={styles.clearText}>Hapus</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.historyWrap}>
              {history.map((item, index) => (
                <TouchableOpacity
                  key={`${item}-${index}`}
                  onPress={() => setQuery(item)}
                  style={styles.historyChip}
                >
                  <Text style={styles.historyChipText}>{item}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ) : null}

        <Text style={styles.section}>Harga</Text>
        <View style={styles.filterRow}>
          {chip("Semua", "all", priceFilter, setPriceFilter)}
          {chip("Gratis", "free", priceFilter, setPriceFilter)}
          {chip("1-10K", "1-10", priceFilter, setPriceFilter)}
          {chip("11-20K", "11-20", priceFilter, setPriceFilter)}
        </View>

        <Text style={styles.section}>Bahan Utama</Text>
        <View style={styles.filterRow}>
          {chip("Semua", "all", ingredientFilter, setIngredientFilter)}
          {chip("Ayam", "ayam", ingredientFilter, setIngredientFilter)}
          {chip("Telur", "telur", ingredientFilter, setIngredientFilter)}
          {chip("Mie", "mie", ingredientFilter, setIngredientFilter)}
          {chip("Nasi", "nasi", ingredientFilter, setIngredientFilter)}
        </View>

        <Text style={styles.section}>Urutan</Text>
        <View style={styles.filterRow}>
          {chip("Terbaru", "newest", sortFilter, setSortFilter)}
          {chip("Termurah", "cheapest", sortFilter, setSortFilter)}
          {chip("Termahal", "expensive", sortFilter, setSortFilter)}
        </View>

        <Text style={[styles.section, { marginTop: 4 }]}>
          {!query.trim() ? "Rekomendasi" : "Hasil Pencarian"}
        </Text>

        {loading ? (
          <ActivityIndicator style={{ marginTop: 20 }} color="#16A34A" />
        ) : (
          <FlatList
            data={displayData}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => renderRecipe(item)}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <Text style={styles.empty}>Resep gak ketemu</Text>
            }
          />
        )}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 999,
  },
  backdrop: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(15,23,42,0.4)",
  },
  container: {
    marginTop: 70,
    marginHorizontal: 16,
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    padding: 16,
    maxHeight: "78%",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.08,
    shadowRadius: 18,
    elevation: 8,
  },
  searchInputWrap: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 4,
    minHeight: 54,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 14,
    backgroundColor: "#F9FAFB",
  },
  input: {
    flex: 1,
    color: "#111827",
    paddingVertical: 12,
  },
  section: {
    fontSize: 13,
    fontWeight: "800",
    marginBottom: 8,
    color: "#374151",
  },
  filterRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 12,
  },
  chip: {
    backgroundColor: "#F3F4F6",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
  },
  chipActive: {
    backgroundColor: "#16A34A",
  },
  chipText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#374151",
  },
  chipTextActive: {
    color: "#FFFFFF",
  },
  item: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  title: {
    fontSize: 15,
    fontWeight: "800",
    color: "#111827",
  },
  desc: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 3,
  },
  resultMetaRow: {
    flexDirection: "row",
    marginTop: 8,
  },
  resultBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  resultBadgeText: {
    fontSize: 11,
    fontWeight: "800",
  },
  empty: {
    textAlign: "center",
    marginTop: 20,
    color: "#6B7280",
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  clearText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#DC2626",
  },
  historyWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  historyChip: {
    backgroundColor: "#F9FAFB",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
  },
  historyChipText: {
    fontSize: 12,
    color: "#374151",
    fontWeight: "600",
  },
})