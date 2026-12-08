import { router, Stack } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { Pressable, StyleSheet, TextInput } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { BOARD_NAME_MAX, type BoardKind, createBoard, validateBoardName } from './board-repo';

const KINDS: { kind: BoardKind; label: string; hint: string }[] = [
  { kind: 'list', label: '목록형', hint: '제목이 한 줄씩' },
  { kind: 'album', label: '앨범형', hint: '첫 사진이 바둑판으로' },
];

/** 게시판 만들기. (고치기는 게시판 화면을 만들 때 같은 화면에 더한다) */
export function BoardFormScreen() {
  const db = useSQLiteContext();
  const theme = useTheme();
  const [name, setName] = useState('');
  const [kind, setKind] = useState<BoardKind>('list');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function save() {
    const problem = validateBoardName(name);
    if (problem) {
      setError(problem);
      return;
    }
    setSaving(true);
    try {
      await createBoard(db, { name, kind });
      router.back();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      setSaving(false);
    }
  }

  return (
    <ThemedView style={styles.container}>
      <Stack.Screen options={{ title: '새 게시판' }} />

      <ThemedText type="smallBold">이름</ThemedText>
      <TextInput
        value={name}
        onChangeText={(t) => {
          setName(t);
          setError(null);
        }}
        placeholder="예: 일기, 여행 사진"
        placeholderTextColor={theme.textSecondary}
        maxLength={BOARD_NAME_MAX * 2}
        autoFocus
        style={[styles.input, { color: theme.text, backgroundColor: theme.backgroundElement }]}
      />
      {error && <ThemedText style={styles.error}>{error}</ThemedText>}

      <ThemedText type="smallBold">종류</ThemedText>
      <ThemedView style={styles.kinds}>
        {KINDS.map((k) => {
          const selected = k.kind === kind;
          return (
            <Pressable
              key={k.kind}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              onPress={() => setKind(k.kind)}
              style={styles.kindButton}>
              <ThemedView
                type={selected ? 'backgroundSelected' : 'backgroundElement'}
                style={[styles.kindInner, selected && { borderColor: theme.text }]}>
                <ThemedText type={selected ? 'smallBold' : 'small'}>{k.label}</ThemedText>
                <ThemedText type="small" themeColor="textSecondary">
                  {k.hint}
                </ThemedText>
              </ThemedView>
            </Pressable>
          );
        })}
      </ThemedView>

      <Pressable
        accessibilityRole="button"
        disabled={saving}
        onPress={save}
        style={({ pressed }) => [styles.save, { backgroundColor: theme.text }, (pressed || saving) && styles.pressed]}>
        <ThemedText style={{ color: theme.background }}>만들기</ThemedText>
      </Pressable>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: Spacing.three, gap: Spacing.two },
  input: { borderRadius: Spacing.two, paddingHorizontal: Spacing.three, paddingVertical: Spacing.two, fontSize: 16 },
  error: { color: '#d33' },
  kinds: { flexDirection: 'row', gap: Spacing.two },
  kindButton: { flex: 1 },
  kindInner: {
    borderRadius: Spacing.two,
    padding: Spacing.three,
    gap: Spacing.one,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  save: { marginTop: Spacing.three, borderRadius: Spacing.two, paddingVertical: Spacing.three, alignItems: 'center' },
  pressed: { opacity: 0.6 },
});
