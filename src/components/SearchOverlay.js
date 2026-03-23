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
var __spreadArray = (this && this.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = SearchOverlay;
var react_1 = require("react");
var react_native_1 = require("react-native");
var vector_icons_1 = require("@expo/vector-icons");
var async_storage_1 = require("@react-native-async-storage/async-storage");
var supabase_1 = require("../services/supabase");
var HISTORY_KEY = "recipe_search_history";
function SearchOverlay(_a) {
    var navigation = _a.navigation, onClose = _a.onClose;
    var _b = (0, react_1.useState)(""), query = _b[0], setQuery = _b[1];
    var _c = (0, react_1.useState)([]), results = _c[0], setResults = _c[1];
    var _d = (0, react_1.useState)([]), recommended = _d[0], setRecommended = _d[1];
    var _e = (0, react_1.useState)([]), history = _e[0], setHistory = _e[1];
    var _f = (0, react_1.useState)(false), loading = _f[0], setLoading = _f[1];
    var _g = (0, react_1.useState)("all"), priceFilter = _g[0], setPriceFilter = _g[1];
    var _h = (0, react_1.useState)("all"), ingredientFilter = _h[0], setIngredientFilter = _h[1];
    var _j = (0, react_1.useState)("newest"), sortFilter = _j[0], setSortFilter = _j[1];
    (0, react_1.useEffect)(function () {
        loadHistory();
    }, []);
    (0, react_1.useEffect)(function () {
        if (query.trim()) {
            var t_1 = setTimeout(function () {
                searchRecipes(query.trim());
            }, 300);
            return function () { return clearTimeout(t_1); };
        }
        else {
            loadRecommended();
        }
    }, [query, priceFilter, ingredientFilter, sortFilter]);
    function loadHistory() {
        return __awaiter(this, void 0, void 0, function () {
            var raw, error_1;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 2, , 3]);
                        return [4 /*yield*/, async_storage_1.default.getItem(HISTORY_KEY)];
                    case 1:
                        raw = _a.sent();
                        if (raw) {
                            setHistory(JSON.parse(raw));
                        }
                        return [3 /*break*/, 3];
                    case 2:
                        error_1 = _a.sent();
                        console.log("history load error:", error_1);
                        return [3 /*break*/, 3];
                    case 3: return [2 /*return*/];
                }
            });
        });
    }
    function saveHistory(value) {
        return __awaiter(this, void 0, void 0, function () {
            var cleaned_1, updated, error_2;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 2, , 3]);
                        cleaned_1 = value.trim();
                        if (!cleaned_1)
                            return [2 /*return*/];
                        updated = __spreadArray([cleaned_1], history.filter(function (item) { return item !== cleaned_1; }), true).slice(0, 6);
                        setHistory(updated);
                        return [4 /*yield*/, async_storage_1.default.setItem(HISTORY_KEY, JSON.stringify(updated))];
                    case 1:
                        _a.sent();
                        return [3 /*break*/, 3];
                    case 2:
                        error_2 = _a.sent();
                        console.log("history save error:", error_2);
                        return [3 /*break*/, 3];
                    case 3: return [2 /*return*/];
                }
            });
        });
    }
    function clearHistory() {
        return __awaiter(this, void 0, void 0, function () {
            var error_3;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 2, , 3]);
                        return [4 /*yield*/, async_storage_1.default.removeItem(HISTORY_KEY)];
                    case 1:
                        _a.sent();
                        setHistory([]);
                        return [3 /*break*/, 3];
                    case 2:
                        error_3 = _a.sent();
                        console.log("history clear error:", error_3);
                        return [3 /*break*/, 3];
                    case 3: return [2 /*return*/];
                }
            });
        });
    }
    function getRecipeIdsByIngredient() {
        return __awaiter(this, void 0, void 0, function () {
            var _a, data, error, ids;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        if (ingredientFilter === "all")
                            return [2 /*return*/, null];
                        return [4 /*yield*/, supabase_1.supabase
                                .from("ingredients")
                                .select("recipe_id")
                                .ilike("name", "%".concat(ingredientFilter, "%"))];
                    case 1:
                        _a = _b.sent(), data = _a.data, error = _a.error;
                        if (error) {
                            console.log("ingredient filter error:", error);
                            return [2 /*return*/, []];
                        }
                        ids = __spreadArray([], new Set((data || []).map(function (item) { return item.recipe_id; })), true);
                        return [2 /*return*/, ids];
                }
            });
        });
    }
    function applyPriceFilter(q) {
        var queryBuilder = q;
        if (priceFilter === "free")
            queryBuilder = queryBuilder.eq("price", 0);
        if (priceFilter === "1-10")
            queryBuilder = queryBuilder.gte("price", 1).lte("price", 10000);
        if (priceFilter === "11-20")
            queryBuilder = queryBuilder.gte("price", 11000).lte("price", 20000);
        return queryBuilder;
    }
    function applySort(q) {
        var queryBuilder = q;
        if (sortFilter === "newest")
            queryBuilder = queryBuilder.order("created_at", { ascending: false });
        if (sortFilter === "cheapest")
            queryBuilder = queryBuilder.order("price", { ascending: true });
        if (sortFilter === "expensive")
            queryBuilder = queryBuilder.order("price", { ascending: false });
        return queryBuilder;
    }
    function loadRecommended() {
        return __awaiter(this, void 0, void 0, function () {
            var ingredientRecipeIds, q, _a, data, error;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        setLoading(true);
                        return [4 /*yield*/, getRecipeIdsByIngredient()];
                    case 1:
                        ingredientRecipeIds = _b.sent();
                        if (ingredientRecipeIds && ingredientRecipeIds.length === 0) {
                            setRecommended([]);
                            setLoading(false);
                            return [2 /*return*/];
                        }
                        q = supabase_1.supabase
                            .from("recipes")
                            .select("id,title,description,price")
                            .limit(8);
                        q = applyPriceFilter(q);
                        if (ingredientRecipeIds) {
                            q = q.in("id", ingredientRecipeIds);
                        }
                        q = applySort(q);
                        return [4 /*yield*/, q];
                    case 2:
                        _a = _b.sent(), data = _a.data, error = _a.error;
                        setLoading(false);
                        if (error) {
                            console.log("recommended error:", error);
                            setRecommended([]);
                            return [2 /*return*/];
                        }
                        setRecommended(data || []);
                        return [2 /*return*/];
                }
            });
        });
    }
    function searchRecipes(keyword) {
        return __awaiter(this, void 0, void 0, function () {
            var ingredientRecipeIds, q, _a, data, error;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        setLoading(true);
                        return [4 /*yield*/, getRecipeIdsByIngredient()];
                    case 1:
                        ingredientRecipeIds = _b.sent();
                        if (ingredientRecipeIds && ingredientRecipeIds.length === 0) {
                            setResults([]);
                            setLoading(false);
                            return [2 /*return*/];
                        }
                        q = supabase_1.supabase
                            .from("recipes")
                            .select("id,title,description,price")
                            .or("title.ilike.%".concat(keyword, "%,description.ilike.%").concat(keyword, "%"));
                        q = applyPriceFilter(q);
                        if (ingredientRecipeIds) {
                            q = q.in("id", ingredientRecipeIds);
                        }
                        q = applySort(q);
                        return [4 /*yield*/, q.limit(10)];
                    case 2:
                        _a = _b.sent(), data = _a.data, error = _a.error;
                        setLoading(false);
                        if (error) {
                            console.log("search error:", error);
                            setResults([]);
                            return [2 /*return*/];
                        }
                        setResults(data || []);
                        return [2 /*return*/];
                }
            });
        });
    }
    function openRecipe(id) {
        if (query.trim()) {
            saveHistory(query.trim());
        }
        onClose();
        navigation.navigate("RecipeDetail", { recipeId: id });
    }
    function chip(label, value, state, setState) {
        var active = state === value;
        return (<react_native_1.TouchableOpacity onPress={function () { return setState(value); }} style={[styles.chip, active && styles.chipActive]}>
        <react_native_1.Text style={[styles.chipText, active && styles.chipTextActive]}>
          {label}
        </react_native_1.Text>
      </react_native_1.TouchableOpacity>);
    }
    function renderRecipe(item) {
        var isFree = !item.price || item.price <= 0;
        return (<react_native_1.TouchableOpacity style={styles.item} onPress={function () { return openRecipe(item.id); }}>
        <react_native_1.View style={{ flex: 1 }}>
          <react_native_1.Text numberOfLines={1} style={styles.title}>
            {item.title}
          </react_native_1.Text>

          <react_native_1.Text numberOfLines={1} style={styles.desc}>
            {item.description}
          </react_native_1.Text>

          <react_native_1.View style={styles.resultMetaRow}>
            <react_native_1.View style={[
                styles.resultBadge,
                { backgroundColor: isFree ? "#ECFDF5" : "#FFF7ED" },
            ]}>
              <react_native_1.Text style={[
                styles.resultBadgeText,
                { color: isFree ? "#16A34A" : "#F59E0B" },
            ]}>
                {isFree ? "Gratis" : "Coming Soon"}
              </react_native_1.Text>
            </react_native_1.View>
          </react_native_1.View>
        </react_native_1.View>
      </react_native_1.TouchableOpacity>);
    }
    var displayData = query.trim() ? results : recommended;
    return (<react_native_1.View style={styles.overlay}>
      <react_native_1.TouchableOpacity style={styles.backdrop} activeOpacity={1} onPress={onClose}/>

      <react_native_1.View style={styles.container}>
        <react_native_1.View style={styles.searchInputWrap}>
          <vector_icons_1.Ionicons name="search" size={18} color="#9CA3AF"/>
          <react_native_1.TextInput placeholder="Cari resep..." placeholderTextColor="#9CA3AF" value={query} onChangeText={setQuery} autoFocus style={styles.input}/>
          <react_native_1.TouchableOpacity onPress={onClose}>
            <vector_icons_1.Ionicons name="close" size={18} color="#6B7280"/>
          </react_native_1.TouchableOpacity>
        </react_native_1.View>

        {!query.trim() && history.length > 0 ? (<react_native_1.View style={{ marginBottom: 14 }}>
            <react_native_1.View style={styles.headerRow}>
              <react_native_1.Text style={styles.section}>Riwayat</react_native_1.Text>
              <react_native_1.TouchableOpacity onPress={clearHistory}>
                <react_native_1.Text style={styles.clearText}>Hapus</react_native_1.Text>
              </react_native_1.TouchableOpacity>
            </react_native_1.View>

            <react_native_1.View style={styles.historyWrap}>
              {history.map(function (item, index) { return (<react_native_1.TouchableOpacity key={"".concat(item, "-").concat(index)} onPress={function () { return setQuery(item); }} style={styles.historyChip}>
                  <react_native_1.Text style={styles.historyChipText}>{item}</react_native_1.Text>
                </react_native_1.TouchableOpacity>); })}
            </react_native_1.View>
          </react_native_1.View>) : null}

        <react_native_1.Text style={styles.section}>Harga</react_native_1.Text>
        <react_native_1.View style={styles.filterRow}>
          {chip("Semua", "all", priceFilter, setPriceFilter)}
          {chip("Gratis", "free", priceFilter, setPriceFilter)}
          {chip("1-10K", "1-10", priceFilter, setPriceFilter)}
          {chip("11-20K", "11-20", priceFilter, setPriceFilter)}
        </react_native_1.View>

        <react_native_1.Text style={styles.section}>Bahan Utama</react_native_1.Text>
        <react_native_1.View style={styles.filterRow}>
          {chip("Semua", "all", ingredientFilter, setIngredientFilter)}
          {chip("Ayam", "ayam", ingredientFilter, setIngredientFilter)}
          {chip("Telur", "telur", ingredientFilter, setIngredientFilter)}
          {chip("Mie", "mie", ingredientFilter, setIngredientFilter)}
          {chip("Nasi", "nasi", ingredientFilter, setIngredientFilter)}
        </react_native_1.View>

        <react_native_1.Text style={styles.section}>Urutan</react_native_1.Text>
        <react_native_1.View style={styles.filterRow}>
          {chip("Terbaru", "newest", sortFilter, setSortFilter)}
          {chip("Termurah", "cheapest", sortFilter, setSortFilter)}
          {chip("Termahal", "expensive", sortFilter, setSortFilter)}
        </react_native_1.View>

        <react_native_1.Text style={[styles.section, { marginTop: 4 }]}>
          {!query.trim() ? "Rekomendasi" : "Hasil Pencarian"}
        </react_native_1.Text>

        {loading ? (<react_native_1.ActivityIndicator style={{ marginTop: 20 }} color="#16A34A"/>) : (<react_native_1.FlatList data={displayData} keyExtractor={function (item) { return item.id; }} renderItem={function (_a) {
            var item = _a.item;
            return renderRecipe(item);
        }} showsVerticalScrollIndicator={false} ListEmptyComponent={<react_native_1.Text style={styles.empty}>Resep gak ketemu</react_native_1.Text>}/>)}
      </react_native_1.View>
    </react_native_1.View>);
}
var styles = react_native_1.StyleSheet.create({
    overlay: {
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 999,
    },
    backdrop: {
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: "rgba(15,23,42,0.4)",
    },
    container: {
        marginTop: 70,
        marginHorizontal: 16,
        backgroundColor: "#FFFFFF",
        borderRadius: 24,
        padding: 16,
        maxHeight: "78%",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: 0.08,
        shadowRadius: 18,
        elevation: 8,
    },
    searchInputWrap: {
        borderWidth: 1,
        borderColor: "#E5E7EB",
        borderRadius: 18,
        paddingHorizontal: 14,
        paddingVertical: 4,
        minHeight: 54,
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        marginBottom: 14,
        backgroundColor: "#F9FAFB",
    },
    input: {
        flex: 1,
        color: "#111827",
        paddingVertical: 12,
    },
    section: {
        fontSize: 13,
        fontWeight: "800",
        marginBottom: 8,
        color: "#374151",
    },
    filterRow: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 8,
        marginBottom: 12,
    },
    chip: {
        backgroundColor: "#F3F4F6",
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 999,
    },
    chipActive: {
        backgroundColor: "#16A34A",
    },
    chipText: {
        fontSize: 12,
        fontWeight: "700",
        color: "#374151",
    },
    chipTextActive: {
        color: "#FFFFFF",
    },
    item: {
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: "#F3F4F6",
    },
    title: {
        fontSize: 15,
        fontWeight: "800",
        color: "#111827",
    },
    desc: {
        fontSize: 12,
        color: "#6B7280",
        marginTop: 3,
    },
    resultMetaRow: {
        flexDirection: "row",
        marginTop: 8,
    },
    resultBadge: {
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 999,
    },
    resultBadgeText: {
        fontSize: 11,
        fontWeight: "800",
    },
    empty: {
        textAlign: "center",
        marginTop: 20,
        color: "#6B7280",
    },
    headerRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 8,
    },
    clearText: {
        fontSize: 12,
        fontWeight: "700",
        color: "#DC2626",
    },
    historyWrap: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 8,
    },
    historyChip: {
        backgroundColor: "#F9FAFB",
        borderWidth: 1,
        borderColor: "#E5E7EB",
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 999,
    },
    historyChipText: {
        fontSize: 12,
        color: "#374151",
        fontWeight: "600",
    },
});
