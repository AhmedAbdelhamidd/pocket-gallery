// components/AppText.tsx – every text in the app goes through this, so the
// sizes and colours always come from the theme (repetition, D7).
// Font scaling is left on: the text grows with the phone's font setting.
import { Text, TextProps } from "react-native";
import { useTheme } from "../hooks/useSettings";

type Variant = "heading" | "title" | "body" | "muted" | "small";

export function AppText({
  variant = "body",
  style,
  ...rest
}: TextProps & { variant?: Variant }) {
  const t = useTheme();
  const size = {
    heading: t.font.heading,
    title: t.font.title,
    body: t.font.body,
    muted: t.font.body,
    small: t.font.small,
  }[variant];
  const bold = variant === "heading" || variant === "title";
  const color = variant === "muted" || variant === "small" ? t.colors.textMuted : t.colors.text;
  return (
    <Text
      style={[{ fontSize: size, lineHeight: Math.round(size * 1.35), color, fontWeight: bold ? "700" : "400" }, style]}
      {...rest}
    />
  );
}
