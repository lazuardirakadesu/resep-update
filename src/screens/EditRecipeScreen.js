"use strict";
var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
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
exports.default = EditRecipeScreen;
var react_1 = require("react");
var react_native_1 = require("react-native");
var ImagePicker = require("expo-image-picker");
var supabase_1 = require("../services/supabase");
var IngredientItem_1 = require("../components/IngredientItem");
var StepItem_1 = require("../components/StepItem");
var AppDialog_1 = require("../components/AppDialog");
function EditRecipeScreen(_a) {
    var route = _a.route, navigation = _a.navigation;
    var recipeId = route.params.recipeId;
    var _b = (0, react_1.useState)(""), title = _b[0], setTitle = _b[1];
    var _c = (0, react_1.useState)(""), description = _c[0], setDescription = _c[1];
    var _d = (0, react_1.useState)(""), imageUrl = _d[0], setImageUrl = _d[1];
    var _e = (0, react_1.useState)([
        { name: "", quantity: "" },
    ]), ingredients = _e[0], setIngredients = _e[1];
    var _f = (0, react_1.useState)([
        { step_number: 1, instruction: "" },
    ]), steps = _f[0], setSteps = _f[1];
    var _g = (0, react_1.useState)(false), loading = _g[0], setLoading = _g[1];
    var _h = (0, react_1.useState)(true), fetching = _h[0], setFetching = _h[1];
    var _j = (0, react_1.useState)(false), dialogVisible = _j[0], setDialogVisible = _j[1];
    var _k = (0, react_1.useState)(""), dialogTitle = _k[0], setDialogTitle = _k[1];
    var _l = (0, react_1.useState)(""), dialogMessage = _l[0], setDialogMessage = _l[1];
    (0, react_1.useEffect)(function () {
        loadRecipe();
    }, []);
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
    function loadRecipe() {
        return __awaiter(this, void 0, void 0, function () {
            var _a, recipe, recipeError, _b, ingredientData, ingredientError, _c, stepData, stepError;
            var _d, _e, _f;
            return __generator(this, function (_g) {
                switch (_g.label) {
                    case 0:
                        setFetching(true);
                        return [4 /*yield*/, supabase_1.supabase
                                .from("recipes")
                                .select("*")
                                .eq("id", recipeId)
                                .single()];
                    case 1:
                        _a = _g.sent(), recipe = _a.data, recipeError = _a.error;
                        if (recipeError) {
                            console.log(recipeError);
                            showDialog("Error", "Gagal ambil resep");
                            setFetching(false);
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, supabase_1.supabase
                                .from("ingredients")
                                .select("*")
                                .eq("recipe_id", recipeId)];
                    case 2:
                        _b = _g.sent(), ingredientData = _b.data, ingredientError = _b.error;
                        return [4 /*yield*/, supabase_1.supabase
                                .from("recipe_steps")
                                .select("*")
                                .eq("recipe_id", recipeId)
                                .order("step_number", { ascending: true })];
                    case 3:
                        _c = _g.sent(), stepData = _c.data, stepError = _c.error;
                        if (ingredientError)
                            console.log(ingredientError);
                        if (stepError)
                            console.log(stepError);
                        setTitle((_d = recipe.title) !== null && _d !== void 0 ? _d : "");
                        setDescription((_e = recipe.description) !== null && _e !== void 0 ? _e : "");
                        setImageUrl((_f = recipe.image_url) !== null && _f !== void 0 ? _f : "");
                        setIngredients(ingredientData && ingredientData.length > 0
                            ? ingredientData.map(function (item) { return ({
                                id: item.id,
                                name: item.name,
                                quantity: item.quantity,
                            }); })
                            : [{ name: "", quantity: "" }]);
                        setSteps(stepData && stepData.length > 0
                            ? stepData.map(function (item) { return ({
                                id: item.id,
                                step_number: item.step_number,
                                instruction: item.instruction,
                            }); })
                            : [{ step_number: 1, instruction: "" }]);
                        setFetching(false);
                        return [2 /*return*/];
                }
            });
        });
    }
    function pickImage() {
        return __awaiter(this, void 0, void 0, function () {
            var result;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, ImagePicker.launchImageLibraryAsync({
                            mediaTypes: ImagePicker.MediaTypeOptions.Images,
                            allowsEditing: true,
                            aspect: [4, 3],
                            quality: 0.8,
                        })];
                    case 1:
                        result = _a.sent();
                        if (!!result.canceled) return [3 /*break*/, 3];
                        return [4 /*yield*/, uploadImage(result.assets[0].uri)];
                    case 2:
                        _a.sent();
                        _a.label = 3;
                    case 3: return [2 /*return*/];
                }
            });
        });
    }
    function uploadImage(uri) {
        return __awaiter(this, void 0, void 0, function () {
            var response, blob, ext, fileName, error, data, error_1;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 4, , 5]);
                        setLoading(true);
                        return [4 /*yield*/, fetch(uri)];
                    case 1:
                        response = _a.sent();
                        return [4 /*yield*/, response.blob()];
                    case 2:
                        blob = _a.sent();
                        ext = uri.split(".").pop() || "jpg";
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
                            console.log(error);
                            showDialog("Error", "Upload gambar gagal");
                            setLoading(false);
                            return [2 /*return*/];
                        }
                        data = supabase_1.supabase.storage
                            .from("recipe-images")
                            .getPublicUrl(fileName).data;
                        setImageUrl(data.publicUrl);
                        setLoading(false);
                        return [3 /*break*/, 5];
                    case 4:
                        error_1 = _a.sent();
                        console.log(error_1);
                        showDialog("Error", "Upload gambar gagal");
                        setLoading(false);
                        return [3 /*break*/, 5];
                    case 5: return [2 /*return*/];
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
        setSteps(__spreadArray(__spreadArray([], steps, true), [{ step_number: steps.length + 1, instruction: "" }], false));
    }
    function updateStep(index, value) {
        var updated = __spreadArray([], steps, true);
        updated[index].instruction = value;
        updated[index].step_number = index + 1;
        setSteps(updated);
    }
    function removeStep(index) {
        var updated = steps
            .filter(function (_, i) { return i !== index; })
            .map(function (item, i) { return (__assign(__assign({}, item), { step_number: i + 1 })); });
        setSteps(updated.length ? updated : [{ step_number: 1, instruction: "" }]);
    }
    function handleUpdateRecipe() {
        return __awaiter(this, void 0, void 0, function () {
            var _i, ingredients_1, item, _a, steps_1, step, user, recipeError, deleteIngredientError, deleteStepError, ingredientPayload, stepPayload, insertIngredientError, insertStepError;
            var _b, _c, _d;
            return __generator(this, function (_e) {
                switch (_e.label) {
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
                            showDialog("Error", "Minimal ada 1 bahan");
                            return [2 /*return*/];
                        }
                        for (_i = 0, ingredients_1 = ingredients; _i < ingredients_1.length; _i++) {
                            item = ingredients_1[_i];
                            if (!((_b = item.name) === null || _b === void 0 ? void 0 : _b.trim())) {
                                showDialog("Error", "Nama bahan ada yang kosong");
                                return [2 /*return*/];
                            }
                            if (!((_c = item.quantity) === null || _c === void 0 ? void 0 : _c.trim())) {
                                showDialog("Error", "Jumlah bahan ada yang kosong");
                                return [2 /*return*/];
                            }
                        }
                        if (steps.length === 0) {
                            showDialog("Error", "Minimal ada 1 langkah");
                            return [2 /*return*/];
                        }
                        for (_a = 0, steps_1 = steps; _a < steps_1.length; _a++) {
                            step = steps_1[_a];
                            if (!((_d = step.instruction) === null || _d === void 0 ? void 0 : _d.trim())) {
                                showDialog("Error", "Langkah masak ada yang kosong");
                                return [2 /*return*/];
                            }
                        }
                        setLoading(true);
                        return [4 /*yield*/, supabase_1.supabase.auth.getUser()];
                    case 1:
                        user = (_e.sent()).data.user;
                        if (!user) {
                            showDialog("Error", "User belum login");
                            setLoading(false);
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, supabase_1.supabase
                                .from("recipes")
                                .update({
                                title: title.trim(),
                                description: description.trim(),
                                price: 0,
                                coin_price: 0,
                                image_url: imageUrl || null,
                            })
                                .eq("id", recipeId)
                                .eq("user_id", user.id)];
                    case 2:
                        recipeError = (_e.sent()).error;
                        if (recipeError) {
                            console.log(recipeError);
                            showDialog("Error", "Gagal update resep");
                            setLoading(false);
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, supabase_1.supabase
                                .from("ingredients")
                                .delete()
                                .eq("recipe_id", recipeId)];
                    case 3:
                        deleteIngredientError = (_e.sent()).error;
                        if (deleteIngredientError) {
                            console.log(deleteIngredientError);
                            showDialog("Error", "Gagal update bahan");
                            setLoading(false);
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, supabase_1.supabase
                                .from("recipe_steps")
                                .delete()
                                .eq("recipe_id", recipeId)];
                    case 4:
                        deleteStepError = (_e.sent()).error;
                        if (deleteStepError) {
                            console.log(deleteStepError);
                            showDialog("Error", "Gagal update langkah");
                            setLoading(false);
                            return [2 /*return*/];
                        }
                        ingredientPayload = ingredients.map(function (item) { return ({
                            recipe_id: recipeId,
                            name: item.name.trim(),
                            quantity: item.quantity.trim(),
                        }); });
                        stepPayload = steps.map(function (item, index) { return ({
                            recipe_id: recipeId,
                            step_number: index + 1,
                            instruction: item.instruction.trim(),
                        }); });
                        return [4 /*yield*/, supabase_1.supabase
                                .from("ingredients")
                                .insert(ingredientPayload)];
                    case 5:
                        insertIngredientError = (_e.sent()).error;
                        if (insertIngredientError) {
                            console.log(insertIngredientError);
                            showDialog("Error", "Gagal simpan bahan");
                            setLoading(false);
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, supabase_1.supabase
                                .from("recipe_steps")
                                .insert(stepPayload)];
                    case 6:
                        insertStepError = (_e.sent()).error;
                        if (insertStepError) {
                            console.log(insertStepError);
                            showDialog("Error", "Gagal simpan langkah");
                            setLoading(false);
                            return [2 /*return*/];
                        }
                        setLoading(false);
                        showDialog("Sukses", "Resep berhasil diupdate");
                        return [2 /*return*/];
                }
            });
        });
    }
    if (fetching) {
        return (<react_native_1.View style={styles.center}>
        <react_native_1.ActivityIndicator size="large"/>
      </react_native_1.View>);
    }
    return (<>
      <react_native_1.ScrollView style={{ flex: 1, backgroundColor: "#fff" }} contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        <react_native_1.Text style={styles.label}>Judul</react_native_1.Text>
        <react_native_1.TextInput value={title} onChangeText={setTitle} placeholder="Judul resep" style={styles.input}/>

        <react_native_1.Text style={styles.label}>Deskripsi</react_native_1.Text>
        <react_native_1.TextInput value={description} onChangeText={setDescription} placeholder="Deskripsi resep" multiline textAlignVertical="top" style={[styles.input, { minHeight: 100 }]}/>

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

        {imageUrl ? (<react_native_1.Image source={{ uri: imageUrl }} style={{
                width: "100%",
                height: 200,
                borderRadius: 12,
                marginBottom: 12,
            }}/>) : null}

        <react_native_1.TouchableOpacity onPress={pickImage} style={styles.buttonDark}>
          <react_native_1.Text style={styles.buttonText}>Pilih Gambar</react_native_1.Text>
        </react_native_1.TouchableOpacity>

        <react_native_1.Text style={styles.sectionTitle}>Bahan</react_native_1.Text>

        {ingredients.map(function (item, index) { return (<IngredientItem_1.default key={index} index={index} name={item.name} quantity={item.quantity} onChangeName={function (value) { return updateIngredient(index, "name", value); }} onChangeQuantity={function (value) {
                return updateIngredient(index, "quantity", value);
            }} onRemove={function () { return removeIngredient(index); }}/>); })}

        <react_native_1.TouchableOpacity onPress={addIngredient} style={styles.buttonDark}>
          <react_native_1.Text style={styles.buttonText}>Tambah Bahan</react_native_1.Text>
        </react_native_1.TouchableOpacity>

        <react_native_1.Text style={styles.sectionTitle}>Langkah</react_native_1.Text>

        {steps.map(function (item, index) { return (<StepItem_1.default key={index} index={index} instruction={item.instruction} onChangeInstruction={function (value) { return updateStep(index, value); }} onRemove={function () { return removeStep(index); }}/>); })}

        <react_native_1.TouchableOpacity onPress={addStep} style={styles.buttonDark}>
          <react_native_1.Text style={styles.buttonText}>Tambah Langkah</react_native_1.Text>
        </react_native_1.TouchableOpacity>

        <react_native_1.TouchableOpacity onPress={handleUpdateRecipe} disabled={loading} style={[
            styles.buttonSave,
            { backgroundColor: loading ? "#999" : "#16a34a", marginTop: 28 },
        ]}>
          <react_native_1.Text style={styles.buttonText}>
            {loading ? "Loading..." : "Update Resep"}
          </react_native_1.Text>
        </react_native_1.TouchableOpacity>
      </react_native_1.ScrollView>

      <AppDialog_1.default visible={dialogVisible} title={dialogTitle} message={dialogMessage} onClose={handleDialogClose}/>
    </>);
}
var styles = react_native_1.StyleSheet.create({
    center: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
    },
    label: {
        fontSize: 16,
        marginBottom: 8,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: "700",
        marginTop: 24,
        marginBottom: 12,
    },
    input: {
        borderWidth: 1,
        borderColor: "#ddd",
        borderRadius: 10,
        paddingHorizontal: 12,
        paddingVertical: 10,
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
    buttonDark: {
        backgroundColor: "#222",
        paddingVertical: 12,
        borderRadius: 10,
        alignItems: "center",
        marginBottom: 8,
    },
    buttonSave: {
        paddingVertical: 14,
        borderRadius: 10,
        alignItems: "center",
    },
    buttonText: {
        color: "#fff",
        fontWeight: "700",
    },
});
