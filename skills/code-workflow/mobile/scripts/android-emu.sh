#!/usr/bin/env bash
# Máy ảo Android riêng cho test, trên Mac Apple Silicon.
#   android-emu.sh setup   tải gói SDK, tạo máy ảo
#   android-emu.sh boot    mở máy sạch (xoá dữ liệu của máy ảo này)
#   android-emu.sh stop    tắt đúng máy ảo này
set -euo pipefail

export ANDROID_HOME="${ANDROID_HOME:-$HOME/Library/Android/sdk}"
export PATH="$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator:$ANDROID_HOME/cmdline-tools/latest/bin:$PATH"

AVD="${EMU_AVD:-Workflow_Test}"
PORT="${EMU_PORT:-5560}"
API="${EMU_API:-35}"
DEVICE="${EMU_DEVICE:-pixel_tablet}"
IMAGE="system-images;android-$API;google_apis;arm64-v8a"
# Máy ảo khác có thể đang mở: mọi lệnh adb chỉ nhắm vào máy này.
export ANDROID_SERIAL="emulator-$PORT"

running() { adb devices | grep -q "^$ANDROID_SERIAL[[:space:]]"; }
booted() { [ "$(adb shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')" = 1 ]; }

stop() {
  running || return 0
  local name
  name=$(adb emu avd name | head -1 | tr -d '\r')
  [ "$name" = "$AVD" ] || { echo "Cổng $PORT đang là $name, không tắt" >&2; exit 1; }
  adb emu kill >/dev/null
  for _ in $(seq 30); do running || break; sleep 1; done
  sleep 2
}

case "${1:-}" in
  setup)
    sdkmanager --install platform-tools emulator "platforms;android-$API" "$IMAGE"
    if ! emulator -list-avds | grep -qx "$AVD"; then
      echo no | avdmanager create avd -n "$AVD" -k "$IMAGE" -d "$DEVICE"
    fi
    ;;
  boot)
    stop
    log="${TMPDIR:-/tmp}/$AVD.log"
    nohup emulator -avd "$AVD" -port "$PORT" -wipe-data -no-window -gpu "${EMU_GPU:-host}" -noaudio -no-boot-anim -no-snapshot >"$log" 2>&1 </dev/null &
    for _ in $(seq 90); do booted && break; sleep 2; done
    booted || { tail -20 "$log"; exit 1; }
    for k in window_animation_scale transition_animation_scale animator_duration_scale; do adb shell settings put global "$k" 0; done
    echo "$ANDROID_SERIAL sẵn sàng"
    ;;
  stop) stop ;;
  *) sed -n '2,5p' "$0"; exit 2 ;;
esac
