#!/bin/bash
# Runs in CI on an emulator: installs the debug APK, films the cold start, takes a picture of the loaded app.
set -u
APK=$(ls apk/*.apk | head -1); PKG=stream.middleeast.app.debug; ACT=stream.middleeast.app.MainActivity
mkdir -p shots
adb install -r "$APK" || exit 1
adb shell input keyevent KEYCODE_HOME; sleep 5
adb logcat -c
adb shell screenrecord --time-limit 15 /sdcard/start.mp4 & REC=$!
sleep 3
adb shell am start -W -n $PKG/$ACT -a android.intent.action.MAIN -c android.intent.category.LAUNCHER | tee shots/start.txt
wait $REC; sleep 2
adb pull /sdcard/start.mp4 shots/start.mp4
sleep 15
adb exec-out screencap -p > shots/app.png
adb logcat -d -s AndroidRuntime:E > shots/crash.txt
adb shell dumpsys package $PKG | grep -E "versionName|versionCode" | tee shots/version.txt
adb shell pidof $PKG || { echo "app is not running"; exit 1; }
! grep -q "FATAL EXCEPTION" shots/crash.txt
