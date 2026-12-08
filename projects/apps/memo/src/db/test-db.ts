/// <reference types="node" />
// 시험 전용: Node 내장 SQLite를 expo-sqlite `SQLiteDatabase`에서 앱이 쓰는 메서드만 흉내 내어 감싼다.
// 시험 파일(`@jest-environment node`)에서만 불러온다 — 앱 번들에는 들어가지 않는다.
import { DatabaseSync, type SQLInputValue } from 'node:sqlite';

import type { SQLiteDatabase } from 'expo-sqlite';

export function openTestDb(raw: DatabaseSync = new DatabaseSync(':memory:')): SQLiteDatabase {
  const db = {
    async execAsync(sql: string) {
      raw.exec(sql);
    },
    async getFirstAsync<T>(sql: string, ...params: SQLInputValue[]) {
      return (raw.prepare(sql).get(...params) ?? null) as T | null;
    },
    async getAllAsync<T>(sql: string, ...params: SQLInputValue[]) {
      return raw.prepare(sql).all(...params) as T[];
    },
    async runAsync(sql: string, ...params: SQLInputValue[]) {
      const r = raw.prepare(sql).run(...params);
      return { lastInsertRowId: Number(r.lastInsertRowid), changes: Number(r.changes) };
    },
    async withExclusiveTransactionAsync(task: (txn: unknown) => Promise<void>) {
      raw.exec('BEGIN EXCLUSIVE');
      try {
        await task(db);
        raw.exec('COMMIT');
      } catch (e) {
        raw.exec('ROLLBACK');
        throw e;
      }
    },
  };
  return db as unknown as SQLiteDatabase;
}
