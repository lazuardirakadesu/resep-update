import { supabase } from "./supabase"

export async function addBookmark(user_id: string, recipe_id: string) {
  return await supabase
    .from("bookmarks")
    .insert({
      user_id,
      recipe_id
    })
}

export async function getBookmarks(user_id: string) {
  return await supabase
    .from("bookmarks")
    .select("recipes(*)")
    .eq("user_id", user_id)
}
