// components/AppButton.tsx – one button style for the whole app.
// Always a word on the button (no icon-only buttons), at least 48 dp high (D10).
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useTheme } from "../hooks/useSettings";

type Props = {
  label: string;
  onPress: () => void;
  variant?: "primary" | "secondary";
  icon?: keyof typeof Ionicons.glyphMap;
  busy?: boolean;
  disabled?: boolean;
  hint?: string; // extra text for the screen reader
};

export function AppButton({ label, onPress, variant = "primary", icon, busy, disabled, hint }: Props) {
  const t = useTheme();
  const primary = variant === "primary";
  const fg = primary ? t.colors.onPrimary : t.colors.text;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || busy}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={hint}
      accessibilityState={{ disabled: !!(disabled || busy), busy: !!busy }}
      style={({ pressed }) => ({
        minHeight: t.touch,
        paddingHorizontal: t.space.l,
        paddingVertical: t.space.s,
        borderRadius: t.radius,
        backgroundColor: primary ? t.colors.primary : t.colors.surface,
        borderWidth: primary ? 0 : Math.max(2, t.borderWidth),
        borderColor: t.colors.text,
        justifyContent: "center",
        alignItems: "center",
        opacity: pressed ? 0.7 : disabled ? 0.5 : 1,
      })}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: t.space.s }}>
        {busy ? (
          <ActivityIndicator color={fg} />
        ) : icon ? (
          <Ionicons name={icon} size={22} color={fg} />
        ) : null}
        <Text style={{ color: fg, fontSize: t.font.body, fontWeight: "700", textAlign: "center" }}>
          {label}
        </Text>
      </View>
    </Pressable>
  );
}
