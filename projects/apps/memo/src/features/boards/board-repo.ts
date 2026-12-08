import type { SQLiteDatabase } from 'expo-sqlite';

export type BoardKind = 'list' | 'album';

export type Board = {
  id: number;
  name: string;
  kind: BoardKind;
  sort: number;
  createdAt: number;
};

export const BOARD_NAME_MAX = 30;

/** 게시판 이름 검사. 문제가 없으면 null, 있으면 화면에 보일 문장. */
export function validateBoardName(name: string): string | null {
  const trimmed = name.trim();
  if (trimmed.length === 0) return '이름을 적어 주세요';
  if (Array.from(trimmed).length > BOARD_NAME_MAX) return `이름은 ${BOARD_NAME_MAX}자까지입니다`;
  return null;
}

type BoardRow = { id: number; name: string; kind: BoardKind; sort: number; created_at: number };

export async function listBoards(db: SQLiteDatabase): Promise<Board[]> {
  const rows = await db.getAllAsync<BoardRow>(
    'SELECT id, name, kind, sort, created_at FROM boards ORDER BY sort, id',
  );
  return rows.map((r) => ({ id: r.id, name: r.name, kind: r.kind, sort: r.sort, createdAt: r.created_at }));
}

/** 새 게시판을 목록 맨 뒤에 만든다. 이름은 앞뒤 공백을 지워 저장한다. */
export async function createBoard(
  db: SQLiteDatabase,
  input: { name: string; kind: BoardKind },
  now: number = Date.now(),
): Promise<number> {
  const error = validateBoardName(input.name);
  if (error) throw new Error(error);
  const result = await db.runAsync(
    'INSERT INTO boards (name, kind, sort, created_at) VALUES (?, ?, (SELECT COALESCE(MAX(sort), -1) + 1 FROM boards), ?)',
    input.name.trim(),
    input.kind,
    now,
  );
  return result.lastInsertRowId;
}
