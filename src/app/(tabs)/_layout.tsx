// app/(tabs)/_layout.tsx – bottom tabs: Search, Saved, Settings (D1).
// Tabs at the bottom are the Android/iOS convention and are in reach of
// Mikko's thumb. Every tab has an icon AND a word (no mystery meat).
import { Tabs } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useTheme } from "../../hooks/useSettings";

export default function TabsLayout() {
  const t = useTheme();
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: t.colors.surface },
        headerTintColor: t.colors.text,
        headerTitleStyle: { fontSize: t.font.title, fontWeight: "700" },
        tabBarActiveTintColor: t.colors.primary,
        tabBarInactiveTintColor: t.colors.textMuted,
        tabBarStyle: { backgroundColor: t.colors.surface, borderTopWidth: t.borderWidth, borderTopColor: t.colors.border, minHeight: 64 },
        tabBarLabelStyle: { fontSize: t.font.small, fontWeight: "700" },
        sceneStyle: { backgroundColor: t.colors.background },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Search",
          headerTitle: "Pocket Gallery",
          tabBarIcon: ({ color, focused }) => <Ionicons name={focused ? "search" : "search-outline"} size={26} color={String(color)} />,
        }}
      />
      <Tabs.Screen
        name="saved"
        options={{
          title: "Saved",
          headerTitle: "Saved works",
          tabBarIcon: ({ color, focused }) => <Ionicons name={focused ? "heart" : "heart-outline"} size={26} color={String(color)} />,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: "Settings",
          tabBarIcon: ({ color, focused }) => <Ionicons name={focused ? "settings" : "settings-outline"} size={26} color={String(color)} />,
        }}
      />
    </Tabs>
  );
}
