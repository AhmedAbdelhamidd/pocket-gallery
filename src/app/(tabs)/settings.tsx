// app/(tabs)/settings.tsx – Settings (D11, C5).
// control -> state -> style: each switch changes a value in useSettings,
// the value changes the theme or the pictures, and it is saved in the database.
import { ScrollView, View } from "react-native";
import { useSettings } from "../../hooks/useSettings";
import { AppText } from "../../components/AppText";
import { SettingRow } from "../../components/SettingRow";
import { SourceNote } from "../../components/SourceNote";

export default function SettingsScreen() {
  const { theme: t, highContrast, setHighContrast, dataSaver, setDataSaver } = useSettings();
  return (
    <ScrollView contentContainerStyle={{ padding: t.space.l, gap: t.space.l }}>
      <SettingRow
        title="High contrast"
        description="Black and white colours and thicker borders."
        value={highContrast}
        onChange={setHighContrast}
      />
      <SettingRow
        title="Data saver"
        description="Pictures in search results load only when you tap them."
        value={dataSaver}
        onChange={setDataSaver}
      />
      <View style={{ marginTop: t.space.xl, gap: t.space.s }}>
        <AppText variant="title" accessibilityRole="header">
          About
        </AppText>
        <AppText>
          Text size follows your phone's own font size setting. You can make it bigger in your phone's settings under
          Display.
        </AppText>
        <AppText>Your settings, your last search and your saved works stay on this phone.</AppText>
        <SourceNote />
      </View>
    </ScrollView>
  );
}
