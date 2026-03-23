import AsyncStorage from "@react-native-async-storage/async-storage"
import { supabase } from "./supabase"

export async function logoutAndRedirect() {
  await supabase.auth.signOut()
  await AsyncStorage.removeItem("app_role")
}
