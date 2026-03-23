"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = AppLoadingScreen;
var react_1 = require("react");
var react_native_1 = require("react-native");
var vector_icons_1 = require("@expo/vector-icons");
function AppLoadingScreen(_a) {
    var _b = _a.title, title = _b === void 0 ? "Menyiapkan pengalaman terbaik..." : _b, _c = _a.message, message = _c === void 0 ? "Memuat data aplikasi" : _c, _d = _a.progress, progress = _d === void 0 ? 0.2 : _d;
    var pulse = (0, react_1.useRef)(new react_native_1.Animated.Value(0.94)).current;
    var shimmer = (0, react_1.useRef)(new react_native_1.Animated.Value(0)).current;
    var dots = (0, react_1.useRef)(new react_native_1.Animated.Value(0)).current;
    (0, react_1.useEffect)(function () {
        react_native_1.Animated.loop(react_native_1.Animated.sequence([
            react_native_1.Animated.timing(pulse, {
                toValue: 1,
                duration: 900,
                easing: react_native_1.Easing.inOut(react_native_1.Easing.ease),
                useNativeDriver: true,
            }),
            react_native_1.Animated.timing(pulse, {
                toValue: 0.94,
                duration: 900,
                easing: react_native_1.Easing.inOut(react_native_1.Easing.ease),
                useNativeDriver: true,
            }),
        ])).start();
        react_native_1.Animated.loop(react_native_1.Animated.timing(shimmer, {
            toValue: 1,
            duration: 1800,
            easing: react_native_1.Easing.linear,
            useNativeDriver: true,
        })).start();
        react_native_1.Animated.loop(react_native_1.Animated.timing(dots, {
            toValue: 3,
            duration: 1200,
            easing: react_native_1.Easing.linear,
            useNativeDriver: false,
        })).start();
    }, [dots, pulse, shimmer]);
    var translateX = shimmer.interpolate({
        inputRange: [0, 1],
        outputRange: [-220, 220],
    });
    var dotText = (0, react_1.useMemo)(function () {
        var rounded = Math.max(0, Math.min(3, Math.round(progress * 3)));
        return ".".repeat(rounded || 1);
    }, [progress]);
    return (<react_native_1.View style={styles.container}>
      <react_native_1.View style={styles.backgroundGlowOne}/>
      <react_native_1.View style={styles.backgroundGlowTwo}/>

      <react_native_1.Animated.View style={[styles.card, { transform: [{ scale: pulse }] }]}>
        <react_native_1.View style={styles.iconWrap}>
          <vector_icons_1.Ionicons name="restaurant" size={34} color="#166534"/>
        </react_native_1.View>

        <react_native_1.Text style={styles.kicker}>Resep Marketplace</react_native_1.Text>
        <react_native_1.Text style={styles.title}>{title}</react_native_1.Text>
        <react_native_1.Text style={styles.message}>{message}</react_native_1.Text>

        <react_native_1.View style={styles.progressTrack}>
          <react_native_1.Animated.View style={[
            styles.progressFill,
            {
                width: "".concat(Math.max(12, Math.min(100, Math.round(progress * 100))), "%"),
            },
        ]}>
            <react_native_1.Animated.View pointerEvents="none" style={[styles.progressShine, { transform: [{ translateX: translateX }] }]}/>
          </react_native_1.Animated.View>
        </react_native_1.View>

        <react_native_1.Text style={styles.percentText}>
          {Math.max(5, Math.min(100, Math.round(progress * 100)))}% · sinkronisasi real-time{dotText}
        </react_native_1.Text>
      </react_native_1.Animated.View>
    </react_native_1.View>);
}
var styles = react_native_1.StyleSheet.create({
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
});
