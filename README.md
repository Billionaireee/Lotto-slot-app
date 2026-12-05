# 로또 슬롯 (안드로이드 앱)

슬롯머신처럼 돌려서 로또 번호를 뽑고, "만약 샀다면?" 자동 채점과 매일 바뀌는 로또 팩트를 보여 주는 앱이에요.

## 들어 있는 기능

- 슬롯머신 번호 뽑기 (마지막 번호는 더 오래 돌아요)
- **만약 샀다면?** 돌린 번호를 다음 회차로 저장 → 추첨 후 자동 채점, 지난 회차 기준 즉시 채점
- 결과 공유 (안드로이드 공유창 → 카톡 등)
- 오늘의 로또 팩트 30개 (하루 1개)
- 최근 당첨번호 5회, 앱을 열 때마다 자동 업데이트
- 토요일 21:30 결과 알림 (첫 스핀 후 알림 권한 요청)
- AdMob 하단 배너 + 5번 돌릴 때마다 전면 광고 (지금은 **테스트 광고**)

## 1. GitHub에 올리기

1. GitHub에서 새 저장소를 만들어요. 이름 예: `lotto-slot-app`
   - **Public(공개)** 로 만들어야 앱이 당첨번호 데이터(`data/draws.json`)를 읽을 수 있어요.
2. 이 폴더의 파일을 전부 올려요. (Add file → Upload files 에 폴더 내용을 끌어다 놓기)
   - `.github` 폴더는 숨김 폴더라 빠지기 쉬워요. 꼭 같이 올라갔는지 확인하세요. 빠졌다면 GitHub 화면에서 `.github/workflows/build.yml` 같은 경로로 새 파일을 만들어 내용을 붙여 넣으면 돼요.

## 2. 테스트용 APK 받기

1. 저장소 → **Actions** 탭 → "앱 빌드 (APK / AAB)" 가 자동으로 돌아요. (10분 안팎)
2. 끝나면 실행 기록을 눌러 맨 아래 **Artifacts** 에서 `lotto-slot-debug-apk` 를 받아요.
3. 압축을 풀고 APK를 휴대폰에 옮겨 설치해요. ("출처를 알 수 없는 앱 설치" 허용 필요)

## 3. 스토어용 AAB 만들기 (서명)

`서명키-보관용.txt` 에 적힌 대로 저장소 **Settings → Secrets and variables → Actions** 에 비밀값 4개를 넣으면, 다음 빌드부터 `lotto-slot-release-aab` 도 같이 만들어져요. 이 파일을 Play Console에 올리면 돼요.

> 서명 키(`lotto-slot-upload.jks`)는 잃어버리지 않게 따로 백업하세요. 저장소에는 올리지 마세요.

## 4. 당첨번호 업데이트

- **자동**: 매주 토요일 밤과 일요일 아침에 "당첨번호 업데이트" 작업이 결과를 가져와 `data/draws.json` 에 저장해요.
  - 동행복권 사이트 구조가 바뀌어 자동으로 못 가져올 수도 있어요. 처음 몇 주는 Actions 기록에서 잘 됐는지 확인해 주세요.
- **직접 입력**: Actions → "당첨번호 업데이트" → **Run workflow** → 회차와 번호를 넣고 실행. 휴대폰 브라우저에서도 돼요.
- 앱은 열 때마다 이 파일을 읽어서 채점해요. 앱을 다시 빌드할 필요는 없어요.

## 5. 출시 전 체크리스트

- [ ] AdMob 가입 → 앱 등록 → 배너/전면 광고 단위 만들기
- [ ] `www/config.js` 의 `bannerId`, `interstitialId` 를 내 ID로 바꾸고 `adTesting: false`
- [ ] `android/app/src/main/AndroidManifest.xml` 의 AdMob **앱 ID** 를 내 ID로 바꾸기
- [ ] `PRIVACY.md` 를 웹에 공개하고(예: GitHub Pages) Play Console에 주소 입력
- [ ] Play Console: 데이터 보안 양식에 "광고 ID 수집(AdMob)" 표시, 콘텐츠 등급 설문, 타깃 연령은 성인
- [ ] 비공개 테스트: 테스터 12명 이상, 14일 연속 참여 후 프로덕션 신청 (개인 계정)
- [ ] 스토어 문구는 `store-listing.md` 참고, 아이콘은 `assets/play-store-icon-512.png`

## 폴더 구조

```
www/            앱 화면 (index.html), 설정(config.js), 광고·알림(native.js)
data/           당첨번호 데이터 (앱이 인터넷으로 읽어 감)
scripts/        당첨번호 갱신 스크립트
android/        안드로이드 프로젝트 (Capacitor)
assets/         아이콘 원본, 스토어 아이콘
.github/        자동 빌드 · 자동 업데이트 설정
```

## 직접 고치고 싶을 때

화면은 `www/index.html` 한 파일이에요. 고친 뒤 GitHub에 올리면 자동으로 새 APK가 만들어져요.
내 컴퓨터에서 빌드하려면 Node 24, JDK 21, Android Studio가 필요해요: `npm ci && npx cap sync android && npx cap open android`
