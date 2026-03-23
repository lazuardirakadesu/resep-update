"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = OnboardingScreen;
var react_1 = require("react");
var react_native_1 = require("react-native");
var width = react_native_1.Dimensions.get("window").width;
var slides = [
    {
        id: "1",
        title: "Cari resep yang cocok buat mood lu",
        description: "Jelajahi resep berdasarkan bahan, kategori, dan gaya masak yang lu suka.",
        image: "https://images.unsplash.com/photo-1490645935967-10de6ba17061?q=80&w=1200&auto=format&fit=crop",
        bg: "#F0FDF4",
        blob1: "#DCFCE7",
        blob2: "#BBF7D0",
    },
    {
        id: "2",
        title: "Simpan favorit biar gak ilang",
        description: "Bookmark resep yang menarik dan balik lagi kapan aja pas pengen masak.",
        image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?q=80&w=1200&auto=format&fit=crop",
        bg: "#F0FDF4",
        blob1: "#DCFCE7",
        blob2: "#86EFAC",
    },
    {
        id: "3",
        title: "Upload resep buatan lu sendiri",
        description: "Bangun profile lu, share resep, dan siapin jalan buat fitur monetisasi nanti.",
        image: "https://images.unsplash.com/photo-1466637574441-749b8f19452f?q=80&w=1200&auto=format&fit=crop",
        bg: "#F0FDF4",
        blob1: "#BBF7D0",
        blob2: "#4ADE80",
    },
];
function OnboardingScreen(_a) {
    var navigation = _a.navigation;
    var flatListRef = (0, react_1.useRef)(null);
    var _b = (0, react_1.useState)(0), activeIndex = _b[0], setActiveIndex = _b[1];
    function handleScroll(event) {
        var offsetX = event.nativeEvent.contentOffset.x;
        var index = Math.round(offsetX / width);
        if (index !== activeIndex) {
            setActiveIndex(index);
        }
    }
    function handleNext() {
        var _a;
        if (activeIndex < slides.length - 1) {
            var nextIndex = activeIndex + 1;
            (_a = flatListRef.current) === null || _a === void 0 ? void 0 : _a.scrollToOffset({
                offset: nextIndex * width,
                animated: true,
            });
            return;
        }
        navigation.replace("Login");
    }
    return (<react_native_1.View style={styles.container}>
      <react_native_1.FlatList ref={flatListRef} data={slides} keyExtractor={function (item) { return item.id; }} horizontal pagingEnabled showsHorizontalScrollIndicator={false} bounces={false} onScroll={handleScroll} scrollEventThrottle={16} renderItem={function (_a) {
            var item = _a.item;
            return (<react_native_1.View style={[styles.slide, { width: width }]}>
            <react_native_1.View style={[styles.card, { backgroundColor: item.bg }]}>
              <react_native_1.View style={[styles.decorTop, { backgroundColor: item.blob1 }]}/>
              <react_native_1.View style={[styles.decorMid, { backgroundColor: item.blob2 }]}/>

              <react_native_1.Image source={{ uri: item.image }} style={styles.image}/>

              <react_native_1.View style={styles.textWrap}>
                <react_native_1.Text style={styles.title}>{item.title}</react_native_1.Text>
                <react_native_1.Text style={styles.description}>{item.description}</react_native_1.Text>
              </react_native_1.View>
            </react_native_1.View>
          </react_native_1.View>);
        }}/>

      <react_native_1.View style={styles.bottomWrap}>
        <react_native_1.View style={styles.dotsRow}>
          {slides.map(function (_, index) { return (<react_native_1.View key={index} style={[
                styles.dot,
                activeIndex === index && styles.activeDot,
            ]}/>); })}
        </react_native_1.View>

        <react_native_1.TouchableOpacity style={styles.primaryButton} onPress={handleNext} activeOpacity={0.9}>
          <react_native_1.Text style={styles.primaryButtonText}>
            {activeIndex === slides.length - 1 ? "Masuk Sekarang" : "Lanjut"}
          </react_native_1.Text>
        </react_native_1.TouchableOpacity>

        <react_native_1.View style={styles.authRow}>
          <react_native_1.TouchableOpacity style={styles.secondaryButton} onPress={function () { return navigation.replace("Login"); }}>
            <react_native_1.Text style={styles.secondaryButtonText}>Login</react_native_1.Text>
          </react_native_1.TouchableOpacity>

          <react_native_1.TouchableOpacity style={styles.secondaryButton} onPress={function () { return navigation.replace("Register"); }}>
            <react_native_1.Text style={styles.secondaryButtonText}>Register</react_native_1.Text>
          </react_native_1.TouchableOpacity>
        </react_native_1.View>
      </react_native_1.View>
    </react_native_1.View>);
}
var styles = react_native_1.StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F8FAFC",
    },
    slide: {
        flex: 1,
        paddingHorizontal: 20,
        paddingTop: 56,
    },
    card: {
        flex: 1,
        borderRadius: 32,
        overflow: "hidden",
        paddingTop: 28,
        paddingHorizontal: 18,
    },
    decorTop: {
        position: "absolute",
        top: -30,
        left: -40,
        width: 180,
        height: 120,
        borderBottomRightRadius: 120,
        borderBottomLeftRadius: 80,
        borderTopRightRadius: 80,
    },
    decorMid: {
        position: "absolute",
        top: 70,
        left: -30,
        width: 220,
        height: 100,
        borderTopRightRadius: 80,
        borderBottomRightRadius: 100,
    },
    image: {
        width: "100%",
        height: 360,
        borderRadius: 26,
        marginTop: 34,
    },
    textWrap: {
        paddingTop: 24,
        paddingBottom: 12,
    },
    title: {
        fontSize: 28,
        lineHeight: 34,
        fontWeight: "800",
        color: "#111827",
        marginBottom: 10,
    },
    description: {
        fontSize: 15,
        lineHeight: 23,
        color: "#4B5563",
    },
    bottomWrap: {
        paddingHorizontal: 20,
        paddingBottom: 26,
        paddingTop: 14,
    },
    dotsRow: {
        flexDirection: "row",
        justifyContent: "center",
        marginBottom: 18,
    },
    dot: {
        width: 8,
        height: 8,
        borderRadius: 999,
        backgroundColor: "#D1D5DB",
        marginHorizontal: 4,
    },
    activeDot: {
        width: 22,
        backgroundColor: "#16A34A",
    },
    primaryButton: {
        backgroundColor: "#16A34A",
        borderRadius: 18,
        paddingVertical: 16,
        alignItems: "center",
        marginBottom: 12,
    },
    primaryButtonText: {
        color: "#fff",
        fontSize: 15,
        fontWeight: "800",
    },
    authRow: {
        flexDirection: "row",
        gap: 10,
    },
    secondaryButton: {
        flex: 1,
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#E5E7EB",
        borderRadius: 16,
        paddingVertical: 15,
        alignItems: "center",
    },
    secondaryButtonText: {
        color: "#111827",
        fontWeight: "700",
    },
});
