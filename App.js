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
exports.default = App;
var react_1 = require("react");
var native_1 = require("@react-navigation/native");
var async_storage_1 = require("@react-native-async-storage/async-storage");
var supabase_1 = require("./src/services/supabase");
var RootNavigator_1 = require("./src/navigation/RootNavigator");
var navigationService_1 = require("./src/services/navigationService");
var AppLoadingScreen_1 = require("./src/components/AppLoadingScreen");
function App() {
    var _a = (0, react_1.useState)("loading"), authState = _a[0], setAuthState = _a[1];
    var _b = (0, react_1.useState)("Mengecek sesi login"), loadingMessage = _b[0], setLoadingMessage = _b[1];
    var _c = (0, react_1.useState)(0.18), loadingProgress = _c[0], setLoadingProgress = _c[1];
    var banChannelRef = (0, react_1.useRef)(null);
    var currentUserIdRef = (0, react_1.useRef)(null);
    (0, react_1.useEffect)(function () {
        var isMounted = true;
        var subscription = null;
        function init() {
            return __awaiter(this, void 0, void 0, function () {
                var data;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            setLoadingMessage("Mengecek sesi login");
                            setLoadingProgress(0.2);
                            return [4 /*yield*/, resolveSession()];
                        case 1:
                            _a.sent();
                            data = supabase_1.supabase.auth.onAuthStateChange(function (_event, session) {
                                if (!isMounted)
                                    return;
                                setTimeout(function () {
                                    resolveSession(session);
                                }, 0);
                            }).data;
                            subscription = data.subscription;
                            return [2 /*return*/];
                    }
                });
            });
        }
        init();
        return function () {
            isMounted = false;
            if (subscription)
                subscription.unsubscribe();
            removeBanChannel();
        };
    }, []);
    function resolveSession(forcedSession) {
        return __awaiter(this, void 0, void 0, function () {
            var session, _a, userId, _b, profile, error, role, error_1;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        _c.trys.push([0, 13, , 15]);
                        setLoadingMessage("Menyambungkan akun");
                        setLoadingProgress(0.35);
                        if (!(forcedSession !== null && forcedSession !== void 0)) return [3 /*break*/, 1];
                        _a = forcedSession;
                        return [3 /*break*/, 3];
                    case 1: return [4 /*yield*/, supabase_1.supabase.auth.getSession()];
                    case 2:
                        _a = (_c.sent()).data.session;
                        _c.label = 3;
                    case 3:
                        session = _a;
                        if (!!(session === null || session === void 0 ? void 0 : session.user)) return [3 /*break*/, 5];
                        return [4 /*yield*/, async_storage_1.default.removeItem("app_role")];
                    case 4:
                        _c.sent();
                        currentUserIdRef.current = null;
                        removeBanChannel();
                        setLoadingMessage("Siap digunakan");
                        setLoadingProgress(1);
                        setAuthState("guest");
                        return [2 /*return*/];
                    case 5:
                        userId = session.user.id;
                        setLoadingMessage("Memuat profil pengguna");
                        setLoadingProgress(0.6);
                        return [4 /*yield*/, supabase_1.supabase
                                .from("profiles")
                                .select("role, is_banned")
                                .eq("id", userId)
                                .maybeSingle()];
                    case 6:
                        _b = _c.sent(), profile = _b.data, error = _b.error;
                        if (!error) return [3 /*break*/, 8];
                        console.log("PROFILE CHECK ERROR:", error);
                        return [4 /*yield*/, async_storage_1.default.removeItem("app_role")];
                    case 7:
                        _c.sent();
                        setAuthState("guest");
                        return [2 /*return*/];
                    case 8:
                        if (!(profile === null || profile === void 0 ? void 0 : profile.is_banned)) return [3 /*break*/, 11];
                        return [4 /*yield*/, supabase_1.supabase.auth.signOut()];
                    case 9:
                        _c.sent();
                        return [4 /*yield*/, async_storage_1.default.removeItem("app_role")];
                    case 10:
                        _c.sent();
                        currentUserIdRef.current = null;
                        removeBanChannel();
                        setAuthState("guest");
                        return [2 /*return*/];
                    case 11:
                        role = (profile === null || profile === void 0 ? void 0 : profile.role) === "admin" ? "admin" : "user";
                        return [4 /*yield*/, async_storage_1.default.setItem("app_role", role)];
                    case 12:
                        _c.sent();
                        if (currentUserIdRef.current !== userId) {
                            currentUserIdRef.current = userId;
                            subscribeBanChannel(userId);
                        }
                        setLoadingMessage(role === "admin" ? "Menyiapkan dashboard admin" : "Menyiapkan resep favoritmu");
                        setLoadingProgress(1);
                        setAuthState(role);
                        return [3 /*break*/, 15];
                    case 13:
                        error_1 = _c.sent();
                        console.log("RESOLVE SESSION ERROR:", error_1);
                        return [4 /*yield*/, async_storage_1.default.removeItem("app_role")];
                    case 14:
                        _c.sent();
                        currentUserIdRef.current = null;
                        removeBanChannel();
                        setAuthState("guest");
                        return [3 /*break*/, 15];
                    case 15: return [2 /*return*/];
                }
            });
        });
    }
    function removeBanChannel() {
        if (banChannelRef.current) {
            supabase_1.supabase.removeChannel(banChannelRef.current);
            banChannelRef.current = null;
        }
    }
    function subscribeBanChannel(userId) {
        var _this = this;
        removeBanChannel();
        banChannelRef.current = supabase_1.supabase
            .channel("profile-ban-".concat(userId))
            .on("postgres_changes", {
            event: "UPDATE",
            schema: "public",
            table: "profiles",
            filter: "id=eq.".concat(userId),
        }, function (payload) { return __awaiter(_this, void 0, void 0, function () {
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        if (!((_a = payload.new) === null || _a === void 0 ? void 0 : _a.is_banned)) return [3 /*break*/, 3];
                        return [4 /*yield*/, supabase_1.supabase.auth.signOut()];
                    case 1:
                        _b.sent();
                        return [4 /*yield*/, async_storage_1.default.removeItem("app_role")];
                    case 2:
                        _b.sent();
                        currentUserIdRef.current = null;
                        removeBanChannel();
                        setAuthState("guest");
                        _b.label = 3;
                    case 3: return [2 /*return*/];
                }
            });
        }); })
            .subscribe();
    }
    if (authState === "loading") {
        return (<AppLoadingScreen_1.default title="Sebentar ya, dapur digitalmu lagi disiapkan" message={loadingMessage} progress={loadingProgress}/>);
    }
    return (<native_1.NavigationContainer ref={navigationService_1.navigationRef}>
      <RootNavigator_1.default authState={authState}/>
    </native_1.NavigationContainer>);
}
