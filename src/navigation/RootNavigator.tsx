import { createNativeStackNavigator } from "@react-navigation/native-stack"

import WelcomeScreen from "../screens/WelcomeScreen"
import OnboardingScreen from "../screens/OnboardingScreen"
import LoginScreen from "../screens/LoginScreen"
import RegisterScreen from "../screens/RegisterScreen"
import RecipeDetailScreen from "../screens/RecipeDetailScreen"
import EditProfileScreen from "../screens/EditProfileScreen"
import EditRecipeScreen from "../screens/EditRecipeScreen"
import CreateRecipeScreen from "../screens/CreateRecipeScreen"
import AdminDashboardScreen from "../screens/AdminDashboardScreen"
import AdminUsersScreen from "../screens/AdminUsersScreen"
import AdminRecipesScreen from "../screens/AdminRecipesScreen"
import SettingsScreen from "../screens/SettingsScreen"
import UserProfileScreen from "../screens/UserProfileScreen"
import NotificationsScreen from "../screens/NotificationsScreen"
import PaymentSettingsScreen from "../screens/PaymentSettingsScreen"
import BuyRecipeScreen from "../screens/BuyRecipeScreen"
import SubmitPaymentProofScreen from "../screens/SubmitPaymentProofScreen"
import SellerOrdersScreen from "../screens/SellerOrdersScreen"
import MainTabs from "./MainTabs"

export type RootStackParamList = {
  Welcome: undefined
  Onboarding: undefined
  Login: undefined
  Register: undefined
  Main: undefined
  AdminDashboard: undefined
  AdminUsers: undefined
  AdminRecipes: undefined
  RecipeDetail: { recipeId: string }
  EditProfile: undefined
  EditRecipe: { recipeId: string }
  CreateRecipe: undefined
  Settings: undefined
  UserProfile: { userId: string }
  Notifications: undefined
  PaymentSettings: undefined
  BuyRecipe: { recipeId: string }
  SubmitPaymentProof: { orderId: string }
  SellerOrders: undefined
}

type AuthState = "guest" | "user" | "admin"

const Stack = createNativeStackNavigator<RootStackParamList>()

export default function RootNavigator({
  authState,
}: {
  authState: AuthState
}) {
  return (
    <Stack.Navigator
      screenOptions={{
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
      }}
    >
      {authState === "guest" ? (
        <>
          <Stack.Screen
            name="Welcome"
            component={WelcomeScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="Onboarding"
            component={OnboardingScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="Login"
            component={LoginScreen}
            options={{ title: "" }}
          />
          <Stack.Screen
            name="Register"
            component={RegisterScreen}
            options={{ title: "" }}
          />
        </>
      ) : authState === "admin" ? (
        <>
          <Stack.Screen
            name="AdminDashboard"
            component={AdminDashboardScreen}
            options={{
              title: "Admin Dashboard",
              headerBackVisible: false,
              gestureEnabled: false,
              headerLeft: () => null,
            }}
          />
          <Stack.Screen
            name="AdminUsers"
            component={AdminUsersScreen}
            options={{
              title: "Kelola User",
              headerBackTitleVisible: false,
            }}
          />
          <Stack.Screen
            name="AdminRecipes"
            component={AdminRecipesScreen}
            options={{
              title: "Kelola Resep",
              headerBackTitleVisible: false,
            }}
          />
        </>
      ) : (
        <>
          <Stack.Screen
            name="Main"
            component={MainTabs}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="RecipeDetail"
            component={RecipeDetailScreen}
            options={{ title: "Detail Resep", headerBackTitleVisible: false }}
          />
          <Stack.Screen
            name="EditProfile"
            component={EditProfileScreen}
            options={{ title: "Edit Profile" }}
          />
          <Stack.Screen
            name="EditRecipe"
            component={EditRecipeScreen}
            options={{ title: "Edit Resep" }}
          />
          <Stack.Screen
            name="CreateRecipe"
            component={CreateRecipeScreen}
            options={{ title: "Buat Resep" }}
          />
          <Stack.Screen
            name="Settings"
            component={SettingsScreen}
            options={{ title: "Pengaturan" }}
          />
          <Stack.Screen
            name="UserProfile"
            component={UserProfileScreen}
            options={{ title: "Profile" }}
          />
          <Stack.Screen
            name="Notifications"
            component={NotificationsScreen}
            options={{ title: "Notifikasi" }}
          />
          <Stack.Screen
            name="PaymentSettings"
            component={PaymentSettingsScreen}
            options={{ title: "Metode Pembayaran" }}
          />
          <Stack.Screen
            name="BuyRecipe"
            component={BuyRecipeScreen}
            options={{ title: "Beli Resep" }}
          />
          <Stack.Screen
            name="SubmitPaymentProof"
            component={SubmitPaymentProofScreen}
            options={{ title: "Kirim Bukti Bayar" }}
          />
          <Stack.Screen
            name="SellerOrders"
            component={SellerOrdersScreen}
            options={{ title: "Pesanan Masuk" }}
          />
        </>
      )}
    </Stack.Navigator>
  )
}