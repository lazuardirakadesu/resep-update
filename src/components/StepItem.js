"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = StepItem;
var react_native_1 = require("react-native");
var vector_icons_1 = require("@expo/vector-icons");
function StepItem(_a) {
    var index = _a.index, instruction = _a.instruction, onChangeInstruction = _a.onChangeInstruction, onRemove = _a.onRemove;
    return (<react_native_1.View style={styles.card}>
      <react_native_1.View style={styles.headerRow}>
        <react_native_1.View style={styles.indexBadge}>
          <react_native_1.Text style={styles.indexBadgeText}>{index + 1}</react_native_1.Text>
        </react_native_1.View>

        <react_native_1.Text style={styles.title}>Langkah</react_native_1.Text>

        <react_native_1.TouchableOpacity onPress={onRemove} style={styles.deleteIconButton} activeOpacity={0.8}>
          <vector_icons_1.Ionicons name="trash-outline" size={18} color="#DC2626"/>
        </react_native_1.TouchableOpacity>
      </react_native_1.View>

      <react_native_1.Text style={styles.label}>Instruksi</react_native_1.Text>
      <react_native_1.TextInput value={instruction} onChangeText={onChangeInstruction} placeholder="Tulis langkah masaknya di sini..." placeholderTextColor="#9CA3AF" multiline textAlignVertical="top" style={styles.textArea}/>

      <react_native_1.TouchableOpacity onPress={onRemove} style={styles.deleteButton} activeOpacity={0.9}>
        <react_native_1.Text style={styles.deleteButtonText}>Hapus Langkah</react_native_1.Text>
      </react_native_1.TouchableOpacity>
    </react_native_1.View>);
}
var styles = react_native_1.StyleSheet.create({
    card: {
        backgroundColor: "#F9FAFB",
        borderWidth: 1,
        borderColor: "#E5E7EB",
        borderRadius: 20,
        padding: 14,
        marginBottom: 12,
    },
    headerRow: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 14,
    },
    indexBadge: {
        width: 28,
        height: 28,
        borderRadius: 14,
        backgroundColor: "#ECFDF5",
        alignItems: "center",
        justifyContent: "center",
        marginRight: 10,
    },
    indexBadgeText: {
        color: "#16A34A",
        fontWeight: "800",
        fontSize: 12,
    },
    title: {
        flex: 1,
        fontSize: 15,
        fontWeight: "800",
        color: "#111827",
    },
    deleteIconButton: {
        width: 34,
        height: 34,
        borderRadius: 17,
        backgroundColor: "#FEF2F2",
        alignItems: "center",
        justifyContent: "center",
    },
    label: {
        fontSize: 12,
        fontWeight: "700",
        color: "#374151",
        marginBottom: 8,
    },
    textArea: {
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#E5E7EB",
        borderRadius: 16,
        paddingHorizontal: 14,
        paddingVertical: 13,
        minHeight: 110,
        marginBottom: 12,
        color: "#111827",
    },
    deleteButton: {
        marginTop: 2,
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#FECACA",
        paddingVertical: 12,
        borderRadius: 16,
        alignItems: "center",
    },
    deleteButtonText: {
        color: "#DC2626",
        fontWeight: "800",
    },
});
