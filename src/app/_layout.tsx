// app/_layout.tsx – the root of the app: settings for everyone, then a stack
// with the tabs and the detail screen on top of them (D1).
import { ActivityIndicator, Button, Pressable, Text, View } from "react-native";
import { router, Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import Ionicons from "@expo/vector-icons/Ionicons";
import { SettingsProvider, useTheme } from "../hooks/useSettings";
import { AppText } from "../components/AppText";
import { useDatabaseReady } from "../hooks/useDatabaseReady";

function BackButton() {
  const t = useTheme();
  return (
    <Pressable
      onPress={() => router.back()}
      accessibilityRole="button"
      accessibilityLabel="Back"
      style={{ flexDirection: "row", alignItems: "center", minHeight: t.touch, minWidth: t.touch, paddingRight: t.space.m }}
    >
      <Ionicons name="chevron-back" size={24} color={t.colors.text} />
      <AppText style={{ fontWeight: "700" }}>Back</AppText>
    </Pressable>
  );
}

function RootStack() {
  const t = useTheme();
  return (
    <>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: t.colors.surface },
          headerTintColor: t.colors.text,
          headerTitleStyle: { fontSize: t.font.title, fontWeight: "700" },
          contentStyle: { backgroundColor: t.colors.background },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="artwork/[id]"
          options={{ title: "Artwork", headerLeft: () => <BackButton />, headerBackVisible: false }}
        />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  const { ready, failed, retry } = useDatabaseReady();
  // The settings live in the database, so nothing is drawn before it is open.
  // (Plain components here: the theme is not loaded yet.)
  if (!ready) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: 24, gap: 16 }}>
        {failed ? (
          <>
            <Text style={{ fontSize: 18, textAlign: "center", color: "#1A1A1A" }}>
              The app could not open its storage. Close other tabs of Pocket Gallery and try again.
            </Text>
            <Button title="Try again" onPress={retry} />
          </>
        ) : (
          <ActivityIndicator size="large" accessibilityLabel="Starting Pocket Gallery" />
        )}
      </View>
    );
  }
  return (
    <SettingsProvider>
      <RootStack />
    </SettingsProvider>
  );
}
