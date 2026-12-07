import { DatabaseSync } from 'node:sqlite';
const db = new DatabaseSync(':memory:');
console.log('sqlite', db.prepare('select sqlite_version() v').get().v);
const posts = [
  ['게시판 앱 만들기', '오늘은 게시판 앱의 화면을 그렸다. 목록형과 앨범형 두 가지.'],
  ['일기', '점심에 김치찌개를 먹었다. 저녁에는 산책.'],
  ['앱 아이디어', '메모 앱에 검색 기능을 넣자. 게시판 검색은 제목과 본문 모두.'],
  ['검색 메모', '검색 검색 검색. 관련도 순으로 정렬되는지 본다. 게시판.'],
  ['English note', 'Search engine style ranking with bm25 and snippet.'],
];
for (const tok of ['unicode61', 'trigram']) {
  try {
    db.exec(`create virtual table f_${tok} using fts5(title, body, tokenize='${tok}')`);
    const ins = db.prepare(`insert into f_${tok}(title, body) values (?, ?)`);
    for (const p of posts) ins.run(...p);
    console.log(`\n== ${tok}`);
    for (const q of ['게시판', '게시판 검색', '시판', '검색', '찌개', 'rank']) {
      let rows;
      try {
        const m = tok === 'trigram' ? q.split(' ').map(w => `"${w}"`).join(' AND ') : q.split(' ').map(w => `"${w}"*`).join(' AND ');
        rows = db.prepare(`select title, round(bm25(f_${tok}, 5.0, 1.0),3) score, snippet(f_${tok}, 1, '[', ']', '…', 8) snip from f_${tok} where f_${tok} match ? order by bm25(f_${tok}, 5.0, 1.0)`).all(m);
      } catch (e) { rows = 'ERR ' + e.message; }
      console.log(JSON.stringify(q), '→', Array.isArray(rows) ? rows.map(r => `${r.title}(${r.score}) ${r.snip}`) : rows);
    }
  } catch (e) { console.log(tok, 'FAILED', e.message); }
}
