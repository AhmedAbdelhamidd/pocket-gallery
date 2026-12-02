// components/UndoBar.tsx – shown after a work is removed (D6).
// Undo is better than "Are you sure?": removing is quick and a mistake is easy to fix.
import { View } from "react-native";
import { useTheme } from "../hooks/useSettings";
import { AppText } from "./AppText";
import { AppButton } from "./AppButton";

export function UndoBar({ title, onUndo }: { title: string; onUndo: () => void }) {
  const t = useTheme();
  return (
    <View
      accessibilityLiveRegion="polite"
      style={{
        position: "absolute",
        left: t.space.m,
        right: t.space.m,
        bottom: t.space.m,
        backgroundColor: t.colors.focusBar,
        borderRadius: t.radius,
        padding: t.space.m,
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "center",
        gap: t.space.m,
        borderWidth: t.borderWidth,
        borderColor: t.colors.onFocusBar,
      }}
    >
      <AppText style={{ color: t.colors.onFocusBar, flex: 1, minWidth: 140 }}>
        Removed “{title}”
      </AppText>
      <View style={{ backgroundColor: t.colors.onFocusBar, borderRadius: t.radius }}>
        <AppButton label="Undo" variant="secondary" icon="arrow-undo" onPress={onUndo} />
      </View>
    </View>
  );
}
