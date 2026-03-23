"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = AdminDashboardScreen;
var react_1 = require("react");
var react_native_1 = require("react-native");
var async_storage_1 = require("@react-native-async-storage/async-storage");
var vector_icons_1 = require("@expo/vector-icons");
var native_1 = require("@react-navigation/native");
var supabase_1 = require("../services/supabase");
var AppDialog_1 = require("../components/AppDialog");
var authLogout_1 = require("../services/authLogout");
var navigationService_1 = require("../services/navigationService");
function AdminDashboardScreen(_a) {
    var navigation = _a.navigation;
    var _b = (0, react_1.useState)(true), loading = _b[0], setLoading = _b[1];
    var _c = (0, react_1.useState)(false), refreshing = _c[0], setRefreshing = _c[1];
    var _d = (0, react_1.useState)([]), users = _d[0], setUsers = _d[1];
    var _e = (0, react_1.useState)([]), recipes = _e[0], setRecipes = _e[1];
    var _f = (0, react_1.useState)(0), totalUsers = _f[0], setTotalUsers = _f[1];
    var _g = (0, react_1.useState)(0), totalRecipes = _g[0], setTotalRecipes = _g[1];
    var _h = (0, react_1.useState)(0), premiumRecipes = _h[0], setPremiumRecipes = _h[1];
    var _j = (0, react_1.useState)(0), bannedUsers = _j[0], setBannedUsers = _j[1];
    var _k = (0, react_1.useState)(false), dialogVisible = _k[0], setDialogVisible = _k[1];
    var _l = (0, react_1.useState)(""), dialogTitle = _l[0], setDialogTitle = _l[1];
    var _m = (0, react_1.useState)(""), dialogMessage = _m[0], setDialogMessage = _m[1];
    var _o = (0, react_1.useState)("Lanjut"), dialogConfirmText = _o[0], setDialogConfirmText = _o[1];
    var _p = (0, react_1.useState)(false), dialogShowCancel = _p[0], setDialogShowCancel = _p[1];
    var _q = (0, react_1.useState)(null), dialogAction = _q[0], setDialogAction = _q[1];
    (0, react_1.useEffect)(function () {
        async_storage_1.default.getItem("app_role").then(function (role) {
            if (role !== "admin") {
                navigation.reset({
                    index: 0,
                    routes: [{ name: "Login" }],
                });
            }
        });
    }, []);
    (0, native_1.useFocusEffect)((0, react_1.useCallback)(function () {
        loadDashboard();
    }, []));
    function showDialog(title, message) {
        setDialogTitle(title);
        setDialogMessage(message);
        setDialogAction(null);
        setDialogShowCancel(false);
        setDialogVisible(true);
    }
    function showConfirm(title, message, onConfirm, confirmText) {
        if (confirmText === void 0) { confirmText = "Lanjut"; }
        setDialogTitle(title);
        setDialogMessage(message);
        setDialogAction(function () { return onConfirm; });
        setDialogConfirmText(confirmText);
        setDialogShowCancel(true);
        setDialogVisible(true);
    }
    function closeDialog() {
        setDialogVisible(false);
        setDialogAction(null);
        setDialogShowCancel(false);
    }
    function loadDashboard() {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        setLoading(true);
                        return [4 /*yield*/, fetchDashboardData()];
                    case 1:
                        _a.sent();
                        setLoading(false);
                        return [2 /*return*/];
                }
            });
        });
    }
    function refreshDashboard() {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        setRefreshing(true);
                        return [4 /*yield*/, fetchDashboardData()];
                    case 1:
                        _a.sent();
                        setRefreshing(false);
                        return [2 /*return*/];
                }
            });
        });
    }
    function fetchDashboardData() {
        return __awaiter(this, void 0, void 0, function () {
            var _a, _b, userRows, userCount, userError, _c, recipeRows, recipeCount, recipeError, _d, bannedCount, bannedError, premiumRows, error_1;
            return __generator(this, function (_e) {
                switch (_e.label) {
                    case 0:
                        _e.trys.push([0, 3, , 4]);
                        return [4 /*yield*/, Promise.all([
                                supabase_1.supabase
                                    .from("profiles")
                                    .select("id, username, email, role, is_banned", { count: "exact" })
                                    .order("created_at", { ascending: false })
                                    .limit(5),
                                supabase_1.supabase
                                    .from("recipes")
                                    .select("id, title, description, coin_price", { count: "exact" })
                                    .order("created_at", { ascending: false })
                                    .limit(5),
                                supabase_1.supabase
                                    .from("profiles")
                                    .select("*", { count: "exact", head: true })
                                    .eq("is_banned", true),
                            ])];
                    case 1:
                        _a = _e.sent(), _b = _a[0], userRows = _b.data, userCount = _b.count, userError = _b.error, _c = _a[1], recipeRows = _c.data, recipeCount = _c.count, recipeError = _c.error, _d = _a[2], bannedCount = _d.count, bannedError = _d.error;
                        if (userError) {
                            console.log("admin users error:", userError);
                        }
                        if (recipeError) {
                            console.log("admin recipes error:", recipeError);
                        }
                        if (bannedError) {
                            console.log("admin banned count error:", bannedError);
                        }
                        setUsers(userRows || []);
                        setRecipes(recipeRows || []);
                        setTotalUsers(userCount || 0);
                        setTotalRecipes(recipeCount || 0);
                        setBannedUsers(bannedCount || 0);
                        return [4 /*yield*/, supabase_1.supabase
                                .from("recipes")
                                .select("id")
                                .gt("coin_price", 0)];
                    case 2:
                        premiumRows = (_e.sent()).data;
                        setPremiumRecipes((premiumRows === null || premiumRows === void 0 ? void 0 : premiumRows.length) || 0);
                        return [3 /*break*/, 4];
                    case 3:
                        error_1 = _e.sent();
                        console.log("admin dashboard catch:", error_1);
                        showDialog("Error", "Gagal load dashboard admin");
                        return [3 /*break*/, 4];
                    case 4: return [2 /*return*/];
                }
            });
        });
    }
    function confirmLogout() {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, authLogout_1.logoutAndRedirect)()];
                    case 1:
                        _a.sent();
                        (0, navigationService_1.resetToLogin)();
                        return [2 /*return*/];
                }
            });
        });
    }
    function renderUserPreview(_a) {
        var _b;
        var item = _a.item;
        var isAdmin = item.role === "admin";
        var isBanned = !!item.is_banned;
        return (<react_native_1.View style={styles.listCard}>
        <react_native_1.View style={styles.avatarWrap}>
          <react_native_1.Text style={styles.avatarText}>
            {(((_b = item.username) === null || _b === void 0 ? void 0 : _b.charAt(0)) || "U").toUpperCase()}
          </react_native_1.Text>
        </react_native_1.View>

        <react_native_1.View style={{ flex: 1 }}>
          <react_native_1.View style={styles.rowBetween}>
            <react_native_1.Text style={styles.itemTitle}>{item.username || "User"}</react_native_1.Text>

            <react_native_1.View style={styles.badgeGroup}>
              {isBanned ? (<react_native_1.View style={[styles.badgeMini, { backgroundColor: "#FEE2E2" }]}>
                  <react_native_1.Text style={[styles.badgeMiniText, { color: "#DC2626" }]}>
                    Banned
                  </react_native_1.Text>
                </react_native_1.View>) : null}

              <react_native_1.View style={[
                styles.badgeMini,
                { backgroundColor: isAdmin ? "#DCFCE7" : "#F3F4F6" },
            ]}>
                <react_native_1.Text style={[
                styles.badgeMiniText,
                { color: isAdmin ? "#166534" : "#6B7280" },
            ]}>
                  {isAdmin ? "Admin" : "User"}
                </react_native_1.Text>
              </react_native_1.View>
            </react_native_1.View>
          </react_native_1.View>

          <react_native_1.Text numberOfLines={1} style={styles.itemSubtitle}>
            {item.email || "-"}
          </react_native_1.Text>
        </react_native_1.View>
      </react_native_1.View>);
    }
    function renderRecipePreview(_a) {
        var item = _a.item;
        var priceValue = Number(item.coin_price || 0);
        var isPremium = priceValue > 0;
        return (<react_native_1.View style={styles.listCard}>
        <react_native_1.View style={[
                styles.iconRound,
                { backgroundColor: isPremium ? "#FFF7ED" : "#ECFDF5" },
            ]}>
          <vector_icons_1.Ionicons name="restaurant-outline" size={18} color={isPremium ? "#F59E0B" : "#16A34A"}/>
        </react_native_1.View>

        <react_native_1.View style={{ flex: 1 }}>
          <react_native_1.View style={styles.rowBetween}>
            <react_native_1.Text numberOfLines={1} style={styles.itemTitle}>
              {item.title}
            </react_native_1.Text>

            <react_native_1.View style={[
                styles.badgeMini,
                { backgroundColor: isPremium ? "#FFF7ED" : "#ECFDF5" },
            ]}>
              <react_native_1.Text style={[
                styles.badgeMiniText,
                { color: isPremium ? "#F59E0B" : "#16A34A" },
            ]}>
                {isPremium ? "".concat(priceValue, " Coins") : "Gratis"}
              </react_native_1.Text>
            </react_native_1.View>
          </react_native_1.View>

          <react_native_1.Text numberOfLines={2} style={styles.itemSubtitle}>
            {item.description}
          </react_native_1.Text>
        </react_native_1.View>
      </react_native_1.View>);
    }
    if (loading) {
        return (<react_native_1.View style={styles.center}>
        <react_native_1.ActivityIndicator size="large" color="#16A34A"/>
      </react_native_1.View>);
    }
    return (<>
      <react_native_1.FlatList data={[]} keyExtractor={function (_, index) { return index.toString(); }} refreshControl={<react_native_1.RefreshControl refreshing={refreshing} onRefresh={refreshDashboard} tintColor="#16A34A"/>} ListHeaderComponent={<react_native_1.View style={styles.container}>
            <react_native_1.View style={styles.heroCard}>
              <react_native_1.View style={styles.blobOne}/>
              <react_native_1.View style={styles.blobTwo}/>

              <react_native_1.View style={styles.topRow}>
                <react_native_1.View style={styles.badge}>
                  <react_native_1.Text style={styles.badgeText}>Admin Only</react_native_1.Text>
                </react_native_1.View>

                <react_native_1.TouchableOpacity style={styles.logoutIconButton} onPress={confirmLogout} activeOpacity={0.9}>
                  <vector_icons_1.Ionicons name="log-out-outline" size={18} color="#111827"/>
                </react_native_1.TouchableOpacity>
              </react_native_1.View>

              <react_native_1.Text style={styles.title}>Dashboard Admin</react_native_1.Text>
              <react_native_1.Text style={styles.subtitle}>
                Pantau user, resep, sama isi aplikasi lu dari sini.
              </react_native_1.Text>
            </react_native_1.View>

            <react_native_1.View style={styles.statsGrid}>
              <react_native_1.View style={styles.statCard}>
                <react_native_1.Text style={styles.statValue}>{totalUsers}</react_native_1.Text>
                <react_native_1.Text style={styles.statLabel}>User</react_native_1.Text>
              </react_native_1.View>

              <react_native_1.View style={styles.statCard}>
                <react_native_1.Text style={styles.statValue}>{totalRecipes}</react_native_1.Text>
                <react_native_1.Text style={styles.statLabel}>Resep</react_native_1.Text>
              </react_native_1.View>

              <react_native_1.View style={styles.statCard}>
                <react_native_1.Text style={[styles.statValue, { color: "#F59E0B" }]}>
                  {premiumRecipes}
                </react_native_1.Text>
                <react_native_1.Text style={styles.statLabel}>Premium</react_native_1.Text>
              </react_native_1.View>

              <react_native_1.View style={styles.statCard}>
                <react_native_1.Text style={[styles.statValue, { color: "#DC2626" }]}>
                  {bannedUsers}
                </react_native_1.Text>
                <react_native_1.Text style={styles.statLabel}>Banned</react_native_1.Text>
              </react_native_1.View>
            </react_native_1.View>

            <react_native_1.View style={styles.quickGrid}>
              <react_native_1.TouchableOpacity style={styles.quickButton} activeOpacity={0.9} onPress={function () { return navigation.navigate("AdminUsers"); }}>
                <vector_icons_1.Ionicons name="people-outline" size={20} color="#111827"/>
                <react_native_1.Text style={styles.quickButtonText}>Kelola User</react_native_1.Text>
              </react_native_1.TouchableOpacity>

              <react_native_1.TouchableOpacity style={styles.quickButton} activeOpacity={0.9} onPress={function () { return navigation.navigate("AdminRecipes"); }}>
                <vector_icons_1.Ionicons name="restaurant-outline" size={20} color="#111827"/>
                <react_native_1.Text style={styles.quickButtonText}>Kelola Resep</react_native_1.Text>
              </react_native_1.TouchableOpacity>
            </react_native_1.View>

            <react_native_1.View style={styles.sectionCard}>
              <react_native_1.View style={styles.sectionHeader}>
                <react_native_1.Text style={styles.sectionTitle}>User Terbaru</react_native_1.Text>
                <react_native_1.TouchableOpacity onPress={function () { return navigation.navigate("AdminUsers"); }}>
                  <react_native_1.Text style={styles.linkText}>Lihat semua</react_native_1.Text>
                </react_native_1.TouchableOpacity>
              </react_native_1.View>

              {users.length > 0 ? (users.map(function (item) { return (<react_native_1.View key={item.id}>{renderUserPreview({ item: item })}</react_native_1.View>); })) : (<react_native_1.Text style={styles.emptyText}>Belum ada user</react_native_1.Text>)}
            </react_native_1.View>

            <react_native_1.View style={styles.sectionCard}>
              <react_native_1.View style={styles.sectionHeader}>
                <react_native_1.Text style={styles.sectionTitle}>Resep Terbaru</react_native_1.Text>
                <react_native_1.TouchableOpacity onPress={function () { return navigation.navigate("AdminRecipes"); }}>
                  <react_native_1.Text style={styles.linkText}>Lihat semua</react_native_1.Text>
                </react_native_1.TouchableOpacity>
              </react_native_1.View>

              {recipes.length > 0 ? (recipes.map(function (item) { return (<react_native_1.View key={item.id}>{renderRecipePreview({ item: item })}</react_native_1.View>); })) : (<react_native_1.Text style={styles.emptyText}>Belum ada resep</react_native_1.Text>)}
            </react_native_1.View>
          </react_native_1.View>} contentContainerStyle={{
            paddingBottom: 32,
            flexGrow: 1,
            backgroundColor: "#F8FAFC",
        }} showsVerticalScrollIndicator={false}/>

      <AppDialog_1.default visible={dialogVisible} title={dialogTitle} message={dialogMessage} onClose={closeDialog} onConfirm={dialogAction || undefined} confirmText={dialogConfirmText} showCancel={dialogShowCancel}/>
    </>);
}
var styles = react_native_1.StyleSheet.create({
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
