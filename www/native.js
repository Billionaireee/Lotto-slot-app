// 앱(안드로이드)에서만 동작하는 기능: 광고, 토요일 알림, 공유, 당첨번호 자동 갱신.
// 브라우저에서 열면 조용히 건너뛰어요.
(function () {
  const C = window.APP_CONFIG || {};
  const Cap = window.Capacitor;
  const isNative = !!(Cap && Cap.isNativePlatform && Cap.isNativePlatform());
  const P = (Cap && Cap.Plugins) || {};
  if (isNative) document.documentElement.classList.add('native');

  const store = {
    get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };

  /* ---------- 광고 ---------- */
  let adReady = false, interstitialLoaded = false;
  async function initAds() {
    if (!isNative || !P.AdMob) return;
    try {
      await P.AdMob.initialize({ initializeForTesting: !!C.adTesting });
      adReady = true;
      await P.AdMob.showBanner({ adId: C.bannerId, adSize: 'ADAPTIVE_BANNER', position: 'BOTTOM_CENTER', isTesting: !!C.adTesting });
      prepareInterstitial();
    } catch (e) { console.warn('ads', e); }
  }
  async function prepareInterstitial() {
    if (!adReady) return;
    try { await P.AdMob.prepareInterstitial({ adId: C.interstitialId, isTesting: !!C.adTesting }); interstitialLoaded = true; }
    catch (e) { interstitialLoaded = false; }
  }
  async function maybeInterstitial(count) {
    const every = C.interstitialEvery || 5;
    if (!adReady || !interstitialLoaded || count % every !== 0) return;
    try { interstitialLoaded = false; await P.AdMob.showInterstitial(); } catch (e) {}
    setTimeout(prepareInterstitial, 1000);
  }

  /* ---------- 토요일 결과 알림 ---------- */
  async function scheduleSaturday() {
    if (!isNative || !P.LocalNotifications || store.get('notif-set')) return;
    try {
      let perm = await P.LocalNotifications.checkPermissions();
      if (perm.display !== 'granted') perm = await P.LocalNotifications.requestPermissions();
      if (perm.display !== 'granted') return;
      await P.LocalNotifications.schedule({ notifications: [{
        id: 645,
        title: '이번 주 로또 결과가 나왔어요 🎰',
        body: '내 슬롯 번호, 샀으면 몇 등이었을까요? 지금 채점 결과를 확인해 보세요!',
        // weekday: 1=일요일 … 7=토요일
        schedule: { on: { weekday: 7, hour: C.notifyHour || 21, minute: C.notifyMinute || 30 }, allowWhileIdle: true },
        smallIcon: 'ic_stat_icon'
      }] });
      store.set('notif-set', true);
    } catch (e) { console.warn('notif', e); }
  }

  /* ---------- 당첨번호 갱신 ---------- */
  async function loadDraws(apply) {
    const cached = store.get('draws-cache');
    if (cached && cached.draws) apply(cached.draws);
    const url = C.dataUrl;
    if (!url || url.includes('__REPO__')) return;
    try {
      const res = await fetch(url + '?t=' + Math.floor(Date.now() / 600000), { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      if (data && Array.isArray(data.draws) && data.draws.length) {
        store.set('draws-cache', data);
        apply(data.draws);
      }
    } catch (e) { /* 오프라인이면 내장 데이터 사용 */ }
  }

  /* ---------- 공유 ---------- */
  async function share(text) {
    if (!isNative || !P.Share) return false;
    try { await P.Share.share({ text, dialogTitle: '결과 공유하기' }); return true; }
    catch (e) { return true; } // 사용자가 공유창을 닫은 경우
  }

  function afterSpin() {
    const n = (store.get('spin-count') || 0) + 1;
    store.set('spin-count', n);
    if (n === 1) scheduleSaturday();
    maybeInterstitial(n);
  }

  window.NATIVE = { isNative, loadDraws, afterSpin, share };
  if (isNative) initAds();
  // 앱을 다시 열 때마다 새 결과 확인
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && window.NATIVE._apply) loadDraws(window.NATIVE._apply);
  });
  const orig = loadDraws;
  window.NATIVE.loadDraws = (apply) => { window.NATIVE._apply = apply; return orig(apply); };
})();
