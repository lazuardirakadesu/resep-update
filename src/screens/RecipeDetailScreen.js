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
exports.default = RecipeDetailScreen;
var react_1 = require("react");
var react_native_1 = require("react-native");
var vector_icons_1 = require("@expo/vector-icons");
var supabase_1 = require("../services/supabase");
var CommentItem_1 = require("../components/CommentItem");
var RatingStars_1 = require("../components/RatingStars");
var AppDialog_1 = require("../components/AppDialog");
function RecipeDetailScreen(_a) {
    var _this = this;
    var route = _a.route;
    var recipeId = route.params.recipeId;
    var _b = (0, react_1.useState)(null), recipe = _b[0], setRecipe = _b[1];
    var _c = (0, react_1.useState)([]), ingredients = _c[0], setIngredients = _c[1];
    var _d = (0, react_1.useState)([]), steps = _d[0], setSteps = _d[1];
    var _e = (0, react_1.useState)([]), comments = _e[0], setComments = _e[1];
    var _f = (0, react_1.useState)(""), text = _f[0], setText = _f[1];
    var _g = (0, react_1.useState)(true), loading = _g[0], setLoading = _g[1];
    var _h = (0, react_1.useState)(false), sending = _h[0], setSending = _h[1];
    var _j = (0, react_1.useState)(false), buying = _j[0], setBuying = _j[1];
    var _k = (0, react_1.useState)(false), bookmarked = _k[0], setBookmarked = _k[1];
    var _l = (0, react_1.useState)(0), rating = _l[0], setRating = _l[1];
    var _m = (0, react_1.useState)(""), currentUserId = _m[0], setCurrentUserId = _m[1];
    var _o = (0, react_1.useState)(0), ratingAverage = _o[0], setRatingAverage = _o[1];
    var _p = (0, react_1.useState)(0), ratingCount = _p[0], setRatingCount = _p[1];
    var _q = (0, react_1.useState)(null), editingCommentId = _q[0], setEditingCommentId = _q[1];
    var _r = (0, react_1.useState)(""), editingText = _r[0], setEditingText = _r[1];
    var _s = (0, react_1.useState)(false), actionVisible = _s[0], setActionVisible = _s[1];
    var _t = (0, react_1.useState)(null), selectedComment = _t[0], setSelectedComment = _t[1];
    var _u = (0, react_1.useState)(0), coinBalance = _u[0], setCoinBalance = _u[1];
    var _v = (0, react_1.useState)(false), isUnlocked = _v[0], setIsUnlocked = _v[1];
    var _w = (0, react_1.useState)(false), dialogVisible = _w[0], setDialogVisible = _w[1];
    var _x = (0, react_1.useState)(""), dialogTitle = _x[0], setDialogTitle = _x[1];
    var _y = (0, react_1.useState)(""), dialogMessage = _y[0], setDialogMessage = _y[1];
    var _z = (0, react_1.useState)("Lanjut"), dialogConfirmText = _z[0], setDialogConfirmText = _z[1];
    var _0 = (0, react_1.useState)(false), dialogShowCancel = _0[0], setDialogShowCancel = _0[1];
    var _1 = (0, react_1.useState)(null), dialogAction = _1[0], setDialogAction = _1[1];
    (0, react_1.useEffect)(function () {
        loadData();
    }, [recipeId]);
    (0, react_1.useEffect)(function () {
        var channel = supabase_1.supabase
            .channel("recipe-detail-realtime-".concat(recipeId))
            .on("postgres_changes", {
            event: "*",
            schema: "public",
            table: "comments",
            filter: "recipe_id=eq.".concat(recipeId),
        }, function () { return __awaiter(_this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, loadComments()];
                    case 1:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        }); })
            .on("postgres_changes", {
            event: "*",
            schema: "public",
            table: "bookmarks",
            filter: "recipe_id=eq.".concat(recipeId),
        }, function () { return __awaiter(_this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, Promise.all([loadUserStatus(), loadRatingSummary()])];
                    case 1:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        }); })
            .on("postgres_changes", {
            event: "*",
            schema: "public",
            table: "ratings",
            filter: "recipe_id=eq.".concat(recipeId),
        }, function () { return __awaiter(_this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, Promise.all([loadUserStatus(), loadRatingSummary()])];
                    case 1:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        }); })
            .on("postgres_changes", {
            event: "*",
            schema: "public",
            table: "recipes",
            filter: "id=eq.".concat(recipeId),
        }, function () { return __awaiter(_this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, Promise.all([loadRecipe(), loadPurchaseStatus()])];
                    case 1:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        }); })
            .on("postgres_changes", {
            event: "*",
            schema: "public",
            table: "ingredients",
            filter: "recipe_id=eq.".concat(recipeId),
        }, function () { return __awaiter(_this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, loadIngredients()];
                    case 1:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        }); })
            .on("postgres_changes", {
            event: "*",
            schema: "public",
            table: "recipe_steps",
            filter: "recipe_id=eq.".concat(recipeId),
        }, function () { return __awaiter(_this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, loadSteps()];
                    case 1:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        }); })
            .on("postgres_changes", {
            event: "*",
            schema: "public",
            table: "recipe_unlocks",
            filter: "recipe_id=eq.".concat(recipeId),
        }, function () { return __awaiter(_this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, loadPurchaseStatus()];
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
    }, [recipeId]);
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
    function loadData() {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        setLoading(true);
                        return [4 /*yield*/, Promise.all([
                                loadRecipe(),
                                loadIngredients(),
                                loadSteps(),
                                loadComments(),
                                loadUserStatus(),
                                loadCurrentUser(),
                                loadPurchaseStatus(),
                                loadRatingSummary(),
                            ])];
                    case 1:
                        _a.sent();
                        setLoading(false);
                        return [2 /*return*/];
                }
            });
        });
    }
    function loadCurrentUser() {
        return __awaiter(this, void 0, void 0, function () {
            var user;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, supabase_1.supabase.auth.getUser()];
                    case 1:
                        user = (_b.sent()).data.user;
                        setCurrentUserId((_a = user === null || user === void 0 ? void 0 : user.id) !== null && _a !== void 0 ? _a : "");
                        return [2 /*return*/];
                }
            });
        });
    }
    function loadRecipe() {
        return __awaiter(this, void 0, void 0, function () {
            var _a, data, error;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, supabase_1.supabase
                            .from("recipes")
                            .select("*")
                            .eq("id", recipeId)
                            .single()];
                    case 1:
                        _a = _b.sent(), data = _a.data, error = _a.error;
                        if (error) {
                            console.log("loadRecipe error:", error);
                            return [2 /*return*/];
                        }
                        setRecipe(data);
                        return [2 /*return*/];
                }
            });
        });
    }
    function loadIngredients() {
        return __awaiter(this, void 0, void 0, function () {
            var _a, data, error;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, supabase_1.supabase
                            .from("ingredients")
                            .select("*")
                            .eq("recipe_id", recipeId)];
                    case 1:
                        _a = _b.sent(), data = _a.data, error = _a.error;
                        if (error) {
                            console.log("loadIngredients error:", error);
                            return [2 /*return*/];
                        }
                        setIngredients(data || []);
                        return [2 /*return*/];
                }
            });
        });
    }
    function loadSteps() {
        return __awaiter(this, void 0, void 0, function () {
            var _a, data, error;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, supabase_1.supabase
                            .from("recipe_steps")
                            .select("*")
                            .eq("recipe_id", recipeId)
                            .order("step_number", { ascending: true })];
                    case 1:
                        _a = _b.sent(), data = _a.data, error = _a.error;
                        if (error) {
                            console.log("loadSteps error:", error);
                            return [2 /*return*/];
                        }
                        setSteps(data || []);
                        return [2 /*return*/];
                }
            });
        });
    }
    function loadComments() {
        return __awaiter(this, void 0, void 0, function () {
            var _a, data, error, formattedComments;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, supabase_1.supabase
                            .from("comments")
                            .select("\n        id,\n        recipe_id,\n        user_id,\n        comment,\n        created_at,\n        profiles:profiles!comments_user_id_profiles_fkey(\n          id,\n          username,\n          avatar_url\n        )\n      ")
                            .eq("recipe_id", recipeId)
                            .order("created_at", { ascending: false })];
                    case 1:
                        _a = _b.sent(), data = _a.data, error = _a.error;
                        if (error) {
                            console.log("loadComments error:", error);
                            return [2 /*return*/];
                        }
                        formattedComments = (data || []).map(function (item) {
                            var _a, _b;
                            return ({
                                id: item.id,
                                recipe_id: item.recipe_id,
                                user_id: item.user_id,
                                comment: item.comment,
                                created_at: item.created_at,
                                profiles: Array.isArray(item.profiles)
                                    ? (_a = item.profiles[0]) !== null && _a !== void 0 ? _a : null
                                    : (_b = item.profiles) !== null && _b !== void 0 ? _b : null,
                            });
                        });
                        setComments(formattedComments);
                        return [2 /*return*/];
                }
            });
        });
    }
    function loadUserStatus() {
        return __awaiter(this, void 0, void 0, function () {
            var user, bookmarkRows, ratingRow;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, supabase_1.supabase.auth.getUser()];
                    case 1:
                        user = (_a.sent()).data.user;
                        if (!user) {
                            setBookmarked(false);
                            setRating(0);
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, supabase_1.supabase
                                .from("bookmarks")
                                .select("id")
                                .eq("user_id", user.id)
                                .eq("recipe_id", recipeId)
                                .limit(1)];
                    case 2:
                        bookmarkRows = (_a.sent()).data;
                        return [4 /*yield*/, supabase_1.supabase
                                .from("ratings")
                                .select("rating")
                                .eq("user_id", user.id)
                                .eq("recipe_id", recipeId)
                                .maybeSingle()];
                    case 3:
                        ratingRow = (_a.sent()).data;
                        setBookmarked(!!(bookmarkRows === null || bookmarkRows === void 0 ? void 0 : bookmarkRows.length));
                        setRating(Number((ratingRow === null || ratingRow === void 0 ? void 0 : ratingRow.rating) || 0));
                        return [2 /*return*/];
                }
            });
        });
    }
    function loadRatingSummary() {
        return __awaiter(this, void 0, void 0, function () {
            var _a, data, error, rows, count, average;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, supabase_1.supabase
                            .from("ratings")
                            .select("rating")
                            .eq("recipe_id", recipeId)];
                    case 1:
                        _a = _b.sent(), data = _a.data, error = _a.error;
                        if (error) {
                            console.log("loadRatingSummary error:", error);
                            setRatingAverage(0);
                            setRatingCount(0);
                            return [2 /*return*/];
                        }
                        rows = data || [];
                        count = rows.length;
                        average = count > 0
                            ? rows.reduce(function (sum, item) { return sum + Number(item.rating || 0); }, 0) / count
                            : 0;
                        setRatingCount(count);
                        setRatingAverage(Number(average.toFixed(1)));
                        return [2 /*return*/];
                }
            });
        });
    }
    function loadPurchaseStatus() {
        return __awaiter(this, void 0, void 0, function () {
            var user, wallet, unlock;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, supabase_1.supabase.auth.getUser()];
                    case 1:
                        user = (_b.sent()).data.user;
                        if (!user) {
                            setCoinBalance(0);
                            setIsUnlocked(false);
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, supabase_1.supabase
                                .from("wallets")
                                .select("coins")
                                .eq("user_id", user.id)
                                .maybeSingle()];
                    case 2:
                        wallet = (_b.sent()).data;
                        return [4 /*yield*/, supabase_1.supabase
                                .from("recipe_unlocks")
                                .select("id")
                                .eq("user_id", user.id)
                                .eq("recipe_id", recipeId)
                                .maybeSingle()];
                    case 3:
                        unlock = (_b.sent()).data;
                        setCoinBalance((_a = wallet === null || wallet === void 0 ? void 0 : wallet.coins) !== null && _a !== void 0 ? _a : 0);
                        setIsUnlocked(!!unlock);
                        return [2 /*return*/];
                }
            });
        });
    }
    function toggleBookmark() {
        return __awaiter(this, void 0, void 0, function () {
            var user, error_1, error;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, supabase_1.supabase.auth.getUser()];
                    case 1:
                        user = (_a.sent()).data.user;
                        if (!user) {
                            showDialog("Error", "Login dulu");
                            return [2 /*return*/];
                        }
                        if (!bookmarked) return [3 /*break*/, 3];
                        return [4 /*yield*/, supabase_1.supabase
                                .from("bookmarks")
                                .delete()
                                .eq("user_id", user.id)
                                .eq("recipe_id", recipeId)];
                    case 2:
                        error_1 = (_a.sent()).error;
                        if (error_1) {
                            showDialog("Error", "Gagal hapus bookmark");
                            return [2 /*return*/];
                        }
                        setBookmarked(false);
                        return [2 /*return*/];
                    case 3: return [4 /*yield*/, supabase_1.supabase.from("bookmarks").insert({
                            user_id: user.id,
                            recipe_id: recipeId,
                        })];
                    case 4:
                        error = (_a.sent()).error;
                        if (error) {
                            showDialog("Error", "Gagal bookmark");
                            return [2 /*return*/];
                        }
                        setBookmarked(true);
                        return [2 /*return*/];
                }
            });
        });
    }
    function rateRecipe(value) {
        return __awaiter(this, void 0, void 0, function () {
            var user, error;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, supabase_1.supabase.auth.getUser()];
                    case 1:
                        user = (_a.sent()).data.user;
                        if (!user) {
                            showDialog("Error", "Login dulu");
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, supabase_1.supabase.rpc("upsert_recipe_rating", {
                                target_recipe_id: recipeId,
                                target_rating: value,
                            })];
                    case 2:
                        error = (_a.sent()).error;
                        if (error) {
                            console.log("rateRecipe error:", error);
                            showDialog("Error", "Gagal kasih rating");
                            return [2 /*return*/];
                        }
                        setRating(value);
                        return [4 /*yield*/, loadRatingSummary()];
                    case 3:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    }
    function sendComment() {
        return __awaiter(this, void 0, void 0, function () {
            var user, error;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (!text.trim())
                            return [2 /*return*/];
                        return [4 /*yield*/, supabase_1.supabase.auth.getUser()];
                    case 1:
                        user = (_a.sent()).data.user;
                        if (!user) {
                            showDialog("Error", "User belum login");
                            return [2 /*return*/];
                        }
                        setSending(true);
                        return [4 /*yield*/, supabase_1.supabase.from("comments").insert({
                                recipe_id: recipeId,
                                user_id: user.id,
                                comment: text.trim(),
                            })];
                    case 2:
                        error = (_a.sent()).error;
                        setSending(false);
                        if (error) {
                            showDialog("Error", "Gagal kirim komentar");
                            return [2 /*return*/];
                        }
                        setText("");
                        return [2 /*return*/];
                }
            });
        });
    }
    function buyWithCoins() {
        return __awaiter(this, void 0, void 0, function () {
            var _a, data, error;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        setBuying(true);
                        return [4 /*yield*/, supabase_1.supabase.rpc("buy_recipe_with_coins", {
                                target_recipe_id: recipeId,
                            })];
                    case 1:
                        _a = _b.sent(), data = _a.data, error = _a.error;
                        setBuying(false);
                        if (error) {
                            console.log("buy recipe error:", error);
                            showDialog("Error", "Gagal unlock resep");
                            return [2 /*return*/];
                        }
                        if (!(data === null || data === void 0 ? void 0 : data.success)) {
                            showDialog("Gagal", (data === null || data === void 0 ? void 0 : data.message) || "Pembelian gagal");
                            return [2 /*return*/];
                        }
                        showDialog("Sukses", data.message || "Resep berhasil di-unlock");
                        return [4 /*yield*/, loadPurchaseStatus()];
                    case 2:
                        _b.sent();
                        return [2 /*return*/];
                }
            });
        });
    }
    function openCommentAction(item) {
        setSelectedComment(item);
        setActionVisible(true);
    }
    function closeCommentAction() {
        setActionVisible(false);
        setSelectedComment(null);
    }
    function handleEditComment() {
        if (!selectedComment)
            return;
        setEditingCommentId(selectedComment.id);
        setEditingText(selectedComment.comment);
        closeCommentAction();
    }
    function handleDeleteComment() {
        if (!selectedComment)
            return;
        var commentId = selectedComment.id;
        closeCommentAction();
        showConfirm("Hapus komentar", "Yakin mau hapus komentar ini?", function () {
            closeDialog();
            deleteComment(commentId);
        }, "Hapus");
    }
    function deleteComment(commentId) {
        return __awaiter(this, void 0, void 0, function () {
            var user, error;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, supabase_1.supabase.auth.getUser()];
                    case 1:
                        user = (_a.sent()).data.user;
                        if (!user) {
                            showDialog("Error", "User belum login");
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, supabase_1.supabase
                                .from("comments")
                                .delete()
                                .eq("id", commentId)
                                .eq("user_id", user.id)];
                    case 2:
                        error = (_a.sent()).error;
                        if (error) {
                            console.log("delete comment error:", error);
                            showDialog("Error", "Gagal hapus komentar");
                            return [2 /*return*/];
                        }
                        if (editingCommentId === commentId) {
                            setEditingCommentId(null);
                            setEditingText("");
                        }
                        return [2 /*return*/];
                }
            });
        });
    }
    function updateComment() {
        return __awaiter(this, void 0, void 0, function () {
            var user, error;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (!editingCommentId)
                            return [2 /*return*/];
                        if (!editingText.trim()) {
                            showDialog("Error", "Komentar gak boleh kosong");
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, supabase_1.supabase.auth.getUser()];
                    case 1:
                        user = (_a.sent()).data.user;
                        if (!user) {
                            showDialog("Error", "User belum login");
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, supabase_1.supabase
                                .from("comments")
                                .update({
                                comment: editingText.trim(),
                            })
                                .eq("id", editingCommentId)
                                .eq("user_id", user.id)];
                    case 2:
                        error = (_a.sent()).error;
                        if (error) {
                            console.log("update comment error:", error);
                            showDialog("Error", "Gagal update komentar");
                            return [2 /*return*/];
                        }
                        setEditingCommentId(null);
                        setEditingText("");
                        return [2 /*return*/];
                }
            });
        });
    }
    function cancelEditComment() {
        setEditingCommentId(null);
        setEditingText("");
    }
    if (loading) {
        return (<react_native_1.View style={styles.center}>
        <react_native_1.ActivityIndicator size="large" color="#16A34A"/>
      </react_native_1.View>);
    }
    if (!recipe) {
        return (<react_native_1.View style={styles.center}>
        <react_native_1.Text>Resep gak ketemu</react_native_1.Text>
      </react_native_1.View>);
    }
    var priceValue = Number(recipe.coin_price || recipe.price || 0);
    var isFree = priceValue <= 0;
    var canAccessRecipe = isFree || isUnlocked || recipe.user_id === currentUserId;
    var ratingSummaryText = ratingCount <= 0
        ? "Belum ada rating. Jadi yang pertama kasih nilai."
        : "".concat(ratingAverage, " dari 5 \u00B7 ").concat(ratingCount, " penilaian");
    return (<>
      <react_native_1.View style={{ flex: 1, backgroundColor: "#F8FAFC" }}>
        <react_native_1.FlatList data={comments} keyExtractor={function (item) { return item.id; }} renderItem={function (_a) {
            var item = _a.item, index = _a.index;
            return (<CommentItem_1.default item={item} index={index} currentUserId={currentUserId} onLongPress={openCommentAction}/>);
        }} ListHeaderComponent={<react_native_1.View>
              {recipe.image_url ? (<react_native_1.Image source={{ uri: recipe.image_url }} style={styles.heroImage}/>) : (<react_native_1.View style={[styles.heroImage, styles.heroPlaceholder]}>
                  <vector_icons_1.Ionicons name="image-outline" size={34} color="#9CA3AF"/>
                </react_native_1.View>)}

              <react_native_1.View style={styles.contentWrap}>
                <react_native_1.View style={styles.headerCard}>
                  <react_native_1.View style={styles.badgeRow}>
                    <react_native_1.View style={[
                styles.badge,
                { backgroundColor: isFree ? "#ECFDF5" : "#FFF7ED" },
            ]}>
                      <react_native_1.Text style={[
                styles.badgeText,
                { color: isFree ? "#16A34A" : "#F59E0B" },
            ]}>
                        {isFree ? "Gratis" : "".concat(priceValue, " Coins")}
                      </react_native_1.Text>
                    </react_native_1.View>
                  </react_native_1.View>

                  <react_native_1.Text style={styles.title}>{recipe.title}</react_native_1.Text>
                  <react_native_1.Text style={styles.description}>{recipe.description}</react_native_1.Text>

                  {!isFree && !canAccessRecipe ? (<>
                      <react_native_1.View style={styles.coinBox}>
                        <react_native_1.Text style={styles.coinBoxLabel}>Coin kamu</react_native_1.Text>
                        <react_native_1.Text style={styles.coinBoxValue}>{coinBalance}</react_native_1.Text>
                      </react_native_1.View>

                      <react_native_1.TouchableOpacity onPress={buyWithCoins} disabled={buying} style={[styles.buyButton, buying && { opacity: 0.7 }]}>
                        <react_native_1.Text style={styles.buyButtonText}>
                          {buying ? "Memproses..." : "Unlock ".concat(priceValue, " Coins")}
                        </react_native_1.Text>
                      </react_native_1.TouchableOpacity>
                    </>) : null}

                  <react_native_1.View style={styles.actionBlock}>
                    <react_native_1.TouchableOpacity onPress={toggleBookmark} style={styles.bookmarkButton}>
                      <vector_icons_1.Ionicons name={bookmarked ? "bookmark" : "bookmark-outline"} size={18} color="#fff"/>
                      <react_native_1.Text style={styles.bookmarkButtonText}>
                        {bookmarked ? "Tersimpan" : "Simpan"}
                      </react_native_1.Text>
                    </react_native_1.TouchableOpacity>

                    <react_native_1.View style={styles.ratingWrap}>
                      <react_native_1.View style={styles.ratingHeaderRow}>
                        <react_native_1.View>
                          <react_native_1.Text style={styles.sectionMiniLabel}>Kasih rating</react_native_1.Text>
                          <react_native_1.Text style={styles.ratingSummaryText}>{ratingSummaryText}</react_native_1.Text>
                        </react_native_1.View>
                        <react_native_1.View style={styles.ratingScoreChip}>
                          <react_native_1.Text style={styles.ratingScoreChipText}>{ratingAverage || 0}</react_native_1.Text>
                        </react_native_1.View>
                      </react_native_1.View>
                      <RatingStars_1.default rating={rating} onRate={function (value) { return rateRecipe(value); }}/>
                    </react_native_1.View>
                  </react_native_1.View>
                </react_native_1.View>

                <react_native_1.View style={styles.sectionCard}>
                  <react_native_1.Text style={styles.sectionTitle}>Bahan</react_native_1.Text>
                  {canAccessRecipe ? (ingredients.length > 0 ? (ingredients.map(function (item) { return (<react_native_1.View key={item.id} style={styles.listRow}>
                          <react_native_1.View style={styles.dot}/>
                          <react_native_1.Text style={styles.listText}>
                            {item.name} - {item.quantity}
                          </react_native_1.Text>
                        </react_native_1.View>); })) : (<react_native_1.Text style={styles.emptySectionText}>Belum ada bahan</react_native_1.Text>)) : (<react_native_1.Text style={styles.emptySectionText}>
                      Unlock resep dulu buat lihat bahan.
                    </react_native_1.Text>)}
                </react_native_1.View>

                <react_native_1.View style={styles.sectionCard}>
                  <react_native_1.Text style={styles.sectionTitle}>Langkah</react_native_1.Text>
                  {canAccessRecipe ? (steps.length > 0 ? (steps.map(function (item) { return (<react_native_1.View key={item.id} style={styles.stepCard}>
                          <react_native_1.View style={styles.stepNumber}>
                            <react_native_1.Text style={styles.stepNumberText}>{item.step_number}</react_native_1.Text>
                          </react_native_1.View>
                          <react_native_1.Text style={styles.stepText}>{item.instruction}</react_native_1.Text>
                        </react_native_1.View>); })) : (<react_native_1.Text style={styles.emptySectionText}>Belum ada langkah</react_native_1.Text>)) : (<react_native_1.Text style={styles.emptySectionText}>
                      Unlock resep dulu buat lihat langkah.
                    </react_native_1.Text>)}
                </react_native_1.View>

                <react_native_1.View style={styles.sectionCard}>
                  <react_native_1.View style={styles.commentHeaderRow}>
                    <react_native_1.Text style={styles.sectionTitle}>Komentar ({comments.length})</react_native_1.Text>
                    <react_native_1.View style={styles.commentCountBadge}>
                      <vector_icons_1.Ionicons name="sparkles-outline" size={14} color="#16A34A"/>
                      <react_native_1.Text style={styles.commentCountBadgeText}>Live</react_native_1.Text>
                    </react_native_1.View>
                  </react_native_1.View>

                  <react_native_1.Text style={styles.commentHelperText}>Diskusi langsung tampil real-time. Tahan komentar milikmu untuk edit atau hapus.</react_native_1.Text>

                  {editingCommentId ? (<react_native_1.View style={styles.editBox}>
                      <react_native_1.Text style={styles.editTitle}>Edit komentar</react_native_1.Text>
                      <react_native_1.Text style={styles.commentHelperText}>Perbarui komentarmu tanpa bikin thread baru.</react_native_1.Text>

                      <react_native_1.TextInput value={editingText} onChangeText={setEditingText} multiline style={styles.commentInput} textAlignVertical="top"/>

                      <react_native_1.View style={styles.editActionRow}>
                        <react_native_1.TouchableOpacity onPress={updateComment} style={[styles.inlineButton, { backgroundColor: "#16A34A" }]}>
                          <react_native_1.Text style={styles.inlineButtonText}>Simpan</react_native_1.Text>
                        </react_native_1.TouchableOpacity>

                        <react_native_1.TouchableOpacity onPress={cancelEditComment} style={[styles.inlineButton, { backgroundColor: "#6B7280" }]}>
                          <react_native_1.Text style={styles.inlineButtonText}>Batal</react_native_1.Text>
                        </react_native_1.TouchableOpacity>
                      </react_native_1.View>
                    </react_native_1.View>) : null}

                  <react_native_1.TextInput placeholder="Tulis komentar yang bermanfaat..." placeholderTextColor="#9CA3AF" value={text} onChangeText={setText} multiline style={styles.commentInput} textAlignVertical="top"/>

                  <react_native_1.TouchableOpacity onPress={sendComment} disabled={sending} style={[
                styles.sendButton,
                sending && { opacity: 0.7 },
            ]}>
                    <react_native_1.Text style={styles.sendButtonText}>
                      {sending ? "Mengirim..." : "Kirim Komentar"}
                    </react_native_1.Text>
                  </react_native_1.TouchableOpacity>
                </react_native_1.View>
              </react_native_1.View>
            </react_native_1.View>} ListEmptyComponent={<react_native_1.View style={{ paddingHorizontal: 16 }}>
              <react_native_1.View style={styles.commentsWrap}>
                <react_native_1.Text style={styles.emptyCommentsText}>Belum ada komentar</react_native_1.Text>
              </react_native_1.View>
            </react_native_1.View>} contentContainerStyle={{ paddingBottom: 24 }} showsVerticalScrollIndicator={false}/>

        <react_native_1.Modal visible={actionVisible} transparent animationType="slide" onRequestClose={closeCommentAction}>
          <react_native_1.View style={styles.modalOverlay}>
            <react_native_1.TouchableOpacity activeOpacity={1} onPress={closeCommentAction} style={{ flex: 1 }}/>

            <react_native_1.View style={styles.modalCard}>
              <react_native_1.View style={styles.modalHandle}/>

              <react_native_1.Text style={styles.modalTitle}>Opsi Komentar</react_native_1.Text>

              <react_native_1.TouchableOpacity onPress={handleEditComment} style={[styles.modalButton, { backgroundColor: "#F59E0B" }]}>
                <react_native_1.Text style={styles.modalButtonText}>Edit Komentar</react_native_1.Text>
              </react_native_1.TouchableOpacity>

              <react_native_1.TouchableOpacity onPress={handleDeleteComment} style={[styles.modalButton, { backgroundColor: "#DC2626" }]}>
                <react_native_1.Text style={styles.modalButtonText}>Hapus Komentar</react_native_1.Text>
              </react_native_1.TouchableOpacity>

              <react_native_1.TouchableOpacity onPress={closeCommentAction} style={[styles.modalButton, { backgroundColor: "#E5E7EB" }]}>
                <react_native_1.Text style={[styles.modalButtonText, { color: "#111827" }]}>
                  Batal
                </react_native_1.Text>
              </react_native_1.TouchableOpacity>
            </react_native_1.View>
          </react_native_1.View>
        </react_native_1.Modal>
      </react_native_1.View>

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
    heroImage: {
        width: "100%",
        height: 250,
    },
    heroPlaceholder: {
        backgroundColor: "#F3F4F6",
        justifyContent: "center",
        alignItems: "center",
    },
    contentWrap: {
        marginTop: -24,
        paddingHorizontal: 16,
    },
    headerCard: {
        backgroundColor: "#FFFFFF",
        borderRadius: 24,
        padding: 18,
        marginBottom: 16,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.05,
        shadowRadius: 16,
        elevation: 3,
    },
    badgeRow: {
        flexDirection: "row",
        marginBottom: 10,
    },
    badge: {
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 999,
    },
    badgeText: {
        fontSize: 11,
        fontWeight: "800",
    },
    title: {
        fontSize: 28,
        lineHeight: 34,
        fontWeight: "800",
        color: "#111827",
        marginBottom: 8,
    },
    description: {
        color: "#6B7280",
        fontSize: 15,
        lineHeight: 23,
        marginBottom: 10,
    },
    coinBox: {
        backgroundColor: "#F9FAFB",
        borderWidth: 1,
        borderColor: "#E5E7EB",
        borderRadius: 18,
        padding: 14,
        marginBottom: 12,
    },
    coinBoxLabel: {
        fontSize: 12,
        color: "#6B7280",
        marginBottom: 4,
    },
    coinBoxValue: {
        fontSize: 22,
        fontWeight: "800",
        color: "#111827",
    },
    buyButton: {
        backgroundColor: "#16A34A",
        paddingVertical: 14,
        borderRadius: 16,
        alignItems: "center",
        marginBottom: 14,
    },
    buyButtonText: {
        color: "#fff",
        fontWeight: "800",
    },
    actionBlock: {
        marginTop: 6,
    },
    bookmarkButton: {
        backgroundColor: "#16A34A",
        borderRadius: 16,
        paddingVertical: 14,
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "row",
        gap: 8,
        marginBottom: 14,
    },
    bookmarkButtonText: {
        color: "#fff",
        fontWeight: "800",
    },
    ratingWrap: {
        backgroundColor: "#F9FAFB",
        borderWidth: 1,
        borderColor: "#E5E7EB",
        borderRadius: 18,
        padding: 14,
    },
    ratingHeaderRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 10,
        gap: 12,
    },
    ratingSummaryText: {
        color: "#6B7280",
        fontSize: 12,
        fontWeight: "700",
    },
    ratingScoreChip: {
        minWidth: 46,
        height: 46,
        borderRadius: 16,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#ECFDF5",
    },
    ratingScoreChipText: {
        color: "#16A34A",
        fontSize: 16,
        fontWeight: "900",
    },
    sectionMiniLabel: {
        fontSize: 13,
        fontWeight: "700",
        color: "#374151",
        marginBottom: 10,
    },
    sectionCard: {
        backgroundColor: "#FFFFFF",
        borderRadius: 24,
        padding: 18,
        marginBottom: 16,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.04,
        shadowRadius: 16,
        elevation: 2,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: "800",
        color: "#111827",
        marginBottom: 14,
    },
    commentHeaderRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
    },
    commentCountBadge: {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        paddingHorizontal: 10,
        paddingVertical: 7,
        borderRadius: 999,
        backgroundColor: "#F0FDF4",
        borderWidth: 1,
        borderColor: "#DCFCE7",
    },
    commentCountBadgeText: {
        color: "#166534",
        fontWeight: "800",
        fontSize: 12,
    },
    commentHelperText: {
        marginTop: -4,
        marginBottom: 14,
        color: "#6B7280",
        fontSize: 12,
        lineHeight: 18,
    },
    listRow: {
        flexDirection: "row",
        alignItems: "flex-start",
        marginBottom: 10,
    },
    dot: {
        width: 8,
        height: 8,
        borderRadius: 999,
        backgroundColor: "#16A34A",
        marginTop: 7,
        marginRight: 10,
    },
    listText: {
        flex: 1,
        color: "#374151",
        lineHeight: 21,
    },
    emptySectionText: {
        color: "#6B7280",
    },
    stepCard: {
        flexDirection: "row",
        alignItems: "flex-start",
        backgroundColor: "#F9FAFB",
        borderWidth: 1,
        borderColor: "#F3F4F6",
        borderRadius: 18,
        padding: 14,
        marginBottom: 10,
    },
    stepNumber: {
        width: 30,
        height: 30,
        borderRadius: 15,
        backgroundColor: "#ECFDF5",
        alignItems: "center",
        justifyContent: "center",
        marginRight: 12,
    },
    stepNumberText: {
        color: "#16A34A",
        fontWeight: "800",
    },
    stepText: {
        flex: 1,
        color: "#374151",
        lineHeight: 21,
    },
    commentInput: {
        backgroundColor: "#F9FAFB",
        borderWidth: 1,
        borderColor: "#E5E7EB",
        borderRadius: 16,
        paddingHorizontal: 14,
        paddingVertical: 14,
        minHeight: 90,
        marginBottom: 12,
        color: "#111827",
    },
    sendButton: {
        backgroundColor: "#111827",
        paddingVertical: 15,
        borderRadius: 16,
        alignItems: "center",
    },
    sendButtonText: {
        color: "#fff",
        fontWeight: "800",
    },
    editBox: {
        marginBottom: 12,
        borderWidth: 1,
        borderColor: "#FDE68A",
        borderRadius: 18,
        padding: 12,
        backgroundColor: "#FFF7ED",
    },
    editTitle: {
        fontWeight: "800",
        marginBottom: 8,
        color: "#111827",
    },
    editActionRow: {
        flexDirection: "row",
        gap: 10,
    },
    inlineButton: {
        flex: 1,
        paddingVertical: 12,
        borderRadius: 14,
        alignItems: "center",
    },
    inlineButtonText: {
        color: "#fff",
        fontWeight: "800",
    },
    commentsWrap: {
        backgroundColor: "#FFFFFF",
        borderRadius: 24,
        padding: 18,
    },
    emptyCommentsText: {
        textAlign: "center",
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
        fontSize: 16,
        fontWeight: "800",
        marginBottom: 16,
        textAlign: "center",
        color: "#111827",
    },
    modalButton: {
        paddingVertical: 15,
        borderRadius: 16,
        alignItems: "center",
        marginBottom: 10,
    },
    modalButtonText: {
        color: "#fff",
        fontWeight: "800",
    },
});
