import { supabase } from "./supabase"

export async function getRecipes(){

return await supabase
.from("recipes")
.select("*")
.order("created_at",{ ascending:false })

}

export async function getRecipeById(id: string){

return await supabase
.from("recipes")
.select("*")
.eq("id", id)
.single()

}

export async function createRecipe(recipe: any){

return await supabase
.from("recipes")
.insert(recipe)

}
