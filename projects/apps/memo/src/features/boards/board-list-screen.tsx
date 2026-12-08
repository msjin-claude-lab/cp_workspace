import { router, Stack } from 'expo-router';
import { FlatList, Pressable, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';

import { useBoards } from './use-boards';

const KIND_LABEL = { list: '목록형', album: '앨범형' } as const;

export function BoardListScreen() {
  const { boards, error } = useBoards();

  return (
    <ThemedView style={styles.container}>
      <Stack.Screen
        options={{
          title: '게시판',
          headerRight: () => (
            <Pressable
              accessibilityRole="button"
              hitSlop={8}
              onPress={() => router.push('/boards/new')}
              style={({ pressed }) => pressed && styles.pressed}>
              <ThemedText type="linkPrimary">새 게시판</ThemedText>
            </Pressable>
          ),
        }}
      />
      {error ? (
        <ThemedText style={styles.message}>게시판을 읽지 못했습니다: {error.message}</ThemedText>
      ) : boards === null ? null : (
        <FlatList
          data={boards}
          keyExtractor={(b) => String(b.id)}
          contentContainerStyle={boards.length === 0 ? styles.emptyContainer : undefined}
          ListEmptyComponent={
            <ThemedText style={styles.message} themeColor="textSecondary">
              아직 게시판이 없습니다.{'\n'}오른쪽 위 &quot;새 게시판&quot;으로 만드세요.
            </ThemedText>
          }
          renderItem={({ item }) => (
            <ThemedView type="backgroundElement" style={styles.row}>
              <ThemedText style={styles.name} numberOfLines={1}>
                {item.name}
              </ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                {KIND_LABEL[item.kind]}
              </ThemedText>
            </ThemedView>
          )}
          ItemSeparatorComponent={() => <ThemedView style={styles.separator} />}
        />
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: Spacing.three },
  emptyContainer: { flexGrow: 1, justifyContent: 'center' },
  message: { textAlign: 'center' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
    borderRadius: Spacing.two,
  },
  name: { flex: 1 },
  separator: { height: Spacing.two },
  pressed: { opacity: 0.6 },
});
