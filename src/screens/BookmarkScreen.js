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
exports.default = BookmarkScreen;
var react_1 = require("react");
var react_native_1 = require("react-native");
var native_1 = require("@react-navigation/native");
var supabase_1 = require("../services/supabase");
var AppDialog_1 = require("../components/AppDialog");
function BookmarkScreen(_a) {
    var navigation = _a.navigation;
    var _b = (0, react_1.useState)([]), recipes = _b[0], setRecipes = _b[1];
    var _c = (0, react_1.useState)(true), loading = _c[0], setLoading = _c[1];
    var _d = (0, react_1.useState)(null), removingId = _d[0], setRemovingId = _d[1];
    var _e = (0, react_1.useState)(false), dialogVisible = _e[0], setDialogVisible = _e[1];
    var _f = (0, react_1.useState)(""), dialogTitle = _f[0], setDialogTitle = _f[1];
    var _g = (0, react_1.useState)(""), dialogMessage = _g[0], setDialogMessage = _g[1];
    var _h = (0, react_1.useState)("Lanjut"), dialogConfirmText = _h[0], setDialogConfirmText = _h[1];
    var _j = (0, react_1.useState)(false), dialogShowCancel = _j[0], setDialogShowCancel = _j[1];
    var _k = (0, react_1.useState)(null), dialogAction = _k[0], setDialogAction = _k[1];
    (0, native_1.useFocusEffect)((0, react_1.useCallback)(function () {
        loadBookmarks();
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
    function loadBookmarks() {
        return __awaiter(this, void 0, void 0, function () {
            var user, _a, data, error, recipeList, formattedRecipes;
            var _this = this;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        setLoading(true);
                        return [4 /*yield*/, supabase_1.supabase.auth.getUser()];
                    case 1:
                        user = (_b.sent()).data.user;
                        if (!user) {
                            setRecipes([]);
                            setLoading(false);
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, supabase_1.supabase
                                .from("bookmarks")
                                .select("\n        id,\n        recipe_id,\n        recipes (\n          id,\n          title,\n          description,\n          image_url,\n          price,\n          coin_price\n        )\n      ")
                                .eq("user_id", user.id)
                                .order("created_at", { ascending: false })];
                    case 2:
                        _a = _b.sent(), data = _a.data, error = _a.error;
                        if (error) {
                            console.log("bookmark error:", error);
                            setRecipes([]);
                            setLoading(false);
                            return [2 /*return*/];
                        }
                        recipeList = (data || [])
                            .map(function (item) {
                            var _a;
                            var recipe = Array.isArray(item.recipes)
                                ? (_a = item.recipes[0]) !== null && _a !== void 0 ? _a : null
                                : item.recipes;
                            return recipe;
                        })
                            .filter(Boolean);
                        return [4 /*yield*/, Promise.all(recipeList.map(function (item) { return __awaiter(_this, void 0, void 0, function () {
                                var _a, ratingRows, ratingError, rows, ratingCount, avgRating;
                                return __generator(this, function (_b) {
                                    switch (_b.label) {
                                        case 0: return [4 /*yield*/, supabase_1.supabase
                                                .from("ratings")
                                                .select("rating")
                                                .eq("recipe_id", item.id)];
                                        case 1:
                                            _a = _b.sent(), ratingRows = _a.data, ratingError = _a.error;
                                            if (ratingError) {
                                                console.log("rating error:", ratingError);
                                            }
                                            rows = ratingRows || [];
                                            ratingCount = rows.length;
                                            avgRating = ratingCount > 0
                                                ? rows.reduce(function (sum, row) { return sum + Number(row.rating || 0); }, 0) /
                                                    ratingCount
                                                : 0;
                                            return [2 /*return*/, {
                                                    id: item.id,
                                                    title: item.title,
                                                    description: item.description,
                                                    image_url: item.image_url,
                                                    price: Number(item.price || 0),
                                                    coin_price: Number(item.coin_price || 0),
                                                    avgRating: Number(avgRating.toFixed(1)),
                                                    ratingCount: ratingCount,
                                                }];
                                    }
                                });
                            }); }))];
                    case 3:
                        formattedRecipes = _b.sent();
                        setRecipes(formattedRecipes);
                        setLoading(false);
                        return [2 /*return*/];
                }
            });
        });
    }
    function removeBookmark(recipeId) {
        return __awaiter(this, void 0, void 0, function () {
            var user, error, error_1;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 3, , 4]);
                        setRemovingId(recipeId);
                        return [4 /*yield*/, supabase_1.supabase.auth.getUser()];
                    case 1:
                        user = (_a.sent()).data.user;
                        if (!user) {
                            setRemovingId(null);
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, supabase_1.supabase
                                .from("bookmarks")
                                .delete()
                                .eq("user_id", user.id)
                                .eq("recipe_id", recipeId)];
                    case 2:
                        error = (_a.sent()).error;
                        setRemovingId(null);
                        if (error) {
                            console.log("remove bookmark error:", error);
                            showDialog("Error", "Gagal hapus bookmark");
                            return [2 /*return*/];
                        }
                        setRecipes(function (prev) { return prev.filter(function (item) { return item.id !== recipeId; }); });
                        return [3 /*break*/, 4];
                    case 3:
                        error_1 = _a.sent();
                        console.log("remove bookmark catch:", error_1);
                        setRemovingId(null);
                        showDialog("Error", "Terjadi error");
                        return [3 /*break*/, 4];
                    case 4: return [2 /*return*/];
                }
            });
        });
    }
    function confirmRemove(recipeId) {
        showConfirm("Hapus Bookmark", "Yakin mau hapus bookmark ini?", function () {
            closeDialog();
            removeBookmark(recipeId);
        }, "Hapus");
    }
    function renderItem(_a) {
        var item = _a.item;
        var isRemoving = removingId === item.id;
        var priceValue = Number(item.coin_price || item.price || 0);
        return (<react_native_1.View style={styles.card}>
        <react_native_1.TouchableOpacity activeOpacity={0.8} onPress={function () {
                return navigation.navigate("RecipeDetail", { recipeId: item.id });
            }}>
          {item.image_url ? (<react_native_1.Image source={{ uri: item.image_url }} style={styles.image}/>) : (<react_native_1.View style={[styles.image, styles.imagePlaceholder]}>
              <react_native_1.Text style={styles.imagePlaceholderText}>No Image</react_native_1.Text>
            </react_native_1.View>)}

          <react_native_1.View style={styles.content}>
            <react_native_1.Text style={styles.title}>{item.title}</react_native_1.Text>

            <react_native_1.Text numberOfLines={2} style={styles.desc}>
              {item.description}
            </react_native_1.Text>

            <react_native_1.View style={styles.metaRow}>
              <react_native_1.Text style={styles.metaText}>
                ⭐ {item.avgRating} ({item.ratingCount})
              </react_native_1.Text>

              <react_native_1.Text style={styles.price}>
                {priceValue > 0 ? "".concat(priceValue, " Coins") : "Gratis"}
              </react_native_1.Text>
            </react_native_1.View>
          </react_native_1.View>
        </react_native_1.TouchableOpacity>

        <react_native_1.View style={styles.actionRow}>
          <react_native_1.TouchableOpacity style={styles.detailButton} onPress={function () {
                return navigation.navigate("RecipeDetail", { recipeId: item.id });
            }}>
            <react_native_1.Text style={styles.buttonText}>Lihat</react_native_1.Text>
          </react_native_1.TouchableOpacity>

          <react_native_1.TouchableOpacity style={[styles.removeButton, isRemoving && { opacity: 0.7 }]} onPress={function () { return confirmRemove(item.id); }} disabled={isRemoving}>
            <react_native_1.Text style={styles.buttonText}>
              {isRemoving ? "..." : "Hapus"}
            </react_native_1.Text>
          </react_native_1.TouchableOpacity>
        </react_native_1.View>
      </react_native_1.View>);
    }
    if (loading) {
        return (<react_native_1.View style={styles.center}>
        <react_native_1.ActivityIndicator size="large"/>
      </react_native_1.View>);
    }
    return (<>
      <react_native_1.View style={styles.container}>
        <react_native_1.FlatList data={recipes} keyExtractor={function (item) { return item.id; }} renderItem={renderItem} contentContainerStyle={{
            paddingVertical: 8,
            paddingBottom: 24,
            flexGrow: recipes.length === 0 ? 1 : 0,
        }} ListEmptyComponent={<react_native_1.View style={styles.center}>
              <react_native_1.Text>Belum ada bookmark</react_native_1.Text>
            </react_native_1.View>} showsVerticalScrollIndicator={false} onRefresh={loadBookmarks} refreshing={loading}/>
      </react_native_1.View>

      <AppDialog_1.default visible={dialogVisible} title={dialogTitle} message={dialogMessage} onClose={closeDialog} onConfirm={dialogAction || undefined} confirmText={dialogConfirmText} showCancel={dialogShowCancel}/>
    </>);
}
var styles = react_native_1.StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#f5f5f5",
    },
    center: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
    },
    card: {
        backgroundColor: "#fff",
        marginHorizontal: 12,
        marginVertical: 8,
        borderRadius: 14,
        overflow: "hidden",
        elevation: 2,
    },
    image: {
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
    content: {
        padding: 12,
    },
    title: {
        fontSize: 18,
        fontWeight: "700",
        color: "#111",
    },
    desc: {
        marginTop: 6,
        color: "#666",
        lineHeight: 20,
    },
    metaRow: {
        flexDirection: "row",
        alignItems: "center",
        marginTop: 10,
    },
    metaText: {
        color: "#444",
        fontSize: 13,
    },
    price: {
        marginLeft: "auto",
        color: "#16a34a",
        fontWeight: "700",
        fontSize: 13,
    },
    actionRow: {
        flexDirection: "row",
        gap: 8,
        paddingHorizontal: 12,
        paddingBottom: 12,
    },
    detailButton: {
        flex: 1,
        backgroundColor: "#374151",
        paddingVertical: 10,
        borderRadius: 10,
        alignItems: "center",
    },
    removeButton: {
        flex: 1,
        backgroundColor: "#dc2626",
        paddingVertical: 10,
        borderRadius: 10,
        alignItems: "center",
    },
    buttonText: {
        color: "#fff",
        fontWeight: "700",
    },
});
