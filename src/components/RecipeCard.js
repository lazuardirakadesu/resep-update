"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = RecipeCard;
var react_native_1 = require("react-native");
var vector_icons_1 = require("@expo/vector-icons");
function RecipeCard(_a) {
    var _b, _c, _d, _e;
    var recipe = _a.recipe, onPress = _a.onPress;
    var isFree = !recipe.price || Number(recipe.price) <= 0;
    return (<react_native_1.TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.92}>
      {recipe.image_url ? (<react_native_1.Image source={{ uri: recipe.image_url }} style={styles.image}/>) : (<react_native_1.View style={[styles.image, styles.imagePlaceholder]}>
          <vector_icons_1.Ionicons name="image-outline" size={28} color="#9CA3AF"/>
          <react_native_1.Text style={styles.imagePlaceholderText}>No Image</react_native_1.Text>
        </react_native_1.View>)}

      <react_native_1.View style={styles.content}>
        <react_native_1.View style={styles.badgeRow}>
          <react_native_1.View style={[styles.badge, isFree ? styles.badgeFree : styles.badgeSoon]}>
            <react_native_1.Text style={[
            styles.badgeText,
            isFree ? styles.badgeFreeText : styles.badgeSoonText,
        ]}>
              {isFree ? "Gratis" : "Coming Soon"}
            </react_native_1.Text>
          </react_native_1.View>
        </react_native_1.View>

        <react_native_1.Text numberOfLines={1} style={styles.title}>
          {recipe.title}
        </react_native_1.Text>

        <react_native_1.Text numberOfLines={2} style={styles.desc}>
          {recipe.description}
        </react_native_1.Text>

        <react_native_1.View style={styles.userRow}>
          {((_b = recipe.profiles) === null || _b === void 0 ? void 0 : _b.avatar_url) ? (<react_native_1.Image source={{ uri: recipe.profiles.avatar_url }} style={styles.avatar}/>) : (<react_native_1.View style={[styles.avatar, styles.avatarPlaceholder]}>
              <react_native_1.Text style={styles.avatarPlaceholderText}>
                {(((_d = (_c = recipe.profiles) === null || _c === void 0 ? void 0 : _c.username) === null || _d === void 0 ? void 0 : _d.charAt(0)) || "U").toUpperCase()}
              </react_native_1.Text>
            </react_native_1.View>)}

          <react_native_1.Text numberOfLines={1} style={styles.username}>
            {((_e = recipe.profiles) === null || _e === void 0 ? void 0 : _e.username) || "User"}
          </react_native_1.Text>

          <vector_icons_1.Ionicons name="chevron-forward" size={16} color="#9CA3AF"/>
        </react_native_1.View>
      </react_native_1.View>
    </react_native_1.TouchableOpacity>);
}
var styles = react_native_1.StyleSheet.create({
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
});
