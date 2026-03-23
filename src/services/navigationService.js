"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.navigationRef = void 0;
exports.resetToLogin = resetToLogin;
var native_1 = require("@react-navigation/native");
exports.navigationRef = (0, native_1.createNavigationContainerRef)();
function resetToLogin() {
    // Navigate to Welcome first (always exists), App.tsx will redirect to Login
    if (!exports.navigationRef.isReady())
        return;
    exports.navigationRef.dispatch(native_1.CommonActions.reset({
        index: 0,
        routes: [{ name: "Welcome" }],
    }));
}
