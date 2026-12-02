// app/artwork/[id].tsx – Artwork detail screen (C2, D5).
// Order of information: picture, title and artist, Save, facts, longer texts.
// Facts that the museum does not have are not shown (FactRow returns nothing).
import { useState } from "react";
import { Linking, ScrollView, useWindowDimensions, View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { useArtwork } from "../../hooks/useArtwork";
import { useIsSaved, useSaveActions } from "../../hooks/useSaved";
import { toSavedRow } from "../../hooks/useSaved";
import { useTheme } from "../../hooks/useSettings";
import { AppButton } from "../../components/AppButton";
import { AppText } from "../../components/AppText";
import { ArtworkImage, pictureLabel } from "../../components/ArtworkImage";
import { ComfortView } from "../../components/ComfortView";
import { FactRow } from "../../components/FactRow";
import { SourceNote } from "../../components/SourceNote";
import { StateView } from "../../components/StateView";
import { UndoBar } from "../../components/UndoBar";

function formatDate(ms: number) {
  return new Date(ms).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}

export default function ArtworkScreen() {
  const t = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { status, artwork: a, savedAt, error, retry } = useArtwork(Number(id));
  const isSaved = useIsSaved(Number(id));
  const { save, remove, undo, removed, saveError } = useSaveActions();
  const [comfort, setComfort] = useState(false);
  const [saving, setSaving] = useState(false);
  const screen = useWindowDimensions();

  if (status === "loading") return <StateView kind="loading" message="Loading the artwork…" />;
  if (status === "error" || !a)
    return <StateView kind="error" title="The artwork did not open" message={error ?? ""} actionLabel="Try again" onAction={retry} />;

  // The picture may use at most half of the screen height, so that the
  // title and the Save button are visible without scrolling (hierarchy).
  const ratio = a.aspectRatio ?? 1;
  const available = screen.width - 2 * t.space.l;
  const picHeight = Math.min(available / ratio, screen.height * 0.5);
  const picWidth = Math.round(picHeight * ratio);

  async function onSave() {
    if (!a) return;
    setSaving(true);
    await save(a);
    setSaving(false);
  }

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ padding: t.space.l, gap: t.space.m, paddingBottom: 120 }}>
        <View style={{ alignItems: "center" }}>
        <ArtworkImage
          uri={a.imageUrl}
          title={a.title}
          aspectRatio={ratio}
          width={picWidth}
          onPress={() => setComfort(true)}
          pressLabel={pictureLabel(a.title) + ". Opens the picture full screen"}
        />
        </View>
        {a.imageUrl ? <AppText variant="small">Tap the picture to see it full screen.</AppText> : null}

        <View>
          {/* A very long title (some are over 200 characters) gets the smaller
              title size, so the Save button is not pushed far down (break-it test). */}
          <AppText variant={a.title.length > 80 ? "title" : "heading"} accessibilityRole="header">
            {a.title}
          </AppText>
          {a.creator ? <AppText>{a.creator}</AppText> : null}
          {a.date ? <AppText variant="muted">{a.date}</AppText> : null}
        </View>

        {isSaved ? (
          <AppButton
            label="Saved · Remove"
            variant="secondary"
            icon="checkmark-circle"
            onPress={() => remove({ ...toSavedRow(a), savedAt: savedAt ?? Date.now() })}
            hint="Removes the work from saved works. You can undo."
          />
        ) : (
          <AppButton label="Save" icon="heart" busy={saving} onPress={onSave} hint="Keeps this work in Saved, also for use without internet." />
        )}
        {saveError ? <AppText>{saveError}</AppText> : null}
        {isSaved && savedAt ? (
          <AppText variant="small">Saved on {formatDate(savedAt)}. Opens without internet.</AppText>
        ) : null}

        <View
          style={{
            padding: t.space.m,
            backgroundColor: t.colors.surface,
            borderWidth: t.borderWidth,
            borderColor: t.colors.border,
            borderRadius: t.radius,
          }}
        >
          <FactRow label="Type" value={a.type} />
          <FactRow label="Technique" value={a.technique} />
          <FactRow label="Size" value={a.measurements} />
          <FactRow label="Collection" value={a.department} />
          <FactRow label="In the museum" value={a.location ? "On view in gallery " + a.location : null} />
        </View>

        {a.description ? (
          <View style={{ gap: t.space.xs }}>
            <AppText variant="title" accessibilityRole="header">
              About this work
            </AppText>
            <AppText>{a.description}</AppText>
          </View>
        ) : null}
        {a.didYouKnow ? (
          <View style={{ gap: t.space.xs }}>
            <AppText variant="title" accessibilityRole="header">
              Did you know?
            </AppText>
            <AppText>{a.didYouKnow}</AppText>
          </View>
        ) : null}

        {a.museumUrl ? (
          <AppButton
            label="Open on the museum's website"
            variant="secondary"
            icon="open-outline"
            onPress={() => Linking.openURL(a.museumUrl!).catch(() => {})}
          />
        ) : null}
        <SourceNote />
      </ScrollView>

      {removed ? <UndoBar title={removed.title} onUndo={undo} /> : null}
      {a.imageUrl ? <ComfortView visible={comfort} uri={a.imageUrl} title={a.title} onClose={() => setComfort(false)} /> : null}
    </View>
  );
}
