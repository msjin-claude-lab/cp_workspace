import { BOARD_NAME_MAX, validateBoardName } from './board-repo';

describe('validateBoardName', () => {
  it('공백만 있으면 거절', () => {
    expect(validateBoardName('   ')).toBe('이름을 적어 주세요');
  });

  it(`앞뒤 공백을 뺀 ${BOARD_NAME_MAX}자까지 받는다`, () => {
    expect(validateBoardName(` ${'가'.repeat(BOARD_NAME_MAX)} `)).toBeNull();
    expect(validateBoardName('가'.repeat(BOARD_NAME_MAX + 1))).toBe(`이름은 ${BOARD_NAME_MAX}자까지입니다`);
  });

  it('그림 문자는 한 글자로 센다', () => {
    expect(validateBoardName('😀'.repeat(BOARD_NAME_MAX))).toBeNull();
  });
});
