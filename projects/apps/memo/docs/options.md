# board — 2단계 선택안 (언어·플랫폼 후보)

2026-12-07 사내망 PC · `/oh-my-claudecode:research`. 후보마다 조사 에이전트 하나가 공식 문서·패키지 페이지를 읽었다. 근거 표시: **확인(문서)** = 그 페이지를 직접 읽음 · **확인(저장소)** = 이 저장소 파일에서 봄 · **검색 요약** = 검색 결과 요약으로만 봄 · **추정** = 근거 없이 짐작. 앱 요구는 [spec.md](spec.md).

**실제로 설치·빌드해 본 후보는 없다.** 아래는 모두 문서 조사이고, 되는지는 4단계(검증)에서 고른 후보 하나로 확인한다.

## 이 앱에서 도구를 가르는 것

기능 일곱 가지 중 **서식 에디터(본문 중간 사진 + 한글 입력)**가 가장 어렵고 후보마다 차이가 크다. 나머지(로컬 DB, 사진 고르기, 파일 내보내기·가져오기, 매일 알림)는 네 후보 모두 방법이 있다.

**한글 입력(조합 중 글자)이 서식 에디터에서 문제없는지는 어느 후보도 문서로 확인하지 못했다.** 네 후보 모두 4단계에서 직접 쳐 봐야 한다.

## 모든 후보 공통

- iOS 로컬 빌드는 Mac(Xcode) 필요. Windows만으로는 클라우드 빌드뿐이고 유료 Apple Developer Program(연 $99)이 필요하다 — [vocara options.md](../../vocara/docs/options.md) "먼저 알아 둘 것"(2026-11-18 확인(문서))
- 안드로이드는 네 후보 모두 Windows에서 빌드한다. Gradle 배포 파일은 사내망에서 github.com으로 넘겨져 받아 와야 한다 — [projects/SETUP.md](../../../SETUP.md)(확인(저장소))
- 매일 정시 알림: 안드로이드 13 이상은 알림 권한 요청이 필요하고, **정확한 시각**은 `SCHEDULE_EXACT_ALARM`(안드로이드 14부터 새 설치는 기본 거부)이 있어야 한다. 없으면 몇 분 어긋날 수 있다 — Expo·Capacitor 알림 문서(확인(문서)). 글쓰기 알림은 몇 분 어긋나도 되므로 정확한 알람 권한 없이 가는 것이 단순하다(추정 — vocara가 이 방식)
- 한글 검색: SQLite FTS5 기본 토크나이저가 한글 낱말 중간을 찾는지는 확인 못 함. `LIKE '%단어%'`는 어느 후보에서나 된다(추정). 개인 메모 분량이면 LIKE로 충분할 것(추정)

## 후보 1 — Flutter (Dart)

- **서식 에디터**: `flutter_quill` 11.6.0(약 2개월 전 게시). 저장은 Quill Delta JSON(문서가 권장). **본문 중간 사진은 별도 패키지 `flutter_quill_extensions`가 필요** — pub.dev/packages/flutter_quill (확인(문서)). 굵게·제목·목록 지원 범위, 로컬 파일 사진, 검색용 글자 뽑기(`toPlainText` 류), 한글 입력 문제는 **확인 못 함**. 대안 `appflowy_editor` 6.2.0은 12개월 전 게시(확인(문서)), `super_editor`·`fleather`는 조사 못 함
- **로컬 DB**: `sqflite` 2.4.6 — vocara에서 쓰는 중(확인(저장소): `projects/apps/vocara/pubspec.yaml`). FTS5는 OS 기본 SQLite에 달려 있어 확인 못 함
- **사진 고르기**: `image_picker` 1.2.4 — 안드로이드 13 이상 Photo Picker, iOS 14 이상 PHPicker. 안드로이드 설정 없음, iOS는 `NSPhotoLibraryUsageDescription` (확인(문서): pub.dev/packages/image_picker)
- **내보내기·가져오기**: `share_plus` 13.3.1(Flutter 3.38.1 이상 필요 — 설치된 3.50.0은 충족), `file_picker` 13.5.0, `archive` 4.7.1(zip) — 모두 Android·iOS (확인(문서)). 안드로이드↔iOS zip 호환은 시험 안 함(추정: 됨)
- **매일 알림**: `flutter_local_notifications` + `timezone` — **vocara에 이미 구현돼 있다**(확인(저장소): `vocara/lib/features/reminder/reminder_notifications.dart` — 매일 같은 시각 반복, 부정확 알람, 재부팅 뒤 다시 걸기용 `RECEIVE_BOOT_COMPLETED`). 그 코드를 가져다 쓸 수 있다
- **iOS**: Mac 또는 Codemagic(유료 Apple 계정)
- **사내망**: SDK·Android SDK·Gradle 캐시가 두 PC에 설치돼 있고 `flutter build apk`까지 된다(확인(저장소): [apps/SETUP.md](../../SETUP.md)). 새 패키지가 빌드 중 github.com에서 무엇을 받는지는 확인 못 함. 2026-11-27 vocara debug 빌드가 사내망에서 github.com 차단으로 실패한 적이 있다(확인(저장소): vocara HANDOFF) — 새 Gradle·NDK 버전이 필요해지면 다시 받아 와야 한다
- 장점: 설치·검증 명령·함정 기록이 이미 있다. 알림·DB 코드를 vocara에서 가져온다. 사진·공유·파일·zip이 모두 널리 쓰이는 패키지
- 단점: 서식 에디터가 패키지 하나(`flutter_quill`)에 크게 기대고 사진은 패키지를 하나 더 붙인다. 한글 입력 확인 안 됨. iOS는 Mac 없이 외부 서비스

## 후보 2 — React Native + Expo (TypeScript)

- **서식 에디터**: Expo 공식 가이드가 네이티브 에디터 `react-native-enriched-html`(Software Mansion)을 1순위로 추천 — docs.expo.dev/guides/editing-richtext (확인(문서)). HTML로 저장, **새 아키텍처 필수 · Expo Go에서 안 됨(개발 빌드 필요)** (확인(문서): docs.swmansion.com/react-native-enriched-html). 본문 중간 사진 문서 페이지는 있으나 로컬 파일 지원은 **확인 못 함**, 제목 크기·목록·한글 입력도 **확인 못 함**. WebView 방식 `@10play/tentap-editor`는 Expo 문서가 "성능·사용감 불이익, 사진 넣기는 상당한 작업"이라고 적는다(확인(문서))
- **로컬 DB**: `expo-sqlite` — FTS3/4/5가 기본으로 켜진다(`enableFTS` 기본 true) (확인(문서): docs.expo.dev sdk/sqlite). **네 후보 중 FTS5가 문서로 확인된 유일한 후보**
- **사진 고르기**: `expo-image-picker` — 사진첩 고르기는 권한 요청 불필요 (확인(문서)). Photo Picker·PHPicker 이름은 문서에 없음(추정: 기본이 새 선택기)
- **내보내기·가져오기**: `expo-file-system`에 zip 기능 없음(확인(문서)). zip은 네이티브 `react-native-zip-archive`(개발 빌드 필요, 검색 요약) 또는 순수 JS(확인 못 함). `expo-sharing`·`expo-document-picker`는 문서를 읽지 못함
- **매일 알림**: `expo-notifications` DAILY 트리거(시·분). `RECEIVE_BOOT_COMPLETED` 자동 추가 (확인(문서)). 재부팅 뒤 매일 알림이 실제로 남는지는 문서에 없음
- **iOS**: EAS 클라우드 빌드가 Windows에서 된다 — 네 후보 중 Mac 없는 길이 가장 분명(2026-11-18 확인(문서), 유료 Apple 계정·무료 등급 빌드 수 제한)
- **사내망**: `create-expo-app` 템플릿이 npm에서 오는지 GitHub에서 오는지 문서에 없음. 안드로이드 빌드 중 github.com 의존도 **확인 못 함**. 이 PC에 Node는 있으나 Expo 환경은 처음부터 만들어야 한다
- 장점: Mac 없이 iOS까지 가는 길이 문서로 있다. DB·알림·파일·사진이 Expo 공식 모듈. FTS5 확인됨
- 단점: 추천 에디터가 개발 빌드 전제라 처음부터 네이티브 빌드를 돌려야 한다. zip은 Expo 밖 패키지. 사내망 조건 미확인. 환경·함정 기록을 새로 쌓는다

## 후보 3 — Kotlin Multiplatform + Compose Multiplatform (Kotlin)

- **서식 에디터**: `compose-rich-editor` — **본문 중간 사진이 편집 화면에서는 자리표시자로만 나온다.** 사진은 읽기 전용 화면에서만 그려지고, 편집 화면 표시는 "계획됨", API는 experimental — mohamedrejeb.github.io/compose-rich-editor/images (확인(문서)). 이 앱의 핵심 요구("본문 중간 사진")를 지금은 채우지 못한다. 최신 버전은 출처마다 다르게 나옴(1.0.0-rc14 / 1.1.0, 검색 요약)
- **로컬 DB**: Room KMP(2.7.0부터 안정판이라는 글 — 검색 요약), Room 3 문서에 `@Fts5`(검색 요약). SQLDelight FTS5는 확인 못 함
- **사진·파일**: FileKit에 사진 선택·파일 선택·저장이 있다(검색 요약). 공유 창은 별도. zip은 조사 못 함
- **매일 알림**: Alarmee(로컬 알림 예약, Android·iOS — 검색 요약). 매일 반복 지원 여부 **확인 못 함** — 안 되면 플랫폼별로 직접 작성
- **iOS**: 최종 iOS 빌드는 macOS에서만. Windows에서는 cinterop 의존이 없을 때 `.klib`까지만 — kotlinlang.org/docs/native-target-support.html (확인(문서)). 클라우드 빌드 경로는 조사 못 함
- **사내망**: Maven 중심이라 맞을 것(추정). Kotlin/Native 도구를 어디서 받는지 **확인 못 함**
- 장점: 안드로이드는 네이티브 수준. Maven 생태계
- 단점: **편집 중 본문 사진이 안 보인다** — 에디터를 직접 만들 가능성이 크다. Windows에서 iOS 쪽은 빌드도 시험도 못 한다. 알림·사진·zip 모두 라이브러리 확인이 덜 됨

## 후보 4 — Capacitor (웹 기술 + TypeScript)

웹 화면을 앱 껍데기(WebView)에 넣는 방식.

- **서식 에디터**: 웹 에디터(Tiptap·Quill·Lexical)를 그대로 쓴다 — 서식 에디터 선택 폭은 넷 중 가장 넓다(추정: 본문 중간 사진·HTML 저장이 기본 기능). 버전·세부는 **조회하지 못함**. 안드로이드 WebView의 조합 입력 문제 사례가 ProseMirror 포럼에 있다(중국어 입력 사례, 검색 요약) — 한글은 확인 못 함. 키보드 위 도구 막대 처리는 조사 못 함
- **로컬 DB**: `@capacitor-community/sqlite` 8.x(검색 요약) — 최신 Capacitor 9 호환 **확인 못 함**, "Capacitor 8 이전이 매끄럽지 않았다"는 포럼 글(검색 요약). FTS5 공식 근거 없음
- **사진 고르기**: `@capacitor/camera` `chooseFromGallery`(8.1.0부터, 이전 함수는 폐기 예정) — 안드로이드 Photo Picker(API 30 이상), 권한 불필요 (확인(문서): capacitorjs.com/docs/apis/camera)
- **내보내기·가져오기**: `@capacitor/filesystem` — 바이너리가 base64로 오가고 안드로이드는 `largeHeap` 권장(확인(문서)). 파일 선택 플러그인 문서가 "큰 파일을 통째로 읽으면 앱이 죽을 수 있다"고 경고(확인(문서): capawesome.io/plugins/file-picker). **사진이 많은 백업 파일은 메모리 한계가 걸릴 수 있다**
- **매일 알림**: `@capacitor/local-notifications` `every: 'day'`, 안드로이드 13 권한 자동 요청(8.3.0부터) (확인(문서)). 재부팅 뒤 유지는 문서에 없음
- **iOS**: Mac 필수(확인(문서)). Ionic Appflow는 2027-12-31 종료(검색 요약) — 다른 클라우드 빌드 서비스를 골라야 한다
- **사내망**: 전부 **확인 못 함**(npm이라 될 가능성은 있음 — 추정). 환경 문서는 Capacitor 9 기준 Node 24 이상·Android Studio 2026.1.4 이상(확인(문서)) — 9의 정식 출시 여부는 확인 못 함
- 장점: 서식 에디터가 가장 성숙한 쪽(웹). 화면을 브라우저에서 만들고 고친다
- 단점: 큰 백업 파일의 메모리 한계가 문서에 경고돼 있다. DB 플러그인이 커뮤니티 것이고 최신 버전 대응이 불확실. 한글 입력·키보드를 WebView에서 직접 확인해야 한다. 환경을 새로 만든다

## 비교 한 줄

- **본문 중간 사진 에디터**: Capacitor(웹 에디터, 추정) · Flutter(패키지 둘) · Expo(문서 있음, 로컬 사진 미확인) › KMP(**편집 중 안 보임**)
- **백업 파일(사진 포함 zip)**: Flutter(패키지 확인) › Expo(Expo 밖 패키지) · KMP(조사 못 함) › Capacitor(메모리 경고)
- **매일 알림**: Flutter(이 저장소에 구현돼 있음) › Expo·Capacitor(문서 확인) › KMP(매일 반복 미확인)
- **Mac 없이 iOS**: Expo(EAS) › Flutter(Codemagic) › Capacitor(서비스 다시 골라야) › KMP
- **이 저장소 환경**: Flutter(두 PC 설치·빌드 확인) › 나머지 셋(처음부터, 사내망 조건 미확인)
- **한글 입력**: 넷 다 확인 못 함

## 확인 못 한 것 (고른 뒤 4단계에서 볼 것)

- 고른 후보의 서식 에디터에서 한글 조합 입력, 본문 중간 로컬 사진 넣기·다시 열기, 저장한 본문에서 검색용 글자 뽑기
- 사진이 여러 장 든 백업 파일 만들기·되살리기(크기와 걸리는 시간)
- 새 패키지를 넣은 안드로이드 빌드가 사내망 PC에서 되는지(github.com으로 넘어가는 다운로드가 있는지)
- iOS 전부(이 저장소에 Mac·유료 Apple 계정이 없다)

## 명세를 고친 뒤 다시 본 것 (2026-12-07 추가 조사)

3단계 질문 중 요구가 늘었다([spec.md](spec.md) "인터뷰 뒤 고친 것"): **네이버 에디터 같은 서식**(취소선, 글자 색·배경색·크기, 정렬, 링크, 인용구, 구분선, 사진 여러 장)과 **검색엔진식 검색**(여러 단어·관련도 순·일치 대목 강조 = SQLite FTS5). 조사 에이전트 하나가 Flutter·Expo·Tiptap(Capacitor에서 쓸 웹 에디터)만 좁게 다시 봤다. KMP는 편집 중 사진이 안 보이는 문제가 그대로라 다시 보지 않았다. 여기의 "확인(문서)"는 페이지를 요약 도구로 읽은 것이라 원문과 한 글자씩 대조하지는 않았다.

### 늘어난 서식

- **Flutter `flutter_quill` 11.6.0**: 취소선, 글자 색, 배경색, 글자 크기, 제목, 왼쪽·가운데·오른쪽 정렬, 글머리표·번호 목록, 링크, 인용구 — **모두 지원**(확인(문서): pub.dev `Attribute` 클래스 문서). 검색용 글자는 `document.toPlainText()`(확인(문서)). 저장은 Delta JSON이고 HTML 변환은 내장이 아니다
  - **가로 구분선: 확인 못 함**(속성 목록에 없다)
  - **사진: `flutter_quill_extensions` 최신이 11.0.0이고 21개월 전 게시**(확인(문서)) — 본체(11.6.0, 2개월 전)보다 한참 오래됐다. 문서는 인터넷 주소·앱에 든 이미지만 설명하고 **기기 안 사진 파일은 언급이 없다 → 확인 못 함**. 이 앱에서 가장 먼저 시험할 것
- **Expo `react-native-enriched-html`**: 취소선, 글자 색, 배경색, 글자 크기, 링크, 인용구, 이미지 태그 지원(확인(문서): docs.swmansion.com … html-format-and-supported-tags). **정렬·가로 구분선은 그 목록에 없음 → 확인 못 함**, 기기 안 사진 파일 주소를 받는지도 확인 못 함
- **Tiptap(웹 에디터, Capacitor용) 3.x**: 글자 색·배경색·크기 묶음(`TextStyleKit`), 형광펜, 구분선(기본 묶음에 포함)이 있다(검색 요약). 정렬·링크·인용구·취소선·이미지 확장이 무료인지 유료인지는 문서 페이지가 열리지 않아 **확인 못 함**(추정: 무료)

### 검색엔진식 검색 (FTS5)

- FTS5에 관련도 순(`bm25`)·일치 대목 강조(`highlight`·`snippet`)가 들어 있고, SQLite를 만들 때 켜야 쓸 수 있다(확인(문서): sqlite.org/fts5.html)
- **Flutter**: 지금 쓰는 `sqflite`는 폰에 든 SQLite를 쓴다. 안드로이드에 든 SQLite는 버전이 기기마다 다르고(API 35 = 3.44, 31~33 = 3.32, 28 = 3.22 — 확인(문서): developer.android.com sqlite package-summary), FTS5가 켜져 있는지는 공식 문구가 없으며 일부 기기에서 안 된다는 사례가 있다(검색 요약). iOS는 확인 못 함
  - 대안: `sqlite3` 3.9.3 — SQLite를 앱에 넣고 FTS5가 켜져 있다(확인(문서): pub.dev sqlite3). **단, 기본 설정은 빌드할 때 미리 만든 SQLite 파일을 GitHub releases에서 내려받는다**(확인(문서)) → **사내망 PC에서 막힌다.** 받는 주소를 바꾸는 설정(`url_pattern`)이 문서에 있다(확인(문서)) — 사용자가 밖에서 받아 오는 방식([projects/SETUP.md](../../../SETUP.md) "github.com에서만 받을 수 있는 파일")으로 풀 수 있을 것(추정, 시험 안 함)
  - vocara의 `sqflite` 코드를 그대로는 못 쓰고 `sqlite3`(또는 그 위의 `drift` — 조사 못 함)로 다시 쓴다
- **Expo**: `expo-sqlite`는 FTS5가 기본으로 켜진다(2단계 확인(문서)) — 검색 쪽은 가장 걱정이 적다
- **Capacitor**: `@capacitor-community/sqlite`의 FTS5는 공식 근거 없음(2단계와 같음)
- **한글 낱말 중간 일치**(trigram 방식)는 SQLite 3.34 이상이 필요하다는 것이 조사 요청의 전제였고, 도입 버전을 문서에서 직접 확인하지는 못했다. SQLite를 앱에 넣는 방식(Flutter `sqlite3`, Expo)이면 폰의 SQLite 버전과 무관하다(추정)

### 달라진 점

- Flutter: 글자 서식은 모두 확인됐다. 대신 **걱정이 둘 생겼다** — ① 사진 확장 패키지가 오래됐고 기기 안 사진 지원이 미확인 ② 검색엔진식 검색에는 DB 패키지를 바꿔야 하고 사내망 PC에서 파일 하나를 받아 와야 한다
- Expo: 검색은 가장 확실하다. 에디터는 정렬·구분선이 미확인
- Capacitor: "네이버 에디터 같은" 요구에는 웹 에디터가 가장 가깝다(네이버 에디터도 웹 에디터다). 백업 파일 메모리 경고와 DB 플러그인 불확실은 그대로

## 3단계 — 고른 것과 이유

2026-12-07 사내망 PC · **React Native + Expo (TypeScript)** — 사용자 선택

- 사용자가 AskUserQuestion에서 직접 골랐다. Claude는 Flutter를 권했다(두 PC에 환경이 있어 시험이 빠르다는 이유). **고른 이유를 사용자가 말하지는 않았다** — 아래는 조사에서 Expo 쪽에 있던 사실이다
  - 검색엔진식 검색: `expo-sqlite`는 FTS5가 기본으로 켜진다(확인(문서)) — 네 후보 중 유일하게 문서로 확인됨. Flutter는 DB 패키지를 바꾸고 사내망 PC에서 파일을 받아 와야 했다
  - 에디터: Expo 공식 가이드가 추천하는 네이티브 에디터가 있고 HTML로 저장한다. 글자 색·배경색·크기·취소선·링크·인용구·이미지 확인(문서)
  - iOS: Mac 없이 가는 길(EAS 클라우드 빌드)이 문서로 있다
- 감수할 것:
  - 환경을 처음부터 만든다 — 이 저장소의 환경·함정 기록([apps/SETUP.md](../../SETUP.md))은 Flutter 기준이라 Android SDK·Gradle 부분만 다시 쓴다
  - 추천 에디터가 Expo Go에서 안 돌아 처음부터 개발 빌드(네이티브 빌드)를 한다
  - 에디터의 정렬·가로 구분선·기기 안 사진, 한글 입력, 사내망 PC에서의 설치·빌드(github.com 의존)는 **확인 못 함** — 4단계에서 가장 먼저 본다. 막히면 후보를 다시 고른다
  - vocara(Flutter)의 알림·DB 코드를 가져다 쓰지 못한다
- 고르지 않은 것: Flutter(권했으나 고르지 않음), Capacitor, Kotlin Multiplatform(편집 중 본문 사진이 안 보임)
