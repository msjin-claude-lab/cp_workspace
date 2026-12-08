import { toGrams, toMatchQuery } from './bigram';

describe('toGrams', () => {
  it('한글 낱말을 두 글자씩 겹쳐 쪼갠다', () => {
    expect(toGrams('게시판')).toBe('게시 시판');
  });

  it('낱말 경계(공백·문장부호)는 넘지 않고 한 글자 낱말은 그대로 둔다', () => {
    expect(toGrams('앱, 게시판!')).toBe('앱 게시 시판');
  });

  it('영문은 소문자로 바꿔 쪼갠다', () => {
    expect(toGrams('Rank')).toBe('ra an nk');
  });

  it('빈 글은 빈 문자열', () => {
    expect(toGrams('  ...  ')).toBe('');
  });
});

describe('toMatchQuery', () => {
  it('낱말마다 구로 묶고 AND로 잇는다', () => {
    expect(toMatchQuery('게시판 검색')).toBe('"게시 시판" AND "검색"');
  });

  it('검색할 낱말이 없으면 null', () => {
    expect(toMatchQuery(' "*" ')).toBeNull();
  });
});
