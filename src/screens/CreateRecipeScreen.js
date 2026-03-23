"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
var __spreadArray = (this && this.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = CreateRecipeScreen;
var react_1 = require("react");
var react_native_1 = require("react-native");
var ImagePicker = require("expo-image-picker");
var supabase_1 = require("../services/supabase");
var IngredientItem_1 = require("../components/IngredientItem");
var StepItem_1 = require("../components/StepItem");
var AppDialog_1 = require("../components/AppDialog");
function CreateRecipeScreen(_a) {
    var navigation = _a.navigation;
    var _b = (0, react_1.useState)(""), title = _b[0], setTitle = _b[1];
    var _c = (0, react_1.useState)(""), description = _c[0], setDescription = _c[1];
    var _d = (0, react_1.useState)(null), image = _d[0], setImage = _d[1];
    var _e = (0, react_1.useState)([
        { name: "", quantity: "" },
    ]), ingredients = _e[0], setIngredients = _e[1];
    var _f = (0, react_1.useState)([{ instruction: "" }]), steps = _f[0], setSteps = _f[1];
    var _g = (0, react_1.useState)(false), loading = _g[0], setLoading = _g[1];
    var _h = (0, react_1.useState)(false), dialogVisible = _h[0], setDialogVisible = _h[1];
    var _j = (0, react_1.useState)(""), dialogTitle = _j[0], setDialogTitle = _j[1];
    var _k = (0, react_1.useState)(""), dialogMessage = _k[0], setDialogMessage = _k[1];
    function showDialog(title, message) {
        setDialogTitle(title);
        setDialogMessage(message);
        setDialogVisible(true);
    }
    function handleDialogClose() {
        setDialogVisible(false);
        if (dialogTitle === "Sukses") {
            navigation.goBack();
        }
    }
    function pickImage() {
        return __awaiter(this, void 0, void 0, function () {
            var result;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, ImagePicker.launchImageLibraryAsync({
                            mediaTypes: ImagePicker.MediaTypeOptions.Images,
                            quality: 0.8,
                            allowsEditing: true,
                            aspect: [4, 3],
                        })];
                    case 1:
                        result = _a.sent();
                        if (!result.canceled) {
                            setImage(result.assets[0].uri);
                        }
                        return [2 /*return*/];
                }
            });
        });
    }
    function addIngredient() {
        setIngredients(__spreadArray(__spreadArray([], ingredients, true), [{ name: "", quantity: "" }], false));
    }
    function updateIngredient(index, field, value) {
        var updated = __spreadArray([], ingredients, true);
        updated[index][field] = value;
        setIngredients(updated);
    }
    function removeIngredient(index) {
        var updated = ingredients.filter(function (_, i) { return i !== index; });
        setIngredients(updated.length ? updated : [{ name: "", quantity: "" }]);
    }
    function addStep() {
        setSteps(__spreadArray(__spreadArray([], steps, true), [{ instruction: "" }], false));
    }
    function updateStep(index, value) {
        var updated = __spreadArray([], steps, true);
        updated[index].instruction = value;
        setSteps(updated);
    }
    function removeStep(index) {
        var updated = steps.filter(function (_, i) { return i !== index; });
        setSteps(updated.length ? updated : [{ instruction: "" }]);
    }
    function uploadImage() {
        return __awaiter(this, void 0, void 0, function () {
            var response, blob, ext, fileName, error, data;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (!image)
                            return [2 /*return*/, null];
                        return [4 /*yield*/, fetch(image)];
                    case 1:
                        response = _a.sent();
                        return [4 /*yield*/, response.blob()];
                    case 2:
                        blob = _a.sent();
                        ext = image.split(".").pop() || "jpg";
                        fileName = "recipes/".concat(Date.now(), ".").concat(ext);
                        return [4 /*yield*/, supabase_1.supabase.storage
                                .from("recipe-images")
                                .upload(fileName, blob, {
                                contentType: blob.type || "image/jpeg",
                                upsert: true,
                            })];
                    case 3:
                        error = (_a.sent()).error;
                        if (error) {
                            console.log("upload image error:", error);
                            throw new Error("Gagal upload gambar");
                        }
                        data = supabase_1.supabase.storage
                            .from("recipe-images")
                            .getPublicUrl(fileName).data;
                        return [2 /*return*/, data.publicUrl];
                }
            });
        });
    }
    function createRecipe() {
        return __awaiter(this, void 0, void 0, function () {
            var _i, ingredients_1, item, _a, steps_1, step, user, imageUrl, _b, recipeData_1, recipeError, ingredientPayload, stepPayload, ingredientError, stepError, error_1;
            var _c, _d, _e;
            return __generator(this, function (_f) {
                switch (_f.label) {
                    case 0:
                        if (!title.trim()) {
                            showDialog("Error", "Judul resep belum diisi");
                            return [2 /*return*/];
                        }
                        if (!description.trim()) {
                            showDialog("Error", "Deskripsi belum diisi");
                            return [2 /*return*/];
                        }
                        if (ingredients.length === 0) {
                            showDialog("Error", "Minimal harus ada 1 bahan");
                            return [2 /*return*/];
                        }
                        for (_i = 0, ingredients_1 = ingredients; _i < ingredients_1.length; _i++) {
                            item = ingredients_1[_i];
                            if (!((_c = item.name) === null || _c === void 0 ? void 0 : _c.trim())) {
                                showDialog("Error", "Nama bahan ada yang kosong");
                                return [2 /*return*/];
                            }
                            if (!((_d = item.quantity) === null || _d === void 0 ? void 0 : _d.trim())) {
                                showDialog("Error", "Jumlah bahan ada yang kosong");
                                return [2 /*return*/];
                            }
                        }
                        if (steps.length === 0) {
                            showDialog("Error", "Minimal harus ada 1 langkah");
                            return [2 /*return*/];
                        }
                        for (_a = 0, steps_1 = steps; _a < steps_1.length; _a++) {
                            step = steps_1[_a];
                            if (!((_e = step.instruction) === null || _e === void 0 ? void 0 : _e.trim())) {
                                showDialog("Error", "Langkah masak ada yang kosong");
                                return [2 /*return*/];
                            }
                        }
                        setLoading(true);
                        _f.label = 1;
                    case 1:
                        _f.trys.push([1, 7, , 8]);
                        return [4 /*yield*/, supabase_1.supabase.auth.getUser()];
                    case 2:
                        user = (_f.sent()).data.user;
                        if (!user) {
                            setLoading(false);
                            showDialog("Error", "User belum login");
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, uploadImage()];
                    case 3:
                        imageUrl = _f.sent();
                        return [4 /*yield*/, supabase_1.supabase
                                .from("recipes")
                                .insert({
                                title: title.trim(),
                                description: description.trim(),
                                price: 0,
                                coin_price: 0,
                                image_url: imageUrl,
                                user_id: user.id,
                            })
                                .select()
                                .single()];
                    case 4:
                        _b = _f.sent(), recipeData_1 = _b.data, recipeError = _b.error;
                        if (recipeError || !recipeData_1) {
                            console.log("create recipe error:", recipeError);
                            setLoading(false);
                            showDialog("Error", "Gagal bikin resep");
                            return [2 /*return*/];
                        }
                        ingredientPayload = ingredients.map(function (item) { return ({
                            recipe_id: recipeData_1.id,
                            name: item.name.trim(),
                            quantity: item.quantity.trim(),
                        }); });
                        stepPayload = steps.map(function (item, index) { return ({
                            recipe_id: recipeData_1.id,
                            step_number: index + 1,
                            instruction: item.instruction.trim(),
                        }); });
                        return [4 /*yield*/, supabase_1.supabase
                                .from("ingredients")
                                .insert(ingredientPayload)];
                    case 5:
                        ingredientError = (_f.sent()).error;
                        if (ingredientError) {
                            console.log("ingredient error:", ingredientError);
                            setLoading(false);
                            showDialog("Error", "Gagal simpan bahan");
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, supabase_1.supabase
                                .from("recipe_steps")
                                .insert(stepPayload)];
                    case 6:
                        stepError = (_f.sent()).error;
                        if (stepError) {
                            console.log("step error:", stepError);
                            setLoading(false);
                            showDialog("Error", "Gagal simpan langkah");
                            return [2 /*return*/];
                        }
                        setLoading(false);
                        showDialog("Sukses", "Resep berhasil dibuat");
                        return [3 /*break*/, 8];
                    case 7:
                        error_1 = _f.sent();
                        console.log("createRecipe catch:", error_1);
                        setLoading(false);
                        showDialog("Error", error_1.message || "Terjadi error");
                        return [3 /*break*/, 8];
                    case 8: return [2 /*return*/];
                }
            });
        });
    }
    return (<>
      <react_native_1.ScrollView style={styles.container} contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        <react_native_1.Text style={styles.label}>Judul Resep</react_native_1.Text>
        <react_native_1.TextInput placeholder="Judul resep" value={title} onChangeText={setTitle} style={styles.input}/>

        <react_native_1.Text style={styles.label}>Deskripsi</react_native_1.Text>
        <react_native_1.TextInput placeholder="Deskripsi" value={description} onChangeText={setDescription} multiline textAlignVertical="top" style={[styles.input, { minHeight: 100 }]}/>

        <react_native_1.Text style={styles.label}>Harga</react_native_1.Text>
        <react_native_1.View style={styles.lockedBox}>
          <react_native_1.Text style={styles.lockedText}>Coming Soon</react_native_1.Text>
          <react_native_1.View style={styles.badge}>
            <react_native_1.Text style={styles.badgeText}>Monetisasi</react_native_1.Text>
          </react_native_1.View>
        </react_native_1.View>
        <react_native_1.Text style={styles.helperText}>
          Fitur pasang harga resep bakal hadir di update berikutnya
        </react_native_1.Text>

        <react_native_1.Text style={styles.label}>Gambar</react_native_1.Text>

        {image ? <react_native_1.Image source={{ uri: image }} style={styles.image}/> : null}

        <react_native_1.TouchableOpacity style={styles.darkButton} onPress={pickImage}>
          <react_native_1.Text style={styles.buttonText}>Pilih Gambar</react_native_1.Text>
        </react_native_1.TouchableOpacity>

        <react_native_1.Text style={styles.sectionTitle}>Bahan</react_native_1.Text>

        {ingredients.map(function (item, index) { return (<IngredientItem_1.default key={index} index={index} name={item.name} quantity={item.quantity} onChangeName={function (value) { return updateIngredient(index, "name", value); }} onChangeQuantity={function (value) {
                return updateIngredient(index, "quantity", value);
            }} onRemove={function () { return removeIngredient(index); }}/>); })}

        <react_native_1.TouchableOpacity style={styles.darkButton} onPress={addIngredient}>
          <react_native_1.Text style={styles.buttonText}>Tambah Bahan</react_native_1.Text>
        </react_native_1.TouchableOpacity>

        <react_native_1.Text style={styles.sectionTitle}>Langkah</react_native_1.Text>

        {steps.map(function (item, index) { return (<StepItem_1.default key={index} index={index} instruction={item.instruction} onChangeInstruction={function (value) { return updateStep(index, value); }} onRemove={function () { return removeStep(index); }}/>); })}

        <react_native_1.TouchableOpacity style={styles.darkButton} onPress={addStep}>
          <react_native_1.Text style={styles.buttonText}>Tambah Langkah</react_native_1.Text>
        </react_native_1.TouchableOpacity>

        <react_native_1.TouchableOpacity style={[
            styles.saveButton,
            { backgroundColor: loading ? "#999" : "#16a34a" },
        ]} onPress={createRecipe} disabled={loading}>
          <react_native_1.Text style={styles.buttonText}>
            {loading ? "Loading..." : "Upload Resep"}
          </react_native_1.Text>
        </react_native_1.TouchableOpacity>
      </react_native_1.ScrollView>

      <AppDialog_1.default visible={dialogVisible} title={dialogTitle} message={dialogMessage} onClose={handleDialogClose}/>
    </>);
}
var styles = react_native_1.StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#fff",
    },
    label: {
        fontSize: 15,
        fontWeight: "600",
        marginBottom: 8,
        color: "#111",
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: "700",
        marginTop: 24,
        marginBottom: 12,
        color: "#111",
    },
    input: {
        borderWidth: 1,
        borderColor: "#ddd",
        borderRadius: 10,
        paddingHorizontal: 12,
        paddingVertical: 12,
        marginBottom: 12,
    },
    lockedBox: {
        borderWidth: 1,
        borderColor: "#ddd",
        borderRadius: 10,
        paddingHorizontal: 12,
        paddingVertical: 12,
        marginBottom: 8,
        backgroundColor: "#f3f4f6",
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
    lockedText: {
        color: "#666",
    },
    badge: {
        backgroundColor: "#fff7ed",
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 999,
    },
    badgeText: {
        fontSize: 11,
        fontWeight: "700",
        color: "#f59e0b",
    },
    helperText: {
        fontSize: 12,
        color: "#888",
        marginBottom: 12,
    },
    image: {
        width: "100%",
        height: 200,
        borderRadius: 12,
        marginBottom: 12,
    },
    darkButton: {
        backgroundColor: "#222",
        paddingVertical: 12,
        borderRadius: 10,
        alignItems: "center",
        marginBottom: 8,
    },
    saveButton: {
        paddingVertical: 14,
        borderRadius: 10,
        alignItems: "center",
        marginTop: 28,
    },
    buttonText: {
        color: "#fff",
        fontWeight: "700",
    },
});
