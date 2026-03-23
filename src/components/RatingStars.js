"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = RatingStars;
var react_native_1 = require("react-native");
var LABELS = {
    1: "Kurang",
    2: "Lumayan",
    3: "Bagus",
    4: "Enak",
    5: "Favorit",
};
function RatingStars(_a) {
    var rating = _a.rating, onRate = _a.onRate, _b = _a.size, size = _b === void 0 ? 26 : _b, _c = _a.readonly, readonly = _c === void 0 ? false : _c, _d = _a.showLabel, showLabel = _d === void 0 ? true : _d;
    return (<react_native_1.View>
      <react_native_1.View style={styles.row}>
        {[1, 2, 3, 4, 5].map(function (star) {
            var filled = star <= rating;
            return (<react_native_1.TouchableOpacity key={star} disabled={readonly} onPress={function () { return onRate === null || onRate === void 0 ? void 0 : onRate(star); }} style={[styles.starButton, filled && styles.starButtonActive]} activeOpacity={0.8}>
              <react_native_1.Text style={{
                    fontSize: size,
                    color: filled ? "#F59E0B" : "#D1D5DB",
                }}>
                ★
              </react_native_1.Text>
            </react_native_1.TouchableOpacity>);
        })}
      </react_native_1.View>

      {showLabel ? (<react_native_1.Text style={styles.labelText}>
          {rating > 0 ? "".concat(rating, "/5 \u00B7 ").concat(LABELS[rating]) : "Belum ada rating dari kamu"}
        </react_native_1.Text>) : null}
    </react_native_1.View>);
}
var styles = react_native_1.StyleSheet.create({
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
});
