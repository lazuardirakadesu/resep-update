"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = AppDialog;
var react_native_1 = require("react-native");
function AppDialog(_a) {
    var visible = _a.visible, title = _a.title, message = _a.message, onClose = _a.onClose, _b = _a.buttonText, buttonText = _b === void 0 ? "Oke" : _b, _c = _a.confirmText, confirmText = _c === void 0 ? "Lanjut" : _c, onConfirm = _a.onConfirm, _d = _a.showCancel, showCancel = _d === void 0 ? false : _d, _e = _a.cancelText, cancelText = _e === void 0 ? "Batal" : _e;
    return (<react_native_1.Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <react_native_1.View style={styles.overlay}>
        <react_native_1.View style={styles.card}>
          <react_native_1.Text style={styles.title}>{title}</react_native_1.Text>
          <react_native_1.Text style={styles.message}>{message}</react_native_1.Text>

          {onConfirm ? (<react_native_1.View style={styles.actionRow}>
              {showCancel ? (<react_native_1.TouchableOpacity style={styles.secondaryButton} onPress={onClose}>
                  <react_native_1.Text style={styles.secondaryButtonText}>{cancelText}</react_native_1.Text>
                </react_native_1.TouchableOpacity>) : null}

              <react_native_1.TouchableOpacity style={[styles.primaryButton, !showCancel && { flex: 1 }]} onPress={onConfirm}>
                <react_native_1.Text style={styles.primaryButtonText}>{confirmText}</react_native_1.Text>
              </react_native_1.TouchableOpacity>
            </react_native_1.View>) : (<react_native_1.TouchableOpacity style={styles.primaryButton} onPress={onClose}>
              <react_native_1.Text style={styles.primaryButtonText}>{buttonText}</react_native_1.Text>
            </react_native_1.TouchableOpacity>)}
        </react_native_1.View>
      </react_native_1.View>
    </react_native_1.Modal>);
}
var styles = react_native_1.StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.35)",
        justifyContent: "center",
        alignItems: "center",
        padding: 24,
    },
    card: {
        width: "100%",
        backgroundColor: "#FFFFFF",
        borderRadius: 24,
        padding: 20,
    },
    title: {
        fontSize: 20,
        fontWeight: "800",
        color: "#111827",
        marginBottom: 10,
    },
    message: {
        fontSize: 14,
        lineHeight: 22,
        color: "#4B5563",
        marginBottom: 18,
    },
    actionRow: {
        flexDirection: "row",
        gap: 10,
    },
    primaryButton: {
        backgroundColor: "#16A34A",
        paddingVertical: 14,
        borderRadius: 16,
        alignItems: "center",
        flex: 1,
    },
    primaryButtonText: {
        color: "#fff",
        fontWeight: "800",
        fontSize: 15,
    },
    secondaryButton: {
        backgroundColor: "#E5E7EB",
        paddingVertical: 14,
        borderRadius: 16,
        alignItems: "center",
        flex: 1,
    },
    secondaryButtonText: {
        color: "#111827",
        fontWeight: "800",
        fontSize: 15,
    },
});
