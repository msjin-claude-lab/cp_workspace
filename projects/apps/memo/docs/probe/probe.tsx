// board 4단계 시험용 — 명세 기능에 쓸 함수들이 설치된 패키지에 있는지 타입 검사로 확인한다.
// 실행해 보는 코드가 아니다(실행 확인은 개인 PC 에뮬레이터 몫).
import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';
import * as Notifications from 'expo-notifications';
import * as Sharing from 'expo-sharing';
import * as SQLite from 'expo-sqlite';
import { strFromU8, strToU8, unzipSync, zipSync } from 'fflate';
import { useRef } from 'react';
import { EnrichedTextInput, type EnrichedTextInputInstance } from 'react-native-enriched-html';

// 1) 서식 에디터 — 명세 "기능" 3
export function EditorProbe() {
  const ref = useRef<EnrichedTextInputInstance>(null);
  const applyAll = async () => {
    const e = ref.current;
    if (!e) return;
    e.toggleBold();
    e.toggleItalic();
    e.toggleUnderline();
    e.toggleStrikeThrough();
    e.toggleH1();
    e.setStyle({ foregroundColor: '#d00000', backgroundColor: '#fff3a0', fontSize: 20 });
    e.setTextAlignment('center');
    e.toggleUnorderedList();
    e.toggleOrderedList();
    e.toggleBlockQuote();
    e.setLink(0, 4, '링크', 'https://example.com');
    const picked = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsMultipleSelection: true });
    if (!picked.canceled) {
      for (const a of picked.assets) e.setImage(a.uri, a.width, a.height);
    }
    const html: string = await e.getHTML();
    return html;
  };
  void applyAll;
  return <EnrichedTextInput ref={ref} />;
}

// 2) 로컬 DB + 검색엔진식 검색(FTS5, 두 글자씩 쪼갠 색인) — 명세 "기능" 5
export async function searchProbe(query: string) {
  const db = await SQLite.openDatabaseAsync('board.db');
  await db.execAsync(
    "create virtual table if not exists post_fts using fts5(title_g, body_g, post_id unindexed, tokenize='unicode61')",
  );
  return db.getAllAsync<{ post_id: number; score: number }>(
    'select post_id, bm25(post_fts, 5.0, 1.0) as score from post_fts where post_fts match ? order by score',
    [query],
  );
}

// 3) 매일 정한 시각 글쓰기 알림 — 명세 "기능" 7
export async function reminderProbe(hour: number, minute: number) {
  await Notifications.setNotificationChannelAsync('write-reminder', {
    name: '글쓰기 알림',
    importance: Notifications.AndroidImportance.DEFAULT,
  });
  const perm = await Notifications.requestPermissionsAsync();
  if (!perm.granted) return null;
  await Notifications.cancelAllScheduledNotificationsAsync();
  return Notifications.scheduleNotificationAsync({
    content: { title: '오늘 글 쓰기', body: '게시판에 오늘의 글을 남겨 보세요.' },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour, minute, channelId: 'write-reminder' },
  });
}

// 4) 수동 백업 — 파일 하나(zip)로 내보내기·가져오기 — 명세 "기능" 6
export async function exportProbe(json: string, photos: { name: string; file: File }[]) {
  const entries: Record<string, Uint8Array> = { 'board.json': strToU8(json) };
  for (const p of photos) entries[`photos/${p.name}`] = await p.file.bytes();
  const zip = zipSync(entries, { level: 0 });
  const out = new File(Paths.cache, 'board-backup.zip');
  out.write(zip);
  if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(out.uri, { mimeType: 'application/zip' });
}

export async function importProbe() {
  const res = await DocumentPicker.getDocumentAsync({ type: 'application/zip', copyToCacheDirectory: true });
  if (res.canceled) return null;
  const bytes = await new File(res.assets[0].uri).bytes();
  const files = unzipSync(bytes);
  return strFromU8(files['board.json']);
}
