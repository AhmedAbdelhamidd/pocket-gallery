// components/SettingRow.tsx – one setting: name, one-line explanation, switch.
// The control of the pattern control -> state -> style (D11).
// The whole row can be tapped, not only the small switch.
import { Pressable, Switch, View } from "react-native";
import { useTheme } from "../hooks/useSettings";
import { AppText } from "./AppText";

type Props = { title: string; description: string; value: boolean; onChange: (on: boolean) => void };

export function SettingRow({ title, description, value, onChange }: Props) {
  const t = useTheme();
  return (
    <Pressable
      onPress={() => onChange(!value)}
      accessibilityRole="switch"
      accessibilityLabel={title}
      accessibilityHint={description}
      accessibilityState={{ checked: value }}
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: t.space.m,
        padding: t.space.l,
        minHeight: 72,
        backgroundColor: t.colors.surface,
        borderWidth: t.borderWidth,
        borderColor: t.colors.border,
        borderRadius: t.radius,
      }}
    >
      <View style={{ flex: 1 }}>
        <AppText variant="title">{title}</AppText>
        <AppText variant="muted">{description}</AppText>
      </View>
      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{ false: t.colors.border, true: t.colors.primary }}
        // the row already speaks for the switch
        importantForAccessibility="no-hide-descendants"
      />
    </Pressable>
  );
}
