import { supabase } from "./supabase"

export async function getComments(recipeId: string) {
  return await supabase
    .from("comments")
    .select(`
      id,
      recipe_id,
      user_id,
      comment,
      created_at,
      updated_at,
      profiles:profiles!comments_user_id_profiles_fkey(
        id,
        username,
        avatar_url
      )
    `)
    .eq("recipe_id", recipeId)
    .order("created_at", { ascending: false })
}

export async function addComment(recipe_id: string, user_id: string, comment: string) {
  return await supabase
    .from("comments")
    .insert({
      recipe_id,
      user_id,
      comment,
    })
}
