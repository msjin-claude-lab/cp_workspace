import { decodeEntities, htmlToText } from './html-text';

describe('decodeEntities', () => {
  it('10진·16진 숫자 문자 참조를 되돌린다(에디터가 한글을 이렇게 저장한다)', () => {
    expect(decodeEntities('&#50668;&#54665;')).toBe('여행');
    expect(decodeEntities('&#xC5EC;&#xD589;')).toBe('여행');
  });

  it('이름 참조를 되돌리고, 모르는 것·잘못된 번호는 그대로 둔다', () => {
    expect(decodeEntities('a &amp; b &lt;c&gt; &quot;d&quot; &nbsp;')).toBe('a & b <c> "d"  ');
    expect(decodeEntities('&foo; &#0; &#xD800; &#99999999;')).toBe('&foo; &#0; &#xD800; &#99999999;');
  });
});

describe('htmlToText', () => {
  it('태그를 걷어 내고 문단을 줄바꿈으로 남긴다', () => {
    const html = '<html><p><b>&#50668;&#54665;</b> 사진</p><p>둘째&nbsp;줄<br>셋째</p></html>';
    expect(htmlToText(html)).toBe('여행 사진\n둘째 줄\n셋째');
  });

  it('사진 태그는 글자를 남기지 않는다', () => {
    expect(htmlToText('<p>앞</p><img src="file:///a.jpg" /><p>뒤</p>')).toBe('앞\n뒤');
  });

  it('&lt;로 적힌 글자는 태그로 지우지 않는다', () => {
    expect(htmlToText('<p>1 &lt; 2</p>')).toBe('1 < 2');
  });
});
