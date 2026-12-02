// components/ComfortView.tsx – Raili's comfort view (E1).
// The picture alone, as big as the screen allows, on a dark background,
// with one big Close button at the bottom where the thumb is.
import { Modal, View } from "react-native";
import { Image } from "expo-image";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { pictureLabel } from "./ArtworkImage";
import { AppButton } from "./AppButton";
import { AppText } from "./AppText";

type Props = { visible: boolean; uri: string; title: string; onClose: () => void };

export function ComfortView({ visible, uri, title, onClose }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <View
        style={{ flex: 1, backgroundColor: "#000", paddingTop: insets.top + 8, paddingBottom: insets.bottom + 16, paddingHorizontal: 12 }}
        accessibilityViewIsModal
      >
        <AppText variant="title" style={{ color: "#FFF", textAlign: "center" }} numberOfLines={2}>
          {title}
        </AppText>
        <Image
          source={{ uri }}
          style={{ flex: 1, marginVertical: 12 }}
          contentFit="contain"
          cachePolicy="disk"
          accessibilityLabel={pictureLabel(title)}
        />
        <View style={{ backgroundColor: "#FFF", borderRadius: 8 }}>
          <AppButton label="Close full screen" variant="secondary" icon="close" onPress={onClose} />
        </View>
      </View>
    </Modal>
  );
}
