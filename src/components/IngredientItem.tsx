import { View, Text, TextInput, TouchableOpacity, StyleSheet } from "react-native"
import { Ionicons } from "@expo/vector-icons"

type Props = {
  index: number
  name: string
  quantity: string
  onChangeName: (value: string) => void
  onChangeQuantity: (value: string) => void
  onRemove: () => void
}

export default function IngredientItem({
  index,
  name,
  quantity,
  onChangeName,
  onChangeQuantity,
  onRemove,
}: Props) {
  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.indexBadge}>
          <Text style={styles.indexBadgeText}>{index + 1}</Text>
        </View>

        <Text style={styles.title}>Bahan</Text>

        <TouchableOpacity
          onPress={onRemove}
          style={styles.deleteIconButton}
          activeOpacity={0.8}
        >
          <Ionicons name="trash-outline" size={18} color="#DC2626" />
        </TouchableOpacity>
      </View>

      <Text style={styles.label}>Nama bahan</Text>
      <TextInput
        value={name}
        onChangeText={onChangeName}
        placeholder="Contoh: Bawang putih"
        placeholderTextColor="#9CA3AF"
        style={styles.input}
      />

      <Text style={styles.label}>Jumlah</Text>
      <TextInput
        value={quantity}
        onChangeText={onChangeQuantity}
        placeholder="Contoh: 2 siung"
        placeholderTextColor="#9CA3AF"
        style={styles.input}
      />

      <TouchableOpacity onPress={onRemove} style={styles.deleteButton} activeOpacity={0.9}>
        <Text style={styles.deleteButtonText}>Hapus Bahan</Text>
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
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
})