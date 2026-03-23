import { supabase } from "./supabase"

function urlBase64ToUint8Array(base64String: string) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4)
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/")
  const rawData = window.atob(base64)
  const outputArray = new Uint8Array(rawData.length)

  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i)
  }

  return outputArray
}

export async function registerWebPush(vapidPublicKey: string) {
  if (typeof window === "undefined") return
  if (!("serviceWorker" in navigator)) return
  if (!("PushManager" in window)) return

  const permission = await Notification.requestPermission()
  if (permission !== "granted") return

  const registration = await navigator.serviceWorker.register("/sw.js")

  let subscription = await registration.pushManager.getSubscription()

  if (!subscription) {
    subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(vapidPublicKey),
    })
  }

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return

  const json = subscription.toJSON()

  await supabase.from("web_push_subscriptions").upsert(
    {
      user_id: user.id,
      endpoint: subscription.endpoint,
      p256dh: json.keys?.p256dh,
      auth: json.keys?.auth,
      user_agent: navigator.userAgent,
    },
    { onConflict: "endpoint" }
  )
}