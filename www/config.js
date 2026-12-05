// 앱 설정 — 출시 전에 여기만 바꾸면 돼요.
window.APP_CONFIG = {
  // 당첨번호 데이터 주소. GitHub Actions 빌드가 __REPO__ 를 내 저장소 이름으로 자동으로 바꿔요.
  dataUrl: 'https://raw.githubusercontent.com/__REPO__/main/data/draws.json',

  // AdMob 광고 단위 ID (로또 슬롯 앱).
  // adTesting: true 면 테스트 광고만 나와요. 스토어용 AAB 빌드 때 자동으로 false 로 바뀌어요.
  // 내 폰에서 실제 광고를 누르면 계정이 정지될 수 있으니 테스트 APK 는 항상 true 로 두세요.
  adTesting: true,
  bannerId: 'ca-app-pub-8243001166809336/6914022890',
  interstitialId: 'ca-app-pub-8243001166809336/9160912284',
  interstitialEvery: 5, // 슬롯을 5번 돌릴 때마다 전면 광고 1번

  // 토요일 결과 알림 시각 (한국 시간 기준, 추첨은 20:35)
  notifyHour: 21,
  notifyMinute: 30
};
