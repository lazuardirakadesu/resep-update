"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = IngredientItem;
var react_native_1 = require("react-native");
var vector_icons_1 = require("@expo/vector-icons");
function IngredientItem(_a) {
    var index = _a.index, name = _a.name, quantity = _a.quantity, onChangeName = _a.onChangeName, onChangeQuantity = _a.onChangeQuantity, onRemove = _a.onRemove;
    return (<react_native_1.View style={styles.card}>
      <react_native_1.View style={styles.headerRow}>
        <react_native_1.View style={styles.indexBadge}>
          <react_native_1.Text style={styles.indexBadgeText}>{index + 1}</react_native_1.Text>
        </react_native_1.View>

        <react_native_1.Text style={styles.title}>Bahan</react_native_1.Text>

        <react_native_1.TouchableOpacity onPress={onRemove} style={styles.deleteIconButton} activeOpacity={0.8}>
          <vector_icons_1.Ionicons name="trash-outline" size={18} color="#DC2626"/>
        </react_native_1.TouchableOpacity>
      </react_native_1.View>

      <react_native_1.Text style={styles.label}>Nama bahan</react_native_1.Text>
      <react_native_1.TextInput value={name} onChangeText={onChangeName} placeholder="Contoh: Bawang putih" placeholderTextColor="#9CA3AF" style={styles.input}/>

      <react_native_1.Text style={styles.label}>Jumlah</react_native_1.Text>
      <react_native_1.TextInput value={quantity} onChangeText={onChangeQuantity} placeholder="Contoh: 2 siung" placeholderTextColor="#9CA3AF" style={styles.input}/>

      <react_native_1.TouchableOpacity onPress={onRemove} style={styles.deleteButton} activeOpacity={0.9}>
        <react_native_1.Text style={styles.deleteButtonText}>Hapus Bahan</react_native_1.Text>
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
    input: {
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#E5E7EB",
        borderRadius: 16,
        paddingHorizontal: 14,
        paddingVertical: 13,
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
