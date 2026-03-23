import { View, Text, Image, TouchableOpacity, StyleSheet } from "react-native"
import { Ionicons } from "@expo/vector-icons"

type Props = {
  recipe: any
  onPress: () => void
}

export default function RecipeCard({ recipe, onPress }: Props) {
  const isFree = !recipe.price || Number(recipe.price) <= 0

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.92}>
      {recipe.image_url ? (
        <Image source={{ uri: recipe.image_url }} style={styles.image} />
      ) : (
        <View style={[styles.image, styles.imagePlaceholder]}>
          <Ionicons name="image-outline" size={28} color="#9CA3AF" />
          <Text style={styles.imagePlaceholderText}>No Image</Text>
        </View>
      )}

      <View style={styles.content}>
        <View style={styles.badgeRow}>
          <View style={[styles.badge, isFree ? styles.badgeFree : styles.badgeSoon]}>
            <Text
              style={[
                styles.badgeText,
                isFree ? styles.badgeFreeText : styles.badgeSoonText,
              ]}
            >
              {isFree ? "Gratis" : "Coming Soon"}
            </Text>
          </View>
        </View>

        <Text numberOfLines={1} style={styles.title}>
          {recipe.title}
        </Text>

        <Text numberOfLines={2} style={styles.desc}>
          {recipe.description}
        </Text>

        <View style={styles.userRow}>
          {recipe.profiles?.avatar_url ? (
            <Image
              source={{ uri: recipe.profiles.avatar_url }}
              style={styles.avatar}
            />
          ) : (
            <View style={[styles.avatar, styles.avatarPlaceholder]}>
              <Text style={styles.avatarPlaceholderText}>
                {(recipe.profiles?.username?.charAt(0) || "U").toUpperCase()}
              </Text>
            </View>
          )}

          <Text numberOfLines={1} style={styles.username}>
            {recipe.profiles?.username || "User"}
          </Text>

          <Ionicons name="chevron-forward" size={16} color="#9CA3AF" />
        </View>
      </View>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#FFFFFF",
    marginHorizontal: 16,
    marginVertical: 8,
    borderRadius: 22,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.05,
    shadowRadius: 16,
    elevation: 3,
  },
  image: {
    width: "100%",
    height: 200,
  },
  imagePlaceholder: {
    backgroundColor: "#F3F4F6",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  imagePlaceholderText: {
    color: "#6B7280",
    fontWeight: "600",
  },
  content: {
    padding: 16,
  },
  badgeRow: {
    flexDirection: "row",
    marginBottom: 10,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    alignSelf: "flex-start",
  },
  badgeFree: {
    backgroundColor: "#ECFDF5",
  },
  badgeSoon: {
    backgroundColor: "#FFF7ED",
  },
  badgeText: {
    fontSize: 11,
    fontWeight: "800",
  },
  badgeFreeText: {
    color: "#16A34A",
  },
  badgeSoonText: {
    color: "#F59E0B",
  },
  title: {
    fontSize: 19,
    fontWeight: "800",
    color: "#111827",
    marginBottom: 6,
  },
  desc: {
    color: "#6B7280",
    lineHeight: 20,
    fontSize: 14,
  },
  userRow: {
    marginTop: 14,
    flexDirection: "row",
    alignItems: "center",
  },
  avatar: {
    width: 30,
    height: 30,
    borderRadius: 15,
    marginRight: 8,
  },
  avatarPlaceholder: {
    backgroundColor: "#D1D5DB",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarPlaceholderText: {
    fontSize: 12,
    fontWeight: "800",
    color: "#374151",
  },
  username: {
    flex: 1,
    fontSize: 14,
    fontWeight: "700",
    color: "#374151",
  },
})