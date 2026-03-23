"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthContext = void 0;
exports.AuthProvider = AuthProvider;
var react_1 = require("react");
var supabase_1 = require("../services/supabase");
exports.AuthContext = (0, react_1.createContext)(null);
function AuthProvider(_a) {
    var children = _a.children;
    var _b = (0, react_1.useState)(null), user = _b[0], setUser = _b[1];
    (0, react_1.useEffect)(function () {
        supabase_1.supabase.auth.getSession().then(function (_a) {
            var _b, _c;
            var data = _a.data;
            setUser((_c = (_b = data.session) === null || _b === void 0 ? void 0 : _b.user) !== null && _c !== void 0 ? _c : null);
        });
        var listener = supabase_1.supabase.auth.onAuthStateChange(function (event, session) {
            var _a;
            setUser((_a = session === null || session === void 0 ? void 0 : session.user) !== null && _a !== void 0 ? _a : null);
        }).data;
        return function () { return listener.subscription.unsubscribe(); };
    }, []);
    return (<exports.AuthContext.Provider value={{ user: user }}>
    {children}
    </exports.AuthContext.Provider>);
}
