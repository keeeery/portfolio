/* 직접 추가(2026-11-29): 선을 지키는 영상 표시 — 상세 문서(doc.html)·슬라이드(project.html)
 *
 * assets/img-linekeep.js(이미지)와 같은 규칙을 그래픽 카드(WebGL2)에서 영상 프레임마다 적용합니다.
 *   - 원본에서 "길게(RUN px 이상) 곧은 가는(1~MAXK px) 밝은 선"을 고르고, 바탕은 선을 지운 그림을 면적 평균으로 줄이거나 늘린 뒤,
 *     선은 max(1, round(원래 굵기 × 배율)) 화면 픽셀 굵기로 다시 그립니다(줄일 때 밝기 K, 늘릴 때 그대로).
 *   - common.js가 만든 영상 칸(.pf-vid) 안에 캔버스를 겹쳐 그립니다. 영상은 그대로 재생되고 투명해질 뿐이라
 *     일시정지 버튼·배치·확대 창·인쇄(PDF)·PPTX는 바뀌지 않습니다.
 *   - WebGL2가 없거나 처리에 실패하면 원래 영상이 그대로 보입니다. 개요 썸네일·확대 창, 조상 data-pf-linekeep="off"는 건너뜁니다.
 *   - 끄기: 주소에 ?pf-linekeep=0 · 확인: PFVideoLineKeep.report()
 */
(function () {
  'use strict';
  if (typeof window === 'undefined' || !window.MutationObserver) return;
  try { if (new URLSearchParams(location.search).get('pf-linekeep') === '0') return; } catch (e) { /* 무시 */ }

  const K = 0.75, LINE_DIFF = 40, RUN = 30, MAXK = 3, EVEN = 0.5, SAME_SCALE = 0.02;   // img-linekeep.js와 같은 값

  const VS = `#version 300 es
void main() { vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0); }`;
  const HEAD = `#version 300 es
precision highp float; precision highp int;
uniform sampler2D uSrc; uniform sampler2D uMap; uniform ivec2 uS;
out vec4 o;
int byteAt(float v) { return int(v * 255.0 + 0.5); }
`;
  // ① 띠 검사: (x, y)가 맨 위(왼쪽)인 굵기 k의 띠가 바로 바깥 두 줄보다 밝은가 — r = 가로 비트, g = 세로 비트
  const FS_BAND = HEAD + `
int lum(ivec2 p) { vec3 c = texelFetch(uSrc, p, 0).rgb * 255.0; return int(floor((c.r * 77.0 + c.g * 151.0 + c.b * 28.0 + 0.5) / 256.0)); }
bool band(ivec2 p, ivec2 d, int k) {
  int along = d.x == 1 ? p.x : p.y, size = d.x == 1 ? uS.x : uS.y;
  if (along < 1 || along + k >= size) return false;
  int a = lum(p - d), b = lum(p + d * k);
  int lo = 255, hi = 0;
  for (int t = 0; t < k; t++) { int v = lum(p + d * t), e = min(v - a, v - b); if (e < ${LINE_DIFF}) return false; lo = min(lo, e); hi = max(hi, e); }
  return float(lo) >= float(hi) * float(${EVEN});
}
void main() {
  ivec2 p = ivec2(gl_FragCoord.xy); int h = 0, v = 0;
  for (int k = 1; k <= ${MAXK}; k++) { if (band(p, ivec2(0, 1), k)) h |= 1 << (k - 1); if (band(p, ivec2(1, 0), k)) v |= 1 << (k - 1); }
  o = vec4(float(h), float(v), 0.0, 0.0) / 255.0;
}`;
  // ② 길이 검사: 같은 굵기의 띠가 RUN 이상 이어지면 선 — r = 가로 굵기, g = 세로 굵기(작은 굵기 먼저)
  const FS_RUN = HEAD + `
int pick(ivec2 p, ivec2 step, int ch) {
  ivec4 here = ivec4(texelFetch(uMap, p, 0) * 255.0 + 0.5);
  int bits = ch == 0 ? here.r : here.g;
  for (int k = 1; k <= ${MAXK}; k++) {
    int m = 1 << (k - 1);
    if ((bits & m) == 0) continue;
    int run = 1;
    for (int dir = -1; dir <= 1; dir += 2) {
      for (int i = 1; i < ${RUN}; i++) {
        ivec2 q = p + step * (i * dir);
        if (q.x < 0 || q.y < 0 || q.x >= uS.x || q.y >= uS.y) break;
        vec4 c = texelFetch(uMap, q, 0);
        if ((byteAt(ch == 0 ? c.r : c.g) & m) == 0) break;
        run++;
        if (run >= ${RUN}) return k;
      }
    }
  }
  return 0;
}
void main() {
  ivec2 p = ivec2(gl_FragCoord.xy);
  o = vec4(float(pick(p, ivec2(1, 0), 0)), float(pick(p, ivec2(0, 1), 1)), 0.0, 0.0) / 255.0;
}`;
  // ③ 띠에 속한 픽셀 표시: b = 가로 띠 안에서 몇 번째 줄(1~), a = 세로 띠 안에서 몇 번째 열(1~)
  const FS_MEMBER = HEAD + `
void main() {
  ivec2 p = ivec2(gl_FragCoord.xy);
  vec4 here = texelFetch(uMap, p, 0); int bh = 0, bv = 0;
  for (int t = 0; t < ${MAXK}; t++) {
    if (bh == 0 && p.y - t >= 0 && byteAt(texelFetch(uMap, p - ivec2(0, t), 0).r) > t) bh = t + 1;
    if (bv == 0 && p.x - t >= 0 && byteAt(texelFetch(uMap, p - ivec2(t, 0), 0).g) > t) bv = t + 1;
  }
  o = vec4(here.r, here.g, float(bh) / 255.0, float(bv) / 255.0);
}`;
  // ④ 화면 크기로: 선을 지운 바탕의 면적 평균 + 같은 굵기로 다시 그린 선
  const FS_OUT = HEAD + `
uniform ivec2 uO;
float lumF(vec3 c) { return dot(c, vec3(0.3, 0.59, 0.11)); }
vec3 baseAt(ivec2 p) {
  vec4 m = texelFetch(uMap, p, 0); int bh = byteAt(m.b), bv = byteAt(m.a);
  if (bh > 0) p.y -= bh; else if (bv > 0) p.x -= bv;
  return texelFetch(uSrc, clamp(p, ivec2(0), uS - 1), 0).rgb;
}
void main() {
  int X = int(gl_FragCoord.x), Y = uO.y - 1 - int(gl_FragCoord.y);
  vec2 f = vec2(uO) / vec2(uS);
  vec2 a0 = vec2(X, Y) / f, a1 = vec2(X + 1, Y + 1) / f;
  vec3 sum = vec3(0.0); float ws = 0.0;
  for (int sy = int(floor(a0.y)); sy < min(uS.y, int(ceil(a1.y))); sy++) {
    float wy = min(a1.y, float(sy + 1)) - max(a0.y, float(sy));
    for (int sx = int(floor(a0.x)); sx < min(uS.x, int(ceil(a1.x))); sx++) {
      float w = wy * (min(a1.x, float(sx + 1)) - max(a0.x, float(sx)));
      sum += baseAt(ivec2(sx, sy)) * w; ws += w;
    }
  }
  vec3 col = sum / max(ws, 1e-6);
  vec3 line = vec3(0.0); float best = -1.0;
  // 가로 선
  for (int sy = max(0, int(floor((float(Y) - 3.0 * f.y - 2.0) / f.y)) - 3); sy <= min(uS.y - 1, int(ceil((float(Y) + 3.0 * f.y + 2.0) / f.y))); sy++) {
    for (int sx = max(0, int(floor(float(X) / f.x)) - 1); sx <= min(uS.x - 1, int(ceil(float(X + 1) / f.x))); sx++) {
      int k = byteAt(texelFetch(uMap, ivec2(sx, sy), 0).r); if (k == 0) continue;
      int x0 = int(floor(float(sx) * f.x)), x1 = max(x0 + 1, int(floor(float(sx + 1) * f.x)));
      if (X < x0 || X >= x1) continue;
      float n = max(1.0, floor(float(k) * f.y + 0.5));
      int y0 = int(floor((float(sy) + float(k) * 0.5) * f.y - n * 0.5 + 0.5));
      if (Y < y0 || Y >= y0 + int(n)) continue;
      for (int t = 0; t < k; t++) { vec3 c = texelFetch(uSrc, ivec2(sx, sy + t), 0).rgb; float L = lumF(c); if (L > best) { best = L; line = c; } }
    }
  }
  // 세로 선
  for (int sx = max(0, int(floor((float(X) - 3.0 * f.x - 2.0) / f.x)) - 3); sx <= min(uS.x - 1, int(ceil((float(X) + 3.0 * f.x + 2.0) / f.x))); sx++) {
    for (int sy = max(0, int(floor(float(Y) / f.y)) - 1); sy <= min(uS.y - 1, int(ceil(float(Y + 1) / f.y))); sy++) {
      int k = byteAt(texelFetch(uMap, ivec2(sx, sy), 0).g); if (k == 0) continue;
      int y0 = int(floor(float(sy) * f.y)), y1 = max(y0 + 1, int(floor(float(sy + 1) * f.y)));
      if (Y < y0 || Y >= y1) continue;
      float n = max(1.0, floor(float(k) * f.x + 0.5));
      int x0 = int(floor((float(sx) + float(k) * 0.5) * f.x - n * 0.5 + 0.5));
      if (X < x0 || X >= x0 + int(n)) continue;
      for (int t = 0; t < k; t++) { vec3 c = texelFetch(uSrc, ivec2(sx + t, sy), 0).rgb; float L = lumF(c); if (L > best) { best = L; line = c; } }
    }
  }
  if (best > lumF(col)) col = mix(col, line, f.x >= 1.0 ? 1.0 : ${K});
  o = vec4(col, 1.0);
}`;

  const stats = { frames: 0, errors: 0, ms: 0 };
  const items = new Set();
  let G = null, broken = false;

  // 영상 여러 개가 WebGL 하나를 함께 씀(브라우저의 컨텍스트 수 제한) — 결과를 각 영상의 2D 캔버스로 옮김
  function initGL() {
    if (G || broken) return G;
    const cv = document.createElement('canvas');
    const gl = cv.getContext('webgl2', { alpha: false, antialias: false, depth: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
    if (!gl) { broken = true; return null; }
    try {
      const shader = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
      const vs = shader(gl.VERTEX_SHADER, VS);
      const program = (fs) => {
        const p = gl.createProgram(); gl.attachShader(p, vs); gl.attachShader(p, shader(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p);
        if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
        return { p, src: gl.getUniformLocation(p, 'uSrc'), map: gl.getUniformLocation(p, 'uMap'), s: gl.getUniformLocation(p, 'uS'), o: gl.getUniformLocation(p, 'uO') };
      };
      const tex = () => {
        const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
        [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v));
        return t;
      };
      G = { cv, gl, band: program(FS_BAND), run: program(FS_RUN), member: program(FS_MEMBER), out: program(FS_OUT), src: tex(), maps: [tex(), tex(), tex()], fb: gl.createFramebuffer(), size: '' };
      cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); G = null; items.forEach(restore); });
    } catch (e) { broken = true; if (window.console) console.warn('[video-linekeep]', e); }
    return G;
  }

  function render(video, w, h) {
    const g = initGL(); if (!g) return null;
    const { gl } = g;
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, g.src);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, video);
    return passes(g, video.videoWidth, video.videoHeight, w, h);
  }
  // 직접 추가(2026-12-09): 그래픽 준비(셰이더 만들기·첫 그리기)를 미리, 한가할 때 4×4 빈 그림으로 한 번 — 전에는 첫 영상 장면으로 넘어가는 순간
  //   한 프레임에 40ms 안팎이 걸려 넘김 효과가 끊겼음
  let warmAsked = false;
  function warm() {
    if (warmAsked || broken) return; warmAsked = true;
    const go = () => {
      if (document.documentElement.classList.contains('pf-motion')) { setTimeout(go, 300); return; }   // 슬라이드 애니메이션 중이면 끝난 뒤
      const g = initGL(); if (!g) return;
      try { const { gl } = g; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, g.src); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 4, 4, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); passes(g, 4, 4, 2, 2); } catch (e) { /* 실제로 그릴 때 다시 */ }
    };
    (window.requestIdleCallback || ((f) => setTimeout(f, 500)))(go, { timeout: 3000 });
  }
  function passes(g, W, H, w, h) {
    const { gl } = g;
    if (g.size !== `${W}x${H}`) {
      g.maps.forEach((t) => { gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, W, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); });
      g.size = `${W}x${H}`;
    }
    const pass = (prog, mapTex, target, vw, vh) => {
      gl.useProgram(prog.p);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, mapTex);   // 그리는 대상 텍스처는 묶어 두지 않음
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, g.src);
      gl.uniform1i(prog.src, 0); gl.uniform1i(prog.map, 1); gl.uniform2i(prog.s, W, H);
      if (prog.o) gl.uniform2i(prog.o, vw, vh);
      gl.bindFramebuffer(gl.FRAMEBUFFER, target ? g.fb : null);
      if (target) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, target, 0);
      gl.viewport(0, 0, vw, vh); gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    if (g.cv.width !== w) g.cv.width = w;
    if (g.cv.height !== h) g.cv.height = h;
    pass(g.band, null, g.maps[0], W, H);
    pass(g.run, g.maps[0], g.maps[1], W, H);
    pass(g.member, g.maps[1], g.maps[2], W, H);
    pass(g.out, g.maps[2], null, w, h);
    return g.cv;
  }

  function restore(it) {
    it.canvas.style.display = 'none';
    it.video.style.opacity = '';
    it.key = '';
  }

  // 영상이 실제로 그려지는 상자(칸 안 좌표, CSS px)와 화면 픽셀 크기
  function target(it) {
    const { box, video } = it;
    if (box.hidden || !video.videoWidth || video.readyState < 2) return null;
    if (box.closest('[data-pf-linekeep="off"], .pf-ov-thumb, [class*="lightbox"]')) return null;
    const r = box.getBoundingClientRect();
    const cw = parseFloat(box.style.width) || box.clientWidth, ch = parseFloat(box.style.height) || box.clientHeight;
    if (!r.width || !r.height || !cw || !ch || r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) return null;
    const nr = video.videoWidth / video.videoHeight, br = cw / ch;
    let x = 0, y = 0, dw = cw, dh = ch;
    if (Math.abs(nr - br) / nr > 0.01) {
      const fit = video.style.objectFit || getComputedStyle(video).objectFit;
      if (fit !== 'contain' && fit !== 'scale-down') return null;         // 잘라 보이는 영상은 건너뜀
      if (br > nr) { dw = ch * nr; x = (cw - dw) / 2; } else { dh = cw / nr; y = (ch - dh) / 2; }
    }
    const dpr = window.devicePixelRatio || 1;
    const w = Math.round(dw * (r.width / cw) * dpr), h = Math.round(dh * (r.height / ch) * dpr);
    if (w < 2 || h < 2 || Math.abs(w / video.videoWidth - 1) < SAME_SCALE) return null;
    return { x, y, dw, dh, w, h };
  }

  function draw(it, force) {
    const t = target(it);
    if (!t) { restore(it); return; }
    const key = `${t.w}x${t.h}|${it.video.currentTime}`;
    if (!force && key === it.key) return;
    const t0 = performance.now();
    try {
      const out = render(it.video, t.w, t.h);
      if (!out) { restore(it); return; }
      const c = it.canvas;
      if (c.width !== t.w) c.width = t.w;
      if (c.height !== t.h) c.height = t.h;
      it.ctx.drawImage(out, 0, 0);
      Object.assign(c.style, { display: 'block', left: `${t.x}px`, top: `${t.y}px`, width: `${t.dw}px`, height: `${t.dh}px` });
      it.video.style.opacity = '0';
      it.key = key; stats.frames++; stats.ms += performance.now() - t0;
    } catch (e) { stats.errors++; it.dead = true; restore(it); if (window.console) console.warn('[video-linekeep]', e); }
  }

  // 새 프레임·크기 변화가 있을 때만 그림(key가 같으면 건너뜀)
  let raf = 0;
  // 직접 추가(2026-12-09): 슬라이드의 보기 전환·확대/축소 애니메이션 동안(html.pf-motion, deck-kit.js)은 새로 그리지 않음 — 처음 그릴 때 한 프레임 40ms 안팎으로
  //   애니메이션이 끊겼음. 그동안은 마지막으로 그린 그림(또는 원래 영상)이 칸 크기대로 보이고, 끝나면 다음 프레임부터 다시 그림
  const moving = () => document.documentElement.classList.contains('pf-motion');
  function tick() {
    raf = 0;
    if (moving()) { raf = requestAnimationFrame(tick); return; }
    items.forEach((it) => {
      if (!it.box.isConnected) { items.delete(it); return; }
      if (!it.dead) draw(it);
    });
    if (items.size) raf = requestAnimationFrame(tick);
  }

  function attach(box) {
    if (box.dataset.pfVlk) return;
    const video = box.querySelector('video'); if (!video) return;
    box.dataset.pfVlk = '1';
    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true'); canvas.dataset.pfLkVideo = '';
    canvas.style.cssText = 'position:absolute;display:none;pointer-events:none;image-rendering:pixelated';
    video.after(canvas);                                               // 일시정지 버튼보다 아래
    const ctx = canvas.getContext('2d', { alpha: false });
    items.add({ box, video, canvas, ctx, key: '', dead: false });
    if (!raf) raf = requestAnimationFrame(tick);
    warm();
  }

  const scan = (n) => {
    if (n.nodeType !== 1) return;
    if (n.classList.contains('pf-vid')) attach(n); else n.querySelectorAll('.pf-vid').forEach(attach);
  };
  const start = () => {
    new MutationObserver((ms) => ms.forEach((m) => m.addedNodes.forEach(scan))).observe(document.body, { childList: true, subtree: true });
    scan(document.body);
  };
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start, { once: true });

  window.PFVideoLineKeep = {
    report() {
      return { videos: items.size, applied: [...items].filter((i) => i.canvas.style.display === 'block').length, frames: stats.frames, errors: stats.errors, avgMs: stats.frames ? +(stats.ms / stats.frames).toFixed(2) : 0, webgl2: !broken };
    },
    // 시험용: 지금 프레임을 다시 그리고 그래픽 카드가 끝날 때까지 걸린 시간(ms)
    bench() {
      const it = [...items].find((i) => i.canvas.style.display === 'block'); if (!it || !G) return null;
      const px = new Uint8Array(4), t0 = performance.now();
      for (let i = 0; i < 10; i++) { draw(it, true); G.gl.readPixels(0, 0, 1, 1, G.gl.RGBA, G.gl.UNSIGNED_BYTE, px); }
      return { ms: +((performance.now() - t0) / 10).toFixed(2), size: [it.canvas.width, it.canvas.height], source: [it.video.videoWidth, it.video.videoHeight] };
    },
  };
})();
