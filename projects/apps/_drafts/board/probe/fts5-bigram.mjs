import { DatabaseSync } from 'node:sqlite';
const db = new DatabaseSync(':memory:');
// 글자를 두 글자씩 겹쳐 쪼갠다: "게시판" -> "게시 시판". 낱말(공백) 경계는 넘지 않는다.
const grams = s => s.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean)
  .map(w => w.length < 2 ? w : Array.from({ length: w.length - 1 }, (_, i) => w.slice(i, i + 2)).join(' ')).join(' ');
const posts = [
  ['게시판 앱 만들기', '오늘은 게시판 앱의 화면을 그렸다. 목록형과 앨범형 두 가지.'],
  ['일기', '점심에 김치찌개를 먹었다. 저녁에는 산책.'],
  ['앱 아이디어', '메모 앱에 검색 기능을 넣자. 게시판 검색은 제목과 본문 모두.'],
  ['검색 메모', '검색 검색 검색. 관련도 순으로 정렬되는지 본다. 게시판.'],
  ['English note', 'Search engine style ranking with bm25 and snippet.'],
];
db.exec(`create virtual table f using fts5(title_g, body_g, title unindexed, body unindexed, tokenize='unicode61')`);
const ins = db.prepare('insert into f(title_g, body_g, title, body) values (?,?,?,?)');
for (const [t, b] of posts) ins.run(grams(t), grams(b), t, b);
const match = q => q.split(/\s+/).filter(Boolean).map(w => `"${grams(w)}"`).join(' AND ');
for (const q of ['게시판', '시판', '찌개', '게시판 검색', '검색', 'rank', '김치 산책']) {
  const rows = db.prepare(`select title, round(bm25(f, 5.0, 1.0),3) score from f where f match ? order by bm25(f, 5.0, 1.0)`).all(match(q));
  console.log(JSON.stringify(q), `(${match(q)})`, '→', rows.map(r => `${r.title}(${r.score})`));
}
