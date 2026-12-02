// components/ArtworkImage.tsx – a picture of an artwork, or a clear box when
// there is no picture, it failed, or data saver is on (E2).
import { useState } from "react";
import { Pressable, View } from "react-native";
import { Image } from "expo-image";
import { useTheme } from "../hooks/useSettings";
import { AppText } from "./AppText";

type Props = {
  uri: string | null;
  title: string;
  aspectRatio?: number | null; // null = square box
  width?: number | "100%";
  waitForTap?: boolean; // data saver: load only after a tap
  onPress?: () => void; // what a tap on the loaded picture does
  pressLabel?: string;
};

// What the screen reader says (D10). The API has no alt text, so we build it.
export function pictureLabel(title: string) {
  return "Picture of the artwork " + title;
}

export function ArtworkImage({ uri, title, aspectRatio, width = "100%", waitForTap, onPress, pressLabel }: Props) {
  const t = useTheme();
  const [tapped, setTapped] = useState(false);
  const [failed, setFailed] = useState(false);
  const box = {
    width,
    aspectRatio: aspectRatio ?? 1,
    borderRadius: t.radius,
    backgroundColor: t.colors.placeholder,
    borderWidth: t.borderWidth,
    borderColor: t.colors.border,
    overflow: "hidden" as const,
    alignItems: "center" as const,
    justifyContent: "center" as const,
    padding: 0,
  };

  if (!uri) {
    return (
      <View style={box} accessible accessibilityLabel="No picture for this work">
        <AppText variant="small" style={{ textAlign: "center", padding: t.space.xs }}>
          No picture
        </AppText>
      </View>
    );
  }

  // The picture failed (for example the network dropped): a tap tries again.
  // Break-it test: before this fix the box stayed empty after the network came back.
  if (failed) {
    return (
      <Pressable
        style={box}
        onPress={() => setFailed(false)}
        accessibilityRole="button"
        accessibilityLabel={"The picture of " + title + " could not load. Tap to try again."}
      >
        <AppText variant="small" style={{ textAlign: "center", padding: t.space.xs }}>
          Picture did not load. Tap to try again
        </AppText>
      </Pressable>
    );
  }

  if (waitForTap && !tapped) {
    return (
      <Pressable
        style={box}
        onPress={() => setTapped(true)}
        accessibilityRole="button"
        accessibilityLabel={"Load picture of " + title}
        accessibilityHint="Data saver is on. Loads this one picture."
      >
        <AppText variant="small" style={{ textAlign: "center", padding: t.space.xs, fontWeight: "700" }}>
          Tap to load picture
        </AppText>
      </Pressable>
    );
  }

  const picture = (
      <Image
        source={{ uri }}
        style={{ width: "100%", height: "100%" }}
        contentFit="cover"
        cachePolicy="disk"
        transition={150}
        accessibilityLabel={pictureLabel(title)}
        onError={() => setFailed(true)}
      />
  );
  if (onPress) {
    return (
      <Pressable style={box} onPress={onPress} accessibilityRole="button" accessibilityLabel={pressLabel ?? pictureLabel(title)}>
        {picture}
      </Pressable>
    );
  }
  return <View style={box}>{picture}</View>;
}
