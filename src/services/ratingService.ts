import { supabase } from "./supabase"

export async function addOrUpdateRating(recipe_id: string, score: number) {
  return await supabase.rpc("upsert_recipe_rating", {
    target_recipe_id: recipe_id,
    target_rating: score,
  })
}

export async function getUserRating(recipe_id: string, user_id: string) {
  return await supabase
    .from("ratings")
    .select("id, recipe_id, user_id, rating, created_at")
    .eq("recipe_id", recipe_id)
    .eq("user_id", user_id)
    .maybeSingle()
}
