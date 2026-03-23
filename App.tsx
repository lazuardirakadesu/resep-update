import { useEffect, useRef, useState } from "react"
import { NavigationContainer } from "@react-navigation/native"
import AsyncStorage from "@react-native-async-storage/async-storage"
import { supabase } from "./src/services/supabase"
import RootNavigator from "./src/navigation/RootNavigator"
import { navigationRef } from "./src/services/navigationService"
import AppLoadingScreen from "./src/components/AppLoadingScreen"

type AuthState = "loading" | "guest" | "user" | "admin"

export default function App() {
  const [authState, setAuthState] = useState<AuthState>("loading")
  const [loadingMessage, setLoadingMessage] = useState("Mengecek sesi login")
  const [loadingProgress, setLoadingProgress] = useState(0.18)
  const banChannelRef = useRef<any>(null)
  const currentUserIdRef = useRef<string | null>(null)

  useEffect(() => {
    let isMounted = true
    let subscription: any = null

    async function init() {
      setLoadingMessage("Mengecek sesi login")
      setLoadingProgress(0.2)
      await resolveSession()

      const { data } = supabase.auth.onAuthStateChange((_event, session) => {
        if (!isMounted) return

        setTimeout(() => {
          resolveSession(session)
        }, 0)
      })

      subscription = data.subscription
    }

    init()

    return () => {
      isMounted = false
      if (subscription) subscription.unsubscribe()
      removeBanChannel()
    }
  }, [])

  async function resolveSession(forcedSession?: any) {
    try {
      setLoadingMessage("Menyambungkan akun")
      setLoadingProgress(0.35)

      const session =
        forcedSession ??
        (await supabase.auth.getSession()).data.session

      if (!session?.user) {
        await AsyncStorage.removeItem("app_role")
        currentUserIdRef.current = null
        removeBanChannel()
        setLoadingMessage("Siap digunakan")
        setLoadingProgress(1)
        setAuthState("guest")
        return
      }

      const userId = session.user.id
      setLoadingMessage("Memuat profil pengguna")
      setLoadingProgress(0.6)

      const { data: profile, error } = await supabase
        .from("profiles")
        .select("role, is_banned")
        .eq("id", userId)
        .maybeSingle()

      if (error) {
        console.log("PROFILE CHECK ERROR:", error)
        await AsyncStorage.removeItem("app_role")
        setAuthState("guest")
        return
      }

      if (profile?.is_banned) {
        await supabase.auth.signOut()
        await AsyncStorage.removeItem("app_role")
        currentUserIdRef.current = null
        removeBanChannel()
        setAuthState("guest")
        return
      }

      const role = profile?.role === "admin" ? "admin" : "user"
      await AsyncStorage.setItem("app_role", role)

      if (currentUserIdRef.current !== userId) {
        currentUserIdRef.current = userId
        subscribeBanChannel(userId)
      }

      setLoadingMessage(role === "admin" ? "Menyiapkan dashboard admin" : "Menyiapkan resep favoritmu")
      setLoadingProgress(1)
      setAuthState(role)
    } catch (error) {
      console.log("RESOLVE SESSION ERROR:", error)
      await AsyncStorage.removeItem("app_role")
      currentUserIdRef.current = null
      removeBanChannel()
      setAuthState("guest")
    }
  }

  function removeBanChannel() {
    if (banChannelRef.current) {
      supabase.removeChannel(banChannelRef.current)
      banChannelRef.current = null
    }
  }

  function subscribeBanChannel(userId: string) {
    removeBanChannel()

    banChannelRef.current = supabase
      .channel(`profile-ban-${userId}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "profiles",
          filter: `id=eq.${userId}`,
        },
        async (payload: any) => {
          if (payload.new?.is_banned) {
            await supabase.auth.signOut()
            await AsyncStorage.removeItem("app_role")
            currentUserIdRef.current = null
            removeBanChannel()
            setAuthState("guest")
          }
        }
      )
      .subscribe()
  }

  if (authState === "loading") {
    return (
      <AppLoadingScreen
        title="Sebentar ya, dapur digitalmu lagi disiapkan"
        message={loadingMessage}
        progress={loadingProgress}
      />
    )
  }

  return (
    <NavigationContainer ref={navigationRef}>
      <RootNavigator authState={authState} />
    </NavigationContainer>
  )
}
