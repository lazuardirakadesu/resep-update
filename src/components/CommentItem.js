"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = CommentItem;
var react_1 = require("react");
var react_native_1 = require("react-native");
var vector_icons_1 = require("@expo/vector-icons");
function timeAgo(date) {
    if (!date)
        return "";
    var now = Date.now();
    var past = new Date(date).getTime();
    var diff = Math.floor((now - past) / 1000);
    if (diff < 60)
        return "baru saja";
    var minutes = Math.floor(diff / 60);
    if (minutes < 60)
        return "".concat(minutes, " menit");
    var hours = Math.floor(minutes / 60);
    if (hours < 24)
        return "".concat(hours, " jam");
    var days = Math.floor(hours / 24);
    if (days < 7)
        return "".concat(days, " hari");
    var weeks = Math.floor(days / 7);
    if (weeks < 4)
        return "".concat(weeks, " minggu");
    var months = Math.floor(days / 30);
    if (months < 12)
        return "".concat(months, " bulan");
    var years = Math.floor(days / 365);
    return "".concat(years, " tahun");
}
function CommentItem(_a) {
    var _b, _c;
    var item = _a.item, currentUserId = _a.currentUserId, onLongPress = _a.onLongPress, _d = _a.index, index = _d === void 0 ? 0 : _d;
    var avatar = (_b = item.profiles) === null || _b === void 0 ? void 0 : _b.avatar_url;
    var username = ((_c = item.profiles) === null || _c === void 0 ? void 0 : _c.username) || "User";
    var time = timeAgo(item.created_at);
    var isMine = currentUserId === item.user_id;
    var translateY = (0, react_1.useRef)(new react_native_1.Animated.Value(10)).current;
    var opacity = (0, react_1.useRef)(new react_native_1.Animated.Value(0)).current;
    (0, react_1.useEffect)(function () {
        react_native_1.Animated.parallel([
            react_native_1.Animated.timing(opacity, {
                toValue: 1,
                duration: 280,
                delay: Math.min(index * 60, 240),
                useNativeDriver: true,
            }),
            react_native_1.Animated.timing(translateY, {
                toValue: 0,
                duration: 280,
                delay: Math.min(index * 60, 240),
                useNativeDriver: true,
            }),
        ]).start();
    }, [index, opacity, translateY]);
    return (<react_native_1.Animated.View style={{ opacity: opacity, transform: [{ translateY: translateY }] }}>
      <react_native_1.TouchableOpacity activeOpacity={0.9} onLongPress={function () {
            if (isMine && onLongPress)
                onLongPress(item);
        }}>
        <react_native_1.View style={styles.row}>
          {avatar ? (<react_native_1.Image source={{ uri: avatar }} style={styles.avatar}/>) : (<react_native_1.View style={styles.avatarPlaceholder}>
              <react_native_1.Text style={styles.avatarPlaceholderText}>
                {username.charAt(0).toUpperCase()}
              </react_native_1.Text>
            </react_native_1.View>)}

          <react_native_1.View style={[styles.bubble, isMine && styles.mineBubble]}>
            <react_native_1.View style={styles.header}>
              <react_native_1.View style={styles.metaWrap}>
                <react_native_1.Text style={styles.username}>{username}</react_native_1.Text>
                {isMine ? (<react_native_1.View style={styles.meBadge}>
                    <react_native_1.Text style={styles.meBadgeText}>Kamu</react_native_1.Text>
                  </react_native_1.View>) : null}
              </react_native_1.View>
              <react_native_1.Text style={styles.time}>{time}</react_native_1.Text>
            </react_native_1.View>

            <react_native_1.Text style={styles.comment}>{item.comment}</react_native_1.Text>

            <react_native_1.View style={styles.footerRow}>
              <react_native_1.View style={styles.statusWrap}>
                <vector_icons_1.Ionicons name="chatbubble-ellipses-outline" size={13} color="#6B7280"/>
                <react_native_1.Text style={styles.statusText}>Realtime discussion</react_native_1.Text>
              </react_native_1.View>

              {isMine ? <react_native_1.Text style={styles.mineHint}>tahan untuk edit</react_native_1.Text> : null}
            </react_native_1.View>
          </react_native_1.View>
        </react_native_1.View>
      </react_native_1.TouchableOpacity>
    </react_native_1.Animated.View>);
}
var styles = react_native_1.StyleSheet.create({
    row: {
        flexDirection: "row",
        alignItems: "flex-start",
        marginBottom: 16,
    },
    avatar: {
        width: 44,
        height: 44,
        borderRadius: 22,
        marginRight: 12,
    },
    avatarPlaceholder: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: "#D1FAE5",
        alignItems: "center",
        justifyContent: "center",
        marginRight: 12,
        borderWidth: 1,
        borderColor: "#A7F3D0",
    },
    avatarPlaceholderText: {
        fontWeight: "800",
        color: "#065F46",
    },
    bubble: {
        flex: 1,
        backgroundColor: "#FFFFFF",
        borderRadius: 20,
        padding: 14,
        borderWidth: 1,
        borderColor: "#F3F4F6",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.04,
        shadowRadius: 16,
        elevation: 2,
    },
    mineBubble: {
        borderColor: "#BBF7D0",
        backgroundColor: "#F0FDF4",
    },
    header: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginBottom: 8,
        alignItems: "center",
        gap: 10,
    },
    metaWrap: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        flexShrink: 1,
    },
    username: {
        fontWeight: "800",
        color: "#111827",
    },
    meBadge: {
        backgroundColor: "#DCFCE7",
        borderRadius: 999,
        paddingHorizontal: 8,
        paddingVertical: 3,
    },
    meBadgeText: {
        fontSize: 10,
        fontWeight: "800",
        color: "#166534",
    },
    time: {
        fontSize: 12,
        color: "#9CA3AF",
        fontWeight: "600",
    },
    comment: {
        color: "#374151",
        lineHeight: 22,
        fontSize: 14,
    },
    footerRow: {
        marginTop: 10,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        gap: 10,
    },
    statusWrap: {
        flexDirection: "row",
        alignItems: "center",
        gap: 5,
    },
    statusText: {
        fontSize: 11,
        color: "#6B7280",
        fontWeight: "700",
    },
    mineHint: {
        fontSize: 11,
        color: "#16A34A",
        fontWeight: "700",
    },
});
