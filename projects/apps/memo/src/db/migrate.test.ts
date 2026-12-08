/**
 * @jest-environment node
 */
/// <reference types="node" />
// 판 올리기 SQL을 Node 내장 SQLite(FTS5 포함)에서 실제로 돌려 본다. 폰 SQLite와 판이 달라도 문법·제약은 같다.
import { DatabaseSync } from 'node:sqlite';

import { toGrams, toMatchQuery } from '@/features/search/bigram';
import { htmlToText } from '@/features/search/html-text';

import { createBoard, listBoards } from '@/features/boards/board-repo';

import { MIGRATIONS, migrate } from './migrate';
import { openTestDb } from './test-db';

describe('migrate', () => {
  it('빈 DB를 마지막 판까지 올리고, 다시 불러도 아무것도 다시 만들지 않는다', async () => {
    const raw = new DatabaseSync(':memory:');
    const db = openTestDb(raw);
    await migrate(db);
    expect(raw.prepare('PRAGMA user_version').get()).toEqual({ user_version: MIGRATIONS.length });
    await expect(migrate(db)).resolves.toBeUndefined(); // CREATE TABLE이 다시 돌면 "already exists"로 실패한다
  });

  it('앱보다 높은 판의 DB는 거절한다', async () => {
    const raw = new DatabaseSync(':memory:');
    raw.exec(`PRAGMA user_version = ${MIGRATIONS.length + 1}`);
    await expect(migrate(openTestDb(raw))).rejects.toThrow('앱이 아는 판');
  });
});

describe('board-repo', () => {
  it('만든 순서대로 목록에 나오고, 이름 앞뒤 공백은 지워 저장한다', async () => {
    const db = openTestDb();
    await migrate(db);
    const a = await createBoard(db, { name: ' 일기 ', kind: 'list' }, 1000);
    const b = await createBoard(db, { name: '여행 사진', kind: 'album' }, 2000);
    expect(b).toBeGreaterThan(a);
    expect(await listBoards(db)).toEqual([
      { id: a, name: '일기', kind: 'list', sort: 0, createdAt: 1000 },
      { id: b, name: '여행 사진', kind: 'album', sort: 1, createdAt: 2000 },
    ]);
  });

  it('이름이 비면 저장하지 않는다', async () => {
    const db = openTestDb();
    await migrate(db);
    await expect(createBoard(db, { name: '  ', kind: 'list' })).rejects.toThrow('이름을 적어 주세요');
    expect(await listBoards(db)).toEqual([]);
  });
});

function freshDb(): DatabaseSync {
  const db = new DatabaseSync(':memory:');
  db.exec('PRAGMA foreign_keys = ON');
  MIGRATIONS.forEach((sql, i) => {
    db.exec(sql);
    db.exec(`PRAGMA user_version = ${i + 1}`);
  });
  return db;
}

describe('MIGRATIONS', () => {
  it('모든 단계가 오류 없이 돌고 판이 단계 수와 같다', () => {
    const db = freshDb();
    expect(db.prepare('PRAGMA user_version').get()).toEqual({ user_version: MIGRATIONS.length });
  });

  it('게시판 종류는 list·album만 받는다', () => {
    const db = freshDb();
    expect(() => db.prepare("INSERT INTO boards (name, kind, created_at) VALUES ('a', 'grid', 0)").run()).toThrow();
  });

  it('게시판을 지우면 글과 글 사진도 지워진다', () => {
    const db = freshDb();
    db.prepare("INSERT INTO boards (id, name, kind, created_at) VALUES (1, 'a', 'list', 0)").run();
    db.prepare("INSERT INTO posts (id, board_id, title, created_at, updated_at) VALUES (1, 1, 't', 0, 0)").run();
    db.prepare("INSERT INTO post_images (post_id, path) VALUES (1, 'x.jpg')").run();
    db.prepare('DELETE FROM boards WHERE id = 1').run();
    expect(db.prepare('SELECT COUNT(*) n FROM posts').get()).toEqual({ n: 0 });
    expect(db.prepare('SELECT COUNT(*) n FROM post_images').get()).toEqual({ n: 0 });
  });

  it('에디터 HTML을 글자로 되돌려 조각 색인하면 한글 낱말 중간으로 찾는다', () => {
    const db = freshDb();
    const body = '<html><p>&#44172;&#49884;&#54032; &#50545;</p></html>'; // "게시판 앱"
    db.prepare('INSERT INTO posts_fts (rowid, title_g, body_g) VALUES (7, ?, ?)').run(toGrams('메모'), toGrams(htmlToText(body)));
    const hit = db.prepare('SELECT rowid FROM posts_fts WHERE posts_fts MATCH ?').all(toMatchQuery('시판')!);
    expect(hit).toEqual([{ rowid: 7 }]);
    const miss = db.prepare('SELECT rowid FROM posts_fts WHERE posts_fts MATCH ?').all(toMatchQuery('판시')!);
    expect(miss).toEqual([]);
  });
});
