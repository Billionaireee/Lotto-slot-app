// 앱 설정 — 출시 전에 여기만 바꾸면 돼요.
window.APP_CONFIG = {
  // 당첨번호 데이터 주소. GitHub Actions 빌드가 __REPO__ 를 내 저장소 이름으로 자동으로 바꿔요.
  dataUrl: 'https://raw.githubusercontent.com/__REPO__/main/data/draws.json',

  // AdMob 광고 단위 ID. 지금은 구글 공식 테스트 ID예요.
  // 출시 전에 AdMob 콘솔에서 만든 내 ID로 바꾸고 adTesting 을 false 로 바꾸세요.
  adTesting: true,
  bannerId: 'ca-app-pub-3940256099942544/9214589741',
  interstitialId: 'ca-app-pub-3940256099942544/1033173712',
  interstitialEvery: 5, // 슬롯을 5번 돌릴 때마다 전면 광고 1번

  // 토요일 결과 알림 시각 (한국 시간 기준, 추첨은 20:35)
  notifyHour: 21,
  notifyMinute: 30
};
