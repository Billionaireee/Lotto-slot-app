#!/usr/bin/env bash
# 에뮬레이터에서 앱을 실행하고 스크린샷/영상을 찍어요. (GitHub Actions 에서 실행)
set -x
PKG=com.lottoslot.kr
mkdir -p shots
adb install -r lotto-slot-test.apk
adb shell pm grant $PKG android.permission.POST_NOTIFICATIONS || true
adb shell am start -n $PKG/.MainActivity
sleep 25
adb exec-out screencap -p > shots/01-first-screen.png
SIZE=$(adb shell wm size | grep -o '[0-9]*x[0-9]*' | tail -1); W=${SIZE%x*}; H=${SIZE#*x}
# '돌리기!' 버튼 위치 찾기 (못 찾으면 화면 비율로 추정)
adb shell uiautomator dump /sdcard/ui.xml >/dev/null 2>&1; adb pull /sdcard/ui.xml shots/ui.xml >/dev/null 2>&1
XY=$(python3 - <<'PY'
import re
try:
    s=open('shots/ui.xml',encoding='utf-8').read()
    m=re.search(r'(?:text|content-desc)="돌리기!"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"',s)
    if m:
        a,b,c,d=map(int,m.groups()); print((a+c)//2,(b+d)//2)
except Exception: pass
PY
)
if [ -z "$XY" ]; then XY="$((W/2)) $((H*47/100))"; fi
echo "spin button at $XY (screen ${W}x${H})"
adb shell screenrecord --time-limit 14 /sdcard/spin.mp4 &
REC=$!
sleep 1
adb shell input tap $XY
sleep 2.5
adb exec-out screencap -p > shots/02-spinning.png
sleep 2.5
adb exec-out screencap -p > shots/03-last-number.png
wait $REC
adb pull /sdcard/spin.mp4 shots/04-spin-video.mp4
adb exec-out screencap -p > shots/05-result.png
adb shell input swipe $((W/2)) $((H*80/100)) $((W/2)) $((H*30/100)) 400
sleep 2
adb exec-out screencap -p > shots/06-scrolled.png
adb shell input swipe $((W/2)) $((H*80/100)) $((W/2)) $((H*30/100)) 400
sleep 2
adb exec-out screencap -p > shots/07-scrolled-more.png
adb logcat -d | grep -iE "Capacitor|chromium|AndroidRuntime|Ads|FATAL" | tail -300 > shots/logcat.txt || true
ls -la shots
