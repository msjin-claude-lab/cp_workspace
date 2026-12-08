# memo — 개인용 게시판형 메모 앱

혼자 쓰는 게시판형 메모 앱. 게시판을 여러 개 만들어(목록형·앨범형) 글(제목 + 서식 본문 + 글 중간중간 사진)을 쌓고, 검색엔진식(여러 단어·관련도 순·일치 대목 강조)으로 찾아 읽는다. 계정·서버 없음, 기기 안 로컬 DB(SQLite)에만 저장. 수동 백업(zip 파일 하나)과 매일 글쓰기 알림. **React Native + Expo**(SDK 58 · RN 0.88), 안드로이드 먼저 — iOS는 잠정 보류(2026-12-07 사용자 결정, Mac·유료 Apple 계정 없음).

공통 규칙은 [../CLAUDE.md](../CLAUDE.md)(apps)와 루트 `CLAUDE.md`. Claude Code는 저장소 루트에서 열고 "`projects/apps/memo`에서 작업한다"로 시작한다. Expo 쪽 작업 규칙(버전별 문서 확인, `npx expo install`, `android/`·`ios/` 손으로 고치지 않기)은 [AGENTS.md](AGENTS.md)(Expo 템플릿이 넣은 것)를 따른다.

**지금 상태·다음 할 일·남은 일·진행 이력은 [HANDOFF.md](HANDOFF.md)에 있다.** 이 앱을 이어 갈 때는 그 파일의 "인계"부터 읽는다(이어 가기: `/apps:selection-subject memo`). 이 파일에는 규칙·명령·코드 구조만 둔다.

## 명령

작업 위치: `projects/apps/memo`. Node·npm은 PATH에 있다고 가정한다(개인 PC Node 26.13.0).

| 무엇 | 명령 |
|---|---|
| 의존성 | `npm install` (새 패키지는 반드시 `npx expo install <패키지>`) |
| 타입 검사 | `npx tsc --noEmit` |
| 린트 | `npx expo lint` |
| 시험 | `npm test` (jest-expo. `src/**/*.test.ts` — DB 판 올리기 시험은 Node 내장 `node:sqlite`로 돈다) |
| 안드로이드 네이티브 폴더 만들기 | `npx expo prebuild --platform android --no-install` 뒤 두 가지를 고친다(아래 "빌드 전제"): `android/local.properties`에 `cmake.dir=D:/dev/android-sdk/cmake/3.31.6`(슬래시로 — 역슬래시 하나는 properties가 삼킨다), `android/gradle.properties`의 `org.gradle.jvmargs`를 `-Xmx4096m -XX:MaxMetaspaceSize=1024m`로 |
| 안드로이드 debug 빌드 | `cd android && ./gradlew assembleDebug --console=plain` |
| 안드로이드 release 빌드(지금은 debug 키 서명 — 출시 서명은 아직) | `cd android && ./gradlew assembleRelease --console=plain` |
| 에뮬레이터 | `D:\dev\android-sdk\emulator\emulator.exe -avd vocab_api36` (사내망 PC는 띄우지 않는다 — [../CLAUDE.md](../CLAUDE.md) "PC 역할") |
| 실행(개발 빌드 + Metro) | `adb install -r android/app/build/outputs/apk/debug/app-debug.apk` → `npx expo start --dev-client` → `adb reverse tcp:8081 tcp:8081` → 앱 열기 |

**검증은 [VERIFY.md](VERIFY.md)를 읽고 `/oh-my-claudecode:verify`로 한다.** 통과는 종료 코드와 새로 생긴 결과 파일로만 판정한다.

### 빌드 전제 — 경로 길이 (2026-12-07 개인 PC 확인)

- 네이티브(C++) 빌드의 중간 파일 경로에 소스 전체 경로가 한 번 더 들어가 Windows 경로 제한에 걸린다. Android SDK 기본 **CMake 3.22.1의 ninja 1.10.2는 긴 경로를 못 다뤄** 이 앱 폴더에서 빌드가 실패한다
- 그래서 **CMake 3.31.6(ninja 1.12.1)을 SDK에 추가 설치하고 `android/local.properties`의 `cmake.dir`로 지정**한다: `sdkmanager "cmake;3.31.6"`. 기존 3.22.1은 그대로 둔다(vocara가 쓸 수 있음)
- Windows 긴 경로 설정(`LongPathsEnabled=1`)이 켜져 있어야 한다(개인 PC는 켜져 있음. 사내망 PC는 확인 필요)
- `android/`는 git에 없고 prebuild가 만든다 — **prebuild는 `--clean` 없이도 `android/`를 통째로 지우고 다시 만든다**(2026-12-07 확인). 그래서 prebuild 뒤에는 매번 `local.properties`의 `cmake.dir`과 `gradle.properties`의 `jvmargs` **두 가지를 다시 넣는다**.
- **prebuild 직후 첫 빌드는 파일 잠김으로 실패할 수 있다** — `Unable to delete directory …\node_modules\react-native-<모듈>\android\build\intermediates\…\libc++_shared.so`(2026-12-07 3번 연속, 매번 다른 모듈). 같은 명령을 다시 돌리면 이어서 진행해 통과한다(4번째 exit 0). 원인은 확인 못 함(백신 검사로 추정)
- 린트(`npx expo lint`)는 처음 돌릴 때 `eslint`·`eslint-config-expo`를 스스로 설치하고 `eslint.config.js`를 만든다 — 이 앱은 그대로 쓴다. `subst`(짧은 드라이브 문자)는 쓰지 않는다: Node가 실제 경로로 바꿔 경로가 섞여 빌드가 멈춘다(VERIFY.md "함정")
- **빌드 메모리**: 템플릿 기본(`-Xmx2048m -XX:MaxMetaspaceSize=512m`)으로는 release의 코드 줄이기(`minifyReleaseWithR8`)에서 `OutOfMemoryError: Metaspace`가 나며 빌드가 멈춘 채 끝나지 않는다. 4096m/1024m로 올리면 통과. 멈췄으면 그 빌드의 Java 프로세스(Gradle·Kotlin 데몬, `.gradle\jdks\` 작업자)를 끄고 다시 돌린다
- 첫 빌드는 3~4분 이상(네이티브 코드 컴파일). JDK 17은 Gradle이 `~/.gradle/jdks/`에 스스로 받아 쓴다(개인 PC). 사내망 PC는 Gradle·JDK 17을 github.com에서 받으려 해 막힌다(VERIFY.md "함정")

## 코드 구조 (2026-12-08 사용자 결정 — "추천대로")

| 무엇 | 정한 것 | 이유 |
|---|---|---|
| 폴더 | **기능별** `src/features/<기능>/`(boards·posts·editor·search·backup·reminder·settings), DB는 `src/db/`(열기·스키마·판 올리기). `src/app/`(Expo Router) 화면 파일은 얇게 — 기능 폴더의 화면 컴포넌트를 불러오기만 | 기능 하나를 고칠 때 그 폴더만 본다 |
| 상태 관리 | **라이브러리 없음, DB가 기준** — `src/app/_layout.tsx`의 expo-sqlite `SQLiteProvider`(onInit = 판 올리기), 기능별 훅(`useBoards` 등)이 `useSQLiteContext()`로 읽고 화면에 돌아올 때(`useFocusEffect`) 다시 읽는다 | 로컬 DB 하나뿐이라 따로 들고 있을 상태가 적다 |
| DB 접근 | **ORM 없이 SQL 직접**. 판 올리기는 `PRAGMA user_version`(`src/db/migrate.ts`) — 판을 올릴 때 `MIGRATIONS` 배열에 단계를 덧붙인다 | FTS5 두 글자 조각 색인을 직접 다뤄야 한다 |
| 시험 | **jest-expo**(`npm test`). 순수 함수(검색 조각 나누기·HTML에서 글자 뽑기 등)부터 | DB·화면 없이 빠르게 돈다 |

정해진 것:
- 화면은 **Expo Router**(`src/app/`), 화면 구성은 [docs/spec.md](docs/spec.md) "화면": 게시판 목록(홈) → 게시판 만들기·고치기 / 글 목록(목록형·앨범형) → 글 읽기 / 글 쓰기·고치기, 검색, 설정
- 패키지(4단계 검증): 서식 에디터 `react-native-enriched-html` 1.3.0(가로 구분선 없음 — 명세에서 뺌), `expo-sqlite`(FTS5, 두 글자 조각 색인), `expo-image-picker`·`expo-file-system`(사진을 앱 저장소로 복사), `expo-sharing`·`expo-document-picker`·`fflate`(백업 zip), `expo-notifications`(매일 알림), `expo-dev-client`
- 4단계에서 찾은, 개발 때 꼭 반영할 것은 HANDOFF.md 인계와 VERIFY.md "판정"의 조건

## 파일

- [docs/spec.md](docs/spec.md) — 1단계 명세(deep-interview, 원본 `.omc/specs/deep-interview-board.md`)와 그 뒤 고친 것
- [docs/options.md](docs/options.md) — 2단계 후보 4개, 3단계에서 고른 것(React Native + Expo)
- [docs/search-plan.md](docs/search-plan.md) — 검색 기능 참고 자료(사용자가 붙여 넣은 것)와 명세 대입
- [docs/probe/](docs/probe/) — 4단계 시험 코드(타입 검사용 `probe.tsx`, 에뮬레이터 시험 화면 `Screen.tsx`, PC 검색 시험 `fts5-*.mjs`). 앱 코드가 아니다(`tsconfig.json`에서 뺌)
- [SETUP.md](SETUP.md) — 이 앱의 개발 환경. 공통은 [../SETUP.md](../SETUP.md)
- [VERIFY.md](VERIFY.md) — 검증 명령·기대값·함정·마지막 결과·4단계 판정
- [HANDOFF.md](HANDOFF.md) — 인계, 남은 일, 진행 이력
