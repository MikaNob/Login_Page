import { Stack } from "expo-router";
import { onIdTokenChanged } from "firebase/auth";
import { useEffect, useState } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import "../../global.css";
import { auth } from "../firebase";

export default function RootLayout() {
  const [signedIn, setSignedIn] = useState<boolean | null>(null);

  useEffect(() => onIdTokenChanged(auth, (user) => setSignedIn(!!user?.emailVerified)), []);

  if (signedIn === null) return null;

  return (
    // NativeWind can't see Expo Router's own provider, so pt-safe is 0 on phones without this one.
    <SafeAreaProvider>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Protected guard={signedIn}>
          <Stack.Screen name="homepage" />
          <Stack.Screen name="detail" />
          <Stack.Screen name="profil" />
        </Stack.Protected>
        <Stack.Protected guard={!signedIn}>
          <Stack.Screen name="index" />
          <Stack.Screen name="daftar" />
        </Stack.Protected>
      </Stack>
    </SafeAreaProvider>
  );
}
