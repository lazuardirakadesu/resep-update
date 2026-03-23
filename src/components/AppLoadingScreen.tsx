import { useEffect, useMemo, useRef } from "react"
import {
  Animated,
  Easing,
  StyleSheet,
  Text,
  View,
} from "react-native"
import { Ionicons } from "@expo/vector-icons"

type Props = {
  title?: string
  message?: string
  progress?: number
}

export default function AppLoadingScreen({
  title = "Menyiapkan pengalaman terbaik...",
  message = "Memuat data aplikasi",
  progress = 0.2,
}: Props) {
  const pulse = useRef(new Animated.Value(0.94)).current
  const shimmer = useRef(new Animated.Value(0)).current
  const dots = useRef(new Animated.Value(0)).current

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 900,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0.94,
          duration: 900,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    ).start()

    Animated.loop(
      Animated.timing(shimmer, {
        toValue: 1,
        duration: 1800,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start()

    Animated.loop(
      Animated.timing(dots, {
        toValue: 3,
        duration: 1200,
        easing: Easing.linear,
        useNativeDriver: false,
      })
    ).start()
  }, [dots, pulse, shimmer])

  const translateX = shimmer.interpolate({
    inputRange: [0, 1],
    outputRange: [-220, 220],
  })

  const dotText = useMemo(() => {
    const rounded = Math.max(0, Math.min(3, Math.round(progress * 3)))
    return ".".repeat(rounded || 1)
  }, [progress])

  return (
    <View style={styles.container}>
      <View style={styles.backgroundGlowOne} />
      <View style={styles.backgroundGlowTwo} />

      <Animated.View style={[styles.card, { transform: [{ scale: pulse }] }]}>
        <View style={styles.iconWrap}>
          <Ionicons name="restaurant" size={34} color="#166534" />
        </View>

        <Text style={styles.kicker}>Resep Marketplace</Text>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.message}>{message}</Text>

        <View style={styles.progressTrack}>
          <Animated.View
            style={[
              styles.progressFill,
              {
                width: `${Math.max(12, Math.min(100, Math.round(progress * 100)))}%`,
              },
            ]}
          >
            <Animated.View
              pointerEvents="none"
              style={[styles.progressShine, { transform: [{ translateX }] }]}
            />
          </Animated.View>
        </View>

        <Text style={styles.percentText}>
          {Math.max(5, Math.min(100, Math.round(progress * 100)))}% · sinkronisasi real-time{dotText}
        </Text>
      </Animated.View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    padding: 24,
  },
  backgroundGlowOne: {
    position: "absolute",
    top: 70,
    right: -40,
    width: 220,
    height: 220,
    borderRadius: 999,
    backgroundColor: "rgba(34,197,94,0.12)",
  },
  backgroundGlowTwo: {
    position: "absolute",
    bottom: 110,
    left: -80,
    width: 260,
    height: 260,
    borderRadius: 999,
    backgroundColor: "rgba(187,247,208,0.35)",
  },
  card: {
    width: "100%",
    maxWidth: 420,
    borderRadius: 30,
    padding: 24,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#DCFCE7",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.07,
    shadowRadius: 24,
    elevation: 4,
  },
  iconWrap: {
    width: 76,
    height: 76,
    borderRadius: 22,
    backgroundColor: "#DCFCE7",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 18,
  },
  kicker: {
    fontSize: 12,
    fontWeight: "800",
    color: "#16A34A",
    letterSpacing: 0.6,
    textTransform: "uppercase",
    marginBottom: 10,
  },
  title: {
    fontSize: 28,
    lineHeight: 34,
    fontWeight: "900",
    color: "#111827",
    marginBottom: 10,
  },
  message: {
    fontSize: 14,
    lineHeight: 22,
    color: "#4B5563",
    marginBottom: 18,
  },
  progressTrack: {
    height: 14,
    borderRadius: 999,
    overflow: "hidden",
    backgroundColor: "#E5E7EB",
  },
  progressFill: {
    height: "100%",
    borderRadius: 999,
    backgroundColor: "#16A34A",
    overflow: "hidden",
  },
  progressShine: {
    position: "absolute",
    top: 0,
    bottom: 0,
    width: 56,
    backgroundColor: "rgba(255,255,255,0.28)",
  },
  percentText: {
    marginTop: 12,
    fontSize: 13,
    fontWeight: "700",
    color: "#374151",
  },
})
