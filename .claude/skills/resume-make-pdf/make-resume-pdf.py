#!/usr/bin/env python3
"""지원 서류 페이지(apply.html)의 「이력서」 탭을 A4 PDF로 만들어 레포 맨 위에 <이름>-이력서.pdf로 저장합니다(직접 추가한 도구, /resume-make-pdf).
이력서 탭의 [PDF로 저장] 단추가 이 파일이 있으면 인쇄 대신 이 파일을 엽니다. 이력서.md·profile.md·data를 고친 뒤 다시 실행합니다.

    python3 .claude/skills/resume-make-pdf/make-resume-pdf.py                 # 만들기 (Windows: py -3 …)
    python3 .claude/skills/resume-make-pdf/make-resume-pdf.py --out 미리.pdf  # 다른 곳에 미리 만들어 보기

만드는 방식은 포트폴리오 PDF(tools/make-pdf.py)와 같습니다: 화면 배치를 넓은 폭(기본 780px)에서 그린 뒤 A4 폭에 맞게 통째로 줄여 인쇄
→ 글자·간격·모서리 비율이 화면 디자인 그대로. PDF에서만 바꾸는 배치(카드를 맨 위 띠로, 쪽 나눔 등)는 assets/apply.css의 인쇄 규칙에 있습니다.
Chrome 찾기·로컬 서버·Chrome 원격 제어는 tools/make-pdf.py의 것을 빌려 씁니다(mac·Windows 모두).

apply.html·이력서.md·증명사진은 개인정보라 레포에 올리지 않고 로컬에만 둡니다. 만든 PDF도 .gitignore로 올라가지 않습니다.
"""
import argparse
import base64
import importlib.util
import json
import os
import shutil
import sys
import tempfile
import unicodedata

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
spec = importlib.util.spec_from_file_location("make_pdf", os.path.join(REPO, "tools", "make-pdf.py"))
mp = importlib.util.module_from_spec(spec)
spec.loader.exec_module(mp)
ROOT = mp.ROOT

A4_W_MM = 210
SIDE_MM = 14   # 좌우 여백 — index.html의 @page { margin: 12mm 14mm }와 같게

# 페이지 준비를 기다림: 이력서 탭으로 바꾸고 → 글꼴·이미지 → 프로젝트 줄 수가 2초(4번) 동안 그대로일 때까지
# (데이터를 다 읽기 전에 찍으면 프로젝트가 빠진 PDF가 나옴 — 2번 연속으로는 모자란 적이 있었음)
WAIT_JS = r"""(async () => {
  const t = (ms) => new Promise((r) => setTimeout(r, ms));
  for (let i = 0; i < 300 && !(window.PFPage && window.PFApply); i++) await t(100);
  if (!window.PFApply) return JSON.stringify({ ok: false, why: 'no-apply' });
  await PFPage.whenReady();
  PFApply.setTab('resume');
  await t(800);
  if (document.fonts) await Promise.race([document.fonts.ready, t(5000)]);
  const imgs = [...document.querySelectorAll('#resume img, .ap-card img, .ap-thumb img')];
  await Promise.race([Promise.all(imgs.map((i) => (i.complete ? 0 : new Promise((r) => { i.onload = i.onerror = r; })))), t(10000)]);
  let n0 = -1, same = 0;
  for (let i = 0; i < 80; i++) {
    const n = document.querySelectorAll('.ap-proj li').length;
    same = n > 0 && n === n0 ? same + 1 : 0;
    if (same >= 4) break;
    n0 = n; await t(500);
  }
  await t(500);
  const r = PFPage.report();
  return JSON.stringify({ ok: true, tab: document.documentElement.dataset.apTab, errors: r.errors, broken: r.images.broken.length,
    todo: document.querySelectorAll('#resume .is-todo').length,
    projects: [...document.querySelectorAll('.ap-proj .what a')].map((a) => a.textContent.trim()) });
})()"""

FONT_JS = ("(async()=>{const s=document.createElement('style');s.textContent=%s;document.head.appendChild(s);"
           "try{await Promise.race([Promise.all([document.fonts.load('400 16px Pretendard','한A'),document.fonts.load('700 16px Pretendard','한A')]),new Promise(r=>setTimeout(r,15000))]);}catch(e){} await new Promise(r=>setTimeout(r,300));})()")

LINK_JS = ("(()=>{const b=%s;document.querySelectorAll('a[href]').forEach((a)=>{const h=a.getAttribute('href');"
           "if(h&&!h.startsWith('#')&&!/^[a-z][a-z0-9+.-]*:/i.test(h))a.setAttribute('href',new URL(h,b).href);});})()")


def resume_name():
    name = ""
    try:
        with open(os.path.join(ROOT, "data", "portfolio.json"), encoding="utf-8") as f:
            name = str((json.load(f).get("profile") or {}).get("name") or "").strip()
    except Exception:
        pass
    name = "".join(c for c in name if c not in '\\/:*?"<>|')
    return unicodedata.normalize("NFC", f"{name}-이력서.pdf" if name else "이력서.pdf")


def main():
    ap = argparse.ArgumentParser(description="지원 서류 페이지의 이력서 탭을 A4 PDF로")
    ap.add_argument("--out", help="저장할 곳(없으면 레포 맨 위 <이름>-이력서.pdf)")
    ap.add_argument("--layout-px", type=int, default=780, help="배치 폭(기본 780 — 이 폭에서 그린 뒤 A4 폭으로 줄임)")
    ap.add_argument("--chrome", help="Chrome 실행 파일 경로(없으면 찾아봄)")
    args = ap.parse_args()

    if not os.path.exists(os.path.join(ROOT, "apply.html")):
        sys.exit("apply.html이 없습니다. 지원 서류 페이지는 로컬에만 두는 파일이라, 이 PC에 있어야 만들 수 있습니다.")
    chrome = mp.find_chrome(args.chrome)
    if not chrome:
        sys.exit("Chrome(또는 Chromium·Edge)을 찾지 못했습니다. --chrome으로 경로를 알려 주세요.")
    layout = args.layout_px
    scale = round((A4_W_MM - 2 * SIDE_MM) / 25.4 * 96 / layout, 4)
    out = args.out or os.path.join(ROOT, resume_name())
    server = mp.serve(ROOT)
    url = f"http://127.0.0.1:{server.server_address[1]}/apply.html#resume"
    profile = tempfile.mkdtemp(prefix="pf-resume-")
    cdp = mp.open_cdp("ws" if mp.IS_WIN else "pipe", chrome, profile, layout)
    try:
        sid = mp.new_tab(cdp, layout)
        cdp.send("Emulation.setDeviceMetricsOverride", {"width": layout, "height": 1400, "deviceScaleFactor": 1, "mobile": False}, sid)
        cdp.send("Page.navigate", {"url": url}, sid)
        info = json.loads(cdp.eval(sid, WAIT_JS))
        if not info.get("ok") or info.get("tab") != "resume":
            sys.exit("이력서 탭을 열지 못했습니다(apply.html·assets/apply.js를 확인해 주세요).")
        font_css = mp.read_text(os.path.join(ROOT, "theme", "pdf-font.css"))   # PDF 전용 글꼴(포트폴리오·자기소개서 PDF와 같음)
        if font_css:
            cdp.eval(sid, FONT_JS % json.dumps(font_css))
        base = mp.guess_base()   # 상대 링크가 PDF에서 localhost로 남지 않게 GitHub Pages 주소로
        if base:
            cdp.eval(sid, LINK_JS % json.dumps(base))
        cdp.send("Emulation.setEmulatedMedia", {"media": "print"}, sid)
        pdf = cdp.send("Page.printToPDF", {"printBackground": True, "preferCSSPageSize": True, "displayHeaderFooter": False,
                                           "generateTaggedPDF": True, "scale": scale}, sid)
    finally:
        cdp.close()
        server.shutdown()
        shutil.rmtree(profile, ignore_errors=True)
    with open(out, "wb") as f:
        f.write(base64.b64decode(pdf["data"]))
    facts = mp.pdf_facts(out)
    where = os.path.relpath(out, ROOT) if os.path.abspath(out).startswith(ROOT) else out
    print(f"만들었습니다: {where} — {facts['pages']}쪽, {facts['mb']} MB, 프로젝트 {len(info['projects'])}개, 축소 {scale}")
    print("프로젝트:", ", ".join(info["projects"]))
    warn = []
    if info["errors"]:
        warn.append(f"페이지 오류 {len(info['errors'])}건: {info['errors'][:3]}")
    if info["broken"]:
        warn.append(f"깨진 이미지 {info['broken']}개")
    if info["todo"]:
        warn.append(f"「작성 필요」 칸 {info['todo']}개(PDF에서는 빠짐)")
    if facts["local_links"]:
        warn.append("localhost 링크: " + ", ".join(facts["local_links"]))
    for w in warn:
        print("주의:", w)


if __name__ == "__main__":
    main()
