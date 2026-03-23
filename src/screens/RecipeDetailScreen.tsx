import { useCallback, useEffect, useMemo, useState } from "react"
import {
  ActivityIndicator,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { supabase } from "../services/supabase"
import AppDialog from "../components/AppDialog"

type RecipeDetail = {
  id: string
  user_id: string
  title: string
  description: string
  image_url: string | null
  average_rating: number | null
  ratings_count: number | null
  created_at: string
  author?: {
    id: string
    username: string | null
    avatar_url: string | null
  } | null
  is_free?: boolean
  coin_price?: number
  cash_price?: number
  allow_coin_purchase?: boolean
  allow_manual_payment?: boolean
}

type IngredientItem = {
  id: string
  name: string
  quantity: string
}

type StepItem = {
  id: string
  step_number: number
  instruction: string
}

type CommentItem = {
  id: string
  user_id: string
  recipe_id: string
  comment: string
  created_at: string
  profile?: {
    id: string
    username: string | null
    avatar_url: string | null
  } | null
}

export default function RecipeDetailScreen({ navigation, route }: any) {
  const recipeId = route?.params?.recipeId

  const [recipe, setRecipe] = useState<RecipeDetail | null>(null)
  const [ingredients, setIngredients] = useState<IngredientItem[]>([])
  const [steps, setSteps] = useState<StepItem[]>([])
  const [comments, setComments] = useState<CommentItem[]>([])
  const [myRating, setMyRating] = useState(0)
  const [commentText, setCommentText] = useState("")
  const [loading, setLoading] = useState(true)
  const [sendingComment, setSendingComment] = useState(false)
  const [ratingLoading, setRatingLoading] = useState(false)

  const [currentUserId, setCurrentUserId] = useState<string | null>(null)

  const [selectedComment, setSelectedComment] = useState<CommentItem | null>(null)
  const [actionVisible, setActionVisible] = useState(false)
  const [editVisible, setEditVisible] = useState(false)
  const [editText, setEditText] = useState("")
  const [savingEdit, setSavingEdit] = useState(false)
  const [deletingComment, setDeletingComment] = useState(false)

  const [dialogVisible, setDialogVisible] = useState(false)
  const [dialogTitle, setDialogTitle] = useState("")
  const [dialogMessage, setDialogMessage] = useState("")

  function showDialog(title: string, message: string) {
    setDialogTitle(title)
    setDialogMessage(message)
    setDialogVisible(true)
  }

  const averageRatingText = useMemo(() => {
    return Number(recipe?.average_rating || 0).toFixed(1)
  }, [recipe])

  const loadRecipeDetail = useCallback(async () => {
    try {
      const { data: recipeRow, error: recipeError } = await supabase
        .from("recipes")
        .select(
          "id, user_id, title, description, image_url, average_rating, ratings_count, created_at"
        )
        .eq("id", recipeId)
        .single()

      if (recipeError) {
        console.log("loadRecipeDetail recipeError:", recipeError)
        return
      }

      let author = null
      if (recipeRow?.user_id) {
        const { data: authorRow, error: authorError } = await supabase
          .from("profiles")
          .select("id, username, avatar_url")
          .eq("id", recipeRow.user_id)
          .maybeSingle()

        if (authorError) {
          console.log("loadRecipeDetail authorError:", authorError)
        } else {
          author = authorRow
        }
      }

      setRecipe({
        ...recipeRow,
        author,
      })

      const { data: ingredientRows, error: ingredientError } = await supabase
        .from("ingredients")
        .select("id, name, quantity")
        .eq("recipe_id", recipeId)

      if (ingredientError) {
        console.log("loadRecipeDetail ingredientError:", ingredientError)
      } else {
        setIngredients(ingredientRows || [])
      }

      const { data: stepRows, error: stepError } = await supabase
        .from("recipe_steps")
        .select("id, step_number, instruction")
        .eq("recipe_id", recipeId)
        .order("step_number", { ascending: true })

      if (stepError) {
        console.log("loadRecipeDetail stepError:", stepError)
      } else {
        setSteps(stepRows || [])
      }

      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (user) {
        setCurrentUserId(user.id)

        const { data: myRatingRow, error: myRatingError } = await supabase
          .from("ratings")
          .select("rating")
          .eq("recipe_id", recipeId)
          .eq("user_id", user.id)
          .maybeSingle()

        if (myRatingError) {
          console.log("loadRecipeDetail myRatingError:", myRatingError)
        } else {
          setMyRating(Number(myRatingRow?.rating || 0))
        }
      } else {
        setCurrentUserId(null)
        setMyRating(0)
      }
    } catch (error) {
      console.log("loadRecipeDetail catch:", error)
    }
  }, [recipeId])

  const loadComments = useCallback(async () => {
    try {
      const { data: commentRows, error: commentsError } = await supabase
        .from("comments")
        .select("id, user_id, recipe_id, comment, created_at")
        .eq("recipe_id", recipeId)
        .order("created_at", { ascending: false })

      if (commentsError) {
        console.log("loadComments commentsError:", commentsError)
        setComments([])
        return
      }

      const rows = commentRows || []

      if (rows.length === 0) {
        setComments([])
        return
      }

      const userIds = [...new Set(rows.map((item) => item.user_id).filter(Boolean))]

      const { data: profileRows, error: profilesError } = await supabase
        .from("profiles")
        .select("id, username, avatar_url")
        .in("id", userIds)

      if (profilesError) {
        console.log("loadComments profilesError:", profilesError)
      }

      const profileMap = new Map(
        (profileRows || []).map((profile) => [profile.id, profile])
      )

      const merged: CommentItem[] = rows.map((comment) => ({
        ...comment,
        profile: profileMap.get(comment.user_id) || null,
      }))

      setComments(merged)
    } catch (error) {
      console.log("loadComments catch:", error)
      setComments([])
    }
  }, [recipeId])

  const reloadAll = useCallback(async () => {
    setLoading(true)
    await Promise.all([loadRecipeDetail(), loadComments()])
    setLoading(false)
  }, [loadRecipeDetail, loadComments])

  useEffect(() => {
    reloadAll()
  }, [reloadAll])

  const rateRecipe = async (value: number) => {
    try {
      setRatingLoading(true)

      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser()

      if (userError || !user) {
        showDialog("Error", "Kamu harus login dulu")
        return
      }

      const { error: upsertError } = await supabase
        .from("ratings")
        .upsert(
          {
            user_id: user.id,
            recipe_id: recipeId,
            rating: value,
          },
          { onConflict: "user_id,recipe_id" }
        )

      if (upsertError) {
        console.log("rateRecipe upsertError:", upsertError)
        showDialog("Error", "Gagal kasih rating")
        return
      }

      const { data: ratingRows, error: ratingRowsError } = await supabase
        .from("ratings")
        .select("rating")
        .eq("recipe_id", recipeId)

      if (ratingRowsError) {
        console.log("rateRecipe ratingRowsError:", ratingRowsError)
        showDialog("Error", "Gagal refresh rating")
        return
      }

      const rows = ratingRows || []
      const count = rows.length
      const avg =
        count > 0
          ? Number(
            (
              rows.reduce((sum, item) => sum + Number(item.rating || 0), 0) / count
            ).toFixed(2)
          )
          : 0

      const { error: aggregateError } = await supabase.rpc(
        "update_recipe_rating_aggregate",
        {
          p_recipe_id: recipeId,
          p_average_rating: avg,
          p_ratings_count: count,
        }
      )

      if (aggregateError) {
        console.log("rateRecipe aggregateError:", aggregateError)
        showDialog("Error", "Gagal update ringkasan rating")
        return
      }

      if (recipe?.user_id && recipe.user_id !== user.id) {
        const { data: myProfile } = await supabase
          .from("profiles")
          .select("username")
          .eq("id", user.id)
          .maybeSingle()

        await supabase.rpc("create_notification", {
          p_user_id: recipe.user_id,
          p_actor_id: user.id,
          p_type: "rating",
          p_title: "Rating baru",
          p_body: `${myProfile?.username || "Seseorang"} memberi rating ke resep kamu.`,
          p_data: {
            recipeId,
            userId: user.id,
            rating: value,
          },
        })
      }

      setMyRating(value)
      await loadRecipeDetail()
    } catch (error) {
      console.log("rateRecipe catch:", error)
      showDialog("Error", "Gagal kasih rating")
    } finally {
      setRatingLoading(false)
    }
  }

  const sendComment = async () => {
    const cleanComment = commentText.trim()

    if (!cleanComment) {
      showDialog("Error", "Komentar tidak boleh kosong")
      return
    }

    try {
      setSendingComment(true)

      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser()

      if (userError || !user) {
        showDialog("Error", "Kamu harus login dulu")
        return
      }

      const { error } = await supabase.from("comments").insert({
        recipe_id: recipeId,
        user_id: user.id,
        comment: cleanComment,
      })

      if (error) {
        console.log("sendComment error:", error)
        showDialog("Error", "Gagal kirim komentar")
        return
      }

      if (recipe?.user_id && recipe.user_id !== user.id) {
        const { data: myProfile } = await supabase
          .from("profiles")
          .select("username")
          .eq("id", user.id)
          .maybeSingle()

        await supabase.rpc("create_notification", {
          p_user_id: recipe.user_id,
          p_actor_id: user.id,
          p_type: "comment",
          p_title: "Komentar baru",
          p_body: `${myProfile?.username || "Seseorang"} mengomentari resep kamu.`,
          p_data: {
            recipeId,
            userId: user.id,
          },
        })
      }

      setCommentText("")
      await loadComments()
    } catch (error) {
      console.log("sendComment catch:", error)
      showDialog("Error", "Gagal kirim komentar")
    } finally {
      setSendingComment(false)
    }
  }

  const openCommentActions = (comment: CommentItem) => {
    if (!currentUserId || comment.user_id !== currentUserId) return
    setSelectedComment(comment)
    setActionVisible(true)
  }

  const openEditComment = () => {
    if (!selectedComment) return
    setActionVisible(false)
    setEditText(selectedComment.comment)
    setEditVisible(true)
  }

  const updateComment = async () => {
    const cleanComment = editText.trim()

    if (!selectedComment) return

    if (!cleanComment) {
      showDialog("Error", "Komentar tidak boleh kosong")
      return
    }

    try {
      setSavingEdit(true)

      const { error } = await supabase
        .from("comments")
        .update({
          comment: cleanComment,
        })
        .eq("id", selectedComment.id)
        .eq("user_id", currentUserId)

      if (error) {
        console.log("updateComment error:", error)
        showDialog("Error", "Gagal edit komentar")
        return
      }

      setEditVisible(false)
      setSelectedComment(null)
      setEditText("")
      await loadComments()
    } catch (error) {
      console.log("updateComment catch:", error)
      showDialog("Error", "Gagal edit komentar")
    } finally {
      setSavingEdit(false)
    }
  }

  const deleteComment = async () => {
    if (!selectedComment) return

    try {
      setDeletingComment(true)

      const { error } = await supabase
        .from("comments")
        .delete()
        .eq("id", selectedComment.id)
        .eq("user_id", currentUserId)

      if (error) {
        console.log("deleteComment error:", error)
        showDialog("Error", "Gagal hapus komentar")
        return
      }

      setActionVisible(false)
      setSelectedComment(null)
      await loadComments()
    } catch (error) {
      console.log("deleteComment catch:", error)
      showDialog("Error", "Gagal hapus komentar")
    } finally {
      setDeletingComment(false)
    }
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#16A34A" />
      </View>
    )
  }

  if (!recipe) {
    return (
      <View style={styles.center}>
        <Text>Resep tidak ditemukan</Text>
      </View>
    )
  }

  return (
    <>
      <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color="#111827" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Detail Resep</Text>
          <View style={{ width: 24 }} />
        </View>

        {recipe.image_url ? (
          <Image source={{ uri: recipe.image_url }} style={styles.heroImage} />
        ) : (
          <View style={[styles.heroImage, styles.heroFallback]}>
            <Ionicons name="image-outline" size={32} color="#9CA3AF" />
          </View>
        )}

        <View style={styles.card}>
          <Text style={styles.recipeTitle}>{recipe.title}</Text>
          <Text style={styles.recipeDesc}>{recipe.description}</Text>

          <TouchableOpacity
            style={styles.authorCard}
            onPress={() =>
              navigation.navigate("UserProfile", {
                userId: recipe.user_id,
              })
            }
          >
            {recipe.author?.avatar_url ? (
              <Image source={{ uri: recipe.author.avatar_url }} style={styles.authorAvatar} />
            ) : (
              <View style={styles.authorAvatarFallback}>
                <Ionicons name="person" size={18} color="#6B7280" />
              </View>
            )}

            <View style={{ flex: 1 }}>
              <Text style={styles.authorLabel}>Dibuat oleh</Text>
              <Text style={styles.authorName}>
                {recipe.author?.username || "User"}
              </Text>
            </View>

            <Ionicons name="chevron-forward" size={18} color="#9CA3AF" />
          </TouchableOpacity>

          {!recipe.is_free ? (
            <TouchableOpacity
              style={styles.buyButton}
              onPress={() =>
                navigation.navigate("BuyRecipe", {
                  recipeId: recipe.id,
                })
              }
            >
              <Text style={styles.buyButtonText}>Beli Resep</Text>
            </TouchableOpacity>
          ) : null}
        </View>

        <View style={styles.card}>
          <View style={styles.ratingHeader}>
            <View style={{ flex: 1, paddingRight: 12 }}>
              <Text style={styles.sectionTitle}>Kasih rating</Text>
              <Text style={styles.sectionDesc}>
                {recipe.ratings_count
                  ? `${recipe.ratings_count} rating • rata-rata ${averageRatingText}`
                  : "Belum ada rating. Jadi yang pertama kasih nilai."}
              </Text>
            </View>

            <View style={styles.ratingBadge}>
              <Text style={styles.ratingBadgeText}>{averageRatingText}</Text>
            </View>
          </View>

          <View style={styles.starRow}>
            {[1, 2, 3, 4, 5].map((star) => (
              <TouchableOpacity
                key={star}
                onPress={() => rateRecipe(star)}
                disabled={ratingLoading}
              >
                <Ionicons
                  name={star <= myRating ? "star" : "star-outline"}
                  size={28}
                  color={star <= myRating ? "#F59E0B" : "#9CA3AF"}
                  style={{ marginRight: 8 }}
                />
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.myRatingText}>
            {myRating > 0 ? `Rating kamu: ${myRating}/5` : "Belum ada rating dari kamu"}
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Bahan</Text>
          {ingredients.length === 0 ? (
            <Text style={styles.emptyText}>Belum ada bahan.</Text>
          ) : (
            ingredients.map((item) => (
              <Text key={item.id} style={styles.listText}>
                • {item.name} - {item.quantity}
              </Text>
            ))
          )}
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Langkah</Text>
          {steps.length === 0 ? (
            <Text style={styles.emptyText}>Belum ada langkah.</Text>
          ) : (
            steps.map((item) => (
              <View key={item.id} style={styles.stepCard}>
                <Text style={styles.stepNumber}>{item.step_number}</Text>
                <Text style={styles.stepText}>{item.instruction}</Text>
              </View>
            ))
          )}
        </View>

        <View style={styles.card}>
          <View style={styles.commentTopRow}>
            <Text style={styles.sectionTitle}>Komentar ({comments.length})</Text>
            <View style={styles.liveBadge}>
              <Ionicons name="sparkles-outline" size={14} color="#166534" />
              <Text style={styles.liveBadgeText}>Live</Text>
            </View>
          </View>

          <Text style={styles.commentHint}>
            Tekan komentar milikmu untuk edit atau hapus.
          </Text>

          <TextInput
            value={commentText}
            onChangeText={setCommentText}
            placeholder="Tulis komentar yang bermanfaat..."
            placeholderTextColor="#9CA3AF"
            multiline
            style={styles.commentInput}
          />

          <TouchableOpacity
            style={styles.commentButton}
            onPress={sendComment}
            disabled={sendingComment}
          >
            <Text style={styles.commentButtonText}>
              {sendingComment ? "Mengirim..." : "Kirim Komentar"}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.card}>
          {comments.length === 0 ? (
            <Text style={styles.emptyText}>Belum ada komentar.</Text>
          ) : (
            comments.map((item) => {
              const isMine = currentUserId === item.user_id

              return (
                <TouchableOpacity
                  key={item.id}
                  style={styles.commentCard}
                  activeOpacity={isMine ? 0.85 : 1}
                  onPress={() => openCommentActions(item)}
                  disabled={!isMine}
                >
                  <View style={styles.commentHeader}>
                    <TouchableOpacity
                      onPress={() =>
                        navigation.navigate("UserProfile", {
                          userId: item.user_id,
                        })
                      }
                    >
                      <Text style={styles.commentAuthor}>
                        {item.profile?.username || "User"}
                      </Text>
                    </TouchableOpacity>

                    {isMine ? (
                      <View style={styles.commentBadge}>
                        <Text style={styles.commentBadgeText}>Komentarmu</Text>
                      </View>
                    ) : null}
                  </View>

                  <Text style={styles.commentBody}>{item.comment}</Text>
                </TouchableOpacity>
              )
            })
          )}
        </View>
      </ScrollView>

      <AppDialog
        visible={dialogVisible}
        title={dialogTitle}
        message={dialogMessage}
        onClose={() => setDialogVisible(false)}
      />

      <Modal
        visible={actionVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setActionVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.actionSheet}>
            <Text style={styles.actionTitle}>Opsi Komentar</Text>

            <TouchableOpacity style={styles.actionButton} onPress={openEditComment}>
              <Text style={styles.actionButtonText}>Edit komentar</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionButton, styles.deleteButton]}
              onPress={deleteComment}
              disabled={deletingComment}
            >
              <Text style={styles.deleteButtonText}>
                {deletingComment ? "Menghapus..." : "Hapus komentar"}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => setActionVisible(false)}
            >
              <Text style={styles.cancelButtonText}>Batal</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal
        visible={editVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setEditVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.editSheet}>
            <Text style={styles.actionTitle}>Edit Komentar</Text>

            <TextInput
              value={editText}
              onChangeText={setEditText}
              multiline
              placeholder="Tulis komentar..."
              placeholderTextColor="#9CA3AF"
              style={styles.editInput}
            />

            <TouchableOpacity
              style={styles.saveButton}
              onPress={updateComment}
              disabled={savingEdit}
            >
              <Text style={styles.saveButtonText}>
                {savingEdit ? "Menyimpan..." : "Simpan Perubahan"}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => setEditVisible(false)}
            >
              <Text style={styles.cancelButtonText}>Batal</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </>
  )
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  container: {
    padding: 16,
    paddingBottom: 30,
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F8FAFC",
  },
  headerRow: {
    marginTop: 8,
    marginBottom: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "900",
    color: "#111827",
  },
  heroImage: {
    width: "100%",
    height: 240,
    borderRadius: 24,
    backgroundColor: "#E5E7EB",
    marginBottom: 14,
  },
  heroFallback: {
    alignItems: "center",
    justifyContent: "center",
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    padding: 16,
    marginBottom: 14,
  },
  recipeTitle: {
    fontSize: 24,
    fontWeight: "900",
    color: "#111827",
  },
  recipeDesc: {
    marginTop: 8,
    color: "#4B5563",
    lineHeight: 22,
  },
  authorCard: {
    marginTop: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#F8FAFC",
    borderRadius: 18,
    padding: 12,
  },
  authorAvatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
  },
  authorAvatarFallback: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#E5E7EB",
    alignItems: "center",
    justifyContent: "center",
  },
  authorLabel: {
    color: "#6B7280",
    fontSize: 12,
    marginBottom: 2,
  },
  authorName: {
    color: "#111827",
    fontWeight: "800",
    fontSize: 15,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "900",
    color: "#111827",
    marginBottom: 8,
  },
  sectionDesc: {
    color: "#6B7280",
    lineHeight: 20,
  },
  ratingHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  ratingBadge: {
    minWidth: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: "#DCFCE7",
    alignItems: "center",
    justifyContent: "center",
  },
  ratingBadgeText: {
    color: "#166534",
    fontWeight: "900",
  },
  starRow: {
    flexDirection: "row",
    marginTop: 18,
    marginBottom: 8,
  },
  myRatingText: {
    color: "#6B7280",
    fontWeight: "700",
  },
  listText: {
    color: "#374151",
    marginBottom: 8,
    lineHeight: 22,
  },
  stepCard: {
    backgroundColor: "#F8FAFC",
    borderRadius: 16,
    padding: 12,
    marginBottom: 10,
    flexDirection: "row",
    gap: 10,
  },
  stepNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#DCFCE7",
    color: "#166534",
    textAlign: "center",
    textAlignVertical: "center",
    fontWeight: "900",
    overflow: "hidden",
    paddingTop: 4,
  },
  stepText: {
    flex: 1,
    color: "#374151",
    lineHeight: 22,
  },
  commentTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  liveBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#DCFCE7",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  liveBadgeText: {
    color: "#166534",
    fontWeight: "800",
    fontSize: 12,
  },
  commentHint: {
    color: "#6B7280",
    lineHeight: 20,
    marginBottom: 12,
  },
  commentInput: {
    minHeight: 90,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 16,
    padding: 14,
    color: "#111827",
    textAlignVertical: "top",
    marginBottom: 12,
  },
  commentButton: {
    minHeight: 50,
    borderRadius: 16,
    backgroundColor: "#111827",
    alignItems: "center",
    justifyContent: "center",
  },
  commentButtonText: {
    color: "#FFFFFF",
    fontWeight: "800",
  },
  commentCard: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  commentHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  commentAuthor: {
    fontWeight: "900",
    color: "#111827",
  },
  commentBody: {
    color: "#4B5563",
    lineHeight: 22,
  },
  commentBadge: {
    backgroundColor: "#DCFCE7",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  commentBadgeText: {
    color: "#166534",
    fontWeight: "800",
    fontSize: 11,
  },
  emptyText: {
    color: "#6B7280",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.35)",
    justifyContent: "center",
    padding: 24,
  },
  actionSheet: {
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    padding: 18,
  },
  editSheet: {
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    padding: 18,
  },
  actionTitle: {
    fontSize: 18,
    fontWeight: "900",
    color: "#111827",
    marginBottom: 14,
  },
  actionButton: {
    minHeight: 50,
    borderRadius: 16,
    backgroundColor: "#F3F4F6",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  actionButtonText: {
    color: "#111827",
    fontWeight: "800",
  },
  deleteButton: {
    backgroundColor: "#FEE2E2",
  },
  deleteButtonText: {
    color: "#DC2626",
    fontWeight: "800",
  },
  cancelButton: {
    minHeight: 48,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#111827",
    marginTop: 6,
  },
  cancelButtonText: {
    color: "#FFFFFF",
    fontWeight: "800",
  },
  editInput: {
    minHeight: 110,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 16,
    padding: 14,
    color: "#111827",
    textAlignVertical: "top",
    marginBottom: 12,
  },
  saveButton: {
    minHeight: 50,
    borderRadius: 16,
    backgroundColor: "#16A34A",
    alignItems: "center",
    justifyContent: "center",
  },
  saveButtonText: {
    color: "#FFFFFF",
    fontWeight: "800",
  },
  buyButton: {
  marginTop: 14,
  minHeight: 52,
  borderRadius: 16,
  backgroundColor: "#16A34A",
  alignItems: "center",
  justifyContent: "center",
},
buyButtonText: {
  color: "#FFF",
  fontWeight: "800",
  fontSize: 15,
},
})