#!/bin/zsh
# 도표 전부 다시 렌더 — 이름 폭 높이
cd "${0:A:h}"
for a in "venn 740 580" "compare 1100 372" "market 1100 536" "position 1100 334" "revenue 1100 400" "progress 1100 400" "roadmap 1100 516" "cost 1100 140" "failures 1100 408"; do ./render.sh ${=a}; done
ls -1 ../images/chart-*
