# board — 인계

개인용 게시판형 앱 주제의 진행 상태 기록이다(`projects/apps/CLAUDE.md` "주제 인계"). 폴더 이름 `board`는 임시 — 앱 이름은 5단계에서 정한다.

- 주제 한 줄: 혼자 쓰는 게시판형 메모 앱 — 게시판을 여러 개 만들어(목록형·앨범형) 글(제목 + 네이버 에디터 수준 서식 본문 + 글 중간중간 사진)을 쌓고 검색엔진식으로 찾아 읽는다. 계정·서버 없이 기기 안 로컬 DB에만 저장
- 상태: 진행 중 · 2026-12-07 19시 · 개인 PC

## 인계 — 새 세션은 여기부터 읽는다

- **지금 단계**: 4단계(검증) — 안드로이드 debug 빌드 통과(2026-12-07 개인 PC, `x86_64`만), 에뮬레이터 확인 전. 도구는 **React Native + Expo**(3단계 사용자 선택). **iOS는 잠정 보류**(2026-12-07 사용자 결정) — 4단계를 안드로이드로 닫는다
- **멈춘 곳**: 개인 PC 시험용 프로젝트 `D:\b`(저장소 밖, 이 PC에만 있다)에서 생성·설치·타입 검사·검색 질의·prebuild exit 0. 빌드는 모든 기기 종류로 하면 `armeabi-v7a`에서 경로 길이로 실패하고, `-PreactNativeArchitectures=x86_64`를 붙이면 exit 0 + `app-debug.apk` 생김(55초). 자세한 것은 [verify.md](verify.md) "마지막 결과"·"함정"
- **다음 할 일(개인 PC)**:
  1. (끝남) 에뮬레이터에 APK 설치 + Metro로 시험 화면(`D:\b\src\probe\Screen.tsx`)을 띄움, 폰 FTS5 통과
  2. 사용자가 시험 화면에서 에디터 서식·**한글 조합 입력**·사진 넣기·링크·백업 zip·매일 알림을 손으로 확인 → 결과를 verify.md에 적고 `/oh-my-claudecode:verify`로 판정. 다시 띄우기: 에뮬레이터 `vocab_api36` → `cd /d/b && npx expo start --dev-client` → `adb reverse tcp:8081 tcp:8081` → `adb shell am start -a android.intent.action.VIEW -d "b://expo-development-client/?url=http%3A%2F%2Flocalhost%3A8081" com.anonymous.b`
  3. **출시용 빌드의 경로 길이 문제**(`armeabi-v7a`·저장소 안 앱 폴더 경로) 해결 방법을 정한다 — verify.md "함정"의 후보. 해결이 안 되면 도구 선택을 다시 본다(options.md의 Flutter는 두 PC에서 저장소 안 빌드가 확인돼 있다)
- **정한 것(2026-12-07 개인 PC)**: 가로 구분선은 뺀다 / 검색 세부(조사 제거형 색인·화면 형태·게시판별 필터·오타 허용)는 개발 때 정한다([search-plan.md](search-plan.md) "아직 정하지 않은 것") / iOS는 잠정 보류. **초성 검색은 넣지 않는다**(같은 날 사내망 PC 결정). 모두 spec.md "인터뷰 뒤 고친 것"에 적음
- **주의할 것**:
  - 사내망 PC에서 받아 올 파일: `gradle-9.4.1-bin.zip`(주소·sha256·둘 곳은 verify.md "함정"). 사내망 PC 시험용 프로젝트는 캐시에 있던 Gradle 9.5.0으로 바꿔 돌렸다(원본은 `gradle-wrapper.properties.orig`)
  - 사내망 PC의 빌드 명령: `./gradlew assembleDebug --console=plain --no-parallel "-Porg.gradle.java.installations.paths=C:/Program Files/Java/jdk-17"`. 새 파일을 다른 프로그램이 잠깐 잡는 잠금 오류가 여러 번 났다(백신으로 추정, 확인 못 함)
  - 사내망 PC는 에뮬레이터 실행 단계를 넣지 않는다
  - spec.md "가정" 표는 인터뷰에서 묻지 않고 정한 것이다(2026-12-07 사용자에게 보여 줬고 고치라는 말은 없었다)
  - 뺀 것: 댓글, 가입·로그인, 서버, 위젯, 앱 잠금, 자동 백업·클라우드, 글 양식이 다른 게시판 종류, 에디터의 표
  - `state_write` 도구(OMC)가 사내망 PC에서 잠금 오류로 실패한다 — 인터뷰 상태는 파일에 직접 썼다

## 남은 일

- 4단계 검증 마무리(개인 PC) → 5단계 앱 폴더

## 진행 이력

- 2026-12-07 사내망 PC · 1단계 시작 · `/apps:new`로 후보 "캘린더형·기록형 앱"을 골라 주제 폴더 `_drafts/cal/` 생성
- 2026-12-07 사내망 PC · 1단계 수정 · 인터뷰 시작 전에 사용자가 주제를 "간단한 게시판형 앱"으로 바꿈 → 폴더 `cal` → `board`, 캘린더형·기록형은 `_drafts/README.md` 후보로 되돌림
- 2026-12-07 사내망 PC · 1단계 완료 · `/oh-my-claudecode:deep-interview` 11라운드, 모호도 16.9%(기준 20%, 기본값). 개인용·로컬 DB·게시판 여러 개(목록형·앨범형)·서식 에디터 + 본문 중간 사진·검색·수동 백업·매일 글쓰기 알림. 명세 `spec.md`(원본 `.omc/specs/deep-interview-board.md` 복사). `state_write` 도구가 잠금 오류로 실패해 인터뷰 상태는 `.omc/state/deep-interview-state.json`에 직접 씀
- 2026-12-07 사내망 PC · 2단계 완료 · `/oh-my-claudecode:research` + 조사 에이전트 4개(후보마다 하나, 공식 문서·패키지 페이지). 후보 4개와 장단점을 `options.md`에 씀. 핵심: 서식 에디터가 후보를 가른다 — KMP는 편집 중 본문 사진이 안 보임(문서 확인), Capacitor는 큰 백업 파일 메모리 경고, Expo는 추천 에디터가 개발 빌드 전제, Flutter는 `flutter_quill` + 확장 패키지이고 매일 알림은 vocara에 구현돼 있음. 한글 입력은 넷 다 확인 못 함. 설치·빌드는 아무 후보도 해 보지 않음
- 2026-12-07 사내망 PC · 1단계 수정 · 3단계 선택 질문에 사용자가 도구를 고르지 않고 요구를 더함 — 검색엔진식 검색, 네이버 에디터 같은 본문 에디터(글자 꾸미기·정렬·링크·인용구·구분선, 사진 여러 장). spec.md "기능" 3·5, 수용 기준, "인터뷰 뒤 고친 것"에 반영. 늘어난 요구에 대한 후보별 추가 조사를 시작
- 2026-12-07 사내망 PC · 2단계 수정 · 추가 조사(에이전트 1개) 결과를 options.md "명세를 고친 뒤 다시 본 것"에 덧붙임. 2단계까지를 커밋·push(`4a7dfb4`)
- 2026-12-07 사내망 PC · 3단계 완료 · 사용자가 **React Native + Expo**를 고름(Claude는 Flutter를 권함, 고른 이유는 말하지 않음). options.md "3단계"와 `setup.md`(Expo SDK 58 · RN 0.88, 패키지 9종 — 모두 문서로만 확인)를 씀
- 2026-12-07 사내망 PC · 4단계 시작 · 시험용 프로젝트 `D:\dev\tmp\board_probe`: `create-expo-app`·패키지 설치·prebuild exit 0(github.com 없이 됨), 타입 검사는 함정 2건 처리 뒤 exit 0(시험 코드 포함). 설치된 에디터 타입 정의에서 서식 확인 — 가로 구분선만 없음. PC SQLite로 검색 질의 시험 — 한글 낱말 중간 일치는 두 글자 조각 색인으로 됨. 3단계까지와 여기까지를 커밋·push(`1c8fe47`)
- 2026-12-07 사내망 PC · 4단계 멈춤 · 안드로이드 debug 빌드 5번 모두 exit 1 — ①② 파일 잠금 ③ JDK 17을 github.com에서 받으려다 막힘(이 PC의 jdk-17 위치를 알려 줘 해결) ④ 파일 잠금 ⑤ 46분 뒤 경로 260자 초과. 사용자 지시로 멈추고 개인 PC에서 이어 가기로 함. 사용자가 붙여 넣은 검색 참고 자료를 `search-plan.md`로 저장(명세와 맞춰 본 내용 포함), 시험 코드를 `probe/`에 복사. 커밋·push(`72ecb7a`)
- 2026-12-07 사내망 PC · 1단계 수정 · 사용자가 초성 검색이 들어가 있는지 물음 → 다시 물어 "넣지 않는다"로 정함(명세 그대로). search-plan.md "명세와 다른 점"과 인계에 적음
- 2026-12-07 개인 PC · 4단계 재개 · 짧은 경로 `D:\b`에 시험용 프로젝트를 다시 만들어 생성·설치·타입 검사·검색 질의·prebuild exit 0. 안드로이드 debug 빌드: 모든 기기 종류는 `armeabi-v7a`에서 경로 길이로 exit 1(긴 경로 설정이 켜져 있어도), `x86_64`만은 exit 0 + APK 생김. 사용자 결정 — 구분선 빼기, 검색 세부는 나중에, iOS 잠정 보류(spec.md 반영)
- 2026-12-07 개인 PC · 4단계 에뮬레이터 · 시험 화면(`D:/b/src/probe/Screen.tsx`)을 만들어 에뮬레이터에 띄움. 폰 FTS5 검색 통과(SQLite 3.53.3, "시판" 3건). 에디터·한글 입력·사진·링크·백업·알림은 사용자 손 확인 대기
