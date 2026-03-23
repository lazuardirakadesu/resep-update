import { View, Text, TextInput, TouchableOpacity, StyleSheet } from "react-native"
import { Ionicons } from "@expo/vector-icons"

type Props = {
  index: number
  instruction: string
  onChangeInstruction: (value: string) => void
  onRemove: () => void
}

export default function StepItem({
  index,
  instruction,
  onChangeInstruction,
  onRemove,
}: Props) {
  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.indexBadge}>
          <Text style={styles.indexBadgeText}>{index + 1}</Text>
        </View>

        <Text style={styles.title}>Langkah</Text>

        <TouchableOpacity
          onPress={onRemove}
          style={styles.deleteIconButton}
          activeOpacity={0.8}
        >
          <Ionicons name="trash-outline" size={18} color="#DC2626" />
        </TouchableOpacity>
      </View>

      <Text style={styles.label}>Instruksi</Text>
      <TextInput
        value={instruction}
        onChangeText={onChangeInstruction}
        placeholder="Tulis langkah masaknya di sini..."
        placeholderTextColor="#9CA3AF"
        multiline
        textAlignVertical="top"
        style={styles.textArea}
      />

      <TouchableOpacity onPress={onRemove} style={styles.deleteButton} activeOpacity={0.9}>
        <Text style={styles.deleteButtonText}>Hapus Langkah</Text>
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
})