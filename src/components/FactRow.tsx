// components/FactRow.tsx – one fact on the detail screen: "Label · value".
// A missing fact is not shown at all (D5).
import { View } from "react-native";
import { useTheme } from "../hooks/useSettings";
import { AppText } from "./AppText";

export function FactRow({ label, value }: { label: string; value: string | null }) {
  const t = useTheme();
  if (!value) return null;
  return (
    <View style={{ paddingVertical: t.space.xs }} accessible accessibilityLabel={label + ": " + value}>
      <AppText variant="small" style={{ fontWeight: "700", color: t.colors.text }}>
        {label}
      </AppText>
      <AppText>{value}</AppText>
    </View>
  );
}
