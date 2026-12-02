// app/(tabs)/index.tsx – Search screen (View).
import React from "react";
// No fetch and no SQL here: everything comes from useArtworkSearch (ViewModel).
import { FlatList, TextInput, View } from "react-native";
import { router } from "expo-router";
import { PAGE_SIZE, useArtworkSearch } from "../../hooks/useArtworkSearch";
import { useSettings } from "../../hooks/useSettings";
import { AppButton } from "../../components/AppButton";
import { AppText } from "../../components/AppText";
import { ArtworkRow } from "../../components/ArtworkRow";
import { SourceNote } from "../../components/SourceNote";
import { StateView } from "../../components/StateView";

export default function SearchScreen() {
  const s = useArtworkSearch();
  const { theme: t, dataSaver } = useSettings();

  // One line that always tells what is going on (feedback, D8).
  let statusLine = "";
  if (s.status === "loading") statusLine = "Searching…";
  else if (s.status === "success")
    statusLine = s.total + (s.total === 1 ? " work" : " works") + " found for “" + s.activeQuery + "”";

  const header = (
    <View style={{ gap: t.space.s, marginBottom: t.space.m }}>
      <AppText variant="small" style={{ fontWeight: "700", color: t.colors.text }} nativeID="searchLabel">
        Search the museum's collection
      </AppText>
      <View style={{ flexDirection: "row", gap: t.space.s, flexWrap: "wrap" }}>
        <TextInput
          value={s.query}
          onChangeText={s.changeQuery}
          onSubmitEditing={s.submit}
          returnKeyType="search"
          placeholder="e.g. cat, flower, Monet"
          placeholderTextColor={t.colors.textMuted}
          accessibilityLabel="Search the museum's collection"
          accessibilityLabelledBy="searchLabel"
          autoCorrect={false}
          style={{
            flex: 1,
            minWidth: 160,
            minHeight: t.touch,
            borderWidth: Math.max(2, t.borderWidth),
            borderColor: t.colors.text,
            borderRadius: t.radius,
            paddingHorizontal: t.space.m,
            fontSize: t.font.body,
            color: t.colors.text,
            backgroundColor: t.colors.surface,
          }}
        />
        <AppButton label="Search" icon="search" onPress={s.submit} />
      </View>
      {s.query.length > 0 ? (
        <View style={{ alignSelf: "flex-start" }}>
          <AppButton label="Clear search" variant="secondary" icon="close" onPress={s.clear} />
        </View>
      ) : null}
      {s.restored && s.status !== "idle" ? (
        <AppText variant="muted">Continuing your last search.</AppText>
      ) : null}
      {statusLine ? (
        <AppText accessibilityLiveRegion="polite" style={{ fontWeight: "700" }}>
          {statusLine}
        </AppText>
      ) : null}
    </View>
  );

  let empty: React.ReactElement | undefined = undefined;
  if (s.status === "idle")
    empty = (
      <StateView
        kind="empty"
        title="Find art from the Cleveland Museum of Art"
        message="Type a word, for example cat, flower or an artist's name. The search starts when you stop typing, or press Search."
      />
    );
  else if (s.status === "loading") empty = <StateView kind="loading" message="Searching the collection…" />;
  else if (s.status === "empty")
    empty = (
      <StateView
        kind="empty"
        title={"No works found for “" + s.query.trim() + "”"}
        message="Check the spelling or try a shorter or more general word, like dog instead of dachshund."
        actionLabel="Clear search"
        onAction={s.clear}
      />
    );
  else if (s.status === "error")
    empty = (
      <StateView kind="error" title="Search did not work" message={s.error ?? ""} actionLabel="Try again" onAction={s.retry} />
    );

  const footer =
    s.status === "success" ? (
      <View style={{ gap: t.space.s, marginTop: t.space.m }}>
        {s.moreError ? (
          <View style={{ gap: t.space.s }} accessibilityLiveRegion="polite">
            <AppText>{s.moreError}</AppText>
            <AppButton label="Try again" variant="secondary" icon="refresh" onPress={s.loadMore} />
          </View>
        ) : s.hasMore ? (
          <AppButton
            label={s.loadingMore ? "Loading more…" : "Show " + Math.min(PAGE_SIZE, s.total - s.items.length) + " more"}
            variant="secondary"
            busy={s.loadingMore}
            onPress={s.loadMore}
            hint={"Showing " + s.items.length + " of " + s.total}
          />
        ) : (
          <AppText variant="muted">All {s.total} works are shown.</AppText>
        )}
        <SourceNote />
      </View>
    ) : (
      <SourceNote />
    );

  return (
    <FlatList
      data={s.status === "success" ? s.items : []}
      keyExtractor={(a) => String(a.id)}
      contentContainerStyle={{ padding: t.space.l, gap: t.space.m }}
      keyboardShouldPersistTaps="handled"
      ListHeaderComponent={header}
      ListEmptyComponent={empty}
      ListFooterComponent={footer}
      renderItem={({ item }) => (
        <ArtworkRow
          title={item.title}
          creator={item.creator}
          date={item.date}
          imageUrl={item.imageUrl}
          waitForTap={dataSaver}
          onPress={() => router.push({ pathname: "/artwork/[id]", params: { id: String(item.id) } })}
        />
      )}
    />
  );
}
