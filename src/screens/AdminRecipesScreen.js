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
exports.default = AdminRecipesScreen;
var react_1 = require("react");
var react_native_1 = require("react-native");
var async_storage_1 = require("@react-native-async-storage/async-storage");
var vector_icons_1 = require("@expo/vector-icons");
var native_1 = require("@react-navigation/native");
var supabase_1 = require("../services/supabase");
var AppDialog_1 = require("../components/AppDialog");
function AdminRecipesScreen(_a) {
    var navigation = _a.navigation;
    var _b = (0, react_1.useState)([]), recipes = _b[0], setRecipes = _b[1];
    var _c = (0, react_1.useState)([]), filteredRecipes = _c[0], setFilteredRecipes = _c[1];
    var _d = (0, react_1.useState)(true), loading = _d[0], setLoading = _d[1];
    var _e = (0, react_1.useState)(false), refreshing = _e[0], setRefreshing = _e[1];
    var _f = (0, react_1.useState)(null), deletingId = _f[0], setDeletingId = _f[1];
    var _g = (0, react_1.useState)(""), search = _g[0], setSearch = _g[1];
    var _h = (0, react_1.useState)(false), dialogVisible = _h[0], setDialogVisible = _h[1];
    var _j = (0, react_1.useState)(""), dialogTitle = _j[0], setDialogTitle = _j[1];
    var _k = (0, react_1.useState)(""), dialogMessage = _k[0], setDialogMessage = _k[1];
    var _l = (0, react_1.useState)("Lanjut"), dialogConfirmText = _l[0], setDialogConfirmText = _l[1];
    var _m = (0, react_1.useState)(false), dialogShowCancel = _m[0], setDialogShowCancel = _m[1];
    var _o = (0, react_1.useState)(null), dialogAction = _o[0], setDialogAction = _o[1];
    (0, react_1.useEffect)(function () {
        async_storage_1.default.getItem("app_role").then(function (role) {
            if (role !== "admin") {
                navigation.replace("Main");
            }
        });
    }, []);
    (0, native_1.useFocusEffect)((0, react_1.useCallback)(function () {
        loadRecipes();
    }, []));
    (0, react_1.useEffect)(function () {
        applySearch(search);
    }, [search, recipes]);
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
    function loadRecipes() {
        return __awaiter(this, void 0, void 0, function () {
            var _a, data, error, rows;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        setLoading(true);
                        return [4 /*yield*/, supabase_1.supabase
                                .from("recipes")
                                .select("id, title, description, coin_price")
                                .order("created_at", { ascending: false })];
                    case 1:
                        _a = _b.sent(), data = _a.data, error = _a.error;
                        if (error) {
                            console.log("admin recipes error:", error);
                            setRecipes([]);
                            setFilteredRecipes([]);
                            setLoading(false);
                            return [2 /*return*/];
                        }
                        rows = data || [];
                        setRecipes(rows);
                        setFilteredRecipes(rows);
                        setLoading(false);
                        return [2 /*return*/];
                }
            });
        });
    }
    function refreshRecipes() {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        setRefreshing(true);
                        return [4 /*yield*/, loadRecipes()];
                    case 1:
                        _a.sent();
                        setRefreshing(false);
                        return [2 /*return*/];
                }
            });
        });
    }
    function applySearch(value) {
        var keyword = value.trim().toLowerCase();
        if (!keyword) {
            setFilteredRecipes(recipes);
            return;
        }
        var result = recipes.filter(function (item) {
            var _a, _b;
            var title = ((_a = item.title) === null || _a === void 0 ? void 0 : _a.toLowerCase()) || "";
            var description = ((_b = item.description) === null || _b === void 0 ? void 0 : _b.toLowerCase()) || "";
            var price = String(item.coin_price || 0);
            return (title.includes(keyword) ||
                description.includes(keyword) ||
                price.includes(keyword));
        });
        setFilteredRecipes(result);
    }
    function confirmDelete(recipeId) {
        showConfirm("Hapus Resep", "Yakin mau hapus resep ini?", function () {
            closeDialog();
            deleteRecipe(recipeId);
        }, "Hapus");
    }
    function deleteRecipe(recipeId) {
        return __awaiter(this, void 0, void 0, function () {
            var error;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        setDeletingId(recipeId);
                        return [4 /*yield*/, supabase_1.supabase
                                .from("recipes")
                                .delete()
                                .eq("id", recipeId)];
                    case 1:
                        error = (_a.sent()).error;
                        setDeletingId(null);
                        if (error) {
                            showDialog("Error", "Gagal hapus resep");
                            return [2 /*return*/];
                        }
                        setRecipes(function (prev) { return prev.filter(function (item) { return item.id !== recipeId; }); });
                        setFilteredRecipes(function (prev) { return prev.filter(function (item) { return item.id !== recipeId; }); });
                        return [2 /*return*/];
                }
            });
        });
    }
    function renderItem(_a) {
        var item = _a.item;
        var isPremium = Number(item.coin_price || 0) > 0;
        var isDeleting = deletingId === item.id;
        return (<react_native_1.View style={styles.card}>
        <react_native_1.View style={styles.rowTop}>
          <react_native_1.View style={[
                styles.iconWrap,
                { backgroundColor: isPremium ? "#FFF7ED" : "#ECFDF5" },
            ]}>
            <vector_icons_1.Ionicons name="restaurant-outline" size={18} color={isPremium ? "#F59E0B" : "#16A34A"}/>
          </react_native_1.View>

          <react_native_1.View style={{ flex: 1 }}>
            <react_native_1.View style={styles.rowBetween}>
              <react_native_1.Text numberOfLines={1} style={styles.title}>
                {item.title}
              </react_native_1.Text>

              <react_native_1.View style={[
                styles.badge,
                { backgroundColor: isPremium ? "#FFF7ED" : "#ECFDF5" },
            ]}>
                <react_native_1.Text style={[
                styles.badgeText,
                { color: isPremium ? "#F59E0B" : "#16A34A" },
            ]}>
                  {isPremium ? "".concat(item.coin_price, " Coins") : "Gratis"}
                </react_native_1.Text>
              </react_native_1.View>
            </react_native_1.View>

            <react_native_1.Text numberOfLines={2} style={styles.desc}>
              {item.description}
            </react_native_1.Text>
          </react_native_1.View>
        </react_native_1.View>

        <react_native_1.View style={styles.actionRow}>
          <react_native_1.TouchableOpacity style={styles.detailButton} onPress={function () {
                return navigation.navigate("RecipeDetail", { recipeId: item.id });
            }}>
            <react_native_1.Text style={styles.detailButtonText}>Lihat</react_native_1.Text>
          </react_native_1.TouchableOpacity>

          <react_native_1.TouchableOpacity style={[styles.deleteButton, isDeleting && { opacity: 0.7 }]} onPress={function () { return confirmDelete(item.id); }} disabled={isDeleting}>
            <react_native_1.Text style={styles.deleteButtonText}>
              {isDeleting ? "..." : "Hapus"}
            </react_native_1.Text>
          </react_native_1.TouchableOpacity>
        </react_native_1.View>
      </react_native_1.View>);
    }
    if (loading) {
        return (<react_native_1.View style={styles.center}>
        <react_native_1.ActivityIndicator size="large" color="#16A34A"/>
      </react_native_1.View>);
    }
    return (<>
      <react_native_1.FlatList data={filteredRecipes} keyExtractor={function (item) { return item.id; }} renderItem={renderItem} refreshControl={<react_native_1.RefreshControl refreshing={refreshing} onRefresh={refreshRecipes} tintColor="#16A34A"/>} ListHeaderComponent={<react_native_1.View style={styles.headerWrap}>
            <react_native_1.View style={styles.searchWrap}>
              <vector_icons_1.Ionicons name="search-outline" size={18} color="#6B7280"/>
              <react_native_1.TextInput placeholder="Cari resep atau harga coin" placeholderTextColor="#9CA3AF" value={search} onChangeText={setSearch} style={styles.searchInput}/>
              {search ? (<react_native_1.TouchableOpacity onPress={function () { return setSearch(""); }}>
                  <vector_icons_1.Ionicons name="close-circle" size={18} color="#9CA3AF"/>
                </react_native_1.TouchableOpacity>) : null}
            </react_native_1.View>

            <react_native_1.Text style={styles.resultText}>
              {filteredRecipes.length} resep ketemu
            </react_native_1.Text>
          </react_native_1.View>} contentContainerStyle={{
            padding: 16,
            paddingBottom: 30,
            flexGrow: filteredRecipes.length === 0 ? 1 : 0,
            backgroundColor: "#F8FAFC",
        }} ListEmptyComponent={<react_native_1.View style={styles.center}>
            <vector_icons_1.Ionicons name="restaurant-outline" size={36} color="#9CA3AF"/>
            <react_native_1.Text style={styles.emptyText}>Resep gak ketemu</react_native_1.Text>
          </react_native_1.View>} showsVerticalScrollIndicator={false}/>

      <AppDialog_1.default visible={dialogVisible} title={dialogTitle} message={dialogMessage} onClose={closeDialog} onConfirm={dialogAction || undefined} confirmText={dialogConfirmText} showCancel={dialogShowCancel}/>
    </>);
}
var styles = react_native_1.StyleSheet.create({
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
    rowTop: {
        flexDirection: "row",
        gap: 12,
        marginBottom: 12,
    },
    iconWrap: {
        width: 44,
        height: 44,
        borderRadius: 22,
        alignItems: "center",
        justifyContent: "center",
    },
    rowBetween: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        gap: 8,
        marginBottom: 4,
    },
    title: {
        flex: 1,
        fontSize: 16,
        fontWeight: "800",
        color: "#111827",
    },
    desc: {
        color: "#6B7280",
        lineHeight: 20,
    },
    badge: {
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 999,
    },
    badgeText: {
        fontSize: 11,
        fontWeight: "800",
    },
    actionRow: {
        flexDirection: "row",
        gap: 10,
    },
    detailButton: {
        flex: 1,
        backgroundColor: "#111827",
        paddingVertical: 13,
        borderRadius: 14,
        alignItems: "center",
    },
    detailButtonText: {
        color: "#fff",
        fontWeight: "800",
    },
    deleteButton: {
        flex: 1,
        backgroundColor: "#DC2626",
        paddingVertical: 13,
        borderRadius: 14,
        alignItems: "center",
    },
    deleteButtonText: {
        color: "#fff",
        fontWeight: "800",
    },
    emptyText: {
        marginTop: 10,
        color: "#6B7280",
    },
});
