// components/ArtworkRow.tsx – one result in a list (D3).
// Picture on the left, title, artist and date on the right.
// The whole row is one big tap target and reads as one sentence.
import { Pressable, View } from "react-native";
import { useTheme } from "../hooks/useSettings";
import { ArtworkImage, pictureLabel } from "./ArtworkImage";
import { AppText } from "./AppText";

type Props = {
  title: string;
  creator: string | null;
  date: string | null;
  imageUrl: string | null;
  waitForTap?: boolean;
  onPress: () => void;
};

export function ArtworkRow({ title, creator, date, imageUrl, waitForTap, onPress }: Props) {
  const t = useTheme();
  const who = creator ?? "Artist unknown";
  return (
    <View
      style={{
        flexDirection: "row",
        gap: t.space.m,
        padding: t.space.s,
        backgroundColor: t.colors.surface,
        borderWidth: t.borderWidth,
        borderColor: t.colors.border,
        borderRadius: t.radius,
      }}
    >
      <ArtworkImage
        uri={imageUrl}
        title={title}
        width={96}
        waitForTap={waitForTap}
        onPress={onPress}
        pressLabel={pictureLabel(title) + ". Opens the artwork"}
      />
      <Pressable
        onPress={onPress}
        style={{ flex: 1, minHeight: 96, justifyContent: "center" }}
        accessibilityRole="button"
        accessibilityLabel={[title, who, date].filter(Boolean).join(", ")}
        accessibilityHint="Opens the artwork"
      >
        <AppText variant="title">{title}</AppText>
        <AppText>{who}</AppText>
        {date ? <AppText variant="small">{date}</AppText> : null}
      </Pressable>
    </View>
  );
}
