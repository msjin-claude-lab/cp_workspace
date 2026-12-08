import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';

import { type Board, listBoards } from './board-repo';

/** 게시판 목록. 화면에 돌아올 때마다 DB에서 다시 읽는다. */
export function useBoards(): { boards: Board[] | null; error: Error | null } {
  const db = useSQLiteContext();
  const [boards, setBoards] = useState<Board[] | null>(null);
  const [error, setError] = useState<Error | null>(null);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      listBoards(db).then(
        (rows) => {
          if (!active) return;
          setBoards(rows);
          setError(null);
        },
        (e: unknown) => {
          if (active) setError(e instanceof Error ? e : new Error(String(e)));
        },
      );
      return () => {
        active = false;
      };
    }, [db]),
  );

  return { boards, error };
}
