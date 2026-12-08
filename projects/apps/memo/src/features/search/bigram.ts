/**
 * 검색 색인용 두 글자 조각. "게시판" → "게시 시판". 낱말(글자·숫자 아닌 것) 경계는 넘지 않고,
 * 한 글자 낱말은 그대로 둔다. FTS5 `unicode61` 토크나이저가 공백으로 나눠 조각 하나가 토큰 하나가 된다.
 * 4단계 시험(docs/probe/fts5-bigram.mjs)과 같은 규칙 — 한글 낱말 중간 일치("시판")가 된다.
 */
export function toGrams(text: string): string {
  return words(text)
    .map((w) => {
      const chars = Array.from(w);
      if (chars.length < 2) return w;
      return chars
        .slice(0, -1)
        .map((c, i) => c + chars[i + 1])
        .join(' ');
    })
    .join(' ');
}

/**
 * 검색어 → FTS5 MATCH 식. 낱말마다 조각을 구(phrase)로 묶고 AND로 잇는다.
 * 검색할 낱말이 없으면 null(검색하지 않는다).
 */
export function toMatchQuery(query: string): string | null {
  const ws = words(query);
  if (ws.length === 0) return null;
  // 조각은 글자·숫자만이라 큰따옴표가 들어갈 수 없다
  return ws.map((w) => `"${toGrams(w)}"`).join(' AND ');
}

function words(text: string): string[] {
  return text.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);
}
