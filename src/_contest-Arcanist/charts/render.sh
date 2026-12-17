#!/bin/zsh
# 도표 HTML → 투명 바탕 PNG(2.5배 — Retina 화면에서 늘려 그리지 않을 만큼만. 4배는 슬라이드에서 2.5~5배로 줄여 그려져 얇은 글자·선이 거칠었음), 어두운 판용과 밝은 판용 두 장.
# 사용: ./render.sh market 1100 536  → ../images/chart-market-v5.png · ../images/chart-market-v5.light.png
cd "${0:A:h}"
V=13   # 판 번호 — 도표를 바꾸면 올림(파일 이름이 바뀌어 브라우저가 예전 이미지를 쓰지 않게). 올리면 발표 문서·장면 데이터·theme 두 파일의 이름도 함께 바꿈
CH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
for v in "" light; do
  out="../images/chart-$1-v$V${v:+.$v}.png"
  "$CH" --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=2.5 \
    --default-background-color=00000000 --virtual-time-budget=8000 \
    --window-size=$2,$3 --screenshot="$out" "file://$PWD/$1.html${v:+?$v}" 2>/dev/null
done
