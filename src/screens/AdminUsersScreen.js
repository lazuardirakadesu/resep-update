"use strict";
var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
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
exports.default = AdminUsersScreen;
var react_1 = require("react");
var react_native_1 = require("react-native");
var async_storage_1 = require("@react-native-async-storage/async-storage");
var vector_icons_1 = require("@expo/vector-icons");
var native_1 = require("@react-navigation/native");
var supabase_1 = require("../services/supabase");
var AppDialog_1 = require("../components/AppDialog");
function AdminUsersScreen(_a) {
    var navigation = _a.navigation;
    var _b = (0, react_1.useState)([]), users = _b[0], setUsers = _b[1];
    var _c = (0, react_1.useState)([]), filteredUsers = _c[0], setFilteredUsers = _c[1];
    var _d = (0, react_1.useState)(true), loading = _d[0], setLoading = _d[1];
    var _e = (0, react_1.useState)(false), refreshing = _e[0], setRefreshing = _e[1];
    var _f = (0, react_1.useState)(""), search = _f[0], setSearch = _f[1];
    var _g = (0, react_1.useState)(null), updatingId = _g[0], setUpdatingId = _g[1];
    var _h = (0, react_1.useState)(""), currentAdminId = _h[0], setCurrentAdminId = _h[1];
    var _j = (0, react_1.useState)(false), banModalVisible = _j[0], setBanModalVisible = _j[1];
    var _k = (0, react_1.useState)(null), selectedUser = _k[0], setSelectedUser = _k[1];
    var _l = (0, react_1.useState)(""), banReason = _l[0], setBanReason = _l[1];
    var _m = (0, react_1.useState)(false), dialogVisible = _m[0], setDialogVisible = _m[1];
    var _o = (0, react_1.useState)(""), dialogTitle = _o[0], setDialogTitle = _o[1];
    var _p = (0, react_1.useState)(""), dialogMessage = _p[0], setDialogMessage = _p[1];
    var _q = (0, react_1.useState)("Lanjut"), dialogConfirmText = _q[0], setDialogConfirmText = _q[1];
    var _r = (0, react_1.useState)(false), dialogShowCancel = _r[0], setDialogShowCancel = _r[1];
    var _s = (0, react_1.useState)(null), dialogAction = _s[0], setDialogAction = _s[1];
    (0, react_1.useEffect)(function () {
        async_storage_1.default.getItem("app_role").then(function (role) {
            if (role !== "admin") {
                navigation.replace("Main");
            }
        });
        loadCurrentAdmin();
    }, []);
    (0, native_1.useFocusEffect)((0, react_1.useCallback)(function () {
        loadUsers();
    }, []));
    (0, react_1.useEffect)(function () {
        applySearch(search);
    }, [search, users]);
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
    function loadCurrentAdmin() {
        return __awaiter(this, void 0, void 0, function () {
            var user;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, supabase_1.supabase.auth.getUser()];
                    case 1:
                        user = (_b.sent()).data.user;
                        setCurrentAdminId((_a = user === null || user === void 0 ? void 0 : user.id) !== null && _a !== void 0 ? _a : "");
                        return [2 /*return*/];
                }
            });
        });
    }
    function loadUsers() {
        return __awaiter(this, void 0, void 0, function () {
            var _a, data, error, rows;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        setLoading(true);
                        return [4 /*yield*/, supabase_1.supabase
                                .from("profiles")
                                .select("id, username, email, role, is_banned, banned_reason")
                                .order("created_at", { ascending: false })];
                    case 1:
                        _a = _b.sent(), data = _a.data, error = _a.error;
                        if (error) {
                            console.log("admin users error:", error);
                            setUsers([]);
                            setFilteredUsers([]);
                            setLoading(false);
                            return [2 /*return*/];
                        }
                        rows = data || [];
                        setUsers(rows);
                        setFilteredUsers(rows);
                        setLoading(false);
                        return [2 /*return*/];
                }
            });
        });
    }
    function refreshUsers() {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        setRefreshing(true);
                        return [4 /*yield*/, loadUsers()];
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
            setFilteredUsers(users);
            return;
        }
        var result = users.filter(function (item) {
            var _a, _b, _c, _d;
            var username = ((_a = item.username) === null || _a === void 0 ? void 0 : _a.toLowerCase()) || "";
            var email = ((_b = item.email) === null || _b === void 0 ? void 0 : _b.toLowerCase()) || "";
            var role = ((_c = item.role) === null || _c === void 0 ? void 0 : _c.toLowerCase()) || "";
            var banned = item.is_banned ? "banned" : "active";
            var reason = ((_d = item.banned_reason) === null || _d === void 0 ? void 0 : _d.toLowerCase()) || "";
            return (username.includes(keyword) ||
                email.includes(keyword) ||
                role.includes(keyword) ||
                banned.includes(keyword) ||
                reason.includes(keyword));
        });
        setFilteredUsers(result);
    }
    function confirmChangeRole(item) {
        var isAdmin = item.role === "admin";
        var nextRole = isAdmin ? "user" : "admin";
        if (item.id === currentAdminId && isAdmin) {
            showDialog("Gak bisa", "Lu gak bisa nurunin role admin yang lagi dipake");
            return;
        }
        showConfirm("Ubah Role", "Yakin mau ubah ".concat(item.username || "user", " jadi ").concat(nextRole, "?"), function () {
            closeDialog();
            updateRole(item.id, nextRole);
        }, "Ubah");
    }
    function updateRole(userId, nextRole) {
        return __awaiter(this, void 0, void 0, function () {
            var error, error_1;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 2, , 3]);
                        setUpdatingId(userId);
                        return [4 /*yield*/, supabase_1.supabase
                                .from("profiles")
                                .update({ role: nextRole })
                                .eq("id", userId)];
                    case 1:
                        error = (_a.sent()).error;
                        setUpdatingId(null);
                        if (error) {
                            console.log("update role error:", error);
                            showDialog("Error", "Gagal ubah role");
                            return [2 /*return*/];
                        }
                        setUsers(function (prev) {
                            return prev.map(function (item) {
                                return item.id === userId ? __assign(__assign({}, item), { role: nextRole }) : item;
                            });
                        });
                        setFilteredUsers(function (prev) {
                            return prev.map(function (item) {
                                return item.id === userId ? __assign(__assign({}, item), { role: nextRole }) : item;
                            });
                        });
                        return [3 /*break*/, 3];
                    case 2:
                        error_1 = _a.sent();
                        console.log("update role catch:", error_1);
                        setUpdatingId(null);
                        showDialog("Error", "Terjadi error");
                        return [3 /*break*/, 3];
                    case 3: return [2 /*return*/];
                }
            });
        });
    }
    function openBanModal(item) {
        if (item.id === currentAdminId) {
            showDialog("Gak bisa", "Lu gak bisa ban akun admin yang lagi dipake");
            return;
        }
        setSelectedUser(item);
        setBanReason(item.banned_reason || "");
        setBanModalVisible(true);
    }
    function closeBanModal() {
        setBanModalVisible(false);
        setSelectedUser(null);
        setBanReason("");
    }
    function submitBan() {
        return __awaiter(this, void 0, void 0, function () {
            var error, error_2;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (!selectedUser)
                            return [2 /*return*/];
                        if (!banReason.trim()) {
                            showDialog("Error", "Alasan ban wajib diisi");
                            return [2 /*return*/];
                        }
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 3, , 4]);
                        setUpdatingId(selectedUser.id);
                        return [4 /*yield*/, supabase_1.supabase
                                .from("profiles")
                                .update({
                                is_banned: true,
                                banned_reason: banReason.trim(),
                            })
                                .eq("id", selectedUser.id)];
                    case 2:
                        error = (_a.sent()).error;
                        setUpdatingId(null);
                        if (error) {
                            console.log("ban user error:", error);
                            showDialog("Error", "Gagal ban user");
                            return [2 /*return*/];
                        }
                        setUsers(function (prev) {
                            return prev.map(function (item) {
                                return item.id === selectedUser.id
                                    ? __assign(__assign({}, item), { is_banned: true, banned_reason: banReason.trim() }) : item;
                            });
                        });
                        setFilteredUsers(function (prev) {
                            return prev.map(function (item) {
                                return item.id === selectedUser.id
                                    ? __assign(__assign({}, item), { is_banned: true, banned_reason: banReason.trim() }) : item;
                            });
                        });
                        closeBanModal();
                        return [3 /*break*/, 4];
                    case 3:
                        error_2 = _a.sent();
                        console.log("submit ban catch:", error_2);
                        setUpdatingId(null);
                        showDialog("Error", "Terjadi error");
                        return [3 /*break*/, 4];
                    case 4: return [2 /*return*/];
                }
            });
        });
    }
    function confirmUnban(item) {
        showConfirm("Unban User", "Yakin mau unban ".concat(item.username || "user", "?"), function () {
            closeDialog();
            unbanUser(item.id);
        }, "Unban");
    }
    function unbanUser(userId) {
        return __awaiter(this, void 0, void 0, function () {
            var error, error_3;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 2, , 3]);
                        setUpdatingId(userId);
                        return [4 /*yield*/, supabase_1.supabase
                                .from("profiles")
                                .update({
                                is_banned: false,
                                banned_reason: null,
                            })
                                .eq("id", userId)];
                    case 1:
                        error = (_a.sent()).error;
                        setUpdatingId(null);
                        if (error) {
                            console.log("unban user error:", error);
                            showDialog("Error", "Gagal unban user");
                            return [2 /*return*/];
                        }
                        setUsers(function (prev) {
                            return prev.map(function (item) {
                                return item.id === userId
                                    ? __assign(__assign({}, item), { is_banned: false, banned_reason: null }) : item;
                            });
                        });
                        setFilteredUsers(function (prev) {
                            return prev.map(function (item) {
                                return item.id === userId
                                    ? __assign(__assign({}, item), { is_banned: false, banned_reason: null }) : item;
                            });
                        });
                        return [3 /*break*/, 3];
                    case 2:
                        error_3 = _a.sent();
                        console.log("unban user catch:", error_3);
                        setUpdatingId(null);
                        showDialog("Error", "Terjadi error");
                        return [3 /*break*/, 3];
                    case 3: return [2 /*return*/];
                }
            });
        });
    }
    function renderItem(_a) {
        var _b;
        var item = _a.item;
        var isAdmin = item.role === "admin";
        var isUpdating = updatingId === item.id;
        var isMe = item.id === currentAdminId;
        var isBanned = !!item.is_banned;
        return (<react_native_1.View style={styles.card}>
        <react_native_1.View style={styles.avatarWrap}>
          <react_native_1.Text style={styles.avatarText}>
            {(((_b = item.username) === null || _b === void 0 ? void 0 : _b.charAt(0)) || "U").toUpperCase()}
          </react_native_1.Text>
        </react_native_1.View>

        <react_native_1.View style={{ flex: 1 }}>
          <react_native_1.View style={styles.rowBetween}>
            <react_native_1.Text style={styles.name}>{item.username || "User"}</react_native_1.Text>

            <react_native_1.View style={styles.badgesRow}>
              {isBanned ? (<react_native_1.View style={styles.bannedBadge}>
                  <react_native_1.Text style={styles.bannedBadgeText}>BANNED</react_native_1.Text>
                </react_native_1.View>) : null}

              <react_native_1.View style={[
                styles.roleBadge,
                { backgroundColor: isAdmin ? "#DCFCE7" : "#F3F4F6" },
            ]}>
                <react_native_1.Text style={[
                styles.roleBadgeText,
                { color: isAdmin ? "#166534" : "#6B7280" },
            ]}>
                  {isAdmin ? "Admin" : "User"}
                </react_native_1.Text>
              </react_native_1.View>
            </react_native_1.View>
          </react_native_1.View>

          <react_native_1.Text numberOfLines={1} style={styles.email}>
            {item.email || "-"}
          </react_native_1.Text>

          <react_native_1.Text numberOfLines={1} style={styles.idText}>
            {item.id}
          </react_native_1.Text>

          {isBanned && item.banned_reason ? (<react_native_1.Text style={styles.reasonText}>
              Alasan: {item.banned_reason}
            </react_native_1.Text>) : null}

          <react_native_1.View style={styles.actionRow}>
            <react_native_1.TouchableOpacity style={[
                styles.actionButton,
                isAdmin ? styles.demoteButton : styles.promoteButton,
                isUpdating && { opacity: 0.7 },
            ]} onPress={function () { return confirmChangeRole(item); }} disabled={isUpdating || (isMe && isAdmin)}>
              <react_native_1.Text style={styles.actionButtonText}>
                {isUpdating
                ? "..."
                : isAdmin
                    ? isMe
                        ? "Admin Aktif"
                        : "Jadi User"
                    : "Jadi Admin"}
              </react_native_1.Text>
            </react_native_1.TouchableOpacity>

            <react_native_1.TouchableOpacity style={[
                styles.actionButton,
                isBanned ? styles.unbanButton : styles.banButton,
                isUpdating && { opacity: 0.7 },
            ]} onPress={function () { return (isBanned ? confirmUnban(item) : openBanModal(item)); }} disabled={isUpdating || isMe}>
              <react_native_1.Text style={styles.actionButtonText}>
                {isUpdating ? "..." : isBanned ? "Unban" : "Ban"}
              </react_native_1.Text>
            </react_native_1.TouchableOpacity>
          </react_native_1.View>
        </react_native_1.View>
      </react_native_1.View>);
    }
    if (loading) {
        return (<react_native_1.View style={styles.center}>
        <react_native_1.ActivityIndicator size="large" color="#16A34A"/>
      </react_native_1.View>);
    }
    return (<>
      <react_native_1.FlatList data={filteredUsers} keyExtractor={function (item) { return item.id; }} renderItem={renderItem} refreshControl={<react_native_1.RefreshControl refreshing={refreshing} onRefresh={refreshUsers} tintColor="#16A34A"/>} ListHeaderComponent={<react_native_1.View style={styles.headerWrap}>
            <react_native_1.View style={styles.searchWrap}>
              <vector_icons_1.Ionicons name="search-outline" size={18} color="#6B7280"/>
              <react_native_1.TextInput placeholder="Cari user, email, role, banned" placeholderTextColor="#9CA3AF" value={search} onChangeText={setSearch} style={styles.searchInput}/>
              {search ? (<react_native_1.TouchableOpacity onPress={function () { return setSearch(""); }}>
                  <vector_icons_1.Ionicons name="close-circle" size={18} color="#9CA3AF"/>
                </react_native_1.TouchableOpacity>) : null}
            </react_native_1.View>

            <react_native_1.Text style={styles.resultText}>
              {filteredUsers.length} user ketemu
            </react_native_1.Text>
          </react_native_1.View>} contentContainerStyle={{
            padding: 16,
            paddingBottom: 30,
            flexGrow: filteredUsers.length === 0 ? 1 : 0,
            backgroundColor: "#F8FAFC",
        }} ListEmptyComponent={<react_native_1.View style={styles.center}>
            <vector_icons_1.Ionicons name="people-outline" size={36} color="#9CA3AF"/>
            <react_native_1.Text style={styles.emptyText}>User gak ketemu</react_native_1.Text>
          </react_native_1.View>} showsVerticalScrollIndicator={false}/>

      <react_native_1.Modal visible={banModalVisible} transparent animationType="slide" onRequestClose={closeBanModal}>
        <react_native_1.View style={styles.modalOverlay}>
          <react_native_1.TouchableOpacity style={{ flex: 1 }} activeOpacity={1} onPress={closeBanModal}/>

          <react_native_1.View style={styles.modalCard}>
            <react_native_1.View style={styles.modalHandle}/>

            <react_native_1.Text style={styles.modalTitle}>Ban User</react_native_1.Text>

            <react_native_1.Text style={styles.modalSubtitle}>
              Kasih alasan ban buat {(selectedUser === null || selectedUser === void 0 ? void 0 : selectedUser.username) || "user"}
            </react_native_1.Text>

            <react_native_1.TextInput value={banReason} onChangeText={setBanReason} placeholder="Tulis alasan ban..." placeholderTextColor="#9CA3AF" multiline textAlignVertical="top" style={styles.modalInput}/>

            <react_native_1.TouchableOpacity style={styles.modalBanButton} onPress={submitBan}>
              <react_native_1.Text style={styles.modalBanButtonText}>Ban Sekarang</react_native_1.Text>
            </react_native_1.TouchableOpacity>

            <react_native_1.TouchableOpacity style={styles.modalCancelButton} onPress={closeBanModal}>
              <react_native_1.Text style={styles.modalCancelButtonText}>Batal</react_native_1.Text>
            </react_native_1.TouchableOpacity>
          </react_native_1.View>
        </react_native_1.View>
      </react_native_1.Modal>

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
});
