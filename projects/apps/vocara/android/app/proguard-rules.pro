# release(R8) 전용 keep 규칙 — Flutter Gradle 플러그인이 이 파일을 자동으로 읽는다.

# 2026-11-30: Play 내부 테스트 1 (1.0.0)이 실행하자마자 중단됨.
# 원인: 광고 SDK(google_mobile_ads → play-services-ads)가 끌어오는 WorkManager 2.7.0 / Room 2.2.5는
# 생성된 DB 구현 클래스(WorkDatabase_Impl)를 리플렉션으로 만든다. R8이 이 클래스(생성자)를 지워
# "Failed to create an instance of androidx.work.impl.WorkDatabase"로 앱이 시작 단계에서 죽었다.
# debug 빌드는 R8을 쓰지 않아 재현되지 않는다 — release APK를 에뮬레이터에 깔아 logcat으로 확인.
-keep class * extends androidx.room.RoomDatabase { <init>(); }
-keep class androidx.work.impl.WorkDatabase_Impl { *; }
