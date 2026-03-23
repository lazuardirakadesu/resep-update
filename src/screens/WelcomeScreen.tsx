import { View, Text, TouchableOpacity, Image, StyleSheet, StatusBar } from "react-native"

export default function WelcomeScreen({ navigation }: any) {
  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.heroWrap}>
        <View style={styles.blobOne} />
        <View style={styles.blobTwo} />
        <View style={styles.blobThree} />

        <Image
          source={{
            uri: "https://images.unsplash.com/photo-1547592180-85f173990554?q=80&w=1200&auto=format&fit=crop",
          }}
          style={styles.heroImage}
        />
      </View>

      <View style={styles.content}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>Recipe Marketplace</Text>
        </View>

        <Text style={styles.title}>Masak lebih niat, cari resep lebih gampang</Text>

        <Text style={styles.subtitle}>
          Temukan resep gratis dari komunitas, simpan favoritmu, dan bangun koleksi masak yang gak ngebosenin.
        </Text>

        <TouchableOpacity
          style={styles.primaryButton}
          onPress={() => navigation.navigate("Onboarding")}
          activeOpacity={0.9}
        >
          <Text style={styles.primaryButtonText}>Lanjut</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.navigate("Login")}>
          <Text style={styles.linkText}>Lewati</Text>
        </TouchableOpacity>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  heroWrap: {
    height: "52%",
    position: "relative",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F0FDF4",
    overflow: "hidden",
  },
  blobOne: {
    position: "absolute",
    top: -30,
    left: -50,
    width: 220,
    height: 140,
    backgroundColor: "#DCFCE7",
    borderBottomRightRadius: 120,
    borderTopRightRadius: 100,
    borderBottomLeftRadius: 70,
  },
  blobTwo: {
    position: "absolute",
    top: 80,
    right: -40,
    width: 180,
    height: 120,
    backgroundColor: "#BBF7D0",
    borderBottomLeftRadius: 100,
    borderTopLeftRadius: 80,
    borderTopRightRadius: 70,
  },
  blobThree: {
    position: "absolute",
    bottom: -30,
    left: 40,
    width: 180,
    height: 100,
    backgroundColor: "#86EFAC",
    borderTopLeftRadius: 80,
    borderTopRightRadius: 80,
    borderBottomRightRadius: 60,
  },
  heroImage: {
    width: "86%",
    height: "70%",
    borderRadius: 30,
  },
  content: {
    flex: 1,
    marginTop: -28,
    backgroundColor: "#F8FAFC",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 24,
    paddingTop: 26,
    paddingBottom: 24,
  },
  badge: {
    alignSelf: "flex-start",
    backgroundColor: "#DCFCE7",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    marginBottom: 16,
  },
  badgeText: {
    color: "#166534",
    fontWeight: "700",
    fontSize: 12,
  },
  title: {
    fontSize: 30,
    lineHeight: 38,
    fontWeight: "800",
    color: "#111827",
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 23,
    color: "#6B7280",
    marginBottom: 24,
  },
  primaryButton: {
    backgroundColor: "#16A34A",
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: "center",
    marginBottom: 14,
  },
  primaryButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
  linkText: {
    textAlign: "center",
    color: "#6B7280",
    fontWeight: "700",
  },
})