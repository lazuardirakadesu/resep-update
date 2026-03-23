import { StyleSheet, Text, TouchableOpacity, View } from "react-native"

type Props = {
  rating: number
  onRate?: (value: number) => void
  size?: number
  readonly?: boolean
  showLabel?: boolean
}

const LABELS: Record<number, string> = {
  1: "Kurang",
  2: "Lumayan",
  3: "Bagus",
  4: "Enak",
  5: "Favorit",
}

export default function RatingStars({
  rating,
  onRate,
  size = 26,
  readonly = false,
  showLabel = true,
}: Props) {
  return (
    <View>
      <View style={styles.row}>
        {[1, 2, 3, 4, 5].map((star) => {
          const filled = star <= rating

          return (
            <TouchableOpacity
              key={star}
              disabled={readonly}
              onPress={() => onRate?.(star)}
              style={[styles.starButton, filled && styles.starButtonActive]}
              activeOpacity={0.8}
            >
              <Text
                style={{
                  fontSize: size,
                  color: filled ? "#F59E0B" : "#D1D5DB",
                }}
              >
                ★
              </Text>
            </TouchableOpacity>
          )
        })}
      </View>

      {showLabel ? (
        <Text style={styles.labelText}>
          {rating > 0 ? `${rating}/5 · ${LABELS[rating]}` : "Belum ada rating dari kamu"}
        </Text>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
  },
  starButton: {
    marginRight: 6,
    borderRadius: 999,
    padding: 4,
  },
  starButtonActive: {
    backgroundColor: "#FFFBEB",
  },
  labelText: {
    marginTop: 8,
    color: "#6B7280",
    fontSize: 12,
    fontWeight: "700",
  },
})
