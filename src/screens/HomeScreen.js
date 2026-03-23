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
exports.default = HomeScreen;
var react_1 = require("react");
var react_native_1 = require("react-native");
var vector_icons_1 = require("@expo/vector-icons");
var native_1 = require("@react-navigation/native");
var supabase_1 = require("../services/supabase");
var RecipeCard_1 = require("../components/RecipeCard");
var SearchOverlay_1 = require("../components/SearchOverlay");
function HomeScreen(_a) {
    var _this = this;
    var navigation = _a.navigation;
    var _b = (0, react_1.useState)([]), recipes = _b[0], setRecipes = _b[1];
    var _c = (0, react_1.useState)(false), loading = _c[0], setLoading = _c[1];
    var _d = (0, react_1.useState)(false), showSearch = _d[0], setShowSearch = _d[1];
    var _e = (0, react_1.useState)("Chef"), username = _e[0], setUsername = _e[1];
    (0, native_1.useFocusEffect)((0, react_1.useCallback)(function () {
        loadRecipes();
        loadUser();
    }, []));
    (0, react_1.useEffect)(function () {
        var channel = supabase_1.supabase
            .channel("home-recipes-realtime")
            .on("postgres_changes", {
            event: "*",
            schema: "public",
            table: "recipes",
        }, function () { return __awaiter(_this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, loadRecipes()];
                    case 1:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        }); })
            .subscribe();
        return function () {
            supabase_1.supabase.removeChannel(channel);
        };
    }, []);
    function loadUser() {
        return __awaiter(this, void 0, void 0, function () {
            var user, data;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, supabase_1.supabase.auth.getUser()];
                    case 1:
                        user = (_a.sent()).data.user;
                        if (!user)
                            return [2 /*return*/];
                        return [4 /*yield*/, supabase_1.supabase
                                .from("profiles")
                                .select("username")
                                .eq("id", user.id)
                                .single()];
                    case 2:
                        data = (_a.sent()).data;
                        if (data === null || data === void 0 ? void 0 : data.username) {
                            setUsername(data.username);
                        }
                        return [2 /*return*/];
                }
            });
        });
    }
    function loadRecipes() {
        return __awaiter(this, void 0, void 0, function () {
            var _a, data, error, formatted;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        setLoading(true);
                        return [4 /*yield*/, supabase_1.supabase
                                .from("recipes")
                                .select("\n        id,\n        title,\n        description,\n        image_url,\n        price,\n        profiles:profiles!recipes_user_id_profiles_fkey(\n          id,\n          username,\n          avatar_url\n        )\n      ")
                                .order("created_at", { ascending: false })];
                    case 1:
                        _a = _b.sent(), data = _a.data, error = _a.error;
                        if (error) {
                            console.log("home error:", error);
                            setLoading(false);
                            return [2 /*return*/];
                        }
                        if (data) {
                            formatted = data.map(function (item) {
                                var _a, _b, _c;
                                return ({
                                    id: item.id,
                                    title: item.title,
                                    description: item.description,
                                    image_url: item.image_url,
                                    price: (_a = item.price) !== null && _a !== void 0 ? _a : 0,
                                    profiles: Array.isArray(item.profiles)
                                        ? (_b = item.profiles[0]) !== null && _b !== void 0 ? _b : null
                                        : (_c = item.profiles) !== null && _c !== void 0 ? _c : null,
                                });
                            });
                            setRecipes(formatted);
                        }
                        setLoading(false);
                        return [2 /*return*/];
                }
            });
        });
    }
    return (<react_native_1.View style={styles.container}>
      <react_native_1.FlatList data={recipes} keyExtractor={function (item) { return item.id; }} renderItem={function (_a) {
            var item = _a.item;
            return (<RecipeCard_1.default recipe={item} onPress={function () {
                    return navigation.navigate("RecipeDetail", { recipeId: item.id });
                }}/>);
        }} ListHeaderComponent={<react_native_1.View style={styles.topSection}>
            <react_native_1.View style={styles.heroCard}>
              <react_native_1.View style={styles.blobOne}/>
              <react_native_1.View style={styles.blobTwo}/>
              <react_native_1.View style={styles.blobThree}/>

              <react_native_1.Text style={styles.greeting}>Halo, {username}</react_native_1.Text>
              <react_native_1.Text style={styles.heading}>
                Hari ini mau masak apa?
              </react_native_1.Text>
              <react_native_1.Text style={styles.subheading}>
                Cari resep enak, simpan favorit, terus gas masak.
              </react_native_1.Text>

              <react_native_1.TouchableOpacity onPress={function () { return setShowSearch(true); }} style={styles.searchBar} activeOpacity={0.9}>
                <vector_icons_1.Ionicons name="search" size={18} color="#9CA3AF"/>
                <react_native_1.Text style={styles.searchText}>
                  Cari resep, bahan, atau keyword...
                </react_native_1.Text>
              </react_native_1.TouchableOpacity>
            </react_native_1.View>

            <react_native_1.ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.quickRow}>
              <react_native_1.View style={styles.quickChipActive}>
                <react_native_1.Text style={styles.quickChipActiveText}>Semua</react_native_1.Text>
              </react_native_1.View>
              <react_native_1.View style={styles.quickChip}>
                <react_native_1.Text style={styles.quickChipText}>Ayam</react_native_1.Text>
              </react_native_1.View>
              <react_native_1.View style={styles.quickChip}>
                <react_native_1.Text style={styles.quickChipText}>Mie</react_native_1.Text>
              </react_native_1.View>
              <react_native_1.View style={styles.quickChip}>
                <react_native_1.Text style={styles.quickChipText}>Nasi</react_native_1.Text>
              </react_native_1.View>
              <react_native_1.View style={styles.quickChip}>
                <react_native_1.Text style={styles.quickChipText}>Dessert</react_native_1.Text>
              </react_native_1.View>
            </react_native_1.ScrollView>

            <react_native_1.View style={styles.statsRow}>
              <react_native_1.View style={styles.statCard}>
                <react_native_1.Text style={styles.statNumber}>{recipes.length}</react_native_1.Text>
                <react_native_1.Text style={styles.statLabel}>Resep</react_native_1.Text>
              </react_native_1.View>
              <react_native_1.View style={styles.statCard}>
                <react_native_1.Text style={styles.statNumber}>
                  {recipes.filter(function (item) { return !item.price || item.price <= 0; }).length}
                </react_native_1.Text>
                <react_native_1.Text style={styles.statLabel}>Gratis</react_native_1.Text>
              </react_native_1.View>
              <react_native_1.View style={styles.statCard}>
                <react_native_1.Text style={styles.statNumber}>
                  {recipes.filter(function (item) { return item.price > 0; }).length}
                </react_native_1.Text>
                <react_native_1.Text style={styles.statLabel}>Soon</react_native_1.Text>
              </react_native_1.View>
            </react_native_1.View>

            <react_native_1.View style={styles.sectionRow}>
              <react_native_1.Text style={styles.sectionTitle}>Resep Terbaru</react_native_1.Text>
              <react_native_1.TouchableOpacity onPress={function () { return setShowSearch(true); }}>
                <react_native_1.Text style={styles.sectionLink}>Cari lagi</react_native_1.Text>
              </react_native_1.TouchableOpacity>
            </react_native_1.View>
          </react_native_1.View>} refreshControl={<react_native_1.RefreshControl refreshing={loading} onRefresh={loadRecipes} tintColor="#16A34A"/>} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 24 }} keyboardShouldPersistTaps="handled"/>

      {showSearch && (<SearchOverlay_1.default navigation={navigation} onClose={function () { return setShowSearch(false); }}/>)}
    </react_native_1.View>);
}
var styles = react_native_1.StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F8FAFC",
    },
    topSection: {
        paddingHorizontal: 16,
        paddingTop: 18,
        paddingBottom: 6,
    },
    heroCard: {
        backgroundColor: "#F0FDF4",
        borderRadius: 30,
        padding: 20,
        overflow: "hidden",
        marginBottom: 16,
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
        borderBottomRightRadius: 50,
        borderTopLeftRadius: 60,
    },
    blobTwo: {
        position: "absolute",
        top: 55,
        left: -35,
        width: 180,
        height: 85,
        backgroundColor: "#DCFCE7",
        borderTopRightRadius: 90,
        borderBottomRightRadius: 100,
    },
    blobThree: {
        position: "absolute",
        bottom: -30,
        right: 40,
        width: 120,
        height: 80,
        backgroundColor: "#86EFAC",
        borderTopLeftRadius: 80,
        borderTopRightRadius: 80,
        borderBottomRightRadius: 60,
    },
    greeting: {
        fontSize: 14,
        color: "#166534",
        marginBottom: 6,
        fontWeight: "700",
    },
    heading: {
        fontSize: 30,
        lineHeight: 36,
        fontWeight: "800",
        color: "#111827",
        marginBottom: 8,
        width: "80%",
    },
    subheading: {
        fontSize: 14,
        lineHeight: 21,
        color: "#4B5563",
        marginBottom: 18,
        width: "82%",
    },
    searchBar: {
        backgroundColor: "#FFFFFF",
        borderRadius: 18,
        paddingHorizontal: 14,
        paddingVertical: 14,
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        borderWidth: 1,
        borderColor: "#E5E7EB",
    },
    searchText: {
        color: "#9CA3AF",
        fontSize: 14,
        fontWeight: "500",
    },
    quickRow: {
        paddingBottom: 8,
        gap: 10,
    },
    quickChip: {
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#E5E7EB",
        paddingHorizontal: 14,
        paddingVertical: 9,
        borderRadius: 999,
    },
    quickChipActive: {
        backgroundColor: "#16A34A",
        paddingHorizontal: 14,
        paddingVertical: 9,
        borderRadius: 999,
    },
    quickChipText: {
        color: "#374151",
        fontWeight: "700",
        fontSize: 12,
    },
    quickChipActiveText: {
        color: "#FFFFFF",
        fontWeight: "800",
        fontSize: 12,
    },
    statsRow: {
        flexDirection: "row",
        marginTop: 6,
        marginBottom: 18,
        gap: 10,
    },
    statCard: {
        flex: 1,
        backgroundColor: "#FFFFFF",
        borderRadius: 18,
        paddingVertical: 16,
        alignItems: "center",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.04,
        shadowRadius: 10,
        elevation: 2,
    },
    statNumber: {
        fontSize: 20,
        fontWeight: "800",
        color: "#111827",
    },
    statLabel: {
        marginTop: 4,
        fontSize: 12,
        fontWeight: "700",
        color: "#6B7280",
    },
    sectionRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 4,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: "800",
        color: "#111827",
    },
    sectionLink: {
        color: "#16A34A",
        fontWeight: "800",
    },
});
