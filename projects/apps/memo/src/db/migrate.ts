import type { SQLiteDatabase } from 'expo-sqlite';

/**
 * DB 판 올리기. MIGRATIONS[i]를 실행하면 판이 i + 1이 된다(`PRAGMA user_version`).
 * 판을 올릴 때는 배열 끝에 단계를 덧붙이기만 한다 — 이미 나간 단계는 고치지 않는다.
 * 주의: 단계는 별도 연결의 트랜잭션(`withExclusiveTransactionAsync`)에서 돌고, 그 연결에서는
 * `PRAGMA foreign_keys`가 꺼져 있다(트랜잭션 안에서는 켤 수도 없다). 단계에서 행을 지우거나 표를 다시 만들 때는
 * ON DELETE CASCADE에 기대지 말고 딸린 행을 직접 지운다.
 */
export const MIGRATIONS: readonly string[] = [
  // 1판 (2026-12-08): 게시판·글·글 사진·검색 색인
  `
  CREATE TABLE boards (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    kind TEXT NOT NULL CHECK (kind IN ('list', 'album')),
    sort INTEGER NOT NULL DEFAULT 0,
    created_at INTEGER NOT NULL
  );
  CREATE TABLE posts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    board_id INTEGER NOT NULL REFERENCES boards(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    body_html TEXT NOT NULL DEFAULT '',
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL
  );
  CREATE INDEX posts_board_created ON posts(board_id, created_at DESC);
  CREATE TABLE post_images (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    post_id INTEGER NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
    path TEXT NOT NULL
  );
  -- rowid = posts.id. 두 글자 조각(src/features/search/bigram.ts)을 넣는다 — 앱 코드가 글을 저장할 때 함께 고친다
  CREATE VIRTUAL TABLE posts_fts USING fts5(title_g, body_g, tokenize = 'unicode61');
  `,
];

export const DB_NAME = 'memo.db';

/** SQLiteProvider의 onInit. 열 때마다 외래 키를 켜고, 모자란 판만 올린다. */
export async function migrate(db: SQLiteDatabase): Promise<void> {
  await db.execAsync('PRAGMA foreign_keys = ON');
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const current = row?.user_version ?? 0;
  if (current > MIGRATIONS.length) {
    throw new Error(`DB 판 ${current}이 앱이 아는 판 ${MIGRATIONS.length}보다 높다`);
  }
  for (let v = current; v < MIGRATIONS.length; v++) {
    await db.withExclusiveTransactionAsync(async (tx) => {
      await tx.execAsync(MIGRATIONS[v]);
      await tx.execAsync(`PRAGMA user_version = ${v + 1}`);
    });
  }
}
