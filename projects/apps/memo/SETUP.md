# memo — 개발 환경

React Native + Expo로 만든다([docs/options.md](docs/options.md) "3단계"). 이 파일은 **무엇을 어떻게 설치·설정하나**, 실제로 돌려 본 결과는 [VERIFY.md](VERIFY.md)에 둔다. (4단계까지 주제 폴더 `_drafts/board/setup.md`였다 — 2026-12-07 5단계에서 옮김)

공통 환경 중 이 앱에도 그대로 해당하는 것:
- Android SDK(`D:\dev\android-sdk`, `ANDROID_HOME`), 가상 기기, WHPX — [projects/apps/SETUP.md](../SETUP.md) 2~4번(Flutter 부분은 해당 없음)
- github.com에서만 받는 파일과 Gradle 배포 파일 — [projects/SETUP.md](../../SETUP.md)

**아래 표의 "상태"가 "확인함"이 아닌 것은 문서로만 본 것이다.** 설치·빌드는 4단계에서 한다.

## 전제

- Expo SDK 58 · React Native 0.88 · TypeScript (2026-12-07 `npm view`로 본 최신: `expo` 58.1.1, `react-native` 0.88.1, `create-expo-app` 5.0.0)
- 안드로이드·iOS 둘 다 대상. iOS는 Mac이 없어 EAS 클라우드 빌드(유료 Apple Developer Program 필요) — 이 저장소에는 아직 Apple 계정이 없다
- **Expo Go를 쓰지 않고 개발 빌드로 간다** — 서식 에디터가 Expo Go에서 안 돈다
- 새 아키텍처(Fabric) 사용 — 서식 에디터가 요구한다

## 이 PC의 도구 (사내망 PC, 2026-12-07 확인함)

| 도구 | 버전 | 비고 |
|---|---|---|
| Node.js | 24.18.0 | npm 11.16.0 |
| Java | OpenJDK 21.0.11(PATH) + **JDK 17**(`C:\Program Files\Java\jdk-17`) | **React Native 빌드 도구는 JDK 17이 필요하다.** Gradle이 못 찾으면 github.com에서 받으려다 막히므로 빌드 명령에 `"-Porg.gradle.java.installations.paths=C:/Program Files/Java/jdk-17"`을 붙인다(확인함 — verify.md 3·4회차) |
| Android SDK | `D:\dev\android-sdk` (`ANDROID_HOME` 설정됨) | platforms;android-36, build-tools 36.x, NDK(Flutter 빌드가 받은 것) |

## 패키지

| 패키지 | 버전(2026-12-07 npm) | 용도 (spec.md 기능) | 추가 설정 | 상태 |
|---|---|---|---|---|
| `expo-dev-client` | 58.0.22 | 개발 빌드 | 없음 | 문서만 |
| `react-native-enriched-html` | 1.3.0 | 서식 에디터 — 본문은 HTML로 저장 | 새 아키텍처 필수, Expo Go 불가 | 문서만. **정렬·가로 구분선·기기 안 사진·한글 입력 미확인** |
| `expo-sqlite` | 58.0.18 | 로컬 DB + 검색엔진식 검색(FTS5) | 설정 플러그인 `enableFTS`(기본 true) | 문서만. 한글 낱말 중간 일치 미확인 |
| `expo-image-picker` | 58.0.10 | 사진첩에서 사진 고르기 | 사진첩 고르기는 권한 요청 불필요. iOS는 사진 접근 설명 문구 | 문서만 |
| `expo-file-system` | 58.0.16 | 사진 파일 보관(앱 저장소), 백업 파일 읽기·쓰기 | 없음 | 문서만 |
| `expo-sharing` | 58.0.24 | 내보낸 백업 파일을 공유 창으로 내보내기 | — | **문서 못 읽음** |
| `expo-document-picker` | 58.0.5 | 가져오기 — 백업 파일 고르기 | — | **문서 못 읽음** |
| zip — `react-native-zip-archive` 9.5.3 또는 `fflate` 0.8.4 | | 백업 파일 하나(글 + 사진) | 앞의 것은 네이티브(개발 빌드), 뒤의 것은 순수 JS | **어느 쪽을 쓸지 4단계에서 정함** — 사진이 많을 때 메모리 |
| `expo-notifications` | 58.1.11 | 매일 정한 시각 글쓰기 알림(DAILY 트리거) | 안드로이드 13 이상은 알림 채널을 만든 뒤 권한 요청. 정확한 알람 권한은 쓰지 않는다(몇 분 어긋나도 됨) | 문서만. 재부팅 뒤 유지 미확인 |

본문에서 검색용 글자를 뽑는 방법(HTML에서 태그 걷어 내기)은 직접 작성한다.

## 프로젝트 만들기 (예정 — 4단계에서 실제 명령으로 고친다)

```bash
npx create-expo-app@latest board
cd board
npx expo install expo-dev-client expo-sqlite expo-image-picker expo-file-system expo-sharing expo-document-picker expo-notifications
npx expo install react-native-enriched-html
npx expo prebuild --platform android
cd android && ./gradlew assembleDebug
```

2026-12-07 사내망 PC에서 실제로 돌린 결과: 위 명령 중 프로젝트 생성·패키지 설치·prebuild는 exit 0, **Gradle 빌드는 통과하지 못했다**([VERIFY.md](VERIFY.md)). 고쳐 쓸 것 —
- zip은 순수 JS `fflate`를 넣었다(`npm install fflate`). 타입 검사만 했고 사진이 많을 때의 메모리는 아직 못 봤다
- 타입 검사 전에 `expo-env.d.ts`를 만들고 웹 전용 파일(`*.web.tsx`)을 뺀다
- 빌드 명령: `./gradlew assembleDebug --console=plain --no-parallel "-Porg.gradle.java.installations.paths=<JDK 17 경로>"`
- **프로젝트 경로는 아주 짧게** — `D:\dev\tmp\board_probe`에서도 Windows 260자 제한에 걸렸다(verify.md "함정"). 해결 방법은 아직 시험하지 않았다

## 가상 기기

- 기존 `vocab_api36`(pixel_7, Android 36)을 같이 쓴다. 에뮬레이터 실행 확인은 개인 PC에서만 한다([projects/apps/CLAUDE.md](../CLAUDE.md) "PC 역할")

## 확인 상태

| 항목 | 사내망 PC | 개인 PC |
|---|---|---|
| `create-expo-app`로 프로젝트 생성(템플릿을 어디서 받는지) | exit 0 — github.com 없이 받아짐(2026-12-07) | 아직 |
| 패키지 설치 | exit 0(2026-12-07) | 아직 |
| 타입 검사·린트·테스트 | 타입 검사 exit 0(함정 2건 처리 뒤). 린트·테스트는 돌리지 않음 | 아직 |
| 안드로이드 debug 빌드(prebuild + Gradle) | prebuild exit 0, **Gradle 빌드 5번 모두 exit 1**(2026-12-07 — 마지막은 경로 260자 초과) | 아직 |
| 에디터: 서식 전부·기기 안 사진·한글 입력 | 에뮬레이터 실행은 이 PC에서 하지 않음 | 아직 |
| FTS5 검색(관련도 순·강조·한글) | 아직 | 아직 |
| 백업 파일 만들기·되살리기 | 아직 | 아직 |
| 매일 알림 | 이 PC에서 하지 않음 | 아직 |
| iOS | Mac·Apple 계정 없음 — 확인 못 함 | 확인 못 함 |
