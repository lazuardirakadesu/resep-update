import { useCallback, useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import { supabase } from "../services/supabase";
import AppDialog from "../components/AppDialog";
import { logoutAndRedirect } from "../services/authLogout";
import { resetToLogin } from "../services/navigationService";

type UserItem = {
  id: string;
  username: string | null;
  email: string | null;
  role?: string | null;
  is_banned?: boolean | null;
};

type RecipeItem = {
  id: string;
  title: string;
  description: string;
  coin_price?: number | null;
};

export default function AdminDashboardScreen({ navigation }: any) {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [users, setUsers] = useState<UserItem[]>([]);
  const [recipes, setRecipes] = useState<RecipeItem[]>([]);

  const [totalUsers, setTotalUsers] = useState(0);
  const [totalRecipes, setTotalRecipes] = useState(0);
  const [premiumRecipes, setPremiumRecipes] = useState(0);
  const [bannedUsers, setBannedUsers] = useState(0);

  const [dialogVisible, setDialogVisible] = useState(false);
  const [dialogTitle, setDialogTitle] = useState("");
  const [dialogMessage, setDialogMessage] = useState("");
  const [dialogConfirmText, setDialogConfirmText] = useState("Lanjut");
  const [dialogShowCancel, setDialogShowCancel] = useState(false);
  const [dialogAction, setDialogAction] = useState<null | (() => void)>(null);

  useEffect(() => {
    AsyncStorage.getItem("app_role").then((role) => {
      if (role !== "admin") {
        navigation.reset({
          index: 0,
          routes: [{ name: "Login" }],
        });
      }
    });
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadDashboard();
    }, []),
  );

  function showDialog(title: string, message: string) {
    setDialogTitle(title);
    setDialogMessage(message);
    setDialogAction(null);
    setDialogShowCancel(false);
    setDialogVisible(true);
  }

  function showConfirm(
    title: string,
    message: string,
    onConfirm: () => void,
    confirmText = "Lanjut",
  ) {
    setDialogTitle(title);
    setDialogMessage(message);
    setDialogAction(() => onConfirm);
    setDialogConfirmText(confirmText);
    setDialogShowCancel(true);
    setDialogVisible(true);
  }

  function closeDialog() {
    setDialogVisible(false);
    setDialogAction(null);
    setDialogShowCancel(false);
  }

  async function loadDashboard() {
    setLoading(true);
    await fetchDashboardData();
    setLoading(false);
  }

  async function refreshDashboard() {
    setRefreshing(true);
    await fetchDashboardData();
    setRefreshing(false);
  }

  async function fetchDashboardData() {
    try {
      const [
        { data: userRows, count: userCount, error: userError },
        { data: recipeRows, count: recipeCount, error: recipeError },
        { count: bannedCount, error: bannedError },
      ] = await Promise.all([
        supabase
          .from("profiles")
          .select("id, username, email, role, is_banned", { count: "exact" })
          .order("created_at", { ascending: false })
          .limit(5),

        supabase
          .from("recipes")
          .select("id, title, description, coin_price", { count: "exact" })
          .order("created_at", { ascending: false })
          .limit(5),

        supabase
          .from("profiles")
          .select("*", { count: "exact", head: true })
          .eq("is_banned", true),
      ]);

      if (userError) {
        console.log("admin users error:", userError);
      }

      if (recipeError) {
        console.log("admin recipes error:", recipeError);
      }

      if (bannedError) {
        console.log("admin banned count error:", bannedError);
      }

      setUsers((userRows as UserItem[]) || []);
      setRecipes((recipeRows as RecipeItem[]) || []);
      setTotalUsers(userCount || 0);
      setTotalRecipes(recipeCount || 0);
      setBannedUsers(bannedCount || 0);

      const { data: premiumRows } = await supabase
        .from("recipes")
        .select("id")
        .gt("coin_price", 0);

      setPremiumRecipes(premiumRows?.length || 0);
    } catch (error) {
      console.log("admin dashboard catch:", error);
      showDialog("Error", "Gagal load dashboard admin");
    }
  }

  async function confirmLogout() {
    await logoutAndRedirect();
    resetToLogin();
  }

  function renderUserPreview({ item }: { item: UserItem }) {
    const isAdmin = item.role === "admin";
    const isBanned = !!item.is_banned;

    return (
      <View style={styles.listCard}>
        <View style={styles.avatarWrap}>
          <Text style={styles.avatarText}>
            {(item.username?.charAt(0) || "U").toUpperCase()}
          </Text>
        </View>

        <View style={{ flex: 1 }}>
          <View style={styles.rowBetween}>
            <Text style={styles.itemTitle}>{item.username || "User"}</Text>

            <View style={styles.badgeGroup}>
              {isBanned ? (
                <View
                  style={[styles.badgeMini, { backgroundColor: "#FEE2E2" }]}
                >
                  <Text style={[styles.badgeMiniText, { color: "#DC2626" }]}>
                    Banned
                  </Text>
                </View>
              ) : null}

              <View
                style={[
                  styles.badgeMini,
                  { backgroundColor: isAdmin ? "#DCFCE7" : "#F3F4F6" },
                ]}
              >
                <Text
                  style={[
                    styles.badgeMiniText,
                    { color: isAdmin ? "#166534" : "#6B7280" },
                  ]}
                >
                  {isAdmin ? "Admin" : "User"}
                </Text>
              </View>
            </View>
          </View>

          <Text numberOfLines={1} style={styles.itemSubtitle}>
            {item.email || "-"}
          </Text>
        </View>
      </View>
    );
  }

  function renderRecipePreview({ item }: { item: RecipeItem }) {
    const priceValue = Number(item.coin_price || 0);
    const isPremium = priceValue > 0;

    return (
      <View style={styles.listCard}>
        <View
          style={[
            styles.iconRound,
            { backgroundColor: isPremium ? "#FFF7ED" : "#ECFDF5" },
          ]}
        >
          <Ionicons
            name="restaurant-outline"
            size={18}
            color={isPremium ? "#F59E0B" : "#16A34A"}
          />
        </View>

        <View style={{ flex: 1 }}>
          <View style={styles.rowBetween}>
            <Text numberOfLines={1} style={styles.itemTitle}>
              {item.title}
            </Text>

            <View
              style={[
                styles.badgeMini,
                { backgroundColor: isPremium ? "#FFF7ED" : "#ECFDF5" },
              ]}
            >
              <Text
                style={[
                  styles.badgeMiniText,
                  { color: isPremium ? "#F59E0B" : "#16A34A" },
                ]}
              >
                {isPremium ? `${priceValue} Coins` : "Gratis"}
              </Text>
            </View>
          </View>

          <Text numberOfLines={2} style={styles.itemSubtitle}>
            {item.description}
          </Text>
        </View>
      </View>
    );
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#16A34A" />
      </View>
    );
  }

  return (
    <>
      <FlatList
        data={[]}
        keyExtractor={(_, index) => index.toString()}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={refreshDashboard}
            tintColor="#16A34A"
          />
        }
        ListHeaderComponent={
          <View style={styles.container}>
            <View style={styles.heroCard}>
              <View style={styles.blobOne} />
              <View style={styles.blobTwo} />

              <View style={styles.topRow}>
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>Admin Only</Text>
                </View>

                <TouchableOpacity
                  style={styles.logoutIconButton}
                  onPress={confirmLogout}
                  activeOpacity={0.9}
                >
                  <Ionicons name="log-out-outline" size={18} color="#111827" />
                </TouchableOpacity>
              </View>

              <Text style={styles.title}>Dashboard Admin</Text>
              <Text style={styles.subtitle}>
                Pantau user, resep, sama isi aplikasi lu dari sini.
              </Text>
            </View>

            <View style={styles.statsGrid}>
              <View style={styles.statCard}>
                <Text style={styles.statValue}>{totalUsers}</Text>
                <Text style={styles.statLabel}>User</Text>
              </View>

              <View style={styles.statCard}>
                <Text style={styles.statValue}>{totalRecipes}</Text>
                <Text style={styles.statLabel}>Resep</Text>
              </View>

              <View style={styles.statCard}>
                <Text style={[styles.statValue, { color: "#F59E0B" }]}>
                  {premiumRecipes}
                </Text>
                <Text style={styles.statLabel}>Premium</Text>
              </View>

              <View style={styles.statCard}>
                <Text style={[styles.statValue, { color: "#DC2626" }]}>
                  {bannedUsers}
                </Text>
                <Text style={styles.statLabel}>Banned</Text>
              </View>
            </View>

            <View style={styles.quickGrid}>
              <TouchableOpacity
                style={styles.quickButton}
                activeOpacity={0.9}
                onPress={() => navigation.navigate("AdminUsers")}
              >
                <Ionicons name="people-outline" size={20} color="#111827" />
                <Text style={styles.quickButtonText}>Kelola User</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.quickButton}
                activeOpacity={0.9}
                onPress={() => navigation.navigate("AdminRecipes")}
              >
                <Ionicons name="restaurant-outline" size={20} color="#111827" />
                <Text style={styles.quickButtonText}>Kelola Resep</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.sectionCard}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>User Terbaru</Text>
                <TouchableOpacity
                  onPress={() => navigation.navigate("AdminUsers")}
                >
                  <Text style={styles.linkText}>Lihat semua</Text>
                </TouchableOpacity>
              </View>

              {users.length > 0 ? (
                users.map((item) => (
                  <View key={item.id}>{renderUserPreview({ item })}</View>
                ))
              ) : (
                <Text style={styles.emptyText}>Belum ada user</Text>
              )}
            </View>

            <View style={styles.sectionCard}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Resep Terbaru</Text>
                <TouchableOpacity
                  onPress={() => navigation.navigate("AdminRecipes")}
                >
                  <Text style={styles.linkText}>Lihat semua</Text>
                </TouchableOpacity>
              </View>

              {recipes.length > 0 ? (
                recipes.map((item) => (
                  <View key={item.id}>{renderRecipePreview({ item })}</View>
                ))
              ) : (
                <Text style={styles.emptyText}>Belum ada resep</Text>
              )}
            </View>
          </View>
        }
        contentContainerStyle={{
          paddingBottom: 32,
          flexGrow: 1,
          backgroundColor: "#F8FAFC",
        }}
        showsVerticalScrollIndicator={false}
      />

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
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
  },
  container: {
    padding: 16,
    backgroundColor: "#F8FAFC",
  },
  heroCard: {
    backgroundColor: "#F0FDF4",
    borderRadius: 28,
    padding: 20,
    marginBottom: 16,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#DCFCE7",
  },
  blobOne: {
    position: "absolute",
    top: -20,
    right: -30,
    width: 150,
    height: 90,
    backgroundColor: "#BBF7D0",
    borderBottomLeftRadius: 90,
    borderBottomRightRadius: 60,
    borderTopLeftRadius: 70,
  },
  blobTwo: {
    position: "absolute",
    bottom: -25,
    left: -35,
    width: 170,
    height: 85,
    backgroundColor: "#DCFCE7",
    borderTopRightRadius: 90,
    borderBottomRightRadius: 80,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 14,
    alignItems: "center",
  },
  badge: {
    alignSelf: "flex-start",
    backgroundColor: "#DCFCE7",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  badgeText: {
    color: "#166534",
    fontWeight: "800",
    fontSize: 12,
  },
  logoutIconButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 28,
    lineHeight: 34,
    fontWeight: "800",
    color: "#111827",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 22,
    color: "#4B5563",
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 16,
  },
  statCard: {
    width: "48.5%",
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    paddingVertical: 18,
    alignItems: "center",
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.04,
    shadowRadius: 12,
  },
  statValue: {
    fontSize: 22,
    fontWeight: "800",
    color: "#111827",
  },
  statLabel: {
    marginTop: 4,
    fontSize: 12,
    fontWeight: "700",
    color: "#6B7280",
  },
  quickGrid: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 16,
  },
  quickButton: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 20,
    paddingVertical: 20,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  quickButtonText: {
    color: "#111827",
    fontWeight: "700",
  },
  sectionCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    padding: 18,
    marginBottom: 16,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.04,
    shadowRadius: 12,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#111827",
  },
  linkText: {
    color: "#16A34A",
    fontWeight: "800",
    fontSize: 13,
  },
  listCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#F9FAFB",
    borderWidth: 1,
    borderColor: "#F3F4F6",
    borderRadius: 18,
    padding: 12,
    marginBottom: 10,
  },
  avatarWrap: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#DCFCE7",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    color: "#166534",
    fontWeight: "800",
  },
  iconRound: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
  },
  rowBetween: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    marginBottom: 4,
  },
  itemTitle: {
    flex: 1,
    fontSize: 15,
    fontWeight: "800",
    color: "#111827",
  },
  itemSubtitle: {
    color: "#6B7280",
    fontSize: 13,
    lineHeight: 19,
  },
  badgeGroup: {
    flexDirection: "row",
    gap: 6,
    alignItems: "center",
  },
  badgeMini: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  badgeMiniText: {
    fontSize: 11,
    fontWeight: "800",
  },
  emptyText: {
    color: "#6B7280",
    textAlign: "center",
    paddingVertical: 8,
  },
});
