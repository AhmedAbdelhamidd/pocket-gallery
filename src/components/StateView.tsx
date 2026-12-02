// components/StateView.tsx – the loading, empty and error faces of a screen (D8, D9).
// Every state says what is happening and, when something is wrong, gives a way out.
import { ActivityIndicator, View } from "react-native";
import { useTheme } from "../hooks/useSettings";
import { AppButton } from "./AppButton";
import { AppText } from "./AppText";

type Props =
  | { kind: "loading"; message: string }
  | { kind: "empty" | "error"; title: string; message: string; actionLabel?: string; onAction?: () => void };

export function StateView(props: Props) {
  const t = useTheme();
  return (
    <View
      style={{ padding: t.space.xl, gap: t.space.m, alignItems: "center" }}
      accessibilityLiveRegion="polite" // TalkBack reads the new state
    >
      {props.kind === "loading" ? (
        <>
          <ActivityIndicator size="large" color={t.colors.text} accessibilityLabel={props.message} />
          <AppText variant="muted" style={{ textAlign: "center" }}>
            {props.message}
          </AppText>
        </>
      ) : (
        <>
          <AppText variant="title" style={{ textAlign: "center" }} accessibilityRole="header">
            {props.title}
          </AppText>
          <AppText style={{ textAlign: "center" }}>{props.message}</AppText>
          {props.actionLabel && props.onAction ? (
            <AppButton label={props.actionLabel} onPress={props.onAction} icon="refresh" />
          ) : null}
        </>
      )}
    </View>
  );
}
