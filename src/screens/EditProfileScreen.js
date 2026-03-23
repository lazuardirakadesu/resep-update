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
exports.default = EditProfileScreen;
var react_1 = require("react");
var react_native_1 = require("react-native");
var ImagePicker = require("expo-image-picker");
var supabase_1 = require("../services/supabase");
var AppDialog_1 = require("../components/AppDialog");
function EditProfileScreen(_a) {
    var _b;
    var navigation = _a.navigation;
    var _c = (0, react_1.useState)(""), userId = _c[0], setUserId = _c[1];
    var _d = (0, react_1.useState)(""), username = _d[0], setUsername = _d[1];
    var _e = (0, react_1.useState)(""), bio = _e[0], setBio = _e[1];
    var _f = (0, react_1.useState)(""), email = _f[0], setEmail = _f[1];
    var _g = (0, react_1.useState)(null), avatarUrl = _g[0], setAvatarUrl = _g[1];
    var _h = (0, react_1.useState)(true), loading = _h[0], setLoading = _h[1];
    var _j = (0, react_1.useState)(false), saving = _j[0], setSaving = _j[1];
    var _k = (0, react_1.useState)("idle"), usernameStatus = _k[0], setUsernameStatus = _k[1];
    var initialUsernameRef = (0, react_1.useRef)("");
    var _l = (0, react_1.useState)(false), dialogVisible = _l[0], setDialogVisible = _l[1];
    var _m = (0, react_1.useState)(""), dialogTitle = _m[0], setDialogTitle = _m[1];
    var _o = (0, react_1.useState)(""), dialogMessage = _o[0], setDialogMessage = _o[1];
    (0, react_1.useEffect)(function () {
        loadProfile();
    }, []);
    (0, react_1.useEffect)(function () {
        if (!userId)
            return;
        var trimmed = username.trim().toLowerCase();
        if (!trimmed) {
            setUsernameStatus("idle");
            return;
        }
        if (!isValidUsername(trimmed)) {
            setUsernameStatus("invalid");
            return;
        }
        if (trimmed === initialUsernameRef.current) {
            setUsernameStatus("idle");
            return;
        }
        var timeout = setTimeout(function () {
            checkUsername(trimmed);
        }, 500);
        return function () { return clearTimeout(timeout); };
    }, [username, userId]);
    function showDialog(title, message) {
        setDialogTitle(title);
        setDialogMessage(message);
        setDialogVisible(true);
    }
    function handleDialogClose() {
        setDialogVisible(false);
        if (dialogTitle === "Sukses") {
            navigation.goBack();
        }
    }
    function isValidUsername(value) {
        return /^[a-z0-9_]+$/.test(value);
    }
    function handleChangeUsername(value) {
        setUsername(value.toLowerCase());
    }
    function loadProfile() {
        return __awaiter(this, void 0, void 0, function () {
            var _a, user, userError, _b, data, error, loadedUsername;
            var _c, _d, _e, _f;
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
                        setUserId(user.id);
                        return [4 /*yield*/, supabase_1.supabase
                                .from("profiles")
                                .select("username, bio, email, avatar_url")
                                .eq("id", user.id)
                                .single()];
                    case 2:
                        _b = _g.sent(), data = _b.data, error = _b.error;
                        if (error) {
                            console.log("load profile error:", error);
                            showDialog("Error", "Gagal ambil profile");
                            setLoading(false);
                            return [2 /*return*/];
                        }
                        loadedUsername = ((_c = data === null || data === void 0 ? void 0 : data.username) !== null && _c !== void 0 ? _c : "").toLowerCase();
                        setUsername(loadedUsername);
                        setBio((_d = data === null || data === void 0 ? void 0 : data.bio) !== null && _d !== void 0 ? _d : "");
                        setEmail((_e = data === null || data === void 0 ? void 0 : data.email) !== null && _e !== void 0 ? _e : "");
                        setAvatarUrl((_f = data === null || data === void 0 ? void 0 : data.avatar_url) !== null && _f !== void 0 ? _f : null);
                        initialUsernameRef.current = loadedUsername;
                        setLoading(false);
                        return [2 /*return*/];
                }
            });
        });
    }
    function checkUsername(value) {
        return __awaiter(this, void 0, void 0, function () {
            var _a, data, error;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        setUsernameStatus("checking");
                        return [4 /*yield*/, supabase_1.supabase
                                .from("profiles")
                                .select("id")
                                .eq("username", value)
                                .neq("id", userId)
                                .limit(1)];
                    case 1:
                        _a = _b.sent(), data = _a.data, error = _a.error;
                        if (error) {
                            console.log("check username error:", error);
                            setUsernameStatus("idle");
                            return [2 /*return*/];
                        }
                        if (data && data.length > 0) {
                            setUsernameStatus("taken");
                            return [2 /*return*/];
                        }
                        setUsernameStatus("available");
                        return [2 /*return*/];
                }
            });
        });
    }
    function pickImage() {
        return __awaiter(this, void 0, void 0, function () {
            var result;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, ImagePicker.launchImageLibraryAsync({
                            mediaTypes: ImagePicker.MediaTypeOptions.Images,
                            allowsEditing: true,
                            aspect: [1, 1],
                            quality: 0.8,
                        })];
                    case 1:
                        result = _a.sent();
                        if (!!result.canceled) return [3 /*break*/, 3];
                        return [4 /*yield*/, uploadAvatar(result.assets[0].uri)];
                    case 2:
                        _a.sent();
                        _a.label = 3;
                    case 3: return [2 /*return*/];
                }
            });
        });
    }
    function uploadAvatar(uri) {
        return __awaiter(this, void 0, void 0, function () {
            var response, blob, ext, fileName, uploadError, data, error_1;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 4, , 5]);
                        setSaving(true);
                        return [4 /*yield*/, fetch(uri)];
                    case 1:
                        response = _a.sent();
                        return [4 /*yield*/, response.blob()];
                    case 2:
                        blob = _a.sent();
                        ext = uri.split(".").pop() || "jpg";
                        fileName = "avatars/".concat(userId, "-").concat(Date.now(), ".").concat(ext);
                        return [4 /*yield*/, supabase_1.supabase.storage
                                .from("avatars")
                                .upload(fileName, blob, {
                                contentType: blob.type || "image/jpeg",
                                upsert: true,
                            })];
                    case 3:
                        uploadError = (_a.sent()).error;
                        if (uploadError) {
                            console.log("upload avatar error:", uploadError);
                            showDialog("Error", "Gagal upload avatar");
                            setSaving(false);
                            return [2 /*return*/];
                        }
                        data = supabase_1.supabase.storage
                            .from("avatars")
                            .getPublicUrl(fileName).data;
                        setAvatarUrl(data.publicUrl);
                        setSaving(false);
                        return [3 /*break*/, 5];
                    case 4:
                        error_1 = _a.sent();
                        console.log("upload avatar catch:", error_1);
                        showDialog("Error", "Gagal upload avatar");
                        setSaving(false);
                        return [3 /*break*/, 5];
                    case 5: return [2 /*return*/];
                }
            });
        });
    }
    function saveProfile() {
        return __awaiter(this, void 0, void 0, function () {
            var finalUsername, error;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        finalUsername = username.trim().toLowerCase();
                        if (!finalUsername) {
                            showDialog("Error", "Username wajib diisi");
                            return [2 /*return*/];
                        }
                        if (!isValidUsername(finalUsername)) {
                            showDialog("Error", "Username cuma boleh huruf kecil, angka, underscore");
                            return [2 /*return*/];
                        }
                        if (usernameStatus === "checking") {
                            showDialog("Tunggu", "Username lagi dicek");
                            return [2 /*return*/];
                        }
                        if (usernameStatus === "taken") {
                            showDialog("Error", "Username udah dipake");
                            return [2 /*return*/];
                        }
                        setSaving(true);
                        return [4 /*yield*/, supabase_1.supabase
                                .from("profiles")
                                .update({
                                username: finalUsername,
                                bio: bio.trim(),
                                avatar_url: avatarUrl,
                            })
                                .eq("id", userId)];
                    case 1:
                        error = (_a.sent()).error;
                        setSaving(false);
                        if (error) {
                            console.log("save profile error:", error);
                            showDialog("Error", "Gagal update profile");
                            return [2 /*return*/];
                        }
                        showDialog("Sukses", "Profile berhasil diupdate");
                        return [2 /*return*/];
                }
            });
        });
    }
    function renderUsernameStatus() {
        if (usernameStatus === "checking") {
            return <react_native_1.Text style={styles.checkingText}>Ngecek username...</react_native_1.Text>;
        }
        if (usernameStatus === "available") {
            return <react_native_1.Text style={styles.availableText}>Username tersedia</react_native_1.Text>;
        }
        if (usernameStatus === "taken") {
            return <react_native_1.Text style={styles.takenText}>Username udah dipake</react_native_1.Text>;
        }
        if (usernameStatus === "invalid") {
            return (<react_native_1.Text style={styles.takenText}>
          Cuma boleh huruf kecil, angka, underscore
        </react_native_1.Text>);
        }
        return null;
    }
    if (loading) {
        return (<react_native_1.View style={styles.center}>
        <react_native_1.ActivityIndicator size="large"/>
      </react_native_1.View>);
    }
    return (<>
      <react_native_1.ScrollView style={styles.container} contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
        <react_native_1.View style={styles.avatarWrap}>
          {avatarUrl ? (<react_native_1.Image source={{ uri: avatarUrl }} style={styles.avatar}/>) : (<react_native_1.View style={styles.avatarPlaceholder}>
              <react_native_1.Text style={styles.avatarText}>
                {((_b = username === null || username === void 0 ? void 0 : username.charAt(0)) === null || _b === void 0 ? void 0 : _b.toUpperCase()) || "U"}
              </react_native_1.Text>
            </react_native_1.View>)}

          <react_native_1.TouchableOpacity style={styles.avatarButton} onPress={pickImage}>
            <react_native_1.Text style={styles.avatarButtonText}>
              {saving ? "Loading..." : "Pilih Avatar"}
            </react_native_1.Text>
          </react_native_1.TouchableOpacity>
        </react_native_1.View>

        <react_native_1.Text style={styles.label}>Username</react_native_1.Text>
        <react_native_1.TextInput value={username} onChangeText={handleChangeUsername} autoCapitalize="none" autoCorrect={false} style={styles.input} placeholder="Masukkan username"/>
        {renderUsernameStatus()}

        <react_native_1.Text style={styles.helper}>
          Username cuma boleh huruf kecil, angka, underscore
        </react_native_1.Text>

        <react_native_1.Text style={styles.label}>Email</react_native_1.Text>
        <react_native_1.TextInput value={email} editable={false} style={[styles.input, styles.disabledInput]}/>

        <react_native_1.Text style={styles.label}>Bio</react_native_1.Text>
        <react_native_1.TextInput value={bio} onChangeText={setBio} multiline textAlignVertical="top" style={[styles.input, { minHeight: 100 }]} placeholder="Tulis bio singkat"/>

        <react_native_1.TouchableOpacity style={[
            styles.saveButton,
            (saving || usernameStatus === "checking") && { opacity: 0.7 },
        ]} onPress={saveProfile} disabled={saving || usernameStatus === "checking"}>
          <react_native_1.Text style={styles.saveButtonText}>
            {saving ? "Loading..." : "Simpan Perubahan"}
          </react_native_1.Text>
        </react_native_1.TouchableOpacity>
      </react_native_1.ScrollView>

      <AppDialog_1.default visible={dialogVisible} title={dialogTitle} message={dialogMessage} onClose={handleDialogClose}/>
    </>);
}
var styles = react_native_1.StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#fff",
    },
    center: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
    },
    avatarWrap: {
        alignItems: "center",
        marginBottom: 24,
    },
    avatar: {
        width: 96,
        height: 96,
        borderRadius: 48,
        marginBottom: 12,
    },
    avatarPlaceholder: {
        width: 96,
        height: 96,
        borderRadius: 48,
        backgroundColor: "#bbb",
        alignItems: "center",
        justifyContent: "center",
        marginBottom: 12,
    },
    avatarText: {
        color: "#fff",
        fontSize: 30,
        fontWeight: "700",
    },
    avatarButton: {
        backgroundColor: "#2563eb",
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 10,
    },
    avatarButtonText: {
        color: "#fff",
        fontWeight: "700",
    },
    label: {
        fontSize: 15,
        fontWeight: "600",
        marginBottom: 8,
        color: "#111",
    },
    input: {
        borderWidth: 1,
        borderColor: "#ddd",
        borderRadius: 10,
        paddingHorizontal: 12,
        paddingVertical: 12,
        marginBottom: 8,
    },
    disabledInput: {
        backgroundColor: "#f3f4f6",
        color: "#666",
    },
    helper: {
        color: "#666",
        marginBottom: 16,
        fontSize: 12,
    },
    checkingText: {
        color: "#d97706",
        marginBottom: 8,
        fontSize: 13,
    },
    availableText: {
        color: "#16a34a",
        marginBottom: 8,
        fontSize: 13,
    },
    takenText: {
        color: "#dc2626",
        marginBottom: 8,
        fontSize: 13,
    },
    saveButton: {
        backgroundColor: "#16a34a",
        paddingVertical: 14,
        borderRadius: 10,
        alignItems: "center",
        marginTop: 8,
    },
    saveButtonText: {
        color: "#fff",
        fontWeight: "700",
    },
});
