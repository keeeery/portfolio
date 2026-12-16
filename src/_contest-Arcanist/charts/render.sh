#!/bin/zsh
# 도표 HTML → 투명 바탕 PNG(4배 — 큰 화면·Retina에서 슬라이드가 커져도 늘려 그리지 않게), 어두운 판용과 밝은 판용 두 장.
# 사용: ./render.sh market 1100 458  → ../images/chart-market.png · ../images/chart-market.light.png
cd "${0:A:h}"
CH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
for v in "" light; do
  out="../images/chart-$1${v:+.$v}.png"
  "$CH" --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=4 \
    --default-background-color=00000000 --virtual-time-budget=8000 \
    --window-size=$2,$3 --screenshot="$out" "file://$PWD/$1.html${v:+?$v}" 2>/dev/null
done
