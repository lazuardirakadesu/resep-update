import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { supabase } from "../services/supabase"
import AppDialog from "../components/AppDialog"
import { useState } from "react"
import { logoutAndRedirect } from "../services/authLogout"
import { resetToLogin } from "../services/navigationService"

export default function SettingsScreen({ navigation }: any) {
  const [dialogVisible, setDialogVisible] = useState(false)
  const [dialogTitle, setDialogTitle] = useState("")
  const [dialogMessage, setDialogMessage] = useState("")
  const [dialogAction, setDialogAction] = useState<null | (() => void)>(null)

  function showConfirm(title: string, message: string, onConfirm: () => void) {
    setDialogTitle(title)
    setDialogMessage(message)
    setDialogAction(() => onConfirm)
    setDialogVisible(true)
  }

  async function handleLogout() {
    try {
      await logoutAndRedirect()
      resetToLogin()
    } catch (error) {
      console.log("logout error:", error)
      await supabase.auth.signOut()
    }
  }

  return (
    <>
      <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
        <View style={styles.groupCard}>
          <Text style={styles.groupTitle}>Akun</Text>

          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => navigation.navigate("EditProfile")}
          >
            <View style={styles.menuLeft}>
              <Ionicons name="person-circle-outline" size={20} color="#16A34A" />
              <Text style={styles.menuText}>Edit Profile</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#9CA3AF" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => navigation.navigate("PaymentSettings")}
          >
            <View style={styles.menuLeft}>
              <Ionicons name="wallet-outline" size={20} color="#16A34A" />
              <Text style={styles.menuText}>Metode Pembayaran</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#9CA3AF" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => navigation.navigate("SellerOrders")}
          >
            <View style={styles.menuLeft}>
              <Ionicons name="receipt-outline" size={20} color="#16A34A" />
              <Text style={styles.menuText}>Pesanan Masuk</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#9CA3AF" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => navigation.navigate("CreateRecipe")}
          >
            <View style={styles.menuLeft}>
              <Ionicons name="add-circle-outline" size={20} color="#16A34A" />
              <Text style={styles.menuText}>Buat Resep</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#9CA3AF" />
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.logoutButton}
          onPress={() =>
            showConfirm("Logout", "Yakin mau keluar dari akun ini?", handleLogout)
          }
        >
          <Ionicons name="log-out-outline" size={20} color="#fff" />
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </ScrollView>

      <AppDialog
        visible={dialogVisible}
        title={dialogTitle}
        message={dialogMessage}
        onClose={() => setDialogVisible(false)}
        onConfirm={dialogAction || undefined}
        confirmText="Logout"
        showCancel
      />
    </>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#F8FAFC" },
  container: { padding: 20, paddingBottom: 40 },
  groupCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 4,
    marginBottom: 14,
  },
  groupTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: "#6B7280",
    marginBottom: 8,
  },
  menuItem: {
    minHeight: 58,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  menuLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  menuText: {
    color: "#111827",
    fontWeight: "800",
  },
  logoutButton: {
    backgroundColor: "#DC2626",
    minHeight: 54,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 8,
    marginTop: 8,
  },
  logoutText: {
    color: "#fff",
    fontWeight: "800",
    fontSize: 15,
  },
})