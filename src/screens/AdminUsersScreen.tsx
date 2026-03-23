import { useCallback, useEffect, useState } from "react"
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  RefreshControl,
  TextInput,
  TouchableOpacity,
  Modal,
} from "react-native"
import AsyncStorage from "@react-native-async-storage/async-storage"
import { Ionicons } from "@expo/vector-icons"
import { useFocusEffect } from "@react-navigation/native"
import { supabase } from "../services/supabase"
import AppDialog from "../components/AppDialog"

type UserItem = {
  id: string
  username: string | null
  email: string | null
  role: string | null
  is_banned?: boolean | null
  banned_reason?: string | null
}

export default function AdminUsersScreen({ navigation }: any) {
  const [users, setUsers] = useState<UserItem[]>([])
  const [filteredUsers, setFilteredUsers] = useState<UserItem[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [search, setSearch] = useState("")
  const [updatingId, setUpdatingId] = useState<string | null>(null)
  const [currentAdminId, setCurrentAdminId] = useState("")

  const [banModalVisible, setBanModalVisible] = useState(false)
  const [selectedUser, setSelectedUser] = useState<UserItem | null>(null)
  const [banReason, setBanReason] = useState("")

  const [dialogVisible, setDialogVisible] = useState(false)
  const [dialogTitle, setDialogTitle] = useState("")
  const [dialogMessage, setDialogMessage] = useState("")
  const [dialogConfirmText, setDialogConfirmText] = useState("Lanjut")
  const [dialogShowCancel, setDialogShowCancel] = useState(false)
  const [dialogAction, setDialogAction] = useState<null | (() => void)>(null)

  useEffect(() => {
    AsyncStorage.getItem("app_role").then((role) => {
      if (role !== "admin") {
        navigation.replace("Main")
      }
    })

    loadCurrentAdmin()
  }, [])

  useFocusEffect(
    useCallback(() => {
      loadUsers()
    }, [])
  )

  useEffect(() => {
    applySearch(search)
  }, [search, users])

  function showDialog(title: string, message: string) {
    setDialogTitle(title)
    setDialogMessage(message)
    setDialogAction(null)
    setDialogShowCancel(false)
    setDialogVisible(true)
  }

  function showConfirm(
    title: string,
    message: string,
    onConfirm: () => void,
    confirmText = "Lanjut"
  ) {
    setDialogTitle(title)
    setDialogMessage(message)
    setDialogAction(() => onConfirm)
    setDialogConfirmText(confirmText)
    setDialogShowCancel(true)
    setDialogVisible(true)
  }

  function closeDialog() {
    setDialogVisible(false)
    setDialogAction(null)
    setDialogShowCancel(false)
  }

  async function loadCurrentAdmin() {
    const {
      data: { user },
    } = await supabase.auth.getUser()

    setCurrentAdminId(user?.id ?? "")
  }

  async function loadUsers() {
    setLoading(true)

    const { data, error } = await supabase
      .from("profiles")
      .select("id, username, email, role, is_banned, banned_reason")
      .order("created_at", { ascending: false })

    if (error) {
      console.log("admin users error:", error)
      setUsers([])
      setFilteredUsers([])
      setLoading(false)
      return
    }

    const rows = (data as UserItem[]) || []
    setUsers(rows)
    setFilteredUsers(rows)
    setLoading(false)
  }

  async function refreshUsers() {
    setRefreshing(true)
    await loadUsers()
    setRefreshing(false)
  }

  function applySearch(value: string) {
    const keyword = value.trim().toLowerCase()

    if (!keyword) {
      setFilteredUsers(users)
      return
    }

    const result = users.filter((item) => {
      const username = item.username?.toLowerCase() || ""
      const email = item.email?.toLowerCase() || ""
      const role = item.role?.toLowerCase() || ""
      const banned = item.is_banned ? "banned" : "active"
      const reason = item.banned_reason?.toLowerCase() || ""

      return (
        username.includes(keyword) ||
        email.includes(keyword) ||
        role.includes(keyword) ||
        banned.includes(keyword) ||
        reason.includes(keyword)
      )
    })

    setFilteredUsers(result)
  }

  function confirmChangeRole(item: UserItem) {
    const isAdmin = item.role === "admin"
    const nextRole = isAdmin ? "user" : "admin"

    if (item.id === currentAdminId && isAdmin) {
      showDialog("Gak bisa", "Lu gak bisa nurunin role admin yang lagi dipake")
      return
    }

    showConfirm(
      "Ubah Role",
      `Yakin mau ubah ${item.username || "user"} jadi ${nextRole}?`,
      () => {
        closeDialog()
        updateRole(item.id, nextRole)
      },
      "Ubah"
    )
  }

  async function updateRole(userId: string, nextRole: "admin" | "user") {
    try {
      setUpdatingId(userId)

      const { error } = await supabase
        .from("profiles")
        .update({ role: nextRole })
        .eq("id", userId)

      setUpdatingId(null)

      if (error) {
        console.log("update role error:", error)
        showDialog("Error", "Gagal ubah role")
        return
      }

      setUsers((prev) =>
        prev.map((item) =>
          item.id === userId ? { ...item, role: nextRole } : item
        )
      )

      setFilteredUsers((prev) =>
        prev.map((item) =>
          item.id === userId ? { ...item, role: nextRole } : item
        )
      )
    } catch (error) {
      console.log("update role catch:", error)
      setUpdatingId(null)
      showDialog("Error", "Terjadi error")
    }
  }

  function openBanModal(item: UserItem) {
    if (item.id === currentAdminId) {
      showDialog("Gak bisa", "Lu gak bisa ban akun admin yang lagi dipake")
      return
    }

    setSelectedUser(item)
    setBanReason(item.banned_reason || "")
    setBanModalVisible(true)
  }

  function closeBanModal() {
    setBanModalVisible(false)
    setSelectedUser(null)
    setBanReason("")
  }

  async function submitBan() {
    if (!selectedUser) return

    if (!banReason.trim()) {
      showDialog("Error", "Alasan ban wajib diisi")
      return
    }

    try {
      setUpdatingId(selectedUser.id)

      const { error } = await supabase
        .from("profiles")
        .update({
          is_banned: true,
          banned_reason: banReason.trim(),
        })
        .eq("id", selectedUser.id)

      setUpdatingId(null)

      if (error) {
        console.log("ban user error:", error)
        showDialog("Error", "Gagal ban user")
        return
      }

      setUsers((prev) =>
        prev.map((item) =>
          item.id === selectedUser.id
            ? { ...item, is_banned: true, banned_reason: banReason.trim() }
            : item
        )
      )

      setFilteredUsers((prev) =>
        prev.map((item) =>
          item.id === selectedUser.id
            ? { ...item, is_banned: true, banned_reason: banReason.trim() }
            : item
        )
      )

      closeBanModal()
    } catch (error) {
      console.log("submit ban catch:", error)
      setUpdatingId(null)
      showDialog("Error", "Terjadi error")
    }
  }

  function confirmUnban(item: UserItem) {
    showConfirm(
      "Unban User",
      `Yakin mau unban ${item.username || "user"}?`,
      () => {
        closeDialog()
        unbanUser(item.id)
      },
      "Unban"
    )
  }

  async function unbanUser(userId: string) {
    try {
      setUpdatingId(userId)

      const { error } = await supabase
        .from("profiles")
        .update({
          is_banned: false,
          banned_reason: null,
        })
        .eq("id", userId)

      setUpdatingId(null)

      if (error) {
        console.log("unban user error:", error)
        showDialog("Error", "Gagal unban user")
        return
      }

      setUsers((prev) =>
        prev.map((item) =>
          item.id === userId
            ? { ...item, is_banned: false, banned_reason: null }
            : item
        )
      )

      setFilteredUsers((prev) =>
        prev.map((item) =>
          item.id === userId
            ? { ...item, is_banned: false, banned_reason: null }
            : item
        )
      )
    } catch (error) {
      console.log("unban user catch:", error)
      setUpdatingId(null)
      showDialog("Error", "Terjadi error")
    }
  }

  function renderItem({ item }: { item: UserItem }) {
    const isAdmin = item.role === "admin"
    const isUpdating = updatingId === item.id
    const isMe = item.id === currentAdminId
    const isBanned = !!item.is_banned

    return (
      <View style={styles.card}>
        <View style={styles.avatarWrap}>
          <Text style={styles.avatarText}>
            {(item.username?.charAt(0) || "U").toUpperCase()}
          </Text>
        </View>

        <View style={{ flex: 1 }}>
          <View style={styles.rowBetween}>
            <Text style={styles.name}>{item.username || "User"}</Text>

            <View style={styles.badgesRow}>
              {isBanned ? (
                <View style={styles.bannedBadge}>
                  <Text style={styles.bannedBadgeText}>BANNED</Text>
                </View>
              ) : null}

              <View
                style={[
                  styles.roleBadge,
                  { backgroundColor: isAdmin ? "#DCFCE7" : "#F3F4F6" },
                ]}
              >
                <Text
                  style={[
                    styles.roleBadgeText,
                    { color: isAdmin ? "#166534" : "#6B7280" },
                  ]}
                >
                  {isAdmin ? "Admin" : "User"}
                </Text>
              </View>
            </View>
          </View>

          <Text numberOfLines={1} style={styles.email}>
            {item.email || "-"}
          </Text>

          <Text numberOfLines={1} style={styles.idText}>
            {item.id}
          </Text>

          {isBanned && item.banned_reason ? (
            <Text style={styles.reasonText}>
              Alasan: {item.banned_reason}
            </Text>
          ) : null}

          <View style={styles.actionRow}>
            <TouchableOpacity
              style={[
                styles.actionButton,
                isAdmin ? styles.demoteButton : styles.promoteButton,
                isUpdating && { opacity: 0.7 },
              ]}
              onPress={() => confirmChangeRole(item)}
              disabled={isUpdating || (isMe && isAdmin)}
            >
              <Text style={styles.actionButtonText}>
                {isUpdating
                  ? "..."
                  : isAdmin
                  ? isMe
                    ? "Admin Aktif"
                    : "Jadi User"
                  : "Jadi Admin"}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.actionButton,
                isBanned ? styles.unbanButton : styles.banButton,
                isUpdating && { opacity: 0.7 },
              ]}
              onPress={() => (isBanned ? confirmUnban(item) : openBanModal(item))}
              disabled={isUpdating || isMe}
            >
              <Text style={styles.actionButtonText}>
                {isUpdating ? "..." : isBanned ? "Unban" : "Ban"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    )
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#16A34A" />
      </View>
    )
  }

  return (
    <>
      <FlatList
        data={filteredUsers}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={refreshUsers}
            tintColor="#16A34A"
          />
        }
        ListHeaderComponent={
          <View style={styles.headerWrap}>
            <View style={styles.searchWrap}>
              <Ionicons name="search-outline" size={18} color="#6B7280" />
              <TextInput
                placeholder="Cari user, email, role, banned"
                placeholderTextColor="#9CA3AF"
                value={search}
                onChangeText={setSearch}
                style={styles.searchInput}
              />
              {search ? (
                <TouchableOpacity onPress={() => setSearch("")}>
                  <Ionicons name="close-circle" size={18} color="#9CA3AF" />
                </TouchableOpacity>
              ) : null}
            </View>

            <Text style={styles.resultText}>
              {filteredUsers.length} user ketemu
            </Text>
          </View>
        }
        contentContainerStyle={{
          padding: 16,
          paddingBottom: 30,
          flexGrow: filteredUsers.length === 0 ? 1 : 0,
          backgroundColor: "#F8FAFC",
        }}
        ListEmptyComponent={
          <View style={styles.center}>
            <Ionicons name="people-outline" size={36} color="#9CA3AF" />
            <Text style={styles.emptyText}>User gak ketemu</Text>
          </View>
        }
        showsVerticalScrollIndicator={false}
      />

      <Modal
        visible={banModalVisible}
        transparent
        animationType="slide"
        onRequestClose={closeBanModal}
      >
        <View style={styles.modalOverlay}>
          <TouchableOpacity
            style={{ flex: 1 }}
            activeOpacity={1}
            onPress={closeBanModal}
          />

          <View style={styles.modalCard}>
            <View style={styles.modalHandle} />

            <Text style={styles.modalTitle}>Ban User</Text>

            <Text style={styles.modalSubtitle}>
              Kasih alasan ban buat {selectedUser?.username || "user"}
            </Text>

            <TextInput
              value={banReason}
              onChangeText={setBanReason}
              placeholder="Tulis alasan ban..."
              placeholderTextColor="#9CA3AF"
              multiline
              textAlignVertical="top"
              style={styles.modalInput}
            />

            <TouchableOpacity
              style={styles.modalBanButton}
              onPress={submitBan}
            >
              <Text style={styles.modalBanButtonText}>Ban Sekarang</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.modalCancelButton}
              onPress={closeBanModal}
            >
              <Text style={styles.modalCancelButtonText}>Batal</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <AppDialog
        visible={dialogVisible}
        title={dialogTitle}
        message={dialogMessage}
        onClose={closeDialog}
        onConfirm={dialogAction || undefined}
        confirmText={dialogConfirmText}
        showCancel={dialogShowCancel}
      />
    </>
  )
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  headerWrap: {
    marginBottom: 14,
  },
  searchWrap: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 18,
    paddingHorizontal: 14,
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  searchInput: {
    flex: 1,
    color: "#111827",
    paddingVertical: 14,
  },
  resultText: {
    marginTop: 10,
    color: "#6B7280",
    fontWeight: "700",
    fontSize: 12,
  },
  card: {
    flexDirection: "row",
    gap: 12,
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 14,
    marginBottom: 12,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.04,
    shadowRadius: 12,
  },
  avatarWrap: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: "#DCFCE7",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    color: "#166534",
    fontWeight: "800",
  },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 8,
    marginBottom: 4,
  },
  badgesRow: {
    flexDirection: "row",
    gap: 6,
    alignItems: "center",
  },
  name: {
    flex: 1,
    fontSize: 16,
    fontWeight: "800",
    color: "#111827",
  },
  email: {
    color: "#6B7280",
    marginBottom: 6,
  },
  idText: {
    fontSize: 11,
    color: "#9CA3AF",
  },
  reasonText: {
    marginTop: 2,
    fontSize: 12,
    color: "#DC2626",
    lineHeight: 18,
  },
  roleBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  roleBadgeText: {
    fontSize: 11,
    fontWeight: "800",
  },
  bannedBadge: {
    backgroundColor: "#FEE2E2",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  bannedBadgeText: {
    fontSize: 11,
    fontWeight: "800",
    color: "#DC2626",
  },
  actionRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 10,
  },
  actionButton: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: 14,
    alignItems: "center",
  },
  actionButtonText: {
    color: "#fff",
    fontWeight: "800",
  },
  promoteButton: {
    backgroundColor: "#16A34A",
  },
  demoteButton: {
    backgroundColor: "#F59E0B",
  },
  banButton: {
    backgroundColor: "#DC2626",
  },
  unbanButton: {
    backgroundColor: "#2563EB",
  },
  emptyText: {
    marginTop: 10,
    color: "#6B7280",
  },
  modalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.35)",
  },
  modalCard: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: 28,
  },
  modalHandle: {
    width: 48,
    height: 5,
    borderRadius: 999,
    backgroundColor: "#D1D5DB",
    alignSelf: "center",
    marginBottom: 18,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#111827",
    textAlign: "center",
    marginBottom: 8,
  },
  modalSubtitle: {
    fontSize: 13,
    color: "#6B7280",
    textAlign: "center",
    marginBottom: 14,
  },
  modalInput: {
    minHeight: 100,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 14,
    color: "#111827",
    backgroundColor: "#F9FAFB",
    marginBottom: 14,
  },
  modalBanButton: {
    backgroundColor: "#DC2626",
    paddingVertical: 14,
    borderRadius: 16,
    alignItems: "center",
    marginBottom: 10,
  },
  modalBanButtonText: {
    color: "#fff",
    fontWeight: "800",
  },
  modalCancelButton: {
    backgroundColor: "#E5E7EB",
    paddingVertical: 14,
    borderRadius: 16,
    alignItems: "center",
  },
  modalCancelButtonText: {
    color: "#111827",
    fontWeight: "800",
  },
})