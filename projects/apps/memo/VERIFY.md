# memo — 검증 기록

React Native + Expo([docs/options.md](docs/options.md) "3단계")가 이 저장소의 PC에서 실제로 되는지 확인한 기록이다(4단계까지 주제 폴더 `_drafts/board/verify.md` — 2026-12-07 5단계에서 옮김). 설치·설정 방법은 [SETUP.md](SETUP.md). 시험용 프로젝트는 저장소 밖에 있다(git에 없음) — 사내망 PC `D:\dev\tmp\board_probe`, 개인 PC `D:\b`(경로 길이 때문에 짧게).

통과 판정은 **종료 코드와 새로 생긴 결과 파일**로만 한다. 안드로이드와 iOS를 따로 적는다.

## 명령

작업 위치는 **앱 폴더 `projects/apps/memo`**(2026-12-07부터. 그 전 시험은 시험용 프로젝트 폴더). 빌드 전제(CMake 3.31.6·빌드 메모리)는 [CLAUDE.md](CLAUDE.md) "빌드 전제". 아래 표의 시험용 프로젝트 만들기·시험 코드 복사는 4단계 기록이다. 만든 직후 `expo-env.d.ts`를 만들고 `src/components/*.web.tsx`를 지운다(아래 "함정"). 시험 코드는 [docs/probe/](docs/probe/)에서 복사한다(에뮬레이터 시험 화면은 `Screen.tsx`)(`probe.tsx` → `src/probe/`, `fts5-*.mjs` → `scripts/`).

**개인 PC의 안드로이드 빌드는 `-PreactNativeArchitectures=x86_64`를 붙여야 통과한다**(에뮬레이터용만 — 아래 "함정"의 경로 길이).

| 대상 | 명령 | 통과 판정 | 걸린 시간(사내망 PC) |
|---|---|---|---|
| 프로젝트 만들기 | `npx --yes create-expo-app@latest board_probe` (위치 `D:\dev\tmp`) | exit 0 + `package.json` 생김 | 93초 |
| 패키지 설치 | `npx expo install expo-dev-client expo-sqlite expo-image-picker expo-file-system expo-sharing expo-document-picker expo-notifications react-native-enriched-html` → `npm install fflate` | 둘 다 exit 0 + `package.json`에 9개 | 약 20초 |
| 타입 검사 | `npx tsc --noEmit` | exit 0 | 약 1분 |
| 안드로이드 네이티브 프로젝트 | `npx expo prebuild --platform android --no-install` | exit 0 + `android/` 생김 | 1분 안쪽 |
| 안드로이드 debug 빌드 | `cd android && ./gradlew assembleDebug --console=plain` | exit 0 + `android/app/build/outputs/apk/debug/app-debug.apk` 새로 생김 | (아래 "마지막 결과") |
| 린트 | `npx expo lint` | exit 0 | — |
| 시험(2026-12-08부터) | `npm test` (jest-expo) | exit 0 + `Tests: N passed`(실패 0) | 약 15초 |
| 검색 질의 시험(PC) | `node scripts/fts5-probe.mjs`, `node scripts/fts5-bigram.mjs` (Node 24의 `node:sqlite`) | exit 0 + 아래 "기대값"의 결과 | 1초 |

## 기대값

- `package.json` 의존성: `expo` ~58.1.1, `react-native` 0.88.1, `react-native-enriched-html` ^1.3.0, `expo-sqlite` ~58.0.18, `expo-notifications` ~58.1.11, `expo-image-picker` ~58.0.10, `expo-file-system` ~58.0.16, `expo-sharing` ~58.0.24, `expo-document-picker` ~58.0.5, `expo-dev-client` ~58.0.22, `fflate` ^0.8.4
- 타입 검사: 오류 0개 — 시험 코드 `src/probe/probe.tsx`(에디터 서식 전부·사진 넣기·FTS5 질의·매일 알림·zip 내보내기·가져오기를 부르는 코드) 포함
- 검색 질의(두 글자씩 쪼갠 색인): "시판" → "게시판"이 든 글 3개, "찌개" → "김치찌개"가 든 글 1개, "게시판 검색" → 두 낱말이 모두 든 글 2개가 점수 순
- 테스트(2026-12-08): 4개 파일 18개 통과 — 검색 조각·검색식(`bigram.test.ts`), HTML 글자 뽑기·숫자 문자 참조(`html-text.test.ts`), 게시판 이름 검사(`board-repo.test.ts`), DB 판 올리기 SQL을 Node `node:sqlite`로 실제 실행 + 에디터 HTML → 조각 색인 → "시판" 검색(`migrate.test.ts`)

## 문서로 못 본 것 중 이번에 확인한 것

**서식 에디터 `react-native-enriched-html` 1.3.0** — 설치된 패키지의 타입 정의(`node_modules/react-native-enriched-html/lib/typescript/src/types.d.ts`)에서 확인. 타입 정의에 있다는 뜻이고 화면에서 동작을 본 것은 아니다.

- 있다: 굵게·기울임·밑줄·취소선(`toggleBold` 등), 제목 6단계(`toggleH1`~`H6`), **글자 색·배경색·글자 크기·글꼴**(`setStyle`), **정렬 왼쪽·가운데·오른쪽·양쪽**(`setTextAlignment`), 글머리표·번호·체크 목록, 인용구, 링크(`setLink`), **사진 넣기**(`setImage(src, width, height)` — 주석에 "remote URL or local asset path"), 본문 가져오기(`getHTML`)
- **없다: 가로 구분선** — 타입 정의에 구분선에 해당하는 함수가 없다. 명세의 "구분선"은 이 에디터로는 그대로 못 넣는다 → 2026-12-07 사용자가 "빼기"로 정함(spec.md)

**검색엔진식 검색 — 한글 낱말 중간 일치** (PC의 SQLite 3.53.1로 질의만 시험. 폰의 SQLite가 아니다)

- FTS5 기본 방식(`unicode61`): 여러 낱말·관련도 순(`bm25`)·일치 대목 강조(`snippet`)가 된다. 낱말 앞부분 일치는 되고("검색" → "검색은"), **낱말 중간은 안 된다**("시판", "찌개" 0건)
- 세 글자 방식(`trigram`): **두 글자 한글 검색어가 0건**("검색", "시판") — 한글에는 못 쓴다
- **두 글자씩 겹쳐 쪼갠 글을 색인에 넣는 방식**(직접 작성 — "게시판" → "게시 시판"): 낱말 중간 일치("시판", "찌개")·여러 낱말·관련도 순이 모두 된다. 이 방식이면 일치 대목 강조는 FTS5의 `snippet` 대신 앱 코드로 원문에서 찾아 칠한다. 한 글자 검색어는 안 된다

## 함정

- **`create-expo-app` 직후 `npx tsc --noEmit`가 실패한다**(2026-12-07 사내망 PC, exit 2, 오류 3개)
  - 2개는 `expo-env.d.ts`가 없어서다(`*.css`를 못 찾음). 이 파일은 `.gitignore`에 있고 Expo가 실행 때 만들어 준다. 같은 내용(`/// <reference types="expo/types" />`)으로 만들자 사라졌다
  - 1개는 템플릿의 웹 전용 파일 `src/components/app-tabs.web.tsx`의 타입 오류다. 이 파일을 빼자 exit 0. 모바일만 만들므로 앱 폴더를 만들 때 웹 전용 파일(`*.web.tsx`)을 지운다
- **Gradle 9.4.1 배포 파일이 사내망에서 막힌다**(2026-12-07 사내망 PC) — `android/gradle/wrapper/gradle-wrapper.properties`의 `gradle-9.4.1-bin.zip`이 github.com으로 넘겨진다(307). [projects/SETUP.md](../../SETUP.md) "Gradle 배포 파일"과 같은 문제. 받아 올 것:
  - 파일 `gradle-9.4.1-bin.zip` · 주소 `https://services.gradle.org/distributions/gradle-9.4.1-bin.zip` · sha256 `2ab2958f2a1e51120c326cad6f385153bb11ee93b3c216c5fccebfdfbb7ec6cb` · 둘 곳 `C:\Users\M\.gradle\wrapper\dists\gradle-9.4.1-bin\arn2x92ynaizyzdaamcbpbhtj\`
  - 그 전까지 시험용 프로젝트는 **이미 캐시에 있던 Gradle 9.5.0-all로 바꿔** 빌드했다(시험용에서만 — 원본은 `gradle-wrapper.properties.orig`). 아래 빌드 결과는 9.5.0 기준이다
- **Gradle 빌드가 "다른 프로세스가 파일을 사용 중"으로 실패했다**(2026-12-07 사내망 PC, 1·2회차 모두 exit 1) — `~/.gradle/caches/9.5.0/kotlin-dsl/scripts/…/Build_gradle$N.class`. 실패한 파일이 매번 달랐고 한 번 돌릴 때마다 한 단계씩 더 나아갔다. **`--no-parallel`을 붙인 3회차에서는 이 오류가 나오지 않았다** — 그러나 4회차(`--no-parallel`)에서 내려받은 jar를 캐시로 옮기다 `Failed to delete original file '~\.gradle\.tmp\gradle_download…bin'`으로 또 실패했다 — 병렬 때문이 아니라 **새로 생긴 파일을 다른 프로그램이 잠깐 잡는 것**으로 본다(백신 실시간 검사로 추정, 확인 못 함). 돌릴 때마다 한 단계씩 나아가므로 같은 명령을 다시 돌린다. vocara(Flutter) 빌드에서는 이 오류를 겪은 기록이 없다
- **React Native 빌드 도구가 JDK 17을 요구하는데 Gradle이 못 찾아 github.com에서 받으려다 막혔다**(2026-12-07 사내망 PC, 3회차 exit 1) — `node_modules/@react-native/gradle-plugin/*/build.gradle.kts`의 `kotlin { jvmToolchain(17) }`. PATH의 Java는 21이고, Gradle이 Temurin 17을 `https://github.com/adoptium/temurin17-binaries/…`에서 받으려 했다. 이 PC에는 `C:\Program Files\Java\jdk-17`이 있어 빌드 명령에 `"-Porg.gradle.java.installations.paths=C:/Program Files/Java/jdk-17"`을 붙였다(4회차). JDK 17이 없는 PC는 JDK 17을 따로 설치해야 한다
- **네이티브(C++) 빌드가 Windows 경로 260자 제한에 걸린다**(2026-12-07 사내망 PC, 5회차 exit 1) — `ninja: error: Stat(rngesturehandler_codegen_autolinked_build/CMakeFiles/…/D_/dev/tmp/board_probe/node_modules/react-native-gesture-handler/shared/shadowNodes/react/renderer/components/rngesturehandler_codegen/RNGestureHandlerDetectorShadowNode.cpp.o): Filename longer than 260 characters`. 프로젝트 경로가 `D:\dev\tmp\board_probe`로 짧은데도 걸렸다 — CMake가 만드는 중간 파일 경로 안에 소스 파일의 전체 경로가 한 번 더 들어가기 때문이다(그 부분만 175자). 이 PC의 `HKLM\SYSTEM\CurrentControlSet\Control\FileSystem\LongPathsEnabled`는 `0`이다. **고치는 법은 시험하지 않았다** — 후보: ① 프로젝트를 더 짧은 경로에 둔다(예: `D:\b`) ② Windows 긴 경로 설정을 켠다(관리자 권한 필요, 사내망 PC는 정책 확인 필요. 켜도 ninja가 긴 경로를 받는지는 확인 못 함). 저장소의 앱 폴더(`D:\cp_workspace\projects\apps\<앱>`)는 시험용 경로보다 길어 **지금 방식으로는 저장소 안에서 빌드가 안 될 가능성이 높다** — 개인 PC(`D:\dev\workspace\…`)도 같다
  - **개인 PC 결과(2026-12-07)**: 후보 ①을 시험 — `D:\b`에서 `arm64-v8a`·`x86_64`는 넘어갔으나 이름이 긴 `armeabi-v7a`에서 `ninja: error: mkdir(rngesturehandler_codegen_autolinked_build/CMakeFiles/…/D_/b/node_modules/react-native-gesture-handler/shared/shadowNodes/react/renderer/components/rngesturehandler_codegen): No such file or directory`로 exit 1(596초). 이 PC는 `LongPathsEnabled`가 이미 `1`인데도 실패했다 — CMake 3.22.1에 든 `ninja`가 긴 경로 설정을 따르지 않는 것으로 본다(추정, 확인 안 함). 폴더 경로는 248자 제한이라 파일(260자)보다 먼저 걸린 것으로 본다. **`-PreactNativeArchitectures=x86_64`로 에뮬레이터용만 빌드하면 exit 0(55초)**. 출시용(release)은 `arm64-v8a`·`armeabi-v7a`가 필요하므로 앱 폴더를 만들기 전에 해결해야 한다 — 후보: 새 CMake(새 ninja)를 쓰게 하기, `armeabi-v7a` 빼기(요즘 폰은 거의 64비트), 짧은 경로로 옮겨 빌드(`subst` 드라이브 등). 모두 시험하지 않았다
  - **`subst` 시험(2026-12-07 개인 PC)** — 저장소 안 앱 폴더를 짧은 드라이브 문자로 잡아 빌드하는 방법
    - `subst Q: D:\b`(프로젝트가 드라이브 맨 위) → **exit 1(13초)**: `settings.gradle` 32줄 `expoAutolinking.useExpoModules()`에서 `expo-modules-autolinking failed: Error: Couldn't find "package.json" up from path "Q:\android"` — Expo가 드라이브 맨 위 폴더의 `package.json`을 찾지 못한다. **프로젝트는 드라이브 아래 한 단계 폴더에 둬야 한다**
    - `subst Q: D:\` → `Q:\b\android`에서 `./gradlew assembleDebug -PreactNativeArchitectures=arm64-v8a,x86_64`(`.cxx`·`build` 지우고 처음부터) → **exit 0(217초), `app-debug.apk` 생김**. 로그에 `Q:\b` 2번, `D:\b` 0번 — **빌드 도구가 `subst` 경로를 실제 경로로 되돌리지 않는다**
    - 그래서 5단계 앱 폴더는 `subst <문자>: D:\dev\workspace\projects\apps` 뒤 `<문자>:\<앱>`에서 빌드하는 것으로 정할 수 있다(경로는 `D:\b`보다 앱 이름 길이만큼 길다 — 앱 이름을 짧게). 출시용(release) 빌드와 저장소 안 실제 앱 폴더에서는 아직 시험 안 함. `armeabi-v7a`(32비트)는 빼는 것을 전제로 했다
- **Kotlin 증분 캐시 파일도 잠긴다**(2026-12-07 사내망 PC, 5회차 로그 545줄 — 빌드를 멈추지는 않았다) — `node_modules\react-native-enriched-html\android\build\kotlin\compileDebugKotlin\cacheable\caches-jvm\…: 다른 프로세스가 파일을 사용 중`. [apps/SETUP.md](../SETUP.md) "함정"의 `kotlin.incremental=false`와 같은 종류로 보인다. 앱 폴더를 만들 때 `android/gradle.properties`에 넣는 것을 검토한다(prebuild가 `android/`를 다시 만들므로 설정 플러그인이나 `expo-build-properties`로 넣어야 한다 — 확인 못 함)
- **첫 빌드는 매우 오래 걸린다** — 실패한 5회차가 46분이었다(네이티브 코드를 기기 종류별로 처음부터 컴파일). NDK 27.1.12297006과 CMake 3.22.1은 빌드가 자동으로 받아 설치했다(Google 서버 — 사내망에서 받아짐)
- `npm`이 명령마다 `Unknown env config "better-sqlite3-binary-host-mirror"` 경고를 낸다 — 이 PC의 npm 설정에 있던 항목이고 결과에는 영향이 없었다

## 명령으로 못 잡는 것 (개인 PC 에뮬레이터에서 볼 것)

- 서식 에디터: 서식 전부가 화면에 그대로 보이는지, **한글을 치는 중(조합 중)에 서식을 바꾸거나 줄을 바꿔도 글자가 겹치거나 사라지지 않는지**, 사진첩에서 고른 사진이 본문 중간에 들어가고 저장 뒤 다시 열어도 보이는지(사진 파일을 앱 저장소로 옮긴 뒤의 주소로)
- 폰의 `expo-sqlite`에서 FTS5 표가 만들어지고 위 질의가 같은 결과를 내는지
- 사진이 여러 장 든 백업 zip 만들기·되살리기(걸리는 시간, 메모리)
- 매일 알림: 권한 요청, 정한 시각에 오는지, 기기를 껐다 켠 뒤에도 오는지
- 링크를 누르면 브라우저가 열리는지

## 마지막 결과

### 개발 1 — 2026-12-08 사내망 PC, 독립 검증(verifier 에이전트): **조건부 통과**(차단 결함 0)

- `npx tsc --noEmit` exit 0 · `npx expo lint` exit 0 · `npx jest` exit 0. verifier가 따로 돌렸을 때 18개였고, 지적을 반영해 **22개 통과**(판 올리기 함수 다시 부르기·높은 판 거절, 게시판 만들기·목록을 Node SQLite 위에서 — `src/db/test-db.ts`)
- 지적 반영: 판 올리기 트랜잭션 연결에서는 외래 키가 꺼져 있다 → `migrate.ts` 주석으로 "단계에서는 CASCADE에 기대지 말 것"을 남김
- **남은 것(개인 PC 에뮬레이터)**: 폰 SQLite에서 판 올리기(FTS5 표 생성, 여러 문장 `execAsync`), 첫 화면·스플래시가 넘어갈 때 빈 화면이 잠깐 보이는지(`SQLiteProvider`가 준비 전 아무것도 안 그림), 게시판 만들기 → 목록 갱신, 껐다 켜도 남는지, 이름 칸 한글 입력. 안드로이드 빌드는 이 PC 전제가 없어 안 함

### 판정 — 2026-12-07 개인 PC, 독립 검증(`/oh-my-claudecode:verify` → verifier 에이전트): **조건부 통과**

verifier가 다시 돌린 것: `npx tsc --noEmit` exit 0, 검색 질의 시험 2개 exit 0(기대값과 같음), APK 있음(176,471,309바이트 — 마지막 `subst` 시험 빌드가 덮어쓴 것), 기기의 `files/photos`·`board.db` 기록과 같음. 수용 기준 17개: 검증됨 4(링크·다중 단어 관련도 순·낱말 일부 검색·백업), 부분 검증 8, 미검증 2(iOS 호환 — 보류, 비행기 모드), 4단계 범위 밖 3(게시판 만들기·목록형/앨범형·계정 화면).

5단계 첫 작업으로 넘길 조건:
1. ~~저장소 안 실제 앱 폴더에서 `subst` 빌드 1회~~ → **풀림(2026-12-07, 아래 "앱 폴더 빌드")** — `subst`가 아니라 CMake 3.31.6으로, 32비트까지 모든 기기 종류 debug·release 통과
2. 실제 화면 키보드에서 제목·검색 칸(일반 입력 칸) 한글 조합, 조합 도중 서식 버튼
3. 사진 — 읽기 화면·다시 열기·백업 복원 뒤 표시, 넣을 때 앞뒤 줄바꿈, 안 쓰는 사진 파일 정리
4. 색인 전 HTML 숫자 문자 참조 되돌리기
5. 화면에서 아직 안 본 서식(밑줄·기울임·취소선·배경색·크기·제목·정렬·목록·인용구)을 읽기 화면에서 확인

그 밖에 미시험: 알림 끄기·재부팅 뒤·알림 눌러 이동, 비행기 모드, 사진이 많은 백업의 시간·메모리, 일치 대목 강조 표시.

### 앱 폴더 빌드 — 2026-12-07 개인 PC (5단계, `projects/apps/memo`)

`create-expo-app memo` → 패키지 9종 설치 → 템플릿 정리(`.claude/`·`LICENSE`·`scripts/`·`README.md`·`*.web.tsx` 지움, `expo-env.d.ts`를 git에 넣음, `tsconfig.json`에서 `docs` 뺌) → 패키지 ID `kr.msjin.memo`.

| 명령 | 종료 코드 | 판정 |
|---|---|---|
| `create-expo-app`, 패키지 설치 | 0, 0 | 통과 — 버전은 "기대값"과 같음(expo ~58.1.1, RN 0.88.1, enriched-html ^1.3.0, fflate ^0.8.4) |
| `npx tsc --noEmit` | 0 | 통과 |
| `npx expo prebuild --platform android --no-install` | 0 | 통과 — `applicationId 'kr.msjin.memo'` |
| `subst M: D:\dev\workspace\projects\apps` → `M:\memo\android`에서 빌드 | 1 | **실패(44초)** — `this and base files have different roots: M:\memo\node_modules\… and D:\dev\workspace\projects\apps\memo\node_modules\…`. 자동 연결 캐시(`android/build/generated/autolinking/autolinking.json`)에 앱은 `M:\memo`, 모듈은 실제 경로로 적힌다(Node가 실제 경로로 바꿈). **`subst`는 쓸 수 없다** — 앞서 `Q:\b`가 된 것은 `Q:`가 `D:\` 바로 위라 실제 경로와 모양이 거의 같았기 때문으로 본다(추정) |
| 실제 경로에서 `assembleDebug -PreactNativeArchitectures=arm64-v8a,x86_64` (CMake 3.22.1) | 1 | 실패(112초) — `ninja: error: mkdir(CMakeFiles/reanimated.dir/D_/dev/workspace/projects/apps/memo/node_modules/react-native-reanimated/…): No such file or directory`(경로 길이). 3.22.1의 ninja는 1.10.2 |
| `sdkmanager "cmake;3.31.6"` → ninja **1.12.1**, `android/local.properties`에 `cmake.dir=D:/dev/android-sdk/cmake/3.31.6` → 같은 빌드 | 0 | **통과(216초)**, `app-debug.apk` 171,212,014B |
| `assembleDebug`(모든 기기 종류) | 0 | **통과** — APK 안 `lib/arm64-v8a`·`armeabi-v7a`·`x86`·`x86_64`(283,627,556B) |
| `assembleRelease`(같은 실행 안에서, 기본 메모리) | — | **멈춤** — `minifyReleaseWithR8`에서 `OutOfMemoryError: Metaspace`가 계속 찍히고 끝나지 않음(약 20분). 빌드 Java 프로세스 13개를 끄고 중단 |
| `org.gradle.jvmargs=-Xmx4096m -XX:MaxMetaspaceSize=1024m` → `assembleRelease` | 0 | **통과(165초)** — `app-release.apk` 108,994,395B, 4가지 기기 종류, 메모리 오류 0 |

**5단계 판정 — 독립 검증(`/oh-my-claudecode:verify` → verifier 에이전트, 2026-12-07 개인 PC): 완료 조건 충족**(CLAUDE.md "명령"을 그대로 따라 함)

| 명령 | 종료 코드 | 판정 |
|---|---|---|
| `npx tsc --noEmit` | 0 | 통과 |
| `npx expo lint` | 1 → 0 | 처음엔 `src/hooks/use-color-scheme.web.ts`(정리에서 빠진 웹 전용 파일) 오류 1건 → 지운 뒤 exit 0. 처음 실행 때 eslint를 스스로 설치함(`eslint.config.js`, `package.json`) |
| `npx expo prebuild --platform android --no-install` | 0 | 통과 — 단 `--clean` 없이도 `android/`를 지우고 다시 만들어 `local.properties`·`jvmargs`가 사라짐 → CLAUDE.md대로 다시 넣음 |
| `./gradlew assembleDebug assembleRelease` | 1, 1, 1, **0** | 4번째에 통과(6분 4초). 앞의 3번은 모두 파일 잠김(`Unable to delete directory …libc++_shared.so`, 매번 다른 모듈) |
| APK | — | `app-debug.apk` 283,627,556B·`app-release.apk` 108,994,395B 새로 생김, 둘 다 `arm64-v8a`·`armeabi-v7a`·`x86`·`x86_64`, 메모리 오류 0 |
| 완료 조건 | — | `_drafts/README.md` 목록, 앱 폴더 파일(CLAUDE·HANDOFF·VERIFY·SETUP·docs), `node_modules/`·`android/` git 무시, 상대 링크 깨짐 0 — 모두 통과. 빈 폴더 `_drafts/board/`는 "사용 중"으로 못 지움(git에는 없음) |

남은 것: 이 앱 폴더 APK를 에뮬레이터에서 띄워 보는 것(템플릿 화면이라 기능 시험은 4단계 시험 화면 결과를 따름), 사내망 PC에서 같은 빌드(CMake 3.31.6 받기·긴 경로 설정 확인 필요).

### 2026-12-07 개인 PC — 안드로이드: **debug 빌드 통과(x86_64만)**, 에뮬레이터 확인 전

위치 `D:\b`. Node 26.13.0, npm 11.20.0, JDK 21(PATH) — JDK 17은 따로 설치하지 않았는데 빌드가 통과했다(Gradle이 github.com에서 받은 것으로 추정, 확인 안 함). Gradle 9.4.1은 원래 설정 그대로 받아졌다.

| 명령 | 종료 코드 | 판정 |
|---|---|---|
| `create-expo-app` (`D:\`에서 이름 `b`) | 0 | 통과 |
| 패키지 설치 | 0 | 통과 — 의존성 11개가 "기대값"과 같다 |
| `npx tsc --noEmit` (웹 전용 파일 2개 지우고 `expo-env.d.ts` 만든 뒤, 시험 코드 포함) | 0 | 통과 |
| 검색 질의 시험 2개 | 0, 0 | 통과 — "기대값"과 같은 결과 |
| `npx expo prebuild --platform android --no-install` | 0 | 통과 |
| `./gradlew assembleDebug` (모든 기기 종류) | 1 | 실패 — `armeabi-v7a`에서 경로 길이(596초, "함정") |
| `./gradlew assembleDebug -PreactNativeArchitectures=x86_64` | 0 | **통과** — `app-debug.apk` 새로 생김(104,575,796바이트, 55초) |
| 에뮬레이터(`vocab_api36`) 설치·실행 — `adb install` + Metro(`npx expo start --dev-client`) | 0 | 통과 — 시험 화면(`D:\b\src\probe\Screen.tsx`, 첫 화면 `src/app/index.tsx`를 이것으로 바꿈) 뜸 |
| 폰 FTS5 검색(예시 글 5개 → "시판") | — | **통과** — 폰 SQLite 3.53.3, 3건(게시판 앱 만들기·검색 메모·앱 아이디어), PC 시험과 같음 |
| 사진 넣기(사진첩에 시험 사진 3장을 `adb push`로 넣고 사용자가 손으로) | — | **통과** — 3장이 글 사이 원하는 자리에 들어가고 앱 저장소 `files/photos`로 복사됨. 단 ① 사진이 **글자와 같은 줄에 붙는다**(줄 중간에 넣으면 글자 옆에 낌 — 앱이 넣을 때 앞뒤 줄바꿈을 넣어야 함, 시험 안 함) ② 넣었다 지운 사진 파일이 저장소에 남는다(4장 중 1장) — 저장 때 안 쓰는 사진 정리가 필요 |
| 한글 조합 입력 — 사용자가 PC 키보드로 직접(2026-12-07) | — | **본문 에디터(`EnrichedTextInput`)에서는 조합됨**(사용자 확인 + 캡처: "역록흘츄라히ㅣㅣ" — 음절로 합쳐짐, 같은 때 비교 칸은 "ㅎㅗㅎㅅㄹㅏㅊㅗㄹ"). **맨 위 비교용 일반 칸(`TextInput`)은 낱자로 나열됨** — 에뮬레이터에서 Gboard가 물리 키보드 모드로 뜨는 환경 탓으로 보지만 확인 안 함. 앱의 제목·검색 칸도 일반 칸이므로 실제 화면 키보드에서 다시 볼 것. **서식·줄바꿈을 섞은 시험(사용자 손 + 캡처)**: 굵게·빨강이 적용되고 Enter 줄바꿈이 되며, 굵게 상태에서도 조합됨("로"). 글자가 겹치거나 사라진 곳 없음(자음만·모음만 이어 친 줄은 원래 합쳐지지 않는 입력). **한 글자 조합 도중에 서식 버튼을 누르는 순간은 확인 못 함** |
| (앞선 adb 시험) | — | 판정에 쓰지 않음 — Gboard에 한국어(두벌식)를 추가하고 화면 키보드로 "한글"을 눌렀더니 에디터에서 "ㅎㅏㄴㄱㅡㄹ"로 낱자가 흩어짐. 그러나 **비교용 일반 입력 칸(`TextInput`)에서도 똑같이 흩어져** 에디터 탓이 아니라 이 에뮬레이터의 키보드 환경 문제다. 후보(확인 안 함): 가상 기기의 PC 키보드 연결(`hw.keyboard`)로 Gboard가 물리 키보드 모드로 동작, 한국어 자료 다운로드 미완료. adb `keyevent`로 넣은 키는 한국어로 바꾼 뒤 아예 먹지 않았다 |
| 저장 → 불러오기(사용자 손 + 캡처) | — | **통과** — 읽기 화면(`EnrichedText`)에 줄바꿈·빈 줄·굵게·빨강이 그대로. 보통 글씨가 회색인 것은 읽기 화면 글자색을 안 정해서다(앱에서 정할 것) |
| 앱 완전 종료 후 불러오기(`am force-stop`, 프로세스 번호 11635 → 11744) | — | **통과** — 새로 켠 빈 화면에서 불러오기로 서식·줄바꿈이 그대로 돌아옴 |
| 매일 알림(1분 뒤 시각으로 `DAILY` 예약) | — | **통과** — 권한 창 → 허용, 21:12 예약(`dumpsys alarm`에 `expo.modules.notifications` 알람), **21:12:49에 "오늘 글 쓰기" 알림 도착**(알림창 캡처). 기기를 껐다 켠 뒤에도 오는지는 아직 |
| 링크(시험 버튼으로 `setLink(0,4,…,'https://example.com')` → 읽기 화면의 링크 누름) | — | **통과** — 에디터·읽기 화면에 파란 밑줄 링크, 누르면 Chrome이 맨 앞에 열림(`topResumedActivity=com.android.chrome`) |
| 백업 내보내기(글 1 + 앱 사진 폴더에 넣은 사진 2) | — | **통과** — 공유 창에 `board-backup.zip`(Drive·Gmail 등), 82KB, 40ms. PC로 꺼내 보니 `board.json` + `photos/p1.jpg`(41,222B)·`p2.jpg`(41,905B) 원본 크기 그대로 |
| 데이터 지우기 → 가져오기(파일 고르기 창에서 `Download/board-backup.zip`) | — | **통과** — 글 1·사진 2 복구, 119ms. 불러오기로 서식·줄바꿈 그대로 |

**새로 찾은 것 — 검색 색인 주의**: 에디터의 `getHTML()`은 한글을 숫자 문자 참조(`&#50669;` = "역")로 저장한다. 시험 화면의 색인용 글자 뽑기(`plain()`)는 태그만 지워서 **에디터로 쓴 한글이 검색 색인에 숫자로 들어간다** — 앱에서는 색인 전에 문자 참조를 글자로 되돌려야 한다(예시 글 넣기로 시험한 검색은 HTML을 직접 넣어 이 문제를 겪지 않았다)

참고: 알림창에 Android 시스템 알림 "AT Translated Set 2 keyboard configured"가 있다 — 이 에뮬레이터는 PC 키보드를 물리 키보드로 인식한다(`config.ini`의 `hw.keyboard=no`와 다름). 위 "한글 조합 입력"에서 일반 칸이 낱자로 나열된 것과 Gboard 물리 키보드 모드의 원인으로 본다(추정).

### 2026-12-07 사내망 PC — 안드로이드: **통과 못 함**(빌드 실패, 사용자 지시로 멈춤 — 개인 PC에서 이어 감)

| 명령 | 종료 코드 | 판정 |
|---|---|---|
| `create-expo-app` | 0 | 통과 — 템플릿이 github.com 없이 받아짐 |
| 패키지 설치(`expo install`, `npm install fflate`) | 0, 0 | 통과 |
| `npx tsc --noEmit` (처음) | 2 | 실패 → 함정 2건 처리 뒤 0 |
| `npx tsc --noEmit` (시험 코드 포함) | 0 | 통과 |
| `npx expo prebuild --platform android --no-install` | 0 | 통과 |
| `./gradlew assembleDebug` 1회차 (Gradle 9.5.0으로 바꿈) | 1 | 실패 — 파일 잠금 |
| `./gradlew assembleDebug` 2회차 | 1 | 실패 — 파일 잠금(다른 파일) |
| `./gradlew assembleDebug --no-parallel` 3회차 | 1 | 실패 — JDK 17을 못 찾아 github.com에서 받으려다 막힘(227초) |
| 4회차: 위 + `-Porg.gradle.java.installations.paths=…jdk-17` | 1 | 실패 — JDK 17은 해결, 빌드 도구 컴파일까지 감. 내려받은 jar를 캐시로 옮기다 "원본 파일을 지우지 못함"(파일 잠금, 182초) |
| 5회차: 같은 명령 | 1 | 실패 — **46분(2769초)** 동안 작업 562개까지 갔다가 `:app:buildCMakeDebug[arm64-v8a]`에서 **경로 260자 초과**(아래 "함정") |
| 6회차 | — | 걸어 둔 반복이 시작했으나 사용자 지시("5회차도 실패면 멈춘다")로 중단. 결과 없음 |

**안드로이드 debug 빌드: 통과하지 못함.** APK(`android/app/build/outputs/apk/debug/app-debug.apk`)가 한 번도 생기지 않았다. 빌드 로그 7개는 `D:\dev\tmp\board_probe\build-logs\`(저장소 밖, 사내망 PC)에 있다.
| 검색 질의 시험 2개 | 0, 0 | 통과(PC SQLite) |
| 에뮬레이터 실행 | — | 이 PC에서 하지 않음 — 개인 PC에서 필요 |

### iOS

확인 못 함 — 이 저장소에 Mac과 유료 Apple Developer Program 계정이 없다. 길은 EAS 클라우드 빌드([docs/options.md](docs/options.md) 후보 2).
