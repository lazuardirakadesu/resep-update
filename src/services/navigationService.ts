import {
  createNavigationContainerRef,
  CommonActions,
} from "@react-navigation/native"
import type { RootStackParamList } from "../navigation/RootNavigator"

export const navigationRef = createNavigationContainerRef<RootStackParamList>()

export function resetToLogin() {
  // Navigate to Welcome first (always exists), App.tsx will redirect to Login
  if (!navigationRef.isReady()) return

  navigationRef.dispatch(
    CommonActions.reset({
      index: 0,
      routes: [{ name: "Welcome" }],
    })
  )
}
