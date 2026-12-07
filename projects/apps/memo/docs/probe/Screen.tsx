// board 4단계 에뮬레이터 시험 화면 — verify.md "명령으로 못 잡는 것"을 손으로 확인한다.
import * as DocumentPicker from 'expo-document-picker';
import { Directory, File, Paths } from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';
import * as Notifications from 'expo-notifications';
import * as Sharing from 'expo-sharing';
import * as SQLite from 'expo-sqlite';
import { strFromU8, strToU8, unzipSync, zipSync } from 'fflate';
import { useEffect, useRef, useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { EnrichedText, EnrichedTextInput, type EnrichedTextInputInstance } from 'react-native-enriched-html';

Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
});

// 두 글자씩 겹쳐 쪼갠다: "게시판" -> "게시 시판" (scripts/fts5-bigram.mjs와 같은 규칙)
const grams = (s: string) =>
  s.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean)
    .map((w) => (w.length < 2 ? w : Array.from({ length: w.length - 1 }, (_, i) => w.slice(i, i + 2)).join(' ')))
    .join(' ');
const matchExpr = (q: string) => q.split(/\s+/).filter(Boolean).map((w) => `"${grams(w)}"`).join(' AND ');
const plain = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();

const SAMPLES: [string, string][] = [
  ['게시판 앱 만들기', '오늘은 게시판 앱의 화면을 그렸다. 목록형과 앨범형 두 가지.'],
  ['일기', '점심에 김치찌개를 먹었다. 저녁에는 산책.'],
  ['앱 아이디어', '메모 앱에 검색 기능을 넣자. 게시판 검색은 제목과 본문 모두.'],
  ['검색 메모', '검색 검색 검색. 관련도 순으로 정렬되는지 본다. 게시판.'],
  ['English note', 'Search engine style ranking with bm25 and snippet.'],
];

type Post = { id: number; title: string; html: string };
let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;
function db() {
  dbPromise ??= (async () => {
    const d = await SQLite.openDatabaseAsync('board.db');
    await d.execAsync(`
      create table if not exists post(id integer primary key, title text not null, html text not null);
      create virtual table if not exists post_fts using fts5(title_g, body_g, post_id unindexed, tokenize='unicode61');`);
    return d;
  })();
  return dbPromise;
}
async function savePost(title: string, html: string, id?: number) {
  const d = await db();
  if (id) {
    await d.runAsync('update post set title=?, html=? where id=?', [title, html, id]);
    await d.runAsync('delete from post_fts where post_id=?', [id]);
  } else {
    id = (await d.runAsync('insert into post(title, html) values (?,?)', [title, html])).lastInsertRowId;
  }
  await d.runAsync('insert into post_fts(title_g, body_g, post_id) values (?,?,?)', [grams(title), grams(plain(html)), id]);
  return id;
}
const photoDir = () => {
  const dir = new Directory(Paths.document, 'photos');
  if (!dir.exists) dir.create({ intermediates: true });
  return dir;
};

function Btn({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable style={s.btn} onPress={onPress}>
      <Text style={s.btnText}>{label}</Text>
    </Pressable>
  );
}

export default function ProbeScreen() {
  const ed = useRef<EnrichedTextInputInstance>(null);
  const sel = useRef({ start: 0, end: 0, text: '' });
  const [title, setTitle] = useState('시험 글');
  const [postId, setPostId] = useState<number | undefined>();
  const [viewHtml, setViewHtml] = useState('');
  const [log, setLog] = useState<string[]>([]);
  const [q, setQ] = useState('시판');
  const [results, setResults] = useState<{ title: string; snip: string; score: number }[]>([]);
  const say = (m: string) => setLog((l) => [`${new Date().toLocaleTimeString()} ${m}`, ...l].slice(0, 30));

  useEffect(() => {
    db().then((d) => d.getFirstAsync<{ v: string }>('select sqlite_version() v')).then((r) => say(`SQLite ${r?.v}`))
      .catch((e) => say(`DB 오류 ${e}`));
  }, []);

  const addPhotos = async () => {
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsMultipleSelection: true });
    if (r.canceled) return;
    for (const a of r.assets) {
      const src = new File(a.uri);
      const dest = new File(photoDir(), `${Date.now()}-${Math.floor(Math.random() * 1e6)}.jpg`);
      src.copy(dest);
      const w = 280;
      ed.current?.setImage(dest.uri, w, Math.round((a.height / a.width) * w));
    }
    say(`사진 ${r.assets.length}장 넣음(앱 저장소로 복사)`);
  };
  const save = async () => {
    const html = (await ed.current?.getHTML()) ?? '';
    const id = await savePost(title, html, postId);
    setPostId(id);
    say(`저장 id=${id}, HTML ${html.length}자`);
  };
  const load = async () => {
    const d = await db();
    const p = postId
      ? await d.getFirstAsync<Post>('select * from post where id=?', [postId])
      : await d.getFirstAsync<Post>('select * from post order by id desc');
    if (!p) return say('불러올 글 없음');
    setPostId(p.id);
    setTitle(p.title);
    ed.current?.setValue(p.html);
    setViewHtml(p.html);
    say(`불러옴 id=${p.id}`);
  };
  const seed = async () => {
    for (const [t, b] of SAMPLES) await savePost(t, `<html><p>${b}</p></html>`);
    say(`예시 글 ${SAMPLES.length}개 넣음`);
  };
  const search = async () => {
    const d = await db();
    const rows = await d.getAllAsync<{ title: string; html: string; score: number }>(
      `select p.title, p.html, bm25(post_fts, 5.0, 1.0) score from post_fts join post p on p.id = post_fts.post_id
       where post_fts match ? order by score`, [matchExpr(q)]);
    const words = q.split(/\s+/).filter(Boolean);
    setResults(rows.map((r) => {
      const body = plain(r.html);
      const at = Math.max(0, ...words.map((w) => body.indexOf(w)).filter((i) => i >= 0).slice(0, 1));
      return { title: r.title, score: Math.round(r.score * 1000) / 1000, snip: body.slice(Math.max(0, at - 12), at + 30) };
    }));
    say(`검색 "${q}" → ${rows.length}건`);
  };
  const remind = async () => {
    await Notifications.setNotificationChannelAsync('write-reminder', { name: '글쓰기 알림', importance: Notifications.AndroidImportance.DEFAULT });
    const perm = await Notifications.requestPermissionsAsync();
    if (!perm.granted) return say('알림 권한 거부됨');
    await Notifications.cancelAllScheduledNotificationsAsync();
    const t = new Date(Date.now() + 60_000);
    await Notifications.scheduleNotificationAsync({
      content: { title: '오늘 글 쓰기', body: '게시판에 오늘의 글을 남겨 보세요.' },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour: t.getHours(), minute: t.getMinutes(), channelId: 'write-reminder' },
    });
    const all = await Notifications.getAllScheduledNotificationsAsync();
    say(`매일 ${t.getHours()}:${String(t.getMinutes()).padStart(2, '0')} 알림 예약(예약 ${all.length}개)`);
  };
  const exportZip = async () => {
    const t0 = Date.now();
    const d = await db();
    const posts = await d.getAllAsync<Post>('select * from post');
    const entries: Record<string, Uint8Array> = { 'board.json': strToU8(JSON.stringify({ v: 1, posts })) };
    let n = 0;
    for (const f of photoDir().list()) if (f instanceof File) { entries[`photos/${f.name}`] = await f.bytes(); n++; }
    const zip = zipSync(entries, { level: 0 });
    const out = new File(Paths.cache, 'board-backup.zip');
    if (out.exists) out.delete();
    out.write(zip);
    say(`내보내기: 글 ${posts.length}, 사진 ${n}, ${(zip.length / 1024).toFixed(0)}KB, ${Date.now() - t0}ms`);
    if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(out.uri, { mimeType: 'application/zip' });
  };
  const importZip = async () => {
    const r = await DocumentPicker.getDocumentAsync({ type: 'application/zip', copyToCacheDirectory: true });
    if (r.canceled) return;
    const t0 = Date.now();
    const files = unzipSync(await new File(r.assets[0].uri).bytes());
    const { posts } = JSON.parse(strFromU8(files['board.json'])) as { posts: Post[] };
    const dir = photoDir();
    for (const f of dir.list()) f.delete();
    let n = 0;
    for (const [name, bytes] of Object.entries(files)) {
      if (!name.startsWith('photos/') || name.endsWith('/')) continue;
      new File(dir, name.slice(7)).write(bytes);
      n++;
    }
    const d = await db();
    await d.execAsync('delete from post; delete from post_fts;');
    for (const p of posts) {
      await d.runAsync('insert into post(id, title, html) values (?,?,?)', [p.id, p.title, p.html]);
      await d.runAsync('insert into post_fts(title_g, body_g, post_id) values (?,?,?)', [grams(p.title), grams(plain(p.html)), p.id]);
    }
    say(`가져오기: 글 ${posts.length}, 사진 ${n}, ${Date.now() - t0}ms`);
  };
  const wipe = async () => {
    const d = await db();
    await d.execAsync('delete from post; delete from post_fts;');
    for (const f of photoDir().list()) f.delete();
    setPostId(undefined);
    setViewHtml('');
    ed.current?.setValue('');
    say('앱 데이터 지움(글·사진)');
  };

  const e = () => ed.current!;
  return (
    <ScrollView contentContainerStyle={s.wrap} keyboardShouldPersistTaps="handled">
      <Text style={s.h}>board 시험 화면</Text>
      <Text style={s.dim}>비교용 일반 입력 칸(서식 없음)</Text>
      <TextInput style={[s.input, { marginBottom: 8 }]} placeholder="여기에 한글" />
      <TextInput style={s.input} value={title} onChangeText={setTitle} placeholder="제목" />
      <View style={s.row}>
        <Btn label="굵게" onPress={() => e().toggleBold()} />
        <Btn label="기울임" onPress={() => e().toggleItalic()} />
        <Btn label="밑줄" onPress={() => e().toggleUnderline()} />
        <Btn label="취소선" onPress={() => e().toggleStrikeThrough()} />
        <Btn label="제목1" onPress={() => e().toggleH1()} />
        <Btn label="제목3" onPress={() => e().toggleH3()} />
        <Btn label="빨강" onPress={() => e().setStyle({ foregroundColor: '#d00000' })} />
        <Btn label="형광" onPress={() => e().setStyle({ backgroundColor: '#fff3a0' })} />
        <Btn label="크게" onPress={() => e().setStyle({ fontSize: 24 })} />
        <Btn label="서식 색 끔" onPress={() => e().setStyle({ foregroundColor: null, backgroundColor: null, fontSize: null })} />
        <Btn label="왼쪽" onPress={() => e().setTextAlignment('left')} />
        <Btn label="가운데" onPress={() => e().setTextAlignment('center')} />
        <Btn label="오른쪽" onPress={() => e().setTextAlignment('right')} />
        <Btn label="• 목록" onPress={() => e().toggleUnorderedList()} />
        <Btn label="1. 목록" onPress={() => e().toggleOrderedList()} />
        <Btn label="인용구" onPress={() => e().toggleBlockQuote()} />
        <Btn
          label="링크(선택 글자)"
          onPress={() => {
            const { start, end, text } = sel.current;
            if (start === end) return say('링크: 글자를 먼저 선택');
            e().setLink(start, end, text, 'https://example.com');
          }}
        />
        <Btn label="사진 넣기" onPress={addPhotos} />
      </View>
      <EnrichedTextInput
        ref={ed}
        style={s.editor}
        placeholder="여기에 글을 쓴다"
        onChangeSelection={(ev) => (sel.current = ev.nativeEvent)}
      />
      <View style={s.row}>
        <Btn label="저장" onPress={save} />
        <Btn label="불러오기" onPress={load} />
        <Btn label="새 글" onPress={() => { setPostId(undefined); ed.current?.setValue(''); }} />
        <Btn
          label="링크 시험"
          onPress={async () => {
            const e2 = ed.current!;
            e2.setValue('<html><p>링크시험 글</p></html>');
            await new Promise((r) => setTimeout(r, 300));
            e2.setLink(0, 4, '링크시험', 'https://example.com');
            await new Promise((r) => setTimeout(r, 300));
            const html = await e2.getHTML();
            setViewHtml(html);
            say(`링크 HTML: ${html}`);
          }}
        />
      </View>
      <Text style={s.h2}>읽기 화면(저장된 HTML)</Text>
      <View style={s.view}>
        {viewHtml ? (
          <EnrichedText onLinkPress={(ev) => Linking.openURL(ev.url)}>{viewHtml}</EnrichedText>
        ) : (
          <Text style={s.dim}>불러오기를 누르면 여기에 보인다</Text>
        )}
      </View>

      <Text style={s.h2}>검색(폰 SQLite FTS5, 두 글자 조각)</Text>
      <View style={s.row}>
        <TextInput style={[s.input, { flex: 1 }]} value={q} onChangeText={setQ} />
        <Btn label="찾기" onPress={search} />
        <Btn label="예시 글 넣기" onPress={seed} />
      </View>
      {results.map((r, i) => (
        <Text key={i} style={s.res}>{r.title} ({r.score}) — …{r.snip}…</Text>
      ))}

      <Text style={s.h2}>알림·백업</Text>
      <View style={s.row}>
        <Btn label="1분 뒤 매일 알림" onPress={remind} />
        <Btn label="내보내기(zip)" onPress={exportZip} />
        <Btn label="가져오기(zip)" onPress={importZip} />
        <Btn label="데이터 지우기" onPress={wipe} />
      </View>
      <Text style={s.h2}>기록</Text>
      {log.map((m, i) => <Text key={i} style={s.log}>{m}</Text>)}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  wrap: { padding: 12, paddingTop: 48, paddingBottom: 120, backgroundColor: '#fff' },
  h: { fontSize: 20, fontWeight: '700', marginBottom: 8 },
  h2: { fontSize: 16, fontWeight: '700', marginTop: 16, marginBottom: 6 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginVertical: 6, alignItems: 'center' },
  btn: { backgroundColor: '#e8eef8', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 6 },
  btnText: { fontSize: 13 },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 6, padding: 8, fontSize: 15 },
  editor: { minHeight: 220, borderWidth: 1, borderColor: '#888', borderRadius: 6, padding: 10, fontSize: 16 },
  view: { minHeight: 80, borderWidth: 1, borderColor: '#ddd', borderRadius: 6, padding: 10 },
  dim: { color: '#999' },
  res: { fontSize: 13, marginVertical: 2 },
  log: { fontSize: 12, color: '#333' },
});
