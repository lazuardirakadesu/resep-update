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
exports.default = ProfileScreen;
var react_1 = require("react");
var react_native_1 = require("react-native");
var native_1 = require("@react-navigation/native");
var supabase_1 = require("../services/supabase");
var vector_icons_1 = require("@expo/vector-icons");
var AppDialog_1 = require("../components/AppDialog");
var authLogout_1 = require("../services/authLogout");
var navigationService_1 = require("../services/navigationService");
function ProfileScreen(_a) {
    var _b, _c, _d;
    var navigation = _a.navigation;
    var _e = (0, react_1.useState)(null), profile = _e[0], setProfile = _e[1];
    var _f = (0, react_1.useState)([]), recipes = _f[0], setRecipes = _f[1];
    var _g = (0, react_1.useState)(true), loading = _g[0], setLoading = _g[1];
    var _h = (0, react_1.useState)(false), isLoggingOut = _h[0], setIsLoggingOut = _h[1];
    var _j = (0, react_1.useState)(null), deletingId = _j[0], setDeletingId = _j[1];
    var _k = (0, react_1.useState)(0), totalRecipes = _k[0], setTotalRecipes = _k[1];
    var _l = (0, react_1.useState)(0), totalBookmarks = _l[0], setTotalBookmarks = _l[1];
    var _m = (0, react_1.useState)(0), totalPurchases = _m[0], setTotalPurchases = _m[1];
    var _o = (0, react_1.useState)(false), dialogVisible = _o[0], setDialogVisible = _o[1];
    var _p = (0, react_1.useState)(""), dialogTitle = _p[0], setDialogTitle = _p[1];
    var _q = (0, react_1.useState)(""), dialogMessage = _q[0], setDialogMessage = _q[1];
    var _r = (0, react_1.useState)("Lanjut"), dialogConfirmText = _r[0], setDialogConfirmText = _r[1];
    var _s = (0, react_1.useState)(false), dialogShowCancel = _s[0], setDialogShowCancel = _s[1];
    var _t = (0, react_1.useState)(null), dialogAction = _t[0], setDialogAction = _t[1];
    (0, native_1.useFocusEffect)((0, react_1.useCallback)(function () {
        loadProfileData();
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
    function loadProfileData() {
        return __awaiter(this, void 0, void 0, function () {
            var _a, user, userError, _b, profileData, profileError, _c, recipeData, recipeError, myRecipes, recipeIds, _d, _e, bookmarkCount, bookmarkError, _f, purchaseCount, purchaseError;
            return __generator(this, function (_g) {
                switch (_g.label) {
                    case 0:
                        setLoading(true);
                        return [4 /*yield*/, supabase_1.supabase.auth.getUser()];
                    case 1:
                        _a = _g.sent(), user = _a.data.user, userError = _a.error;
                        if (userError || !user) {
                            setLoading(false);
                            navigation.replace("Login");
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, supabase_1.supabase
                                .from("profiles")
                                .select("id, username, email, avatar_url, bio")
                                .eq("id", user.id)
                                .single()];
                    case 2:
                        _b = _g.sent(), profileData = _b.data, profileError = _b.error;
                        if (profileError) {
                            console.log("profile error:", profileError);
                        }
                        else {
                            setProfile(profileData);
                        }
                        return [4 /*yield*/, supabase_1.supabase
                                .from("recipes")
                                .select("id, title, description, image_url, price, coin_price")
                                .eq("user_id", user.id)
                                .order("created_at", { ascending: false })];
                    case 3:
                        _c = _g.sent(), recipeData = _c.data, recipeError = _c.error;
                        if (recipeError) {
                            console.log("recipe error:", recipeError);
                            setRecipes([]);
                            setTotalRecipes(0);
                            setTotalBookmarks(0);
                            setTotalPurchases(0);
                            setLoading(false);
                            return [2 /*return*/];
                        }
                        myRecipes = recipeData || [];
                        setRecipes(myRecipes);
                        setTotalRecipes(myRecipes.length);
                        if (myRecipes.length === 0) {
                            setTotalBookmarks(0);
                            setTotalPurchases(0);
                            setLoading(false);
                            return [2 /*return*/];
                        }
                        recipeIds = myRecipes.map(function (item) { return item.id; });
                        return [4 /*yield*/, Promise.all([
                                supabase_1.supabase
                                    .from("bookmarks")
                                    .select("*", { count: "exact", head: true })
                                    .in("recipe_id", recipeIds),
                                supabase_1.supabase
                                    .from("purchases")
                                    .select("*", { count: "exact", head: true })
                                    .in("recipe_id", recipeIds),
                            ])];
                    case 4:
                        _d = _g.sent(), _e = _d[0], bookmarkCount = _e.count, bookmarkError = _e.error, _f = _d[1], purchaseCount = _f.count, purchaseError = _f.error;
                        if (bookmarkError)
                            console.log("bookmark count error:", bookmarkError);
                        if (purchaseError)
                            console.log("purchase count error:", purchaseError);
                        setTotalBookmarks(bookmarkCount || 0);
                        setTotalPurchases(purchaseCount || 0);
                        setLoading(false);
                        return [2 /*return*/];
                }
            });
        });
    }
    function confirmDeleteRecipe(recipeId) {
        showConfirm("Hapus Resep", "Yakin mau hapus resep ini?", function () {
            closeDialog();
            deleteRecipe(recipeId);
        }, "Hapus");
    }
    function deleteRecipe(recipeId) {
        return __awaiter(this, void 0, void 0, function () {
            var _a, user, userError, deleteError, error_1;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        _b.trys.push([0, 3, , 4]);
                        setDeletingId(recipeId);
                        return [4 /*yield*/, supabase_1.supabase.auth.getUser()];
                    case 1:
                        _a = _b.sent(), user = _a.data.user, userError = _a.error;
                        if (userError || !user) {
                            setDeletingId(null);
                            showDialog("Error", "User belum login");
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, supabase_1.supabase
                                .from("recipes")
                                .delete()
                                .eq("id", recipeId)
                                .eq("user_id", user.id)];
                    case 2:
                        deleteError = (_b.sent()).error;
                        setDeletingId(null);
                        if (deleteError) {
                            showDialog("Error", deleteError.message);
                            return [2 /*return*/];
                        }
                        showDialog("Sukses", "Resep berhasil dihapus");
                        loadProfileData();
                        return [3 /*break*/, 4];
                    case 3:
                        error_1 = _b.sent();
                        console.log("DELETE CATCH:", error_1);
                        setDeletingId(null);
                        showDialog("Error", "Gagal hapus resep");
                        return [3 /*break*/, 4];
                    case 4: return [2 /*return*/];
                }
            });
        });
    }
    function handleLogout() {
        return __awaiter(this, void 0, void 0, function () {
            var error_2;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        setIsLoggingOut(true);
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 3, 4, 5]);
                        return [4 /*yield*/, (0, authLogout_1.logoutAndRedirect)()];
                    case 2:
                        _a.sent();
                        (0, navigationService_1.resetToLogin)();
                        return [3 /*break*/, 5];
                    case 3:
                        error_2 = _a.sent();
                        console.error(error_2);
                        return [3 /*break*/, 5];
                    case 4:
                        setTimeout(function () { return setIsLoggingOut(false); }, 1000);
                        return [7 /*endfinally*/];
                    case 5: return [2 /*return*/];
                }
            });
        });
    }
    function renderRecipeItem(_a) {
        var item = _a.item;
        var isDeleting = deletingId === item.id;
        var priceValue = Number(item.coin_price || item.price || 0);
        var isPremium = priceValue > 0;
        return (<react_native_1.View style={styles.recipeCard}>
        <react_native_1.TouchableOpacity activeOpacity={0.85} onPress={function () {
                return navigation.navigate("RecipeDetail", { recipeId: item.id });
            }}>
          {item.image_url ? (<react_native_1.Image source={{ uri: item.image_url }} style={styles.recipeImage}/>) : (<react_native_1.View style={[styles.recipeImage, styles.imagePlaceholder]}>
              <react_native_1.Text style={styles.imagePlaceholderText}>No Image</react_native_1.Text>
            </react_native_1.View>)}

          <react_native_1.View style={styles.recipeContent}>
            <react_native_1.Text style={styles.recipeTitle}>{item.title}</react_native_1.Text>

            <react_native_1.Text numberOfLines={2} style={styles.recipeDesc}>
              {item.description}
            </react_native_1.Text>

            <react_native_1.View style={{ flexDirection: "row", marginTop: 10 }}>
              <react_native_1.View style={{
                backgroundColor: isPremium ? "#FFF7ED" : "#ECFDF5",
                paddingHorizontal: 10,
                paddingVertical: 5,
                borderRadius: 999,
                alignSelf: "flex-start",
            }}>
                <react_native_1.Text style={{
                fontSize: 12,
                fontWeight: "700",
                color: isPremium ? "#F59E0B" : "#16A34A",
            }}>
                  {isPremium ? "".concat(priceValue, " Coins") : "Gratis"}
                </react_native_1.Text>
              </react_native_1.View>
            </react_native_1.View>
          </react_native_1.View>
        </react_native_1.TouchableOpacity>

        <react_native_1.View style={styles.recipeActionRow}>
          <react_native_1.TouchableOpacity style={styles.detailButton} onPress={function () {
                return navigation.navigate("RecipeDetail", { recipeId: item.id });
            }}>
            <react_native_1.Text style={styles.detailButtonText}>Lihat</react_native_1.Text>
          </react_native_1.TouchableOpacity>

          <react_native_1.TouchableOpacity style={styles.editRecipeButton} onPress={function () {
                return navigation.navigate("EditRecipe", { recipeId: item.id });
            }}>
            <react_native_1.Text style={styles.editRecipeButtonText}>Edit</react_native_1.Text>
          </react_native_1.TouchableOpacity>

          <react_native_1.TouchableOpacity style={[styles.deleteRecipeButton, isDeleting && { opacity: 0.75 }]} onPress={function () { return confirmDeleteRecipe(item.id); }} disabled={isDeleting}>
            <react_native_1.Text style={styles.deleteRecipeButtonText}>
              {isDeleting ? "Menghapus..." : "Hapus"}
            </react_native_1.Text>
          </react_native_1.TouchableOpacity>
        </react_native_1.View>
      </react_native_1.View>);
    }
    if (loading && !isLoggingOut) {
        return (<react_native_1.View style={styles.center}>
        <react_native_1.ActivityIndicator size="large"/>
      </react_native_1.View>);
    }
    var username = (_b = profile === null || profile === void 0 ? void 0 : profile.username) !== null && _b !== void 0 ? _b : "User";
    var email = (_c = profile === null || profile === void 0 ? void 0 : profile.email) !== null && _c !== void 0 ? _c : "-";
    var bio = (_d = profile === null || profile === void 0 ? void 0 : profile.bio) !== null && _d !== void 0 ? _d : "";
    var avatar = profile === null || profile === void 0 ? void 0 : profile.avatar_url;
    return (<>
      <react_native_1.View style={{ flex: 1, backgroundColor: "#f5f5f5" }}>
        <react_native_1.FlatList data={recipes} keyExtractor={function (item) { return item.id; }} renderItem={renderRecipeItem} ListHeaderComponent={<react_native_1.View style={styles.container}>
              <react_native_1.View style={styles.header}>
                {avatar ? (<react_native_1.Image source={{ uri: avatar }} style={styles.avatar}/>) : (<react_native_1.View style={styles.avatarPlaceholder}>
                    <react_native_1.Text style={styles.avatarText}>
                      {username.charAt(0).toUpperCase()}
                    </react_native_1.Text>
                  </react_native_1.View>)}

                <react_native_1.Text style={styles.username}>{username}</react_native_1.Text>
                <react_native_1.Text style={styles.email}>{email}</react_native_1.Text>

                {bio ? <react_native_1.Text style={styles.bio}>{bio}</react_native_1.Text> : null}

                <react_native_1.TouchableOpacity style={styles.editButton} onPress={function () { return navigation.navigate("EditProfile"); }} activeOpacity={0.9}>
                  <react_native_1.Text style={styles.editButtonText}>Edit Profile</react_native_1.Text>
                </react_native_1.TouchableOpacity>
              </react_native_1.View>

              <react_native_1.View style={styles.statsRow}>
                <react_native_1.View style={styles.statCard}>
                  <react_native_1.Text style={styles.statNumber}>{totalRecipes}</react_native_1.Text>
                  <react_native_1.Text style={styles.statLabel}>Resep</react_native_1.Text>
                </react_native_1.View>

                <react_native_1.View style={styles.statCard}>
                  <react_native_1.Text style={styles.statNumber}>{totalBookmarks}</react_native_1.Text>
                  <react_native_1.Text style={styles.statLabel}>Bookmark</react_native_1.Text>
                </react_native_1.View>

                <react_native_1.View style={styles.statCard}>
                  <react_native_1.Text style={styles.statNumber}>{totalPurchases}</react_native_1.Text>
                  <react_native_1.Text style={styles.statLabel}>Terjual</react_native_1.Text>
                </react_native_1.View>
              </react_native_1.View>

              <react_native_1.Text style={styles.sectionTitle}>Resep Buatan Kamu</react_native_1.Text>
            </react_native_1.View>} ListEmptyComponent={<react_native_1.View style={styles.emptyWrap}>
              <react_native_1.Text style={styles.emptyText}>Kamu belum bikin resep</react_native_1.Text>
            </react_native_1.View>} ListFooterComponent={<react_native_1.TouchableOpacity style={[
                styles.logoutButton,
                isLoggingOut && styles.logoutButtonDisabled,
            ]} onPress={handleLogout} disabled={isLoggingOut || loading}>
              <react_native_1.Text style={styles.logoutText}>
                {isLoggingOut ? "Logging out..." : "Logout"}
              </react_native_1.Text>
            </react_native_1.TouchableOpacity>} contentContainerStyle={{
            paddingBottom: 130,
            backgroundColor: "#f5f5f5",
            flexGrow: 1,
        }} showsVerticalScrollIndicator={false} onRefresh={loadProfileData} refreshing={loading}/>

        <react_native_1.TouchableOpacity style={styles.fab} onPress={function () { return navigation.navigate("CreateRecipe"); }} activeOpacity={0.9}>
          <vector_icons_1.Ionicons name="add" size={30} color="#fff"/>
        </react_native_1.TouchableOpacity>
      </react_native_1.View>

      <AppDialog_1.default visible={dialogVisible} title={dialogTitle} message={dialogMessage} onClose={closeDialog} onConfirm={dialogAction || undefined} confirmText={dialogConfirmText} showCancel={dialogShowCancel}/>
    </>);
}
var styles = react_native_1.StyleSheet.create({
    center: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#f5f5f5",
    },
    container: {
        padding: 16,
        paddingBottom: 8,
    },
    header: {
        backgroundColor: "#fff",
        borderRadius: 18,
        padding: 22,
        alignItems: "center",
        marginBottom: 16,
        elevation: 2,
    },
    avatar: {
        width: 84,
        height: 84,
        borderRadius: 42,
        marginBottom: 12,
    },
    avatarPlaceholder: {
        width: 84,
        height: 84,
        borderRadius: 42,
        backgroundColor: "#bbb",
        alignItems: "center",
        justifyContent: "center",
        marginBottom: 12,
    },
    avatarText: {
        color: "#fff",
        fontSize: 28,
        fontWeight: "700",
    },
    username: {
        fontSize: 22,
        fontWeight: "700",
        color: "#111",
        marginBottom: 4,
    },
    email: {
        fontSize: 14,
        color: "#666",
    },
    bio: {
        fontSize: 14,
        color: "#444",
        marginTop: 10,
        textAlign: "center",
        lineHeight: 20,
    },
    editButton: {
        marginTop: 14,
        backgroundColor: "#2563eb",
        paddingVertical: 10,
        paddingHorizontal: 18,
        borderRadius: 10,
    },
    editButtonText: {
        color: "#fff",
        fontWeight: "700",
    },
    statsRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginBottom: 20,
    },
    statCard: {
        flex: 1,
        backgroundColor: "#fff",
        paddingVertical: 16,
        marginHorizontal: 4,
        borderRadius: 14,
        alignItems: "center",
        elevation: 2,
    },
    statNumber: {
        fontSize: 20,
        fontWeight: "700",
        color: "#111",
    },
    statLabel: {
        marginTop: 4,
        color: "#666",
        fontSize: 13,
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: "700",
        color: "#111",
        marginBottom: 12,
    },
    recipeCard: {
        backgroundColor: "#fff",
        borderRadius: 16,
        overflow: "hidden",
        marginHorizontal: 16,
        marginBottom: 14,
        elevation: 2,
    },
    recipeImage: {
        width: "100%",
        height: 180,
    },
    imagePlaceholder: {
        backgroundColor: "#ddd",
        alignItems: "center",
        justifyContent: "center",
    },
    imagePlaceholderText: {
        color: "#666",
    },
    recipeContent: {
        paddingHorizontal: 14,
        paddingTop: 14,
        paddingBottom: 10,
    },
    recipeTitle: {
        fontSize: 20,
        fontWeight: "700",
        color: "#111",
    },
    recipeDesc: {
        marginTop: 6,
        color: "#666",
        lineHeight: 20,
        fontSize: 14,
    },
    recipeActionRow: {
        flexDirection: "row",
        paddingHorizontal: 12,
        paddingBottom: 14,
        gap: 8,
    },
    detailButton: {
        flex: 1,
        backgroundColor: "#374151",
        paddingVertical: 11,
        borderRadius: 12,
        alignItems: "center",
    },
    detailButtonText: {
        color: "#fff",
        fontWeight: "700",
    },
    editRecipeButton: {
        flex: 1,
        backgroundColor: "#f59e0b",
        paddingVertical: 11,
        borderRadius: 12,
        alignItems: "center",
    },
    editRecipeButtonText: {
        color: "#fff",
        fontWeight: "700",
    },
    deleteRecipeButton: {
        flex: 1,
        backgroundColor: "#dc2626",
        paddingVertical: 11,
        borderRadius: 12,
        alignItems: "center",
    },
    deleteRecipeButtonText: {
        color: "#fff",
        fontWeight: "700",
        fontSize: 13,
    },
    emptyWrap: {
        paddingHorizontal: 16,
        paddingTop: 12,
    },
    emptyText: {
        textAlign: "center",
        color: "#666",
    },
    logoutButton: {
        backgroundColor: "#dc2626",
        marginHorizontal: 16,
        marginTop: 8,
        marginBottom: 6,
        borderRadius: 14,
        paddingVertical: 14,
        alignItems: "center",
    },
    logoutButtonDisabled: {
        backgroundColor: "#9f1239",
        opacity: 0.7,
    },
    logoutText: {
        color: "#fff",
        fontWeight: "700",
    },
    fab: {
        position: "absolute",
        right: 20,
        bottom: 95,
        width: 62,
        height: 62,
        borderRadius: 31,
        backgroundColor: "#16a34a",
        alignItems: "center",
        justifyContent: "center",
        elevation: 10,
        borderWidth: 3,
        borderColor: "#fff",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.22,
        shadowRadius: 12,
    },
});
