// app/(tabs)/saved.tsx – Saved works (C3). The list comes from the database,
// so it opens without a network and follows every save and remove by itself.
import { FlatList, View } from "react-native";
import { router } from "expo-router";
import { useSaveActions, useSavedList } from "../../hooks/useSaved";
import { useTheme } from "../../hooks/useSettings";
import { AppButton } from "../../components/AppButton";
import { AppText } from "../../components/AppText";
import { ArtworkRow } from "../../components/ArtworkRow";
import { SourceNote } from "../../components/SourceNote";
import { StateView } from "../../components/StateView";
import { UndoBar } from "../../components/UndoBar";

export default function SavedScreen() {
  const t = useTheme();
  const saved = useSavedList();
  const { remove, undo, removed } = useSaveActions();

  return (
    <View style={{ flex: 1 }}>
      <FlatList
        data={saved}
        keyExtractor={(a) => String(a.id)}
        contentContainerStyle={{ padding: t.space.l, gap: t.space.l, paddingBottom: 120 }}
        ListHeaderComponent={
          saved.length > 0 ? (
            <View style={{ gap: t.space.xs }}>
              <AppText style={{ fontWeight: "700" }}>
                {saved.length} saved {saved.length === 1 ? "work" : "works"}
              </AppText>
              <AppText variant="muted">Saved works open also without internet.</AppText>
            </View>
          ) : undefined
        }
        ListEmptyComponent={
          <StateView
            kind="empty"
            title="No saved works yet"
            message="Open an artwork from Search and press Save. It will be here, also when you have no internet."
          />
        }
        ListFooterComponent={<SourceNote />}
        renderItem={({ item }) => (
          <View style={{ gap: t.space.s }}>
            <ArtworkRow
              title={item.title}
              creator={item.creator}
              date={item.date}
              imageUrl={item.localImage ?? item.imageUrl}
              onPress={() => router.push({ pathname: "/artwork/[id]", params: { id: String(item.id) } })}
            />
            <View style={{ alignSelf: "flex-end" }}>
              <AppButton
                label="Remove"
                variant="secondary"
                icon="trash-outline"
                onPress={() => remove(item)}
                hint={"Removes " + item.title + " from saved works. You can undo."}
              />
            </View>
          </View>
        )}
      />
      {removed ? <UndoBar title={removed.title} onUndo={undo} /> : null}
    </View>
  );
}
