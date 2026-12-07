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

## 3단계 — 고른 것과 이유

(아직 고르지 않음)
