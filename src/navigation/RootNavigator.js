"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = RootNavigator;
var native_stack_1 = require("@react-navigation/native-stack");
var WelcomeScreen_1 = require("../screens/WelcomeScreen");
var OnboardingScreen_1 = require("../screens/OnboardingScreen");
var LoginScreen_1 = require("../screens/LoginScreen");
var RegisterScreen_1 = require("../screens/RegisterScreen");
var RecipeDetailScreen_1 = require("../screens/RecipeDetailScreen");
var EditProfileScreen_1 = require("../screens/EditProfileScreen");
var EditRecipeScreen_1 = require("../screens/EditRecipeScreen");
var CreateRecipeScreen_1 = require("../screens/CreateRecipeScreen");
var AdminDashboardScreen_1 = require("../screens/AdminDashboardScreen");
var AdminUsersScreen_1 = require("../screens/AdminUsersScreen");
var AdminRecipesScreen_1 = require("../screens/AdminRecipesScreen");
var MainTabs_1 = require("./MainTabs");
var Stack = (0, native_stack_1.createNativeStackNavigator)();
function RootNavigator(_a) {
    var authState = _a.authState;
    return (<Stack.Navigator screenOptions={{
            headerShadowVisible: false,
            headerStyle: {
                backgroundColor: "#F8FAFC",
            },
            headerTitleStyle: {
                fontWeight: "700",
                color: "#111827",
            },
            contentStyle: {
                backgroundColor: "#F8FAFC",
            },
        }}>
      {authState === "guest" ? (<>
          <Stack.Screen name="Welcome" component={WelcomeScreen_1.default} options={{ headerShown: false }}/>
          <Stack.Screen name="Onboarding" component={OnboardingScreen_1.default} options={{ headerShown: false }}/>
          <Stack.Screen name="Login" component={LoginScreen_1.default} options={{ title: "" }}/>
          <Stack.Screen name="Register" component={RegisterScreen_1.default} options={{ title: "" }}/>
        </>) : authState === "admin" ? (<>
          <Stack.Screen name="AdminDashboard" component={AdminDashboardScreen_1.default} options={{
                title: "Admin Dashboard",
                headerBackVisible: false,
                gestureEnabled: false,
                headerLeft: function () { return null; },
            }}/>
          <Stack.Screen name="AdminUsers" component={AdminUsersScreen_1.default} options={{
                title: "Kelola User",
                headerBackTitleVisible: false,
            }}/>
          <Stack.Screen name="AdminRecipes" component={AdminRecipesScreen_1.default} options={{
                title: "Kelola Resep",
                headerBackTitleVisible: false,
            }}/>
        </>) : (<>
          <Stack.Screen name="Main" component={MainTabs_1.default} options={{ headerShown: false }}/>
          <Stack.Screen name="RecipeDetail" component={RecipeDetailScreen_1.default} options={{ title: "Detail Resep" }}/>
          <Stack.Screen name="EditProfile" component={EditProfileScreen_1.default} options={{ title: "Edit Profile" }}/>
          <Stack.Screen name="EditRecipe" component={EditRecipeScreen_1.default} options={{ title: "Edit Resep" }}/>
          <Stack.Screen name="CreateRecipe" component={CreateRecipeScreen_1.default} options={{ title: "Buat Resep" }}/>
        </>)}
    </Stack.Navigator>);
}
