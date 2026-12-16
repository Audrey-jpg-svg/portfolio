/* =========================================================
   HEO GYEONGMI portfolio, v1 skeleton (flow chart only)
   주요 값은 아래 CONFIG, DOMAINS, WORKS에서 수정
   ========================================================= */

const CONFIG = {
  hitsToBreak: 5,        // 피냐타가 깨지는 클릭 수
  dropRadius: 170,       // 가운데 문구에서 이 거리 안에 놓으면 열림
  driftSpeed: 0.25,      // 떠다니는 속도
  repel: 0,             // 마우스를 피하지 않음 (0 = 끔)
  size: { main: 116, sub: 84, archive: 70 },
  storageKey: 'pinataBroken',
  pieceFlight: 750,       // 부스러기가 자리까지 날아가는 시간 (ms)
  pieceSize: 26,          // 홈 동그라미가 될 부스러기 크기 (px)
  growTime: 1600,         // 내려앉은 뒤 원래 크기까지 커지는 시간 (ms)
  pieceStart: 8,          // 터지는 순간 조각 크기 (px)
  cvUrl: '',              // 이력서 PDF 경로 (예: 'cv.pdf'). 비어 있으면 Coming soon
  safariReloadSync: false, // Safari 탭 막대 색 맞추려고 색 바꿀 때 자동 새로고침 (지금은 끔)
  badgeTurnPx: 1600,     // 홈 버튼: 이만큼 스크롤하면 한 바퀴 (작을수록 빨리 돎)
};

// 피냐타 조각 → 홈 동그라미까지 하나로 이어지는 크기 곡선
// t: 조각이 날아가기 시작한 뒤 지난 시간(ms). 처음과 끝은 천천히, 가운데는 부드럽게 커짐
function growPx(t, full) {
  const T = CONFIG.pieceFlight + CONFIG.growTime, x = Math.min(1, Math.max(0, t / T));
  const e = 0.5 - 0.5 * Math.cos(Math.PI * x);
  return CONFIG.pieceStart + (full - CONFIG.pieceStart) * e;
}

// 컬러 모드 5개 (기본: pink). 셔플하면 다른 모드로 바뀜
const THEMES = {
  pink:   { name: 'Pink journal',  paper: '#FFD4E7', stone: '#2C5E60', ink: '#2C5E60', body: '#2C5E60', point: '#E0457E', pointText: '#FFFFFF', onPanel: '#FFD4E7' },
  salmon: { name: 'Salmon olive',  paper: '#F7A58F', stone: '#5E7A22', ink: '#4A1F3D', body: '#4A1F3D', point: '#4A1F3D', pointText: '#F7A58F', onPanel: '#F7A58F', pack: ['#A1F0EA', '#FFD4E7', '#F6ECB2', '#7563D8', '#E0457E'] }, // pack: About 토끼 무리 색 (민트, 핑크, 버터, 보라, 진분홍: 다른 테마의 밝은 키 컬러)
  butter: { name: 'Butter garden', paper: '#1F6B2A', stone: '#F6ECB2', ink: '#F6ECB2', body: '#F6ECB2', point: '#E6391C', pointText: '#FFFFFF', onPanel: '#1F6B2A' }, // 초록 바탕, 버터 글자, 패널도 버터 (홈에서 보이는 색만 사용)
  motto:  { name: 'Motto purple',  paper: '#7563D8', stone: '#FBD3E4', ink: '#F4D0B5', body: '#F6E4D6', point: '#7563D8', pointText: '#3B2A7A', onPanel: '#7563D8' }, // 글자: 연어색에 베이지를 섞어 눈부심 줄임
  mint:   { name: 'Mint choco',    paper: '#A1F0EA', stone: '#F1E8D6', ink: '#4B2B26', body: '#4B2B26', point: '#4B2B26', pointText: '#F1E8D6', onPanel: '#4B2B26', pack: ['#4B2B26', '#E0457E', '#7563D8', '#F7A58F', '#F7CE6E'] }, // pack: 초코, 진분홍, 보라, 살몬, 노랑(Product 색) (핑크 테마 토끼와 겹치지 않게)
};
const DEFAULT_THEME = 'pink';

// 컬러 칩: 해당 모드 조각만 그 모드 바탕색, 나머지는 글자색
function drawChip(key) {
  const chip = document.getElementById('shuffleBtn');
  if (!chip) return;
  const keys = Object.keys(THEMES), step = 100 / keys.length;
  const th = THEMES[document.documentElement.dataset.theme || DEFAULT_THEME];
  // 나머지 조각은 지금 글자색. 다만 칩 뒤가 글자색과 비슷한 판(About 오른쪽 패널 등)이면 바탕색으로 바꿔 안 묻히게
  const ink = chipColor(chip, th);
  // 지금 모드 자리 조각은 비워서(빼서) 동그라미에서 한 조각이 잘린 모양, 나머지는 글자색
  const stops = keys.map((k, i) => `${k === key ? 'transparent' : ink} ${i * step}% ${(i + 1) * step}%`);
  chip.style.setProperty("--chip", `conic-gradient(${stops.join(', ')})`);
}
// 칩 색: 기본은 글자색. About 페이지(넓은 화면)에서는 칩이 오른쪽 패널(stone) 위에 있으므로,
// 글자색이 패널에 묻히는 모드(핑크, 보라, 그린)는 바탕(paper)색으로 칠함 (규칙이라 새로고침 없이 바로 적용)
function chipColor(chip, th) {
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const lum = (c) => { const f = (v) => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); };
  const contrast = (a, b) => { const x = lum(hex(a)), y = lum(hex(b)); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  const onPanel = document.body.dataset.page === 'about' && innerWidth > 760;
  if (onPanel && contrast(th.ink, th.stone) < 1.8) return th.paper;
  return th.ink;
}
function refreshChip() { drawChip(document.documentElement.dataset.theme || DEFAULT_THEME); }
addEventListener('hashchange', () => setTimeout(refreshChip, 0)); // route가 페이지를 바꾼 직후 다시 칠함
addEventListener('load', () => setTimeout(refreshChip, 60));
addEventListener('resize', () => { clearTimeout(refreshChip.t); refreshChip.t = setTimeout(refreshChip, 120); });
// 색 조각이 시계 방향으로 한 칸씩 옮겨가며 새 모드 자리에 멈춤
function moveChip(fromKey, toKey) {
  const keys = Object.keys(THEMES);
  let i = keys.indexOf(fromKey);
  const end = keys.indexOf(toKey);
  drawChip(fromKey);
  const timer = setInterval(() => {
    i = (i + 1) % keys.length;
    drawChip(keys[i]);
    if (i === end) clearInterval(timer);
  }, 90);
}

const Theme = {
  current: DEFAULT_THEME,
  init() {
    let saved = null;
    try { saved = localStorage.getItem('colorTheme'); } catch (e) {}
    this.apply(THEMES[saved] ? saved : DEFAULT_THEME);
  },
  apply(key) {
    const t = THEMES[key], s = document.documentElement.style;
    s.setProperty('--paper', t.paper); s.setProperty('--stone', t.stone);
    s.setProperty('--ink', t.ink); s.setProperty('--body', t.body);
    s.setProperty('--point', t.point); s.setProperty('--point-text', t.pointText);
    s.setProperty('--on-panel', t.onPanel);
    document.documentElement.dataset.theme = key;
    if (typeof Pack !== 'undefined' && Pack.zone) setTimeout(() => Pack.recolor(), 450); // 바탕 색이 바뀐 뒤 토끼 색 다시 고름
    // 브라우저 위쪽(Safari 탭 막대) 색도 새로고침 없이 같이 바뀌게
    const meta = document.getElementById('themeColor');
    if (meta) meta.setAttribute('content', t.paper);
    // 컬러 칩: 지금 모드 조각만 진하게, 나머지는 흐리게 (칩 바닥은 글자색이라 지금 조각이 바탕에 묻히지 않음)
    drawChip(key);
    this.current = key;
    try { localStorage.setItem('colorTheme', key); } catch (e) {}
    if (typeof Badge !== 'undefined') Badge.tone(); // 컬러 모드가 바뀌는 순간 토끼 색도 같이 고름
    if (typeof Roamer !== 'undefined') Roamer.tone();
  },
  // 컬러 칩 조각 순서대로 다음 모드로 (마지막 다음은 처음으로)
  shuffle() {
    const keys = Object.keys(THEMES);
    this.apply(keys[(keys.indexOf(this.current) + 1) % keys.length]);
    return this.current;
  },
};

// Safari(맥)는 탭 막대 색을 페이지를 불러올 때만 읽어서,
// 색을 바꾼 뒤 위치를 기억해 두고 살짝 새로고침해 위쪽까지 같은 색으로 맞춤
const IS_SAFARI = /Safari/.test(navigator.userAgent) && !/Chrome|Chromium|CriOS|Edg|OPR|Firefox/.test(navigator.userAgent);
function syncBrowserBar(opts = {}) {
  if (!CONFIG.safariReloadSync || !IS_SAFARI) return false; // 자동 새로고침 꺼 둠 (CONFIG에서 켤 수 있음)
  try {
    sessionStorage.setItem('restoreScroll', String(scrollY));
    if (opts.burst) sessionStorage.setItem('burstOnLoad', '1');
  } catch (e) {}
  setTimeout(() => location.reload(), opts.delay ?? 450); // 색이 바뀌는 0.4초를 보여준 뒤
  return true;
}

// 영역별 대표색 (임시)
const DOMAINS = {
  BX:          { label: 'BX',          color: '#E8348A' },
  UXUI:        { label: 'UX/UI',       color: '#6B8EF7' },
  Product:     { label: 'Product',     color: '#F7CE6E' },
  Graphic:     { label: 'Graphic',     color: '#C8F56E' },
  Interactive: { label: 'Interactive', color: '#C266F0' },
};

// domains: [안쪽(주), 테두리, 가운데 점]
const WORKS = [
  { id: 'jongno',   title: 'Jongno-gu BI Merch',          domains: ['BX', 'Product', 'Graphic'],        tier: 'main' },
  { id: 'tinyworld',title: 'Tiny World',                 domains: ['Interactive', 'UXUI', 'Graphic'],   tier: 'main' },
  { id: 'sweeten',  title: 'JELLY-O! sweeten your desk', domains: ['Product', 'BX'],                    tier: 'main' },
  { id: 'towercat', title: 'Tower Cat',                  domains: ['Product', 'Interactive'],           tier: 'main' },
  { id: 'ihatesweets', title: 'I hate sweets!',          domains: ['Interactive', 'Graphic'],           tier: 'sub' },
  { id: 'memes',    title: 'I LOVE MEMEs!',              domains: ['Graphic'],                          tier: 'sub' },
  // { id: 'wildwild', title: 'Client work',              domains: ['Graphic', 'BX'],                    tier: 'sub' }, // 잠시 뺌 (다시 넣으려면 주석 해제)
];

// Playground 실험: 누르면 사이트 안 창에서 바로 실행 (파일은 playground 폴더)
const ARCHIVE = [
  { name: 'network map', file: 'network-map.html' },
  { name: 'halftone maker', file: 'halftone-maker.html' },
];

/* ---------- 공통 유틸 ---------- */
const $ = (s) => document.querySelector(s);
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
};
// 피냐타 깬 기록은 이 탭에서만 기억 (창을 닫고 다시 오면 피냐타가 다시 뜸)
const tabStore = {
  get(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} },
};

// 영역 수에 따라 동그라미 만들기 (1개: 채움, 2개: +테두리, 3개: +가운데 점)
function makeCircle(work, size) {
  const [main, ring, dot] = work.domains.map((d) => DOMAINS[d].color);
  const el = document.createElement('div');
  el.className = 'bubble';
  el.style.width = el.style.height = size + 'px';
  el.style.background = ring || main;
  const core = document.createElement('div');
  core.className = 'core';
  const coreSize = ring ? size * 0.78 : size;
  core.style.width = core.style.height = coreSize + 'px';
  core.style.background = main;
  if (dot) {
    const d = document.createElement('div');
    d.className = 'dot';
    d.style.width = d.style.height = size * 0.22 + 'px';
    d.style.background = dot;
    core.appendChild(d);
  }
  el.appendChild(core);
  return el;
}

function chip(key, onClick) {
  const b = document.createElement('button');
  b.className = 'chip';
  if (key === 'all') b.textContent = 'All';
  else b.innerHTML = `<i style="background:${DOMAINS[key].color}"></i>${DOMAINS[key].label}`;
  b.dataset.key = key;
  b.addEventListener('click', () => onClick(key));
  return b;
}

/* ---------- 라우팅 ---------- */
const pages = ['home', 'work', 'project', 'playground', 'about'];
let currentPage = null, cameFrom = null; // 프로젝트에 들어오기 전 페이지 (뒤로 가기용)
function route() {
  const hash = location.hash.slice(1) || 'home';
  const [name, param] = hash.split('/');
  const target = pages.includes(name) ? name : 'home';
  if (target === 'project' && currentPage !== 'project') cameFrom = currentPage;
  // 홈 -> Work: 떠다니던 동그라미 자리를 기억해 두었다가 Work 한 줄로 날아가 정렬되게
  const prevPage = currentPage;
  if ((prevPage === 'home' || prevPage === null) && target !== 'home' && typeof Badge !== 'undefined') { Badge.snapUntil = performance.now() + (prevPage === null ? 1500 : 400); const bd = document.getElementById('homeBadge'); if (bd) { bd.getAnimations().forEach((a) => a.cancel()); bd.style.transition = 'none'; } } // 메인에서 헤더 있는 페이지로: 토끼는 헤더 자리에 그대로 (모션 없음). 새로고침해서 바로 헤더 있는 페이지로 열릴 때(prevPage null)도 똑같이: 커졌다 줄어드는 모션 없음
  const flyFrom = currentPage === 'home' && target === 'work' && !param && Home.running
    ? Home.bubbles.map((b) => ({ id: b.w.id, r: b.el.getBoundingClientRect() })) : null;
  currentPage = target;
  pages.forEach((p) => ($('#page-' + p).hidden = p !== target));
  document.querySelectorAll('[data-nav]').forEach((a) => a.classList.toggle('active', a.dataset.nav === target || (target === 'project' && a.dataset.nav === 'work')));
  if (target === 'home') { Home.start(); if (currentPage !== prevPage && DropText) DropText.play(); } else Home.stop();
  if (target === 'work') { if (param) Work.filter = 'all'; Work.render(); } // 홈에서 끌어온 작업이 목록에 꼭 보이게
  if (target === 'project') Project.render(param);
  document.body.classList.toggle('on-home', target === 'home');
  document.body.dataset.page = target;
  window.scrollTo(0, 0);
  // 홈에서 드래그해 들어오면 Work 목록의 그 작업 위치로 바로 이동
  if (target === 'work' && param) {
    const row = document.getElementById('work-' + param);
    if (row) row.scrollIntoView({ block: 'start' });
  }
  if (flyFrom) Work.flyIn(flyFrom);
  else if (target === 'work' && !param) Work.popIn(); // 다른 페이지에서 올 때: 정렬된 자리에서 차례로 통통
  Badge.quietUntil = performance.now() + 600;
  Badge.update();
  Badge.free = false;
  if (target === 'playground' && typeof Desk !== 'undefined' && Desk.el) requestAnimationFrame(() => Desk.layout()); // 바탕화면 아이콘 자리 잡기
  if (target === 'playground' && typeof PG !== 'undefined' && PG.stage) PG.enter(); // 들어올 때마다 멀리서 시작
  // 실험실을 떠나면 꽉 찬 화면(줌, 전체화면) 상태를 풀어 둠: 남아 있으면 다른 페이지에서 헤더가 숨겨짐 (피냐타 다시 하기 → 메인 등)
  if (prevPage === 'playground' && target !== 'playground' && typeof PG !== 'undefined' && PG.stage) {
    PG.cur = PG.target = 0; PG.render(); PG.stage.classList.remove('maxed');
    document.body.classList.remove('pg-zoomed'); document.body.style.removeProperty('--pg-p');
  }
  if (target === 'playground' && typeof Roamer !== 'undefined') requestAnimationFrame(() => Roamer.enter()); // 실험실 토끼는 들어올 때마다 오른쪽 위에서 시작
  setTimeout(() => Badge.settle(), 40); // 페이지가 바뀌면 토끼 제자리(홈은 문구 위)로, 색도 다시 고름
}
window.addEventListener('hashchange', route);

/* ---------- 1. HOME: 떠다니는 동그라미 ---------- */
const Home = {
  bubbles: [], running: false, filter: null, mouse: { x: -999, y: -999 }, burst: false,

  init() {
    const stage = $('#stage');
    WORKS.forEach((w) => {
      const size = CONFIG.size[w.tier];
      const el = makeCircle(w, size);
      if (w.tier === 'archive') el.classList.add('archive');
      const label = document.createElement('span');
      label.className = 'label';
      label.textContent = w.title;
      el.appendChild(label);
      stage.appendChild(el);
      const b = { w, el, base: size, size, x: 0, y: 0, vx: 0, vy: 0, drag: false };
      this.bubbles.push(b);
      this.bindDrag(b);
    });
    stage.addEventListener('pointermove', (e) => { const r = stage.getBoundingClientRect(); this.mouse = { x: e.clientX - r.left, y: e.clientY - r.top }; });
    stage.addEventListener('pointerleave', () => (this.mouse = { x: -999, y: -999 }));

    const legend = $('#homeLegend');
    Object.keys(DOMAINS).forEach((k) => legend.appendChild(chip(k, (key) => this.setFilter(key))));
  },

  // 'drop something interesting here' 글자 자리 (화면 좌표, 여유 포함). 홈이 숨겨져 있으면 글자 크기로 어림
  textZone(r) {
    const t = $('#dropText').getBoundingClientRect();
    const up = 70; // 문구 위에 앉은 토끼 자리까지 비워 둠
    if (t.width > 10) return { x0: t.left - 24, x1: t.right + 24, y0: t.top - 20 - up, y1: t.bottom + 20 };
    const fs = Math.max(13, Math.min(23, innerWidth * 0.02)), w = fs * 0.78 * 31, h = fs * 1.3 + up;
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2 - innerHeight * 0.03;
    return { x0: cx - w / 2 - 24, x1: cx + w / 2 + 24, y0: cy - h / 2 - 20, y1: cy + h / 2 + 20 };
  },
  // 동그라미가 올라갈 수 있는 맨 위 (stage 기준): 헤더 아래 + 여유
  topLimit(sr) {
    const nb = $('.nav').getBoundingClientRect().bottom;
    return Math.max(0, nb - sr.top + 8);
  },
  // 동그라미(중심 x, y, 반지름)가 글자 자리와 겹치는지
  hitsText(z, x, y, rad) {
    const nx = Math.max(z.x0, Math.min(x, z.x1)), ny = Math.max(z.y0, Math.min(y, z.y1));
    return Math.hypot(x - nx, y - ny) < rad;
  },
  scatter() {
    const sr = $('#stage').getBoundingClientRect(), { width, height } = sr;
    const z = this.textZone(sr);
    this.bubbles.forEach((b) => {
      for (let t = 0; t < 200; t++) { // 처음 자리가 글자와 겹치지 않게
        b.x = Math.random() * (width - b.size);
        const top = this.topLimit(sr);
        b.y = top + Math.random() * (height - b.size - 60 - top);
        if (!this.hitsText(z, sr.left + b.x + b.size / 2, sr.top + b.y + b.size / 2, b.size / 2)) break;
      }
      const a = Math.random() * Math.PI * 2;
      b.vx = Math.cos(a) * CONFIG.driftSpeed;
      b.vy = Math.sin(a) * CONFIG.driftSpeed;
    });
  },

  // 피냐타가 깨진 직후: 가운데에서 튀어나오게
  // 피냐타가 깨진 자리(화면 좌표)에서 동그라미가 튀어나오게. 없으면 가운데
  burstFromCenter(origin) {
    const r = $('#stage').getBoundingClientRect();
    const ox = origin ? origin.x - r.left : r.width / 2;
    const oy = origin ? origin.y - r.top : r.height / 2;
    this.bubbles.forEach((b, i) => {
      b.x = ox - b.size / 2; b.y = oy - b.size / 2;
      const a = Math.random() * Math.PI * 2, s = 9 + Math.random() * 7;
      b.vx = Math.cos(a) * s; b.vy = Math.sin(a) * s;
      // 부스러기만 한 크기에서 시작해 퍼져 나가며 천천히 원래 크기까지 커지기 (tick에서 처리)
      b.grow = { start: performance.now() + i * 30, from: 0.15, dur: 1600 + Math.random() * 400 };
    });
  },

  // 피냐타 부스러기 중 작업별 조각이 내려앉은 자리에서, 같은 크기로 이어받아 커지기
  planTargets() {
    // 다 커졌을 때의 실제 크기로 서로 겹치지 않는 자리를 미리 골라 둠 (나중에 밀려나지 않게)
    // 홈이 아직 숨겨져 있으면(다른 페이지에서 다시 깨기) 크기가 0이므로, 창 크기로 홈 영역을 계산
    let r = $('#stage').getBoundingClientRect();
    if (r.width < 10 || r.height < 10) {
      const navH = $('.nav').getBoundingClientRect().height || 56;
      r = { left: 0, top: navH, width: innerWidth, height: innerHeight - navH };
    }
    const k = Math.max(0.5, Math.min(1, Math.min(r.width, r.height) / 760));
    const top = Math.max(r.top, ($('.nav').getBoundingClientRect().bottom || 56) + 8); // 헤더 아래부터
    const pts = [];
    const z = this.textZone(r);
    WORKS.forEach((w) => {
      const rad = (CONFIG.size[w.tier] * k) / 2;
      let best = null, bestGap = -Infinity;
      for (let t = 0; t < 300; t++) {
        const p = { x: r.left + rad + 10 + Math.random() * (r.width - 2 * rad - 20),
                    y: top + rad + 10 + Math.random() * (r.top + r.height - top - 2 * rad - 80), rad };
        if (this.hitsText(z, p.x, p.y, rad)) continue; // 글자 자리는 피함
        const gap = Math.min(Infinity, ...pts.map((q) => Math.hypot(q.x - p.x, q.y - p.y) - q.rad - p.rad));
        if (gap > bestGap) { best = p; bestGap = gap; }
        if (gap > 24) break; // 충분히 떨어진 자리
      }
      pts.push(best || { x: r.left + rad + 10, y: r.top + rad + 10, rad });
    });
    return pts;
  },
  burstFromPieces(targets) {
    const r = $('#stage').getBoundingClientRect();
    const wait = Math.max(0, (targets.arrive || performance.now()) - performance.now());
    this.bubbles.forEach((b, i) => {
      const t = targets[i];
      b.x = t.x - r.left - b.size / 2; b.y = t.y - r.top - b.size / 2;
      b.vx = 0; b.vy = 0; b.hold = performance.now() + wait + CONFIG.growTime; // 다 커질 때까지 제자리
      // 조각이 날아오는 동안은 숨겨 두고, 도착하는 순간 조각과 같은 크기로 나타나 천천히 원래 크기까지 (tick에서 처리)
      b.grow = { start: performance.now() + wait, curve: true }; // 조각이 내려앉은 크기에서 같은 곡선으로 이어서 커짐
    });
  },

  setFilter(key) {
    this.filter = this.filter === key ? null : key;
    document.querySelectorAll('#homeLegend .chip').forEach((c) => c.classList.toggle('on', c.dataset.key === this.filter));
    this.bubbles.forEach((b) => b.el.classList.toggle('dim', !!this.filter && !b.w.domains.includes(this.filter)));
  },

  bindDrag(b) {
    let sx, sy, moved, lastX, lastY;
    // 마우스를 올리면 그 동그라미는 멈추고 살짝 부풀기 (tick에서 처리)
    b.el.addEventListener('pointerenter', () => { b.hover = true; });
    b.el.addEventListener('pointerleave', () => { b.hover = false; });
    b.el.addEventListener('pointerdown', (e) => {
      try { b.el.setPointerCapture(e.pointerId); } catch (err) {} // 캡처가 실패해도 드래그는 시작되게
      b.drag = true; moved = false; sx = lastX = e.clientX; sy = lastY = e.clientY;
      b.el.classList.add('dragging');
    });
    b.el.addEventListener('pointermove', (e) => {
      if (!b.drag) return;
      const dx = e.clientX - lastX, dy = e.clientY - lastY;
      b.x += dx; b.y += dy; b.vx = dx * 0.3; b.vy = dy * 0.3;
      lastX = e.clientX; lastY = e.clientY;
      if (Math.hypot(e.clientX - sx, e.clientY - sy) > 5) moved = true;
      $('#dropText').classList.toggle('ready', this.nearCenter(b));
    });
    const end = () => {
      if (!b.drag) return;
      b.drag = false; b.el.classList.remove('dragging');
      $('#dropText').classList.remove('ready');
      if (!moved || this.nearCenter(b)) {
        // 돌아왔을 때 가운데 문구를 가리지 않게, 이 동그라미는 바깥으로 튕겨 나가도록
        const a = Math.random() * Math.PI * 2;
        b.vx = Math.cos(a) * 9; b.vy = Math.sin(a) * 9;
        location.hash = 'project/' + b.w.id; // 클릭 또는 가운데에 놓기: 그 작업 상세 페이지로 (뒤로 가기는 Home)
      }
    };
    b.el.addEventListener('pointerup', end);
    b.el.addEventListener('pointercancel', end);
    // 모바일 Safari: 처음 들어왔을 때 손가락으로 끌면 브라우저가 화면 스크롤로 가져가서 드래그가 끊기는 경우가 있음.
    // 터치 이벤트 자체를 막아 두면 스크롤로 넘어가지 않고 끝까지 드래그로 이어짐 (이동은 pointerup에서 처리하므로 click은 필요 없음)
    b.el.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
    b.el.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });
  },

  nearCenter(b) {
    const { width, height } = $('#stage').getBoundingClientRect();
    return Math.hypot(b.x + b.size / 2 - width / 2, b.y + b.size / 2 - height / 2) < CONFIG.dropRadius;
  },

  tick() {
    if (!this.running) return;
    const sr = $('#stage').getBoundingClientRect(), { width, height } = sr;
    // 문구 글자가 실제로 차지하는 사각형 (여백 없이). 가끔만 다시 잼
    if (!this.zoneAt || performance.now() - this.zoneAt > 300) {
      const ws = [...document.querySelectorAll('#dropText .dt-word')].map((w) => w.getBoundingClientRect()).filter((r) => r.width);
      this.zoneCache = ws.length ? { x0: Math.min(...ws.map((r) => r.left)), x1: Math.max(...ws.map((r) => r.right)), y0: Math.min(...ws.map((r) => r.top)), y1: Math.max(...ws.map((r) => r.bottom)) } : null;
      this.zoneAt = performance.now();
    }
    const minY = this.topLimit(sr); // 헤더 아래까지만 올라감
    const t = performance.now() / 1000;
    // 화면이 작으면 동그라미도 작게
    const k = Math.max(0.5, Math.min(1, Math.min(width, height) / 760));
    this.bubbles.forEach((b) => (b.size = b.base * k));
    this.bubbles.forEach((b, i) => {
      if (b.hold && performance.now() >= b.hold) { // 조각이 도착했으면 이제부터 떠다니기
        b.hold = 0; const a = Math.random() * Math.PI * 2;
        b.vx = Math.cos(a) * CONFIG.driftSpeed; b.vy = Math.sin(a) * CONFIG.driftSpeed;
      }
      if (b.hover && !b.drag) { b.vx = 0; b.vy = 0; }
      if (!b.drag && !b.hold && !b.hover) {
        // 마우스 피하기
        const cx = b.x + b.size / 2, cy = b.y + b.size / 2;
        const d = Math.hypot(cx - this.mouse.x, cy - this.mouse.y);
        if (d < CONFIG.repel && d > 0) { b.vx += (cx - this.mouse.x) / d * 0.15; b.vy += (cy - this.mouse.y) / d * 0.15; }
        // 빠르면 천천히 줄이고, 너무 느리면 다시 떠다니게
        const sp = Math.hypot(b.vx, b.vy);
        if (sp > CONFIG.driftSpeed) { const f = sp > 1.2 ? 0.996 : 0.993; b.vx *= f; b.vy *= f; } // 관성: 묵직한 공이라 튕긴 힘이 천천히 줄어듦
        if (sp > 14) { b.vx *= 14 / sp; b.vy *= 14 / sp; }
        else if (sp < CONFIG.driftSpeed * 0.5) { b.vx += (Math.random() - 0.5) * 0.05; b.vy += (Math.random() - 0.5) * 0.05; }
        b.x += b.vx; b.y += b.vy;
        // 벽에 닿으면 튕기기
        const maxY = height - b.size - 60;
        if (b.x < 0) { b.x = 0; b.vx = Math.abs(b.vx); }
        if (b.x > width - b.size) { b.x = width - b.size; b.vx = -Math.abs(b.vx); }
        if (b.y < minY) { b.y = minY; b.vy = Math.abs(b.vy); }
        if (b.y > maxY) { b.y = maxY; b.vy = -Math.abs(b.vy); }
        // 가운데 문구에 실제로 닿으면 동그라미만 튕겨 나감 (문구는 그대로)
        const z = this.zoneCache, rad = b.vr || b.size / 2;
        if (z) {
          const cx = sr.left + b.x + b.size / 2, cy = sr.top + b.y + b.size / 2 + (b.bob || 0);
          const px = Math.max(z.x0, Math.min(cx, z.x1)), py = Math.max(z.y0, Math.min(cy, z.y1));
          let dx = cx - px, dy = cy - py, d = Math.hypot(dx, dy);
          if (d < rad) {
            if (d < .01) { dx = 0; dy = cy < (z.y0 + z.y1) / 2 ? -1 : 1; d = 1; }
            const nx = dx / d, ny = dy / d;
            b.x += nx * (rad - d); b.y += ny * (rad - d);
            const vn = b.vx * nx + b.vy * ny;
            if (vn < 0) { const after = Math.max(-0.9 * vn, 2.8); b.vx += (after - vn) * nx; b.vy += (after - vn) * ny; } // 공끼리 부딪힐 때와 같은 세기로 튕김
          }
        }
      }
    });
    this.separate(width, height, minY);
    this.bubbles.forEach((b, i) => {
      // 둥둥 (멈춘 동그라미는 그 높이에서 그대로 멈춤)
      if (!b.hover && !b.drag) b.bobT = (b.bobT || 0) + 1 / 60;
      const bob = b.drag ? 0 : Math.sin((b.bobT || 0) * 1.2 + i) * 4;
      // 가운데 기준으로 크기를 바꾸므로 그만큼 위치를 보정 (커질 때 중심이 움직이지 않게)
      // 커지는 중이면 g(0~1)를 곱함. 위치는 그대로, 크기만 가운데 기준으로 바뀜
      let g = 1, hidden = false;
      if (b.grow && b.grow.curve) {
        const el = performance.now() - b.grow.start;
        if (el < 0) { hidden = true; g = growPx(CONFIG.pieceFlight, b.size) / b.size; }
        else if (el < CONFIG.growTime) g = growPx(CONFIG.pieceFlight + el, b.size) / b.size;
        else b.grow = null;
      } else if (b.grow) {
        const p = (performance.now() - b.grow.start) / b.grow.dur;
        if (p < 0) { g = b.grow.from; hidden = true; }
        else if (p < 1) { const e = 1 - Math.pow(1 - p, 3); g = b.grow.from + (1 - b.grow.from) * e; }
        else b.grow = null;
      }
      b.el.style.opacity = hidden ? '0' : '';
      // 호버: 살짝 통통 튀며 1.08배로 (스프링), 벗어나면 원래대로
      b.hv = ((b.hv || 0) + ((b.hover && !b.drag ? 1.08 : 1) - (b.hs || 1)) * 0.12) * 0.72;
      b.hs = (b.hs || 1) + b.hv;
      // 그려지는 동그라미의 중심 = 계산상의 중심 (크기가 바뀌어도, 둥둥 떠도 부딪힘 판정과 딱 맞게)
      const s = k * g * b.hs, half = (b.base * s) / 2;
      b.bob = bob; b.vr = half;
      // (동그라미는 가운데 기준으로 커지고 줄어듦: 화면상 중심 = translate + base/2)
      b.el.style.transformOrigin = '50% 50%';
      let sq = '';
      if (b.sq) {
        const t = performance.now() - b.sq.t0;
        if (t > 600) b.sq = null;
        else {
          const q = b.sq.amp * Math.exp(-t / 120) * Math.cos(t / 55); // 눌렸다 → 살짝 늘었다 → 제자리
          sq = ` rotate(${b.sq.a}rad) scale(${1 - q}, ${1 + q * .7}) rotate(${-b.sq.a}rad)`;
        }
      }
      b.el.style.transform = `translate(${b.x + b.size / 2 - b.base / 2}px, ${b.y + b.size / 2 - b.base / 2 + bob}px)${sq} scale(${s})`;
    });
    requestAnimationFrame(() => this.tick());
  },

  // 동그라미는 공: 절대 겹치지 않게 여러 번 풀어 주고, 맞닿는 순간 튕김
  separate(width, height, minY) {
    const bs = this.bubbles;
    const movable = (x) => !x.drag && !x.hover && !x.hold;
    const cy = (x) => x.y + x.size / 2 + (x.bob || 0), cx = (x) => x.x + x.size / 2, r = (x) => x.vr || x.size / 2;
    for (let pass = 0; pass < 6; pass++) {
      let moved = false;
      for (let i = 0; i < bs.length; i++) for (let j = i + 1; j < bs.length; j++) {
        const a = bs[i], b = bs[j];
        const dx = cx(b) - cx(a), dy = cy(b) - cy(a);
        const d = Math.hypot(dx, dy) || 0.01, min = r(a) + r(b);
        if (d >= min) continue;
        const fa = movable(a), fb = movable(b);
        if (!fa && !fb) continue;
        const nx = dx / d, ny = dy / d, over = min - d + .2;
        const wa = fa && fb ? .5 : fa ? 1 : 0, wb = 1 - wa;
        a.x -= nx * over * wa; a.y -= ny * over * wa;
        b.x += nx * over * wb; b.y += ny * over * wb;
        moved = true;
        if (pass === 0) {
          // 축구공처럼: 크기(무게)에 따라 운동량을 주고받음. 큰 공은 덜 밀리고 작은 공은 멀리 튕김
          const vn = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
          if (vn < 0) {
            const e = 0.9, ma = fa ? r(a) * r(a) : Infinity, mb = fb ? r(b) * r(b) : Infinity;
            const after = Math.max(-e * vn, 2.8); // 천천히 떠다니다 부딪혀도 눈에 보이게 통 튕겨 나감
            const jj = (after - vn) / (1 / ma + 1 / mb);
            if (fa) { a.vx -= nx * jj / ma; a.vy -= ny * jj / ma; }
            if (fb) { b.vx += nx * jj / mb; b.vy += ny * jj / mb; }
          }
        }
      }
      // 밀려난 공이 벽 밖으로 나가지 않게
      if (width) bs.forEach((x) => {
        if (!movable(x)) return;
        x.x = Math.max(0, Math.min(x.x, width - x.size));
        x.y = Math.max(minY, Math.min(x.y, height - x.size - 60));
      });
      if (!moved) break;
    }
  },
  // 튕길 때 맞은 방향으로 살짝 납작해졌다가 말랑하게 돌아옴
  squish(b, nx, ny, v) {
    const now = performance.now();
    if (b.sq && now - b.sq.t0 < 90) return;
    b.sq = { a: Math.atan2(ny, nx), amp: Math.min(.16, .06 + v * .05), t0: now };
  },

  start() {
    if (!this.scattered) { this.scatter(); this.scattered = true; } // 홈이 처음 보일 때 배치
    if (this.burst) {
      if (DropText) DropText.play(); // 피냐타가 터질 때도 글자가 같이 톡톡
      if (this.burstTargets) this.burstFromPieces(this.burstTargets); else this.burstFromCenter(this.burstOrigin);
      this.burst = false; this.burstOrigin = null; this.burstTargets = null;
    }
    if (this.running) return;
    this.running = true; this.tick();
  },
  stop() { this.running = false; },
};

/* ---------- 2. WORK: 카테고리 필터 + 프로젝트 리스트 ---------- */
const Work = {
  // 고른 영역들 (여러 개 선택 가능). 비어 있으면 전부
  picked: new Set(),
  set filter(v) { if (v === 'all') this.picked.clear(); },
  init() {
    // 아래 영역 칩 (홈 범례와 같은 모양). 누를 때마다 켜고 끄기, 여러 개 가능
    const f = $('#workFilters');
    ['all', ...Object.keys(DOMAINS)].forEach((k) => f.appendChild(chip(k, (key) => {
      if (key === 'all') this.picked.clear();
      else if (this.picked.has(key)) this.picked.delete(key); else this.picked.add(key);
      this.render();
    })));
    // 가운데 한 줄: 작업마다 동그라미 + 제목. 마우스를 올리면 아래에 한 줄 설명
    const line = $('#workLine');
    WORKS.forEach((w) => {
      const a = document.createElement('a');
      a.className = 'work-dot'; a.href = '#project/' + w.id; a.dataset.work = w.id;
      // 이름 줄바꿈: 종로는 'Jongno-gu / BI Merch' 두 줄, 'JELLY-O!'는 뒤에서 한 번 (둘째 줄은 더 나뉘지 않게)
      const NAME_HTML = { jongno: '<span class="nowrap">Jongno-gu</span><br><span class="nowrap">BI Merch</span>', sweeten: 'JELLY-O!<br><span class="nowrap">sweeten<br class="m-br"> your desk</span>' };
      a.innerHTML = `<span class="work-name">${NAME_HTML[w.id] || w.title}</span>`;
      a.prepend(makeCircle(w, 100));
      // 대표 이미지 = images/work/<id>/cover.webp (상세 이미지에서 골라 만든 것, 미리 불러 둠)
      const cover = WORK_IMAGES[w.id] || WORK_COVERS.has(w.id) ? `images/work/${w.id}/${COVER_FILE[w.id] || 'cover.webp'}?v=${ASSET_V}` : '';
      if (cover) { const pre = new Image(); pre.src = cover; }
      const show = () => {
        $('#workCaption').innerHTML = (DESC[w.id] || '').replace(/<br>/g, ' '); // 호버 설명은 한 줄로
        const pv = $('#workPreview');
        // 대표 이미지가 없어도 자리는 남겨서 설명 줄 높이가 같게
        pv.classList.toggle('logo', w.id in COVER_FILE); // 로고 그림(Tiny World)은 사진보다 작게
        if (cover) { pv.src = cover; pv.alt = w.title; pv.classList.remove('empty'); } else { pv.removeAttribute('src'); pv.alt = ''; pv.classList.add('empty'); }
        // 이미 켜져 있던 상태(옆 동그라미로 바로 옮김)에서도 이미지와 설명이 같은 속도로 새로 떠오르게
        if (+getComputedStyle($('#workHover')).opacity > 0.3) $('#workHover').animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 1000, easing: 'cubic-bezier(.22,1,.36,1)' });
        $('#workHover').classList.add('on'); line.classList.add('hovering'); a.classList.add('hot');
      };
      const hide = () => { $('#workCaption').innerHTML = ''; $('#workHover').classList.remove('on'); line.classList.remove('hovering'); a.classList.remove('hot'); };
      // 넓은 화면: 마우스를 올리면 미리보기, 떼면 숨김
      a.addEventListener('mouseenter', () => { if (!this.tapMode()) show(); }); a.addEventListener('mouseleave', () => { if (!this.tapMode()) hide(); });
      a.addEventListener('focus', () => { if (!this.tapMode()) show(); }); a.addEventListener('blur', () => { if (!this.tapMode()) hide(); });
      // 모바일(좁은 화면, 터치): 처음 누르면 호버 상태(미리보기)만, 같은 동그라미를 한 번 더 누르면 상세로
      a.addEventListener('click', (e) => {
        if (!this.tapMode() || this.armed === w.id) return; // 두 번째 누름 → 링크대로 상세로
        e.preventDefault();
        if (this.armed) document.querySelector(`#workLine .work-dot[data-work="${this.armed}"]`)?.classList.remove('hot');
        this.armed = w.id; show();
        document.body.classList.add('work-peek');
      });
      a.hide = hide;
      line.appendChild(a);
    });
    this.size();
    window.addEventListener('resize', () => this.size());
    // 모바일 미리보기: 대표 이미지(미리보기 칸)를 누르면 그 작업 상세로, 빈 곳을 누르면 닫힘
    $('#workHover').addEventListener('click', () => { if (this.armed) location.hash = '#project/' + this.armed; });
    document.addEventListener('click', (e) => {
      if (!this.armed || e.target.closest('#workLine .work-dot, #workHover')) return;
      this.disarm();
    });
    addEventListener('hashchange', () => this.disarm());
  },
  // 탭 모드: 좁은 화면이거나 마우스 호버가 없는 기기
  tapMode() { return innerWidth <= 760 || matchMedia('(hover: none)').matches; },
  disarm() {
    if (!this.armed) return;
    const a = document.querySelector(`#workLine .work-dot[data-work="${this.armed}"]`);
    this.armed = null; document.body.classList.remove('work-peek');
    if (a && a.hide) a.hide();
  },
  // 동그라미 크기: 한 줄에 다 들어가게 화면 폭에 맞춤 (주요 작업은 크게, 나머지는 작게)
  size() {
    const shown = WORKS.filter((w) => this.shows(w));
    const vw = document.documentElement.clientWidth;
    const mobile = vw < 760;
    const gap = mobile ? 18 : Math.max(22, vw * 0.028);
    const units = shown.reduce((n, w) => n + (w.tier === 'main' ? 1 : 0.68), 0) || 1;
    const extra = (shown.some((w) => w.id === 'sweeten') ? 20 : 0) + (shown.some((w) => w.id === 'jongno') ? 40 : 0); // 줄바꿈 안 하는 긴 이름 줄이 차지하는 여분 폭
    const avail = (mobile ? vw - 48 : vw * 0.88) - gap * (shown.length - 1) - extra;
    // 모바일: 두 줄(위 4개, 아래 3개). 한 칸 폭의 82%쯤이 큰 동그라미 (최대 84px)
    const base = Math.max(44, Math.min(150, mobile ? Math.min(84, ((Math.min(vw, 440) - 64 - 3 * 22) / 4) * 0.95) : avail / units)); // 모바일: 좌우 32px(다른 페이지와 같은 여백), 칸 사이 22px
    $('#workLine').style.setProperty('--gap', gap + 'px');
    $('#workLine').style.setProperty('--max', Math.round(shown.some((w) => w.tier === 'main') ? base : base * 0.68) + 'px');
    document.querySelectorAll('#workLine .work-dot').forEach((a) => {
      const w = WORKS.find((x) => x.id === a.dataset.work);
      const size = Math.round(w.tier === 'main' ? base : base * 0.68);
      a.style.setProperty('--size', size + 'px');
      a.querySelector('.bubble').style.transform = `scale(${size / 100})`;
    });
  },
  // 고른 영역 중 하나라도 속하면 보여 줌
  shows(w) { return !this.picked.size || w.domains.some((d) => this.picked.has(d)); },
  render() {
    document.querySelectorAll('#workFilters .chip').forEach((c) => c.classList.toggle('on', c.dataset.key === 'all' ? !this.picked.size : this.picked.has(c.dataset.key)));
    document.querySelectorAll('#workLine .work-dot').forEach((a) => { a.hidden = !this.shows(WORKS.find((w) => w.id === a.dataset.work)); });
    this.size();
  },
  // 홈에서 넘어올 때: 홈 동그라미 자리에서 Work 줄의 제자리로 둥실둥실 날아와 정렬
  flyIn(from) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const line = $('#workLine');
    const dots = [...line.querySelectorAll('.work-dot')].filter((a) => !a.hidden);
    const ghosts = [], flights = [];
    const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2); // easeInOutCubic
    dots.forEach((a, i) => {
      const src = from.find((f) => f.id === a.dataset.work);
      const bub = a.querySelector('.bubble');
      const to = bub.getBoundingClientRect();
      if (!src || !src.r.width || !to.width) return;
      const ghost = bub.cloneNode(true);
      ghost.classList.add('work-ghost');
      ghost.style.transform = '';
      document.body.appendChild(ghost);
      ghosts.push(ghost);
      const n = bub.offsetWidth || 100;
      const s0 = src.r.width / n, s1 = to.width / n;
      const x0 = src.r.left, y0 = src.r.top, x1 = to.left, y1 = to.top;
      // 곧게 가지 않고 살짝 휘어서 (방향은 작업마다 번갈아)
      const dist = Math.hypot(x1 - x0, y1 - y0);
      const lift = Math.min(90, dist * 0.18) * (i % 2 ? 1 : -1);
      const nx = -(y1 - y0) / (dist || 1), ny = (x1 - x0) / (dist || 1);
      // 쫀득하게: 55%까지 날아가 도착 -> 남은 시간 동안 살짝 지나쳤다 돌아오며 말랑하게 눌렸다 펴짐
      const T = 0.55, ux = (x1 - x0) / (dist || 1), uy = (y1 - y0) / (dist || 1);
      const frames = [];
      for (let k = 0; k <= 60; k++) {
        const t = k / 60;
        let e = 1, arc = 0, over = 0, sq = 0;
        if (t < T) { e = ease(t / T); arc = Math.sin(Math.PI * e) * lift; sq = -Math.sin(Math.PI * e) * 0.06; } // 가는 동안 살짝 늘어남
        else {
          const tau = (t - T) / (1 - T), damp = Math.exp(-4.5 * tau);
          over = damp * Math.sin(tau * Math.PI * 3.2) * Math.min(22, dist * 0.06); // 지나쳤다 돌아오기
          sq = damp * Math.cos(tau * Math.PI * 3.2) * 0.16; // 착지할 때 말랑하게 눌림
        }
        const sc = s0 + (s1 - s0) * e, sx = sc * (1 + sq), sy = sc * (1 - sq);
        const cx = n * (sc - sx) / 2, cy = n * (sc - sy) / 2; // 눌려도 중심은 그대로
        const x = x0 + (x1 - x0) * e + nx * arc + ux * over + cx;
        const y = y0 + (y1 - y0) * e + ny * arc + uy * over + cy;
        frames.push({ transform: `translate(${x}px, ${y}px) scale(${sx}, ${sy})` });
      }
      const anim = ghost.animate(frames, { duration: 1500, delay: i * 85, easing: 'linear', fill: 'both' });
      flights.push(anim.finished);
    });
    if (!ghosts.length) return;
    line.classList.add('flying');
    // 다 내려앉은 뒤 같은 프레임에 진짜 동그라미로 바꿔치기 (깜빡임 없게)
    const done = () => { requestAnimationFrame(() => { line.classList.remove('flying'); ghosts.forEach((g) => g.remove()); }); };
    Promise.all(flights).then(done, done);
    addEventListener('hashchange', () => { ghosts.forEach((g) => g.remove()); line.classList.remove('flying'); }, { once: true });
  },
  // 홈이 아닌 곳에서 넘어올 때: 홈에서 날아와 가지런히 놓인 '다음' 동작과 똑같이
  // (제자리에 착 내려앉으며 살짝 지나쳤다 돌아오고, 말랑하게 눌렸다 펴짐. 순서, 간격, 이름 나타나는 것도 같게)
  popIn() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const line = $('#workLine');
    const dots = [...line.querySelectorAll('.work-dot')].filter((a) => !a.hidden);
    if (!dots.length) return;
    line.classList.add('popping');
    const DUR = 675, STAGGER = 85;
    dots.forEach((a, i) => {
      const bub = a.querySelector('.bubble');
      const base = parseFloat((bub.style.transform.match(/scale\(([\d.]+)/) || [])[1]) || 1;
      const frames = [];
      for (let k = 0; k <= 30; k++) {
        const tau = k / 30, damp = Math.exp(-4.5 * tau);
        const over = damp * Math.sin(tau * Math.PI * 3.2) * 18; // 위로 살짝 지나쳤다 돌아옴
        const sq = damp * Math.cos(tau * Math.PI * 3.2) * 0.16; // 착지할 때 눌림
        frames.push({ opacity: Math.min(1, tau * 8), transform: `translateY(${-over}px) scale(${base * (1 + sq)}, ${base * (1 - sq)})` });
      }
      bub.animate(frames, { duration: DUR, delay: i * STAGGER, easing: 'linear', fill: 'backwards' });
    });
    setTimeout(() => line.classList.remove('popping'), DUR + (dots.length - 1) * STAGGER);
  },
  fillTitlePanel() {}, // 예전 첫 줄 패널 (지금은 가운데 한 줄이 대신함)
};

// 이미지를 바꾸면 이 값을 올려서 브라우저가 예전 이미지를 쓰지 않게 함
var ASSET_V = '20261217o'; // var: 처음 로딩 때 위쪽 코드가 먼저 불러도 안전하게
// 상세 페이지 이미지 수 (images/work/<id>/01.jpg, 02.jpg ... Figma 보드에서 잘라 낸 것)
const WORK_IMAGES = { towercat: 4, sweeten: 2, jongno: 3, wildwild: 4, tinyworld: 7, ihatesweets: 3, memes: 4 };
// 실제로 써 볼 수 있는 작업: 상세 페이지 맨 위에 진짜 웹을 띄우고, 짧은 설명 세 줄
const WORK_LIVE = {
  tinyworld: {
    url: 'https://audreyx.work/tinyworld/',
    hero: 'images/work/tinyworld/poster.webp',    // 영상 첫 화면 (영상이 뜨기 전에 보임)
    video: 'images/work/tinyworld/demo.mp4',      // 툴 시연 영상 (누르면 실제 툴로)
  },
};
// 이미지는 없어도 Work 호버용 대표 이미지(cover.webp)가 있는 작업
const WORK_COVERS = new Set(['tinyworld', 'memes']); // 상세 이미지는 없어도 대표 이미지는 있는 작업
// 대표 이미지 파일이 cover.webp가 아닌 작업 (Tiny World는 직접 만든 보라색 로고 타이포)
const COVER_FILE = { tinyworld: 'cover.svg' };

// 작업 한 줄 설명
const DESC = {
  jongno: "Four keywords that open up a hidden Jongno.<br>A welcome kit of keyrings and pouches that links each keyword to its landmarks.",
  tinyworld: 'A graphic tool that reads the five elements and zodiac animal in your birth date to draw your own mandala.',
  sweeten: 'A series of desk objects that started from jelly.',
  wildwild: 'Thumbnails, posters, and event graphics made during my internship at a performance production company.',
  towercat: 'A Wi-Fi router reimagined as a retro game console.<br>Turning a desk essential that spoils the view into something worth showing off.',
  memes: 'A backup record of the memes I used through college, made into a book in the style of Windows 7 and Vista.',
  ihatesweets: 'A type tool where every letter is a dessert, watched over by a tooth who claims to hate sweets.',
};

// Year, team size and role shown under the domains on the project page
const META = {
  jongno: { year: 2025, team: 2, role: 'Branding, Concept development, Keyword visuals' },
  tinyworld: { year: 2026, role: 'Vibe coding, service planning and visualization' },
  sweeten: { year: 2024, team: 6, role: 'Branding, Phone stand prototype, Product photography' },
  towercat: { year: 2024 },
  wildwild: { year: 2025 },
  ihatesweets: { year: 2026 },
  memes: { year: 2026 },
};

/* ---------- 공통: 오른쪽 위 홈 버튼 (스크롤 = 한 바퀴) ---------- */
// 토끼 크기가 바뀔 때(헤더 34px ↔ 돌아다닐 때 62px) 갑자기 커지거나 작아지지 않게, 위치 이동과 상관없이 크기만 부드럽게
const BUNNY_SIZE_T = 'width 1.4s cubic-bezier(.4,0,.2,1), height 1.4s cubic-bezier(.4,0,.2,1)'; // 스으윽
const Badge = {
  timer: null,
  init() {
    // 스크롤하는 동안 말이 달리고, 멈추고 0.25초 뒤에 멈춤
    window.addEventListener('scroll', () => { this.update(); this.toneSoon(); }, { passive: true });
    // 헤더에 앉은 토끼(Work, About만): 마우스를 움직이는 동안에도 스크롤할 때처럼 제자리에서 뜀
    window.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse' || this.held || performance.now() < (this.quietUntil || 0)) return;
      const b = document.getElementById('homeBadge');
      const pg = document.body.dataset.page;
      if (!b || !b.classList.contains('docked') || (pg !== 'work' && pg !== 'about')) return; // Work, About에서만
      b.classList.add('running');
      clearTimeout(this.timer);
      this.timer = setTimeout(() => b.classList.remove('running'), 250);
    }, { passive: true });
    window.addEventListener('resize', () => this.toneSoon());
    this.drag();
  },
  // 토끼 끌어서 옮기기: 원하는 곳에 놓으면 그 자리에 있고, 원래 자리 근처(70px 안)에 놓으면 챡 제자리로
  off: { x: 0, y: 0 },
  held: false,
  place(x, y) { const b = document.getElementById('homeBadge'); b.style.transform = x || y ? `translate(${x}px, ${y}px)` : ''; },
  // 움직일 수 있는 범위: 원래 자리의 화면 가장자리 여백(위, 오른쪽)을 네 방향 모두 똑같이 지킴
  clamp(x, y) {
    // Playground에서 뛰는 범위: 헤더 아래부터 화면 안쪽까지 (가장자리에 잘리지 않게).
    // 토끼는 오른쪽 위 모서리 기준이라, 커지는 중이어도 다 커진 크기(62px)로 계산
    const b = document.getElementById('homeBadge');
    const t = b.style.transform; b.style.transform = '';
    const r = b.getBoundingClientRect(); b.style.transform = t;
    const vw = document.documentElement.clientWidth, vh = innerHeight, S = 62, M = 14;
    const navB = ($('.nav') && $('.nav').getBoundingClientRect().bottom) || 56;
    return {
      x: Math.max(M - r.right + S, Math.min(x, vw - M - r.right)),
      y: Math.max(navB + 8 - r.top, Math.min(y, vh - M - S - r.top)),
    };
  },
  roaming() { return false; }, // 헤더 토끼는 어느 페이지에서도 돌아다니지 않음 (실험실에서 뛰는 토끼는 Roamer가 따로)
  // 토끼의 제자리 (원래 우상단 기준 이동량). 홈에서는 'drop something interesting here' 문구 위에 앉음
  anchor() {
    const b = document.getElementById('homeBadge');
    const page = document.body.dataset.page;
    // 홈(문구 위) 말고는 헤더 이름 앞 자리에 로고처럼 앉음 (Playground 포함)
    const dock = page !== 'home';
    if (!dock) this.dockArrived = false;
    document.body.classList.toggle('bunny-docked', dock);
    b.classList.toggle('docked', dock);
    if (dock) {
      const s = $('#logoSlot').getBoundingClientRect();
      b.style.setProperty('--bunny', getComputedStyle($('.nav .logo')).color);
      b.style.setProperty('--bunny2', getComputedStyle($('.nav .logo')).color);
      const tr = b.style.transform; b.style.transform = '';
      const r = b.getBoundingClientRect(); b.style.transform = tr;
      // 크기가 바뀌는 중이어도 정확하도록: 토끼는 오른쪽 위 모서리 기준이므로, 헤더에서의 최종 크기(34px)로 중심을 계산
      const D = 34, cx = r.right - D / 2, cy = r.top + D / 2;
      // 세로: 헤더 글자(AUDREY, 메뉴)의 가운데에 맞추고, 토끼는 몸통이 아래쪽에 몰려 있어 낮아 보이므로 살짝 올림 (시각 보정)
      const lr = $('.nav .logo').getBoundingClientRect();
      const lift = D * 0.1 + 2; // +2px 더 위로
      return { x: s.left + s.width / 2 - cx, y: lr.top + lr.height / 2 - lift - cy };
    }
    const t = page === 'home' && $('#dropText').getBoundingClientRect();
    if (!t || !t.width) return { x: 0, y: 0 };
    const tr = b.style.transform; b.style.transform = '';
    const r = b.getBoundingClientRect(); b.style.transform = tr;
    return { x: t.left + t.width / 2 - (r.left + r.width / 2), y: t.top - 6 - r.bottom, half: t.width / 2 - r.width / 2 }; // 문구에서 살짝 띄움
  },
  // 페이지가 바뀌거나 창 크기가 바뀌면 제자리로 (사용자가 옮겨 둔 자리는 같은 페이지 안에서는 유지)
  settle(animate = true) {
    if (this.roaming() || this.held) return;
    const b = document.getElementById('homeBadge');
    this.off = this.anchor();
    b.classList.remove('running', 'left');
    if (b.classList.contains('docked')) {
      b.style.transition = performance.now() < (this.snapUntil || 0) ? 'none' : BUNNY_SIZE_T;
      this.place(this.off.x, this.off.y); setTimeout(() => this.tone(), 30);
      return;
    } // 헤더 자리는 항상 바로
    b.style.transition = animate ? 'transform .5s cubic-bezier(.3,1.3,.5,1), ' + BUNNY_SIZE_T : BUNNY_SIZE_T;
    this.place(this.off.x, this.off.y);
    setTimeout(() => this.tone(), animate ? 520 : 30);
  },

  drag() {
    const b = document.getElementById('homeBadge');
    let start = null, moved = false;
    b.addEventListener('pointerdown', (e) => {
      start = { x: e.clientX, y: e.clientY, ox: this.off.x, oy: this.off.y }; moved = false;
      b.setPointerCapture(e.pointerId); b.style.transition = BUNNY_SIZE_T;
    });
    b.addEventListener('pointermove', (e) => {
      if (!start) return;
      const dx = e.clientX - start.x, dy = e.clientY - start.y;
      if (!moved && Math.hypot(dx, dy) < 5) return;
      moved = true; this.held = true; b.classList.add('dragging', 'running');
      const c = this.clamp(start.ox + dx, start.oy + dy);
      this.place(c.x, c.y);
      this.toneSoon(); // 끄는 동안 바로바로 색 바꿈
    });
    const end = (e) => {
      if (!start) return;
      const dx = e.clientX - start.x, dy = e.clientY - start.y;
      start = null; this.held = false; b.classList.remove('dragging', 'running');
      if (!moved) return;
      this.off = this.clamp(this.off.x + dx, this.off.y + dy);
      const a = this.anchor();
      this.free = true;
      if (!this.roaming() && Math.hypot(this.off.x - a.x, this.off.y - a.y) < 70) { // 제자리 근처 → 쏙 들어감
        this.off = a; this.free = false;
        b.style.transition = 'transform .35s cubic-bezier(.3,1.5,.5,1), ' + BUNNY_SIZE_T;
      }
      this.place(this.off.x, this.off.y);
      this.rest = performance.now() + 1500; // 놓으면 잠깐 쉬었다가 다시 돌아다님
      this.toneSoon();
      setTimeout(() => this.tone(), 380);
    };
    b.addEventListener('pointerup', end);
    b.addEventListener('pointercancel', end);
    // 마우스를 갖다 대면 그 자리에 멈춰 앉음
    // (뛰던 자세 그대로 얼음! 동작만 멈추고 장면은 그대로 둠)
    b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && this.roaming()) { this.hover = true; b.classList.add('frozen'); } });
    b.addEventListener('pointerleave', () => { this.hover = false; b.classList.remove('frozen'); });
    // 끌고 놓은 건 클릭으로 안 셈. Playground에서는 홈으로 가지 않음
    // 누르면 토끼 다운로드 창이 열림 (홈 이동은 이름 로고가 맡음). 끌고 놓은 건 클릭으로 안 셈
    b.addEventListener('click', (e) => {
      e.preventDefault();
      if (moved) { moved = false; return; }
      this.openWin();
    });
    window.addEventListener('resize', () => { if (!this.free) this.settle(false); });
    this.roam();
  },
  // 매 프레임: 홈에서는 문구 위에서 놀고, 다른 페이지에서는 헤더 자리를 따라감
  roam() {
    let last = performance.now();
    const step = (now) => {
      const dt = Math.min(50, now - last); last = now;
      this.playOnText(now, dt);
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  },
  // 홈: 문구 위에서 좌우로 깡총깡총 놀다가 쉬다가. 동그라미를 끌면(문구가 커지면) 같이 커지고 멈춤
  playOnText(now, dt) {
    const b = document.getElementById('homeBadge');
    const home = document.body.dataset.page === 'home' && !this.held && !this.free;
    const big = home && $('#dropText').classList.contains('ready');
    b.classList.toggle('big', big);
    if (!home) {
      this.tx = 0;
      // 헤더에 앉는 페이지: 매 프레임 이름 앞 자리를 다시 재서 부드럽게 따라감 (헤더 글자 크기가 바뀌는 중이어도 정확히 앉음)
      if (!this.roaming() && !this.held && !this.free) {
        const a = this.anchor();
        if (b.classList.contains('docked')) {
          // 헤더가 그대로인 페이지끼리(메인, Work, About, 상세) 넘어갈 때는 토끼가 전혀 움직이지 않음
          const k = 1;
          this.off = { x: this.off.x + (a.x - this.off.x) * k, y: this.off.y + (a.y - this.off.y) * k };
          if (Math.abs(a.x - this.off.x) < .3 && Math.abs(a.y - this.off.y) < .3) { this.off = a; this.dockArrived = true; }
          b.style.transition = performance.now() < (this.snapUntil || 0) ? 'none' : BUNNY_SIZE_T;
          this.place(this.off.x, this.off.y);
          this.dockSnap = false;
        }
      }
      return;
    }
    if (!this.a || now - (this.aAt || 0) > 400) { this.a = this.anchor(); this.aAt = now; } // 제자리는 가끔만 다시 잼
    const a = this.a, half = Math.max(0, a.half || 0);
    this.tx = this.tx || 0; this.tdir = this.tdir || 1;
    if (big) { b.classList.remove('running'); }
    else if (now > (this.trest || 0)) {
      if (!this.tgo) { this.tgo = now + 1200 + Math.random() * 1800; if (Math.random() < .5) this.tdir = -this.tdir; }
      this.tx += this.tdir * dt * 0.07;
      if (Math.abs(this.tx) > half) { this.tx = Math.sign(this.tx) * half; this.tdir = -this.tdir; }
      b.classList.add('running'); b.classList.toggle('left', this.tdir < 0);
      if (now > this.tgo) { this.tgo = 0; this.trest = now + 300 + Math.random() * 700; b.classList.remove('running'); } // 쉬는 시간 짧게
    }
    this.off = { x: a.x + this.tx, y: a.y };
    b.style.transition = BUNNY_SIZE_T;
    this.place(this.off.x, this.off.y);
  },
  // 토끼 다운로드 창: Playground에서는 바탕화면 창으로, 다른 곳에서는 화면 가운데 떠 있는 창으로
  openWin() {
    if (this.roaming()) return Desk.open(DESK_APPS.find((x) => x.kind === 'bunny'));
    let w = document.getElementById('bunnyPop');
    if (w) { w.remove(); }
    w = document.createElement('div');
    w.id = 'bunnyPop'; w.className = 'dwin dwin-small bunny-pop front';
    w.setAttribute('role', 'dialog'); w.setAttribute('aria-label', 'bunny.zip');
    w.innerHTML = `<div class="dwin-bar"><span>bunny.zip</span><button type="button" class="dwin-btn dwin-x" aria-label="Close" title="Close"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>${bunnyBody()}`;
    document.body.appendChild(w);
    const close = () => { w.remove(); removeEventListener('keydown', esc); removeEventListener('hashchange', close); };
    const esc = (e) => { if (e.key === 'Escape') close(); };
    w.querySelector('.dwin-x').addEventListener('click', close);
    addEventListener('keydown', esc); addEventListener('hashchange', close);
    // 제목줄 끌어서 옮기기
    const bar = w.querySelector('.dwin-bar'); let st = null;
    bar.addEventListener('pointerdown', (e) => {
      if (e.target.closest('.dwin-btn')) return;
      const r = w.getBoundingClientRect();
      st = { x: e.clientX - r.left, y: e.clientY - r.top }; bar.setPointerCapture(e.pointerId);
      w.style.transform = 'none'; w.style.left = r.left + 'px'; w.style.top = r.top + 'px';
    });
    bar.addEventListener('pointermove', (e) => {
      if (!st) return;
      w.style.left = Math.max(0, Math.min(innerWidth - w.offsetWidth, e.clientX - st.x)) + 'px';
      w.style.top = Math.max(0, Math.min(innerHeight - 30, e.clientY - st.y)) + 'px';
    });
    bar.addEventListener('pointerup', () => { st = null; });
    w.animate([{ opacity: 0, scale: .92 }, { opacity: 1, scale: 1 }], { duration: 180, easing: 'cubic-bezier(.3,1.4,.5,1)' });
  },
  // 토끼 뒤에 깔린 색을 보고, 그 색과 가장 잘 구분되는 컬러 모드 색으로 토끼를 칠함
  toneSoon() {
    if (this.raf) return;
    this.raf = requestAnimationFrame(() => { this.raf = null; this.tone(); });
  },
  tone() {
    const b = document.getElementById('homeBadge');
    if (!b) return;
    // 헤더에 앉아 있으면 이름(로고)과 같은 색
    if (b.classList.contains('docked')) { const c = getComputedStyle($('.nav .logo')).color; b.style.setProperty('--bunny', c); b.style.setProperty('--bunny2', c); return; }
    const base = b.querySelector('.bunny-jump:not(.bunny-top)');
    if (!base) return;
    // 패널 위 부분만 칠하는 두 번째 토끼 (처음 한 번만 복제)
    let top = b.querySelector('.bunny-top');
    if (!top) { top = base.cloneNode(true); top.classList.add('bunny-top'); b.appendChild(top); }
    const r = base.getBoundingClientRect();
    if (!r.width) return;
    const cs = getComputedStyle(document.documentElement);
    const hex = (h) => { h = h.trim().replace('#', ''); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); };
    const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
    const contrast = (a, c) => { const x = lum(a), y = lum(c); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
    // 배경색(변수)과 가장 잘 구분되는 컬러 모드 색
    const pick = (bgVar) => {
      const bg = hex(cs.getPropertyValue(bgVar));
      let best = null, bestC = 0;
      for (const v of ['--paper', '--ink', '--stone', '--point']) {
        const val = cs.getPropertyValue(v).trim();
        if (!/^#[0-9a-f]{6}$/i.test(val)) continue;
        const c = contrast(hex(val), bg);
        if (c > bestC) { bestC = c; best = val; }
      }
      return best;
    };
    const onPaper = pick('--paper'), onStone = pick('--stone');
    if (onPaper) b.style.setProperty('--bunny', onPaper);
    if (onStone) b.style.setProperty('--bunny2', onStone);
    // 토끼(점프로 위로 튀어나오는 부분까지 넉넉히)와 겹치는 색 패널 영역만 두 번째 토끼로 보이게 잘라냄
    const pad = r.height;
    const box = { l: r.left - pad, t: r.top - pad, r: r.right + pad, b: r.bottom + pad };
    let d = '';
    for (const el of document.querySelectorAll('.split-right')) {
      const p = el.getBoundingClientRect();
      if (!p.width || !p.height) continue;
      const l = Math.max(p.left, box.l), t = Math.max(p.top, box.t), rr = Math.min(p.right, box.r), bb = Math.min(p.bottom, box.b);
      if (rr <= l || bb <= t) continue;
      const x = (l - r.left).toFixed(1), y = (t - r.top).toFixed(1);
      d += `M${x} ${y}h${(rr - l).toFixed(1)}v${(bb - t).toFixed(1)}h${(l - rr).toFixed(1)}Z`;
    }
    top.style.clipPath = d ? `path('${d}')` : 'inset(100%)';
  },
  update() {
    if (scrollY <= 0 || performance.now() < (this.quietUntil || 0)) return; // 페이지 전환 직후(맨 위로 스크롤될 때)는 뛰지 않음
    const b = document.getElementById('homeBadge');
    b.classList.add('running');
    clearTimeout(this.timer);
    this.timer = setTimeout(() => b.classList.remove('running'), 250);
  },
};

/* ---------- 3. PROJECT: 뼈대만 ---------- */
const Project = {
  render(id) {
    // 뒤로: 홈에서 드래그해 들어왔으면 떠다니는 홈으로, 아니면 Work로
    const back = $('#projectBack');
    const fromHome = cameFrom === 'home';
    // 뒤로 링크: < 모양 아이콘 + 글자
    back.innerHTML = `<svg class="back-chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>${fromHome ? 'Home' : 'Work'}`;
    back.onclick = null; // 상세를 몇 개 넘겨 봤어도 바로 작업 리스트(또는 홈)로 감
    back.href = fromHome ? '#home' : '#work';
    const i = Math.max(0, WORKS.findIndex((w) => w.id === id));
    const w = WORKS[i];
    // 제목: 작은 동그라미 + 제목 + 작게 연도 (연도는 아래 Field 라벨과 같은 색)
    const m = META[w.id] || {};
    const title = $('#projectTitle');
    title.innerHTML = `<span class="pt-dot"></span><span class="pt-name"></span>${m.year ? `<span class="pt-year">${m.year}</span>` : ''}`;
    title.querySelector('.pt-name').textContent = w.title;
    // 모바일에서만 줄을 바꿀 자리 (sweeten: 'JELLY-O!' 다음). 넓은 화면에서는 CSS가 숨김
    if (w.id === 'sweeten') title.querySelector('.pt-name').innerHTML = w.title.replace('JELLY-O! ', 'JELLY-O!<br class="pt-br"> ');
    // 연도가 혼자 다음 줄로 떨어지지 않게: 제목 마지막 단어와 연도를 한 덩어리로 묶음
    const yr = title.querySelector('.pt-year'), nm = title.querySelector('.pt-name');
    if (yr) {
      const last = [...nm.childNodes].reverse().find((n) => n.nodeType === 3 && n.textContent.trim());
      if (last) {
        const t = last.textContent, i = t.trimEnd().lastIndexOf(' ') + 1;
        const tail = document.createElement('span'); tail.className = 'pt-tail';
        tail.textContent = t.slice(i); last.textContent = t.slice(0, i);
        last.after(tail); tail.appendChild(yr);
      }
    }
    const dot = makeCircle(w, 26); dot.style.position = 'static'; dot.style.cursor = 'default';
    title.querySelector('.pt-dot').appendChild(dot);
    // 사실 정보는 설명 아래 표로: Team / Field / Role
    const info = [
      m.team && ['Team', `${m.team} people`],
      ['Field', w.domains.map((d) => DOMAINS[d].label).join(', ')],
      m.role && ['Role', m.role],
    ].filter(Boolean);
    $('#projectInfo').innerHTML = info.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');
    // 설명 + 작업 이미지 (없으면 준비 중 문구)
    $('#projectDesc').innerHTML = (DESC[w.id] || '').split('<br>').map((t) => `<span class="desc-line">${t}</span>`).join(''); // 문장마다 따로 줄 균등하게
    const n = WORK_IMAGES[w.id] || 0, body = $('#projectBody');
    body.dataset.work = w.id; // 작업별 본문 배경 (예: I hate sweets는 타입툴 패턴)
    body.innerHTML = Array.from({ length: n }, (_, k) => `<img src="images/work/${w.id}/${String(k + 1).padStart(2, '0')}.webp?v=${ASSET_V}" alt="${w.title} ${k + 1}" loading="${k ? 'lazy' : 'eager'}" decoding="async">`).join('');
    const live = WORK_LIVE[w.id];
    if (live) {
      body.insertAdjacentHTML('afterbegin', `
        <div class="live-hero">
          ${live.video ? `<video src="${live.video}?v=${ASSET_V}" poster="${live.hero}?v=${ASSET_V}" autoplay muted loop playsinline disablepictureinpicture preload="auto" aria-label="${w.title} demo"></video>` : `<img src="${live.hero}" alt="${w.title} screen">`}
          <a class="live-cta" href="${live.url}" target="_blank" rel="noopener">Try ${w.title}</a>
        </div>${live.unfold ? `
        <div class="tw-unfold" role="img" aria-label="Mandala unfolding" title="Click to replay">${Array.from({ length: live.unfold }, (_, k) => `<img src="images/work/${w.id}/unfold-${k + 1}.webp" alt="">`).join('')}</div>` : ''}${live.photos ? `
        <img class="tw-photos" src="${live.photos}" alt="Photo cards with mandalas" loading="lazy">` : ''}`);
      // 데모 영상 자동 재생 보강: innerHTML로 넣은 video는 Safari에서 muted가 안 먹어 자동 재생이 막히는 경우가 있음.
      // 직접 음소거하고 재생을 시도, 막히면 화면을 처음 만지거나 영상을 누를 때 다시 재생 (영상은 링크가 아님)
      const demo = body.querySelector('.live-hero video');
      if (demo) {
        demo.muted = true; demo.defaultMuted = true;
        const playDemo = () => { if (demo.isConnected && demo.paused) demo.play().catch(() => {}); };
        playDemo();
        demo.addEventListener('loadeddata', playDemo, { once: true });
        demo.addEventListener('click', playDemo);
        addEventListener('touchstart', playDemo, { once: true, passive: true });
        addEventListener('pointerdown', playDemo, { once: true });
      }
      // 만다라 펼치기: 화면에 들어오면 단계 이미지를 하나씩 켜며 안쪽에서 바깥으로 펼침.
      // 다 펼친 뒤 잠깐 머물렀다가 처음부터 다시 (계속 반복, 다른 페이지로 가면 멈춤. 누르면 바로 다시)
      const uf = body.querySelector('.tw-unfold');
      if (uf) {
      const timers = [];
      const play = () => {
        timers.forEach(clearTimeout); timers.length = 0;
        if (!uf.isConnected || document.body.dataset.page !== 'project') return;
        const imgs = [...uf.querySelectorAll('img')];
        imgs.forEach((im) => im.classList.remove('on'));
        uf.classList.remove('grow'); void uf.offsetWidth; uf.classList.add('grow');
        imgs.forEach((im, k) => timers.push(setTimeout(() => im.classList.add('on'), 150 + k * 420)));
        timers.push(setTimeout(play, 150 + imgs.length * 420 + 1800));
      };
      uf.addEventListener('click', play);
      const unfoldCheck = () => {
        if (uf.dataset.played) return;
        const r = uf.getBoundingClientRect();
        if (r.top < innerHeight * 0.75 && r.bottom > 0) { uf.dataset.played = '1'; play(); }
      };
      window.removeEventListener('scroll', Project.unfoldCheck);
      Project.unfoldCheck = unfoldCheck;
      window.addEventListener('scroll', unfoldCheck, { passive: true });
      setTimeout(unfoldCheck, 300);
      }
    }
    $('#page-project .placeholder').hidden = n > 0 || !!live;
    // 아래 좌우 화살표: 이전 작업 / 다음 작업
    const prev = WORKS[(i - 1 + WORKS.length) % WORKS.length], next = WORKS[(i + 1) % WORKS.length];
    // 이전, 다음 작업: 작은 동그라미 + 이름까지 보여서 어디로 가는지 알 수 있게
    [['#projectPrev', prev], ['#projectNext', next]].forEach(([sel, x]) => {
      const a = $(sel), slot = a.querySelector('.pager-work');
      a.href = '#project/' + x.id; a.setAttribute('aria-label', (sel === '#projectPrev' ? 'Previous work: ' : 'Next work: ') + x.title);
      slot.innerHTML = '<span class="pager-dot"></span><span class="pager-name"></span>';
      slot.querySelector('.pager-name').textContent = x.title;
      const d = makeCircle(x, 18); d.style.position = 'static'; d.style.cursor = 'inherit';
      slot.querySelector('.pager-dot').appendChild(d);
    });
    if (Peek && Peek.ready) { Peek.fill(prev, next); Peek.enter(); }
    else this.peekLater = [prev, next];
  },
};

/* ---------- 4. PLAYGROUND: 바탕화면 ---------- */
// 토끼 다운로드 창 내용 (바탕화면 창, 떠 있는 창 같이 씀)
function bunnyBody() {
  const bf1 = document.querySelector('#homeBadge .bf-1');
  const art = bf1 ? bf1.outerHTML.replace(/class="[^"]*"/, '') : '';
  return `<div class="dwin-bunny"><svg viewBox="0 466 240 209" aria-hidden="true">${art}</svg><p class="dwin-cap">©audrey</p>
    <p class="dwin-desc"><span>A tiny bunny that lives on your Mac&nbsp;desktop.</span> <span>It sits still when your computer is calm, and hops faster as it gets&nbsp;busy.</span> <span>Click to change its color, drag to move&nbsp;it.</span></p>
    <a class="dwin-dl" href="downloads/Desktop-Bunny-mac.zip" download>Download for Mac</a></div>`;
}
// 아이콘 더블클릭(터치는 한 번) → 바탕화면 안에 창이 열림. 창 제목줄, 아이콘은 끌어서 옮김
const DESK_APPS = [
  { name: 'read me.txt', icon: 'readme', kind: 'readme' }, // 소개글 (줌 전에는 왼쪽에, 줌 후에는 여기서 다시 읽기)
  ...ARCHIVE.map((x) => ({ ...x, icon: { 'network-map.html': 'network', 'cheese-cups.html': 'cheese', 'window-maker.html': 'window', 'halftone-maker.html': 'halftone', 'retro-desktop-maker.html': 'retro' }[x.file] })),
  { name: 'bunny.zip', icon: 'bunny', kind: 'bunny' },
  { name: 'piñata again', icon: 'pinata', kind: 'pinata' },
];
const Desk = {
  z: 10, wins: new Map(), maxWins: 3,
  init() {
    this.el = $('#desk'); this.iconsEl = $('#deskIcons'); this.dockEl = $('#deskDock');
    const art = $('#deskIconArt').content;
    const bf1 = document.querySelector('#homeBadge .bf-1');
    DESK_APPS.forEach((app, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'desk-icon';
      const svg = art.querySelector(`[data-icon="${app.icon}"]`).cloneNode(true);
      svg.setAttribute('aria-hidden', 'true');
      if (app.icon === 'bunny' && bf1) svg.innerHTML = bf1.outerHTML.replace(/class="[^"]*"/, '');
      b.appendChild(svg);
      b.insertAdjacentHTML('beforeend', `<span>${app.name}</span>`);
      b.setAttribute('aria-label', `Open ${app.name}`);
      this.iconsEl.appendChild(b);
      app.btn = b;
      this.dragIcon(b, app);
    });
    // 모바일: 바탕화면이 화면을 꽉 채우면 바깥을 누를 곳이 없으니, 나가기 버튼으로 멀어짐 (CSS가 모바일에서만 보여 줌)
    const exit = document.createElement('button');
    exit.type = 'button'; exit.className = 'desk-exit'; exit.setAttribute('aria-label', 'Leave the desk');
    exit.innerHTML = '<svg class="ic-back" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg><svg class="ic-x" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg><span class="exit-label">Back</span>'; // 모바일: < Back, 맥(넓은 화면): X만
    exit.addEventListener('click', (e) => { e.stopPropagation(); [...this.wins.values()].forEach((w) => this.close(w)); PG.set(0); });
    this.el.appendChild(exit);
    // 바탕 빈 곳 누르면 선택 해제
    this.el.addEventListener('pointerdown', (e) => { if (e.target === this.el || e.target === this.iconsEl) this.select(null); });
    this.layout(); setTimeout(() => this.layout(), 120); // 처음 열 때 한 번 더 (크기 감지가 늦을 때 대비)
    // 바탕화면 크기가 바뀌거나 처음 보일 때 아이콘, 창 자리 다시 잡기
    new ResizeObserver(() => {
      this.layout();
      // 모바일: 바탕화면 크기가 바뀌면(꽉 찬 화면이 되거나 회전) 창도 새 크기에 맞춰 다시 잡음
      if (this.el.clientWidth < 600) this.wins.forEach((w) => { if (w.classList.contains('dwin-max')) return; this.size(w); w.style.left = '8px'; w.style.top = '100px'; });
      this.wins.forEach((w) => this.fit(w));
    }).observe(this.el);
    window.addEventListener('hashchange', () => setTimeout(() => this.layout(), 30));
  },
  // 아이콘 처음 자리: 왼쪽 위부터 세로로 쌓고 넘치면 옆 줄로 (옮긴 아이콘은 그 자리 유지)
  // 아이콘 자리: 아이콘끼리 간격이 위아래 여백(G)보다 넉넉하게 (한 줄에 다 몰지 않고 여러 줄로 나눔)
  // 세로: 메뉴바 아래 G, 바탕화면 아래 G 사이를 고르게. 열 사이는 좁게
  layout() {
    // 모니터가 확대, 축소(transform)돼도 값이 변하지 않게 clientWidth/Height로 잰다
    const W0 = this.el.clientWidth, H0 = this.el.clientHeight;
    if (!W0) return;
    const G = 28, minGap = 44, boxW = 92;
    // 모바일, 줌 전(작은 화면 속 바탕화면): 아이콘을 작게 줄여 배치
    // 세로(아이폰): 한 줄에 3개, 다이내믹 아일랜드 아래부터 / 가로: 두 줄
    const full = this.el.closest('.pg-stage.full');
    const mini = W0 < 600 && !full;
    this.el.classList.toggle('mini', mini);
    if (mini) {
      const tall = H0 > W0, s = tall ? .8 : .6; // 아이폰(세로)은 아이콘을 더 크게
      this.el.style.setProperty('--mini-s', s);
      const iconH = Math.max(...DESK_APPS.map((a) => a.btn.offsetHeight || 80)) * s;
      const cols = tall ? 3 : Math.ceil(DESK_APPS.length / 2), cell = (W0 - 12) / cols, top0 = tall ? W0 * .22 : 10;
      const rowGap = tall ? 26 : 10; // 아이폰: 줄 사이를 넉넉히
      DESK_APPS.forEach((app, i) => {
        app.btn.style.left = Math.round(6 + (i % cols) * cell + (cell - app.btn.offsetWidth * s) / 2) + 'px';
        app.btn.style.top = Math.round(top0 + Math.floor(i / cols) * (iconH + rowGap)) + 'px';
      });
      return;
    }
    if (W0 < 600 && H0 > W0) {
      // 모바일(세로 화면): 휴대폰 홈 화면처럼 왼쪽 위부터 가로로 채우는 격자 (위는 Back 버튼 자리를 비움)
      const cols = 3; // 아이폰처럼 3개, 2개 (꽉 찬 화면에서도 줌 전과 같은 배치)
      const cell = (W0 - 16) / cols, rowH = Math.max(...DESK_APPS.map((a) => a.btn.offsetHeight || 80)) + 22;
      DESK_APPS.forEach((app, i) => {
        if (app.moved) return this.clampIcon(app);
        app.btn.style.left = Math.round(8 + (i % cols) * cell + (cell - app.btn.offsetWidth) / 2) + 'px';
        app.btn.style.top = (66 + Math.floor(i / cols) * rowH) + 'px'; // 위쪽: 왼쪽 위 Back 버튼 아래부터
      });
      return;
    }
    const top = this.top() + G, bottom = H0 - G - this.dockH(), span = bottom - top;
    const iconH = Math.max(...DESK_APPS.map((a) => a.btn.offsetHeight || 80));
    // 간격이 minGap 이상 나오는 가장 많은 줄 수
    let rows = Math.max(1, Math.floor((span + minGap) / (iconH + minGap)));
    rows = Math.min(rows, DESK_APPS.length);
    const gap = rows > 1 ? (span - rows * iconH) / (rows - 1) : 0;
    const pitch = iconH + gap, cw = boxW + 12; // 열 사이는 좁게
    DESK_APPS.forEach((app, i) => {
      if (app.moved) return this.clampIcon(app);
      const col = Math.floor(i / rows), row = i % rows;
      app.btn.style.left = (18 + col * cw) + 'px';
      app.btn.style.top = (top + row * pitch) + 'px';
    });
  },
  clampIcon(app) {
    const b = app.btn, W = this.el.clientWidth, H = this.el.clientHeight;
    b.style.left = Math.max(0, Math.min(parseFloat(b.style.left), W - b.offsetWidth)) + 'px';
    b.style.top = Math.max(this.top(), Math.min(parseFloat(b.style.top), H - b.offsetHeight)) + 'px';
  },
  select(b) { this.iconsEl.querySelectorAll('.desk-icon').forEach((x) => x.classList.toggle('on', x === b)); },
  dragIcon(b, app) {
    let st = null, moved = false;
    b.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      st = { x: e.clientX, y: e.clientY, l: parseFloat(b.style.left), t: parseFloat(b.style.top) }; moved = false;
      b.setPointerCapture(e.pointerId); this.select(b);
    });
    b.addEventListener('pointermove', (e) => {
      if (!st) return;
      const dx = e.clientX - st.x, dy = e.clientY - st.y;
      if (!moved && Math.hypot(dx, dy) < 5) return;
      moved = true; app.moved = true; b.classList.add('dragging');
      b.style.left = st.l + dx + 'px'; b.style.top = st.t + dy + 'px'; this.clampIcon(app);
    });
    let lastUp = 0;
    b.addEventListener('pointerup', (e) => {
      if (!st) return; st = null; b.classList.remove('dragging');
      if (moved) { lastUp = 0; return; }
      if (e.pointerType !== 'mouse') return this.open(app); // 터치는 한 번 탭으로 열기
      // 마우스: 0.45초 안에 두 번 누르면 열기 (브라우저 dblclick 이벤트에 의존하지 않음)
      const now = performance.now();
      if (now - lastUp < 450) { lastUp = 0; this.open(app); } else lastUp = now;
    });
    b.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); this.open(app); } });
  },
  open(app) {
    if (app.kind === 'pinata') return Intro.show(true);
    if (this.wins.has(app.name) && !this.wins.get(app.name).isConnected) this.wins.delete(app.name); // 화면에서 사라진 창이 목록에만 남아 있으면 지우고 새로 엶
    if (this.wins.has(app.name)) return this.focus(this.wins.get(app.name));
    // 너무 많이 열면 제일 오래된 창부터 닫음 (실험이 무거워서)
    if (this.wins.size >= this.maxWins) this.close(this.wins.values().next().value);
    const w = document.createElement('div');
    w.className = 'dwin' + (app.kind === 'bunny' || app.kind === 'readme' ? ' dwin-small' : '') + (app.kind === 'readme' ? ' dwin-readme-win' : '');
    w.setAttribute('role', 'dialog'); w.setAttribute('aria-label', app.name);
    const full = app.file ? `<button type="button" class="dwin-btn dwin-light green dwin-full" aria-label="Full screen" title="Full screen"></button>` : `<span class="dwin-light green off"></span>`;
    const body = app.kind === 'bunny' ? bunnyBody()
      : app.kind === 'readme' ? `<div class="dwin-readme">${$('.pg-hint .desk-intro').outerHTML}<p class="dwin-sign">Audrey</p></div>`
      : `<div class="exp-screen loading"><iframe data-src="playground/${encodeURIComponent(app.file)}" title="${app.name}" allow="camera; microphone; fullscreen; clipboard-write"></iframe><div class="exp-loading" aria-label="Loading"><span class="exp-spin"></span><span class="exp-loading-text">Loading…</span></div></div>`;
    w.innerHTML = `<div class="dwin-bar"><div class="dwin-lights"><button type="button" class="dwin-btn dwin-light red dwin-x" aria-label="Close" title="Close"></button><span class="dwin-light yellow off"></span>${full}</div><span class="dwin-title">${app.name}</span><span class="dwin-lights-pad"></span></div>${body}`;
    this.el.appendChild(w);
    w.app = app; this.wins.set(app.name, w);
    this.syncDock();
    // 처음 자리: 조금씩 계단식으로
    const n = this.wins.size - 1;
    w.insertAdjacentHTML('beforeend', ['nw', 'ne', 'sw', 'se'].map((c) => `<div class="dwin-resize r-${c}" data-c="${c}" aria-hidden="true"></div>`).join(''));
    w.style.left = '0px'; w.style.top = '0px';
    this.size(w); // 처음 크기 정하고
    // 맥처럼 화면 가운데에서 열리고, 여러 개를 열면 조금씩 계단식으로 (독 위쪽 영역의 가운데)
    const availH = this.el.clientHeight - this.top() - this.dockH();
    w.style.left = ((this.el.clientWidth - w.offsetWidth) / 2 + n * 26) + 'px';
    w.style.top = (this.top() + Math.max(12, (availH - w.offsetHeight) / 2) + n * 26 - 10) + 'px';
    if (this.el.clientWidth < 600) { w.style.left = '8px'; w.style.top = '58px'; } // 모바일: Back 버튼 아래, 폭 가득
    this.fit(w); this.focus(w); this.dragWin(w); this.resizeWin(w);
    w.querySelector('.dwin-x').addEventListener('click', () => this.close(w));
    if (app.file) w.querySelector('.dwin-full').addEventListener('click', () => this.maximize(w));
    w.querySelector('.dwin-bar').addEventListener('dblclick', (e) => { if (app.file && !e.target.closest('.dwin-btn')) this.maximize(w); });
    w.addEventListener('pointerdown', () => this.focus(w));
    // 실험 화면(iframe) 안을 누른 뒤에도 Esc가 먹히게
    const fr = w.querySelector('iframe');
    // 실험이 무거워 여는 순간 살짝 멈칫하므로: 먼저 로딩 표시를 그린 뒤에 불러오고, 다 불러오면 표시를 걷음
    if (fr && fr.dataset.src) {
      fr.addEventListener('load', () => { if (fr.getAttribute('src')) setTimeout(() => fr.parentElement.classList.remove('loading'), 120); });
      requestAnimationFrame(() => requestAnimationFrame(() => { fr.src = fr.dataset.src; }));
    }
    if (fr) fr.addEventListener('load', () => { try { fr.contentWindow.addEventListener('keydown', (e) => { if (e.key === 'Escape') PG.esc(); }); } catch (_) {} });
    w.animate([{ transform: 'scale(.92)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 180, easing: 'cubic-bezier(.3,1.4,.5,1)' });
  },
  // 초록 버튼: 맥 화면 안에서 창을 꽉 채우기 (제목줄, 독은 그대로). 한 번 더 누르면 원래 자리, 크기로
  maximize(w) {
    const was = w.classList.contains('dwin-max');
    const from = w.getBoundingClientRect();
    const stage = $('#pgStage');
    if (was) {
      const r = w.prev; w.classList.remove('dwin-max');
      this.syncMax(); // 꽉 찬 창이 더 없으면 컴퓨터(모니터, 받침) 다시 보이게
      w.s = r.s; w.style.left = r.l + 'px'; w.style.top = r.t + 'px'; w.style.width = r.w + 'px'; w.style.height = r.h + 'px';
    } else {
      w.prev = { l: parseFloat(w.style.left), t: parseFloat(w.style.top), w: w.offsetWidth, h: w.offsetHeight, s: w.s };
      // 전체화면: 뒤의 컴퓨터는 빼고 맥 화면만 브라우저 창 가득 (독, 제목줄은 그대로)
      PG.set(1); stage.classList.add('maxed');
      const W = this.el.clientWidth, H = this.el.clientHeight - this.top() - this.dockH();
      w.classList.add('dwin-max');
      w.s = W < 600 ? 1 : Math.min((W - 2) / 1440, (H - 40) / 900); // 실험 화면도 커진 창에 맞게 키움 (모바일은 원래 크기 그대로)
      w.style.left = '0px'; w.style.top = this.top() + 'px'; w.style.width = W + 'px'; w.style.height = H + 'px';
    }
    this.fit(w); this.focus(w);
    // 맥처럼 커지고 줄어드는 움직임 (FLIP)
    const to = w.getBoundingClientRect();
    w.animate([{ transformOrigin: '0 0', transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width}, ${from.height / to.height})` },
      { transformOrigin: '0 0', transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.2,.9,.25,1)' });
  },
  // 메뉴바 아래 = 아이콘, 창이 들어갈 수 있는 맨 위
  top() { return 0; }, // 메뉴바를 없애서 맨 위부터 쓸 수 있음
  // 아래 독이 차지하는 높이 (아이콘, 처음 창 크기가 독 뒤로 숨지 않게)
  dockH() { const d = this.dockEl; if (this.el.classList.contains('dock-hidden')) return 0; return d && d.offsetHeight ? this.el.clientHeight - d.offsetTop : 0; }, // 독이 숨어 있으면 맨 아래까지 씀
  // 처음 크기: 실험은 1440x900 화면을 통째로 줄여서 넣고, 그 배율(s)을 기억해 둠
  size(w) {
    const W = this.el.clientWidth, H = this.el.clientHeight - this.top() - this.dockH();
    if (W < 600) {
      // 모바일: 창은 바탕화면 폭에 맞추고, 실험은 좁은 화면용으로 그려지게 (1440 화면을 통째로 줄이면 글씨가 안 보임)
      const ww = W - 16;
      w.style.width = ww + 'px'; w.style.height = 'auto';
      if (w.classList.contains('dwin-small')) w.style.height = Math.min(H - 20, w.offsetHeight) + 'px';
      else { w.s = 1; w.style.height = (H - 112) + 'px'; }
    } else if (w.classList.contains('dwin-small')) {
      w.style.width = '300px'; w.style.height = 'auto';
      w.style.height = Math.min(H - 20, w.offsetHeight) + 'px';
    } else {
      const ww = Math.max(260, Math.min(W * 0.78, (H - 80) * 1440 / 900));
      w.s = (ww - 2) / 1440;
      w.style.width = ww + 'px'; w.style.height = (900 * w.s + 40) + 'px';
    }
  },
  // 창을 바탕화면 안에 두고, 실험 화면은 창 크기만큼 넓어지거나 좁아짐 (배율은 그대로라 진짜 창처럼 내용이 다시 배치됨)
  fit(w) {
    const W = this.el.clientWidth, H = this.el.clientHeight, T = this.top();
    w.style.width = Math.min(w.offsetWidth, W) + 'px';
    w.style.height = Math.min(w.offsetHeight, H - T) + 'px';
    w.style.left = Math.max(0, Math.min(parseFloat(w.style.left), W - w.offsetWidth)) + 'px';
    w.style.top = Math.max(T, Math.min(parseFloat(w.style.top), H - w.offsetHeight)) + 'px';
    const sc = w.querySelector('.exp-screen');
    if (sc && w.s) {
      const f = sc.querySelector('iframe');
      sc.style.setProperty('--s', w.s);
      f.style.width = sc.clientWidth / w.s + 'px'; f.style.height = sc.clientHeight / w.s + 'px';
    }
  },
  // 네 모서리 어디서든 끌어서 크기 조절 (왼쪽, 위쪽 모서리는 반대편을 고정한 채 늘어남)
  resizeWin(w) {
    w.querySelectorAll('.dwin-resize').forEach((h) => {
      const c = h.dataset.c; let st = null;
      h.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
        st = { x: e.clientX, y: e.clientY, w: w.offsetWidth, h: w.offsetHeight, l: parseFloat(w.style.left), t: parseFloat(w.style.top) };
        h.setPointerCapture(e.pointerId); w.classList.add('moving'); this.focus(w);
      });
      h.addEventListener('pointermove', (e) => {
        if (!st) return;
        const dx = e.clientX - st.x, dy = e.clientY - st.y, T = this.top();
        const right = st.l + st.w, bottom = st.t + st.h;
        if (c.includes('e')) w.style.width = Math.max(220, Math.min(this.el.clientWidth - st.l, st.w + dx)) + 'px';
        if (c.includes('s')) w.style.height = Math.max(140, Math.min(this.el.clientHeight - st.t, st.h + dy)) + 'px';
        if (c.includes('w')) { const l = Math.max(0, Math.min(right - 220, st.l + dx)); w.style.left = l + 'px'; w.style.width = right - l + 'px'; }
        if (c.includes('n')) { const t = Math.max(T, Math.min(bottom - 140, st.t + dy)); w.style.top = t + 'px'; w.style.height = bottom - t + 'px'; }
        this.fit(w);
      });
      const end = () => { st = null; w.classList.remove('moving'); };
      h.addEventListener('pointerup', end); h.addEventListener('pointercancel', end);
    });
  },
  focus(w) { this.wins.forEach((x) => x.classList.toggle('front', x === w)); w.style.zIndex = ++this.z; },
  close(w) { if (!w) return; this.wins.delete(w.app.name); w.remove(); this.syncMax(); this.syncDock(); },
  // 맥의 '독 자동 숨기기': 창이 하나라도 열려 있으면 독이 스윽 내려가 숨고, 화면 맨 아래로 마우스를 가져가면 다시 올라옴
  syncDock() {
    if (!this.dockHot && this.dockEl) {
      this.dockHot = document.createElement('div');
      this.dockHot.className = 'dock-hot';
      this.dockEl.before(this.dockHot);
    }
    this.el.classList.toggle('dock-hidden', this.wins.size > 0);
  },
  syncMax() { const st = $('#pgStage'); if (st && !this.el.querySelector('.dwin-max')) st.classList.remove('maxed'); },
  dragWin(w) {
    const bar = w.querySelector('.dwin-bar'); let st = null;
    bar.addEventListener('pointerdown', (e) => {
      if (e.target.closest('.dwin-btn') || w.classList.contains('dwin-max')) return; // 꽉 찬 창은 고정
      st = { x: e.clientX, y: e.clientY, l: parseFloat(w.style.left), t: parseFloat(w.style.top) };
      bar.setPointerCapture(e.pointerId); w.classList.add('moving'); document.body.classList.add('win-dragging');
    });
    bar.addEventListener('pointermove', (e) => {
      if (!st) return;
      w.style.left = st.l + e.clientX - st.x + 'px'; w.style.top = st.t + e.clientY - st.y + 'px'; this.fit(w);
    });
    const end = () => { st = null; w.classList.remove('moving'); document.body.classList.remove('win-dragging'); };
    bar.addEventListener('pointerup', end); bar.addEventListener('pointercancel', end); bar.addEventListener('lostpointercapture', end);
  },
};

/* ---------- 4-1. PLAYGROUND: 아이맥에 다가가기 ---------- */
// 스크롤(트랙패드 두 손가락), 핀치, 키보드, 터치로 모니터에 다가가고, 화면이 꽉 차면 바탕화면(Desk)을 쓸 수 있음.
// 화면 바깥(베젤, 배경)을 누르면 다시 멀어짐. 줌 전에는 화면이 눌리지 않고 모니터를 누르면 다가감.
const PG = {
  cur: 0, target: 0, p: 0, running: false, tx: 0, ty: 0, cx: 0, cy: 0,
  ease: (t) => t * t * (3 - 2 * t),
  lerp: (a, b, t) => a + (b - a) * t,
  active: () => document.body.dataset.page === 'playground',
  set(v) { this.target = Math.min(1, Math.max(0, v)); },
  init() {
    this.stage = $('#pgStage'); if (!this.stage) return;
    this.rig = $('#pgRig'); this.bg = $('#pgBg'); this.glass = $('.pg-glass');
    const st = this.stage;
    window.addEventListener('wheel', (e) => {
      if (!this.active()) return;
      if (innerWidth < 900 && this.target < .5) return; // 좁은 화면은 페이지가 스크롤됨: 스크롤로 다가가지 않고 기기를 눌러서 다가감
      // 열린 창 위에서는 창 안 스크롤을 우선 (핀치는 브라우저 확대를 막고 줌으로 씀)
      if (!e.ctrlKey && this.p > 0.9 && e.target.closest && e.target.closest('.dwin')) return;
      e.preventDefault();
      this.set(this.target + e.deltaY * (e.ctrlKey ? 0.012 : 0.0016));
      this.settleSoon();
      window.dispatchEvent(new Event('scroll')); // 오른쪽 위 토끼가 같이 반응하게
    }, { passive: false });
    let gs = 1; // Safari 트랙패드 핀치
    window.addEventListener('gesturestart', (e) => { if (!this.active()) return; e.preventDefault(); gs = e.scale; });
    window.addEventListener('gesturechange', (e) => { if (!this.active()) return; e.preventDefault(); this.set(this.target + (e.scale - gs) * 0.9); gs = e.scale; this.settleSoon(); });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') return this.esc(); // 버튼에 포커스가 있어도 Esc는 먹힘
      if (!this.active() || e.target.closest('input, textarea, button, [contenteditable]')) return;
      if (e.key === 'ArrowDown' || e.key === ' ' || e.key === '+' || e.key === '=') { e.preventDefault(); this.set(this.target + .15); }
      if (e.key === 'ArrowUp' || e.key === '-') { e.preventDefault(); this.set(this.target - .15); }
    });
    let y0 = null; // 터치: 위아래로 끌기 (줌인된 화면 안에서는 아이콘, 창 조작 우선)
    st.addEventListener('touchstart', (e) => { y0 = (this.p > 0.9 && e.target.closest('#desk')) ? null : e.touches[0].clientY; }, { passive: true });
    st.addEventListener('touchmove', (e) => { if (y0 == null || innerWidth < 900) return; /* 좁은 화면: 끌기는 페이지 스크롤 */ const y = e.touches[0].clientY; this.set(this.target + (y0 - y) * 0.004); y0 = y; this.settleSoon(); }, { passive: true });
    window.addEventListener('pointermove', (e) => { this.tx = (e.clientX / innerWidth - .5) * 2; this.ty = (e.clientY / innerHeight - .5) * 2; });
    window.addEventListener('resize', () => { clearTimeout(this.hintT); this.hintT = setTimeout(() => this.alignHint(), 60); });
    if (document.fonts) document.fonts.ready.then(() => this.alignHint());
    // 멀리 있을 땐 어디를 눌러도 다가가고(기울어진 모니터 위 클릭이 사파리에서 안 잡히는 경우 대비),
    // 꽉 찬 상태에서 화면 바깥(베젤, 배경)을 누르면 멀어짐
    st.addEventListener('click', (e) => {
      if (this.target < .5) {
        // 멀리 있을 땐 모니터(화면 위 사각 영역)를 눌렀을 때만 다가감. 바깥 배경을 누르면 아무 일 없음
        const r = this.rig.getBoundingClientRect();
        if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) this.set(1);
      }
      // (창 닫기처럼 누른 요소가 클릭 도중 지워진 경우도 바탕화면 안을 누른 것으로 봄: 이벤트 경로로 확인)
      else if (!e.composedPath().some((el) => el.id === 'desk')) this.set(0);
    });
  },
  // 입력이 멈추면 어중간한 줌을 자석처럼 끝으로 붙임 (거의 다 다가갔는데 화면이 안 눌리는 상태 방지)
  settleSoon() {
    clearTimeout(this.settleT);
    this.settleT = setTimeout(() => { if (this.target > 0.75) this.set(1); else if (this.target < 0.2) this.set(0); }, 180);
  },
  // Esc: 맥처럼 꽉 찬 창이 있으면 먼저 원래 크기로, 없으면 화면에서 빠져나옴 (멀리서 보기)
  esc() {
    if (!this.active() || this.target < 0.5) return;
    const max = [...document.querySelectorAll('#desk .dwin.dwin-max')].sort((a, b) => (+b.style.zIndex || 0) - (+a.style.zIndex || 0))[0];
    if (max) Desk.maximize(max); else this.set(0);
  },
  // 들어오면 모니터 화면 가운데에서 반투명 동그라미가 누르라는 듯 세 번 반짝이고 사라짐
  tapHint() {
    const disp = this.rig && this.rig.querySelector('.pg-display');
    if (!disp || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let h = disp.querySelector('.pg-tap');
    if (!h) { h = document.createElement('span'); h.className = 'pg-tap'; h.setAttribute('aria-hidden', 'true'); disp.appendChild(h); }
    h.getAnimations().forEach((a) => a.cancel());
    clearTimeout(this.tapT);
    this.tapT = setTimeout(() => {
      if (this.target > .3) return; // 이미 다가가고 있으면 생략
      h.animate([
        { opacity: 0, transform: 'translate(-50%, -50%) scale(.55)' },
        { opacity: .55, transform: 'translate(-50%, -50%) scale(.8)', offset: .25 },
        { opacity: 0, transform: 'translate(-50%, -50%) scale(1.35)' },
      ], { duration: 900, iterations: 3, easing: 'ease-out' });
    }, 700);
  },
  enter() { this.tapHint(); this.cur = this.target = 0; this.render(); if (!this.running) { this.running = true; this.frame(); } requestAnimationFrame(() => this.alignHint()); },
  // 가로(넓은) 화면: 'Experiments' 소개글 윗선을 맥(모니터 테두리) 윗선에 맞춤. 맥 크기, 자리는 화면 크기에 따라 바뀌므로 잴 때마다 다시
  alignHint() {
    const hint = this.stage && this.stage.querySelector('.pg-hint'), mon = this.rig && this.rig.querySelector('.pg-monitor');
    if (!hint || !mon) return;
    if (innerWidth < 900) { hint.style.top = ''; return; } // 좁은 화면은 CSS 배치 그대로
    if (!this.active()) return;
    // 멀리서 볼 때(줌 전, --p 0)의 맥 자리로, 기울기(마우스 따라 살짝)는 빼고 잼. 다 재면 원래대로
    const rx = this.rig.style.getPropertyValue('--rx'), ry = this.rig.style.getPropertyValue('--ry'), p0 = this.stage.style.getPropertyValue('--p');
    this.rig.style.setProperty('--rx', '0deg'); this.rig.style.setProperty('--ry', '0deg'); this.stage.style.setProperty('--p', '0');
    // 맥 크기: 오른쪽 여백 = 소개글 왼쪽 여백(About 글과 같은 시작선). 맥 왼쪽 끝은 그대로 두고 크기만 맞춤
    this.rig.style.removeProperty('--s0'); this.rig.style.removeProperty('--dx0');
    const tag = hint.querySelector('.item-tag') || hint, m = tag.getBoundingClientRect().left;
    const r0 = mon.getBoundingClientRect(), S0 = .58, W = document.documentElement.clientWidth;
    const want = W - m - r0.left;
    if (want > 100 && r0.width) {
      const k = want / r0.width;
      this.rig.style.setProperty('--s0', (S0 * k).toFixed(4));
      this.rig.style.setProperty('--dx0', ((r0.left + want / 2) - (r0.left + r0.width / 2)).toFixed(1) + 'px'); // 크기는 가운데 기준으로 바뀌므로 가운데를 옮겨 왼쪽 끝을 지킴
    }
    const top = mon.getBoundingClientRect().top - this.stage.getBoundingClientRect().top;
    this.rig.style.setProperty('--rx', rx); this.rig.style.setProperty('--ry', ry); this.stage.style.setProperty('--p', p0);
    hint.style.top = Math.round(top) + 'px';
  },
  frame() {
    if (!this.active()) { this.running = false; return; }
    this.cur = this.lerp(this.cur, this.target, .09);
    if (Math.abs(this.cur - this.target) < .0005) this.cur = this.target;
    this.cx = this.lerp(this.cx, this.tx, .06); this.cy = this.lerp(this.cy, this.ty, .06);
    const k = 1 - this.p; // 다가갈수록 기울기가 줄어 꽉 차면 0 (평면이라 클릭, 드래그가 정확함)
    this.rig.style.setProperty('--ry', (this.cx * 2.4 * k).toFixed(3) + 'deg');
    this.rig.style.setProperty('--rx', (-this.cy * 1.8 * k).toFixed(3) + 'deg');
    this.glass.style.setProperty('--gx', (this.cx * -14).toFixed(2));
    this.glass.style.setProperty('--gy', (this.cy * -10).toFixed(2));
    this.render();
    requestAnimationFrame(() => this.frame());
  },
  render() {
    this.p = this.ease(Math.min(1, Math.max(0, this.cur)));
    this.stage.style.setProperty('--p', this.p.toFixed(4));
    this.stage.classList.toggle('zoomed', this.p > 0.9);
    this.stage.classList.toggle('full', this.p >= 0.999);
    document.body.style.setProperty('--pg-p', this.p.toFixed(4)); // 다가갈수록 위쪽 헤더가 사라짐
    document.body.classList.toggle('pg-zoomed', this.p > 0.6);
    // 배경은 어둡게 하지 않음: 사이트 배경색 그대로 두고, 모니터 바깥만 블러 (CSS .pg-bg)
  },
};

/* ---------- 4-2. PLAYGROUND: 실험실에서만 뛰어다니는 토끼 ---------- */
// 헤더 토끼와는 다른 토끼. 실험실 무대(#pgStage) 안에서만 살고, 다른 페이지로 따라가거나 날아가지 않음.
// 모니터에 다가가면 모니터 뒤로 가려짐. 마우스를 대면 얼음, 끌어서 옮길 수 있고, 누르면 토끼 다운로드 창
const Roamer = {
  x: 0, y: 0, target: null, rest: 0, held: false, hover: false,
  init() {
    const stage = $('#pgStage'), src = document.querySelector('#homeBadge .bunny-jump:not(.bunny-top)');
    if (!stage || !src) return;
    const el = document.createElement('button');
    el.type = 'button'; el.className = 'bunny-badge pg-roamer'; el.setAttribute('aria-label', 'Desktop bunny download');
    const svg = src.cloneNode(true); el.appendChild(svg);
    stage.appendChild(el);
    this.el = el; this.stage = stage;
    this.drag();
    let last = performance.now();
    const step = (now) => { const dt = Math.min(50, now - last); last = now; this.tick(now, dt); requestAnimationFrame(step); };
    requestAnimationFrame(step);
  },
  active() { return document.body.dataset.page === 'playground'; },
  // 뛰는 범위: 무대 안, 헤더 아래부터 가장자리에 잘리지 않게
  bounds() {
    const W = this.stage.clientWidth, H = this.stage.clientHeight, w = this.el.offsetWidth || 62, h = this.el.offsetHeight || 54, M = 14;
    const navB = (($('.nav') && $('.nav').getBoundingClientRect().bottom) || 56) - this.stage.getBoundingClientRect().top;
    return { x0: M, x1: Math.max(M, W - M - w), y0: Math.max(M, navB + 8), y1: Math.max(navB + 8, H - M - h) };
  },
  clamp(x, y) { const b = this.bounds(); return { x: Math.max(b.x0, Math.min(b.x1, x)), y: Math.max(b.y0, Math.min(b.y1, y)) }; },
  place() { this.el.style.transform = `translate(${this.x}px, ${this.y}px)`; },
  // 들어올 때마다 오른쪽 위 근처에서 시작
  enter() {
    if (!this.el) return;
    const b = this.bounds();
    this.x = b.x1; this.y = b.y0; this.target = null; this.rest = performance.now() + 600;
    this.place(); this.tone();
  },
  tick(now, dt) {
    if (!this.el || !this.active()) return;
    if (!this.started) { this.started = true; this.enter(); }
    if (this.held || this.hover || now < this.rest) return;
    if (!this.target) {
      // 뽈뽈: 몇 걸음씩 (200~330px), 좌우나 사선으로만. 너무 짧게 막히면 다시 뽑음
      for (let k = 0; k < 20; k++) {
        const dist = 200 + Math.random() * 130, side = Math.random() < (this.lastDir || 0) * -.3 + .5 ? 1 : -1, ang = (Math.random() - .5) * 1.4;
        this.target = this.clamp(this.x + side * Math.cos(ang) * dist, this.y + Math.sin(ang) * dist);
        const tx = Math.abs(this.target.x - this.x), ty = Math.abs(this.target.y - this.y);
        if (tx > 120 && ty <= tx * 1.1) { this.lastDir = Math.sign(this.target.x - this.x); break; }
      }
    }
    const dx = this.target.x - this.x, dy = this.target.y - this.y, d = Math.hypot(dx, dy), v = 0.08 * dt; // 1초에 80px
    this.el.classList.add('running'); this.el.classList.toggle('left', dx < 0);
    if (d <= v) { this.x = this.target.x; this.y = this.target.y; this.target = null; this.el.classList.remove('running'); this.rest = now + 350 + Math.random() * 900; }
    else { this.x += dx / d * v; this.y += dy / d * v; }
    this.place();
  },
  // 색: 사이트 바탕색과 가장 잘 구분되는 컬러 모드 색
  tone() {
    if (!this.el) return;
    const cs = getComputedStyle(document.documentElement);
    const hex = (h) => { h = h.trim().replace('#', ''); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); };
    const lum = (c) => { const f = (v) => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); };
    const bg = lum(hex(cs.getPropertyValue('--paper')));
    let best = null, bestC = 0;
    for (const v of ['--ink', '--stone', '--point']) {
      const val = cs.getPropertyValue(v).trim(); if (!/^#[0-9a-f]{6}$/i.test(val)) continue;
      const l = lum(hex(val)), c = (Math.max(l, bg) + .05) / (Math.min(l, bg) + .05);
      if (c > bestC) { bestC = c; best = val; }
    }
    if (best) this.el.style.setProperty('--bunny', best);
  },
  drag() {
    const el = this.el; let st = null, moved = false;
    el.addEventListener('pointerdown', (e) => { st = { x: e.clientX, y: e.clientY, ox: this.x, oy: this.y }; moved = false; el.setPointerCapture(e.pointerId); });
    el.addEventListener('pointermove', (e) => {
      if (!st) return;
      const dx = e.clientX - st.x, dy = e.clientY - st.y;
      if (!moved && Math.hypot(dx, dy) < 5) return;
      moved = true; this.held = true; this.target = null; el.classList.add('dragging', 'running');
      const c = this.clamp(st.ox + dx, st.oy + dy); this.x = c.x; this.y = c.y; this.place();
    });
    const end = () => { if (!st) return; st = null; this.held = false; el.classList.remove('dragging', 'running'); if (moved) this.rest = performance.now() + 1500; };
    el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
    el.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { this.hover = true; el.classList.add('frozen'); } });
    el.addEventListener('pointerleave', () => { this.hover = false; el.classList.remove('frozen'); });
    // 누르면 토끼 다운로드 창 (끌고 놓은 건 클릭으로 안 셈). 무대 클릭(모니터로 다가가기)으로 번지지 않게
    el.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); if (moved) { moved = false; return; } Badge.openWin(); });
  },
};

/* ---------- 0. INTRO: 피냐타 ---------- */
const Intro = {
  hits: 0,
  replay: false, // Playground에서 다시 깬 경우
  show(replay = false) {
    this.hits = 0;
    this.replay = replay;
    $('#stickCursor').classList.remove('gone', 'swing');
    // 피냐타는 항상 기본 컬러(Pink journal)에서, 깨지면 같은 바탕의 홈으로 이어지게
    this.changedTheme = Theme.current !== DEFAULT_THEME;
    Theme.apply(DEFAULT_THEME);
    const intro = $('#intro'), p = $('#pinata');
    p.className = 'pinata-wrap';
    $('#confetti').innerHTML = '';
    intro.hidden = false; intro.classList.remove('fade');
    $('#introHint').textContent = `피냐타를 ${CONFIG.hitsToBreak}번 쳐 보세요`;
    // 터치 기기(커서 없음): 막대기를 처음부터 피냐타 오른쪽 아래에 세워 둠 (누르면 그 자리로 옮겨 휘두름)
    if (matchMedia('(hover: none), (pointer: coarse)').matches || innerWidth <= 760) requestAnimationFrame(() => Intro.restStick());
    else $('#stickCursor').classList.remove('live'); // 마우스: 움직이면 나타남
  },
  // 칠 때마다 피냐타에서 작은 부스러기 동그라미가 떨어짐 (많이 칠수록 조금 더 많이)
  crumbs(r, n) {
    // 피냐타 밑에서 우수수 쏟아져 내림 (칠수록 조금 더 많이)
    const box = $('#confetti');
    const colors = Object.values(DOMAINS).map((d) => d.color);
    const count = 6 + n * 3;
    for (let i = 0; i < count; i++) {
      const el = document.createElement('i');
      const size = 6 + Math.random() * 9;
      el.style.cssText = `width:${size}px;height:${size}px;border-radius:50%;background:${colors[i % colors.length]};left:${r.left + r.width * (0.3 + Math.random() * 0.4)}px;top:${r.top + r.height * (0.82 + Math.random() * 0.1)}px;opacity:0;`;
      box.appendChild(el);
      const dx = (Math.random() - 0.5) * 70, fall = innerHeight - r.bottom + 60 + Math.random() * 40;
      const dur = 700 + Math.random() * 450, delay = Math.random() * 260;
      el.animate([
        { transform: 'translate(-50%,-50%) scale(.6)', opacity: 1 },
        { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${fall}px)) scale(1)`, opacity: 1 },
      ], { duration: dur, delay, easing: 'cubic-bezier(.45,0,.9,.6)', fill: 'forwards' }); // 중력처럼 점점 빨라짐
      setTimeout(() => el.remove(), dur + delay + 50);
    }
  },
  // 터치 기기에서 막대기 쉬는 자리: 피냐타 오른쪽 아래, 손잡이가 아래로
  restStick() {
    const sc = $('#stickCursor'), pr = $('#pinata .pinata').getBoundingClientRect();
    if (!pr.width) return;
    const w = sc.offsetWidth, h = sc.offsetHeight;
    sc.style.left = Math.min(innerWidth - w - 8, pr.right - w * 0.35) + 'px';
    sc.style.top = (pr.bottom - h * 0.2) + 'px';
    sc.classList.add('live');
  },
  hit() {
    const p = $('#pinata');
    this.hits++;
    p.classList.remove('shake', 'swing'); void p.offsetWidth; p.classList.add('shake', 'swing');
    const sc = $('#stickCursor'); sc.classList.remove('swing'); void sc.offsetWidth; sc.classList.add('swing'); // 막대기가 휘두르고 피냐타가 흔들림
    p.classList.add('crack-' + Math.min(this.hits, 2));
    const left = CONFIG.hitsToBreak - this.hits;
    $('#introHint').textContent = left > 0 ? `${left}번 더!` : '';
    if (left > 0) this.crumbs(p.querySelector('.pinata').getBoundingClientRect(), this.hits); // 칠 때마다 부스러기 조금씩
    if (left <= 0) {
      // 깨진 자리 = 동그라미들이 튀어나올 자리
      const pr = p.querySelector('.pinata').getBoundingClientRect();
      const origin = { x: pr.left + pr.width / 2, y: pr.top + pr.height / 2 };
      p.classList.add('pop');           // 피냐타가 크게 부풀었다 터짐
      $('#stickCursor').classList.add('gone'); // 터지면 막대기 커서도 사라짐
      const targets = Home.planTargets(); // 작업 동그라미가 자리 잡을 곳
      targets.arrive = performance.now() + CONFIG.pieceFlight; // 조각이 도착하는 시각
      this.confetti(origin, targets);   // 작업별 조각은 그 자리로, 나머지는 흩어지며 사라짐
      if (this.replay && this.changedTheme) {
        // 다른 모드에서 다시 깨러 왔으면 Safari 탭 막대도 기본 컬러로 맞춤
        tabStore.set(CONFIG.storageKey, '1');
        if (location.hash !== '#home') history.replaceState(null, '', '#home');
        try { sessionStorage.setItem('burstOrigin', JSON.stringify(origin)); } catch (e) {}
        if (syncBrowserBar({ burst: true, delay: 500 })) return; // Safari: 새로고침 뒤 같은 자리에서 튀어나옴
      }
      setTimeout(() => this.finish(true, origin, targets), 180);
    }
  },
  finish(burst, origin, targets) {
    tabStore.set(CONFIG.storageKey, '1');
    Home.burst = burst;
    Home.burstOrigin = origin || null;
    Home.burstTargets = targets || null;
    location.hash = 'home';
    route();
    const intro = $('#intro');
    if (!burst) { // Skip: 날아갈 조각이 없으니 기다리지 않고 바로 짧게 사라짐
      intro.classList.add('fade', 'skip-out');
      setTimeout(() => { intro.hidden = true; intro.classList.remove('fade', 'skip-out'); $('#confetti').innerHTML = ''; }, 260);
      return;
    }
    intro.classList.add('clear');   // 바탕만 먼저 투명하게: 뒤에서 홈이 드러나고 조각은 계속 날아감
    setTimeout(() => intro.classList.add('fade'), 900); // 종이 조각이 다 날아간 뒤
    setTimeout(() => { intro.hidden = true; intro.classList.remove('clear', 'fade'); $('#confetti').innerHTML = ''; }, 1400);
  },
  // 부스러기 = 작업물 동그라미와 똑같은 모양 (작게)
  confetti(o, targets) {
    const box = $('#confetti');
    for (let i = 0; i < 30; i++) {
      const w = WORKS[i % WORKS.length];
      const key = targets && i < WORKS.length; // 작업마다 하나씩: 홈 동그라미가 될 조각
      const size = key ? CONFIG.pieceSize : 12 + Math.random() * 12;
      if (key) {
        const el = makeCircle(w, size);
        el.className = 'piece';
        el.style.left = o.x + 'px'; el.style.top = o.y + 'px';
        box.appendChild(el);
        const t = targets[i];
        // 위치는 처음에 빠르게 날아가다 천천히 내려앉고, 크기는 홈 동그라미와 같은 곡선으로 계속 커짐
        const frames = [];
        for (let n = 0; n <= 14; n++) {
          const u = n / 14, pe = 1 - Math.pow(1 - u, 3);
          const sc = growPx(u * CONFIG.pieceFlight, t.rad * 2) / size;
          frames.push({ offset: u, transform: `translate(calc(-50% + ${(t.x - o.x) * pe}px), calc(-50% + ${(t.y - o.y) * pe}px)) scale(${sc})` });
        }
        el.animate(frames, { duration: CONFIG.pieceFlight, easing: 'linear', fill: 'forwards' });
        setTimeout(() => el.remove(), CONFIG.pieceFlight + 20); // 도착하면 홈 동그라미가 이어받음
        continue;
      }
      const el = makeCircle(w, size);
      el.className = 'piece';
      el.style.left = o.x + 'px'; el.style.top = o.y + 'px';
      box.appendChild(el);
      const a = Math.random() * Math.PI * 2, d = 160 + Math.random() * 380;
      el.animate([
        { transform: 'translate(-50%,-50%) scale(.4)', opacity: 1 },
        { transform: `translate(calc(-50% + ${Math.cos(a) * d * 0.6}px), calc(-50% + ${Math.sin(a) * d * 0.6}px)) scale(1)`, opacity: 1, offset: 0.55 },
        { transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d + 140}px)) scale(.8)`, opacity: 0 },
      ], { duration: 900 + Math.random() * 400, easing: 'cubic-bezier(.15,.7,.3,1)', fill: 'forwards' });
    }
  },

};

/* ---------- 시작 ---------- */
function boot() {
  Theme.init();
  Home.init();
  Work.init();
  Work.fillTitlePanel();
  Badge.init();
  Desk.init();
  PG.init();
  Roamer.init();
  // 실험 창 열기/닫기 (닫으면 실행도 멈추게 비움)
  const modal = $('#expModal'), expFrame = $('#expFrame');
  window.openExp = openExp;
  function openExp(x) {
    $('#expTitle').textContent = x.name;
    expFrame.src = 'playground/' + encodeURIComponent(x.file);
    modal.hidden = false; document.body.classList.add('exp-on');
  }
  function closeExp() { modal.hidden = true; expFrame.src = 'about:blank'; document.body.classList.remove('exp-on'); }
  $('#expClose').addEventListener('click', closeExp);
  modal.addEventListener('click', (e) => { if (e.target === modal) closeExp(); });
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !modal.hidden) closeExp(); });
  window.addEventListener('hashchange', () => { if (!modal.hidden) closeExp(); });

  // 스크롤바 너비 재기 (About 페이지 칸을 다른 페이지와 맞추는 데 씀)
  const probe = document.createElement('div');
  probe.style.cssText = 'position:absolute;top:-999px;width:100px;height:100px;overflow:scroll';
  document.body.appendChild(probe);
  // 스크롤바를 CSS로 숨겨서 자리 차이가 없으므로 0으로 둠
  document.documentElement.style.setProperty('--sbw', '0px');
  probe.remove();
  // 피냐타 돌리기: 납작한 펠트 토끼를 3D로 돌림. 좌우로 끌면 옆으로 뒤집히고, 위아래로 끌면 앞뒤로 젖혀짐
  // (살짝 끈 건 치기로 안 셈. 놓으면 그 각도 그대로)
  const pImg = $('#pinataImg');
  let rotY = 0, rotX = 0, turn = null, turned = false;
  const showView = () => { pImg.style.transform = `perspective(900px) rotateX(${rotX}deg) rotateY(${rotY}deg)`; };
  $('#pinata').addEventListener('pointerdown', (e) => { turn = { x: e.clientX, y: e.clientY, ry: rotY, rx: rotX }; turned = false; });
  window.addEventListener('pointermove', (e) => {
    if (!turn) return;
    const dx = e.clientX - turn.x, dy = e.clientY - turn.y;
    if (Math.abs(dx) > 6 || Math.abs(dy) > 6) turned = true;
    if (!turned) return;
    rotY = turn.ry + dx * 0.7;
    rotX = Math.max(-70, Math.min(70, turn.rx - dy * 0.5));
    showView();
  });
  window.addEventListener('pointerup', () => { turn = null; });
  $('#pinata').addEventListener('click', () => { if (turned) { turned = false; return; } Intro.hit(); });
  // 피냐타 화면에서는 막대기가 커서를 대신함 (술 달린 끝 = 마우스 위치)
  const stickCur = $('#stickCursor');
  $('#intro').addEventListener('pointermove', (e) => {
    const w = stickCur.offsetWidth, h = stickCur.offsetHeight;
    stickCur.style.left = (e.clientX - w * 0.17) + 'px';
    stickCur.style.top = (e.clientY - h * 0.13) + 'px';
    stickCur.classList.add('live');
  });
  $('#intro').addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') stickCur.classList.remove('live'); });
  // 터치: 누른 자리로 막대기 끝(술 달린 쪽)을 옮김. 피냐타를 누르면 hit()가 휘두름
  $('#intro').addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse') return;
    const w = stickCur.offsetWidth, h = stickCur.offsetHeight;
    stickCur.style.left = (e.clientX - w * 0.17) + 'px';
    stickCur.style.top = (e.clientY - h * 0.13) + 'px';
    stickCur.classList.add('live');
  });
  // Skip: 그냥 사라지지 않고 피냐타가 바로 깨지면서 동그라미가 튀어나옴 (한 번만)
  $('#skipBtn').addEventListener('click', () => {
    if (Intro.hits >= CONFIG.hitsToBreak) return;
    Intro.hits = CONFIG.hitsToBreak - 1; Intro.hit();
  });
  // 이력서: 파일이 생기면 CV_URL에 경로를 넣으면 다운로드됨. 지금은 잠깐 Coming soon 표시
  const cv = $('#cvBtn');
  cv.addEventListener('click', () => {
    if (CONFIG.cvUrl) { const a = document.createElement('a'); a.href = CONFIG.cvUrl; a.download = ''; a.click(); return; }
    cv.textContent = 'Coming soon';
    setTimeout(() => (cv.textContent = 'Download CV'), 1500);
  });
  // 메뉴 끝 컬러 칩: 누르면 한 바퀴 돌며 다른 컬러 모드로
  const chip = $('#shuffleBtn');
  chip.addEventListener('click', () => {
    const from = Theme.current;
    Theme.shuffle();
    moveChip(from, Theme.current); // 돌리지 않고 조각만 순서대로 이동
    syncBrowserBar();
  });

  // Safari 새로고침 뒤: 스크롤 위치 복원, 피냐타로 바꿨으면 홈에서 사탕 튀어나오게
  let restore = null, burst = false;
  try {
    restore = sessionStorage.getItem('restoreScroll'); sessionStorage.removeItem('restoreScroll');
    burst = sessionStorage.getItem('burstOnLoad') === '1'; sessionStorage.removeItem('burstOnLoad');
  } catch (e) {}
  if (burst) {
    Home.burst = true;
    try { Home.burstOrigin = JSON.parse(sessionStorage.getItem('burstOrigin') || 'null'); sessionStorage.removeItem('burstOrigin'); } catch (e) {}
  }
  route();
  if (restore && !burst) {
    // 브라우저 기본 스크롤 복원이 덮어쓰지 않게 끄고, 그린 다음에 이동
    try { history.scrollRestoration = 'manual'; } catch (e) {}
    const y = Number(restore);
    requestAnimationFrame(() => window.scrollTo(0, y));
    window.addEventListener('load', () => window.scrollTo(0, y), { once: true });
  }
  // 재방문? 아니면 피냐타 인트로
  if (!tabStore.get(CONFIG.storageKey)) Intro.show();
}
boot();

/* ---------- ABOUT: 마우스를 따라 토끼 발자국 (깡총깡총 보폭으로 찍히고, 먼저 찍힌 것부터 사라짐) ---------- */
const Paws = {
  STRIDE: 58,   // 한 번 뛰는 거리 (px)
  GAP: 150,     // 한 번 뛰고 다음 번 뛸 때까지 최소 간격 (ms): 마우스를 빨리 움직여도 좌라락 찍히지 않게
  LIFE: 2520,   // 찍힌 뒤 사라지기 시작할 때까지 (ms)
  MAX: 40,
  layer: null, last: null, dist: 0, n: 0,
  init() {
    this.layer = document.createElement('div');
    this.layer.className = 'paw-layer';
    document.body.appendChild(this.layer);
    addEventListener('pointermove', (e) => this.move(e), { passive: true });
    // 터치(모바일): 손가락으로 누른 자리에 발자국 한 번, 끌면 지나간 길을 따라 찍힘. 손을 떼면 다음 터치는 새로 시작
    addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'touch' || currentPage !== 'about' || (typeof Pack !== 'undefined' && Pack.inside(e.clientX, e.clientY))) return;
      if (e.target.closest('a, button')) return;
      this.last = null; this.stamp(e.clientX, e.clientY, -Math.PI / 2);
    }, { passive: true });
    addEventListener('pointerup', (e) => { if (e.pointerType === 'touch') this.last = null; }, { passive: true });
    addEventListener('hashchange', () => this.clear());
  },
  move(e) {
    if (currentPage !== 'about') { this.last = null; return; }
    if (e.pointerType === 'touch' && !e.pressure && e.buttons === 0) return; // 터치는 누르고 끄는 동안만
    if (typeof Pack !== 'undefined' && Pack.inside(e.clientX, e.clientY)) { this.last = null; return; } // 토끼 무리 칸에서는 발자국 대신 토끼들이 따라옴
    const p = { x: e.clientX, y: e.clientY };
    if (!this.last) { this.last = p; this.dist = this.STRIDE * 0.6; return; }
    const dx = p.x - this.last.x, dy = p.y - this.last.y, d = Math.hypot(dx, dy);
    if (d < 1) return;
    this.dist += d;
    // 빨리 움직이면 한 번에 여러 번 뛴 것처럼, 지나온 길 위에 보폭마다 하나씩
    // 지나온 길 위에 보폭마다 발자국 자리를 쌓아 두고(빈틈 없게), 찍는 건 토끼 걸음 속도로 하나씩 차례로
    // 빨리 움직일수록 보폭이 넓어짐 (빈틈없이 다 찍지는 않지만, 빠른 구간에도 드문드문 찍힘)
    const now = performance.now(), v = d / Math.max(8, now - (this.moveAt || now - 16)); this.moveAt = now; // px/ms
    this.speed = (this.speed || 0) * .7 + v * .3;
    const stride = this.STRIDE * Math.min(2.6, Math.max(1, 1 + (this.speed - .5) * 1.1));
    while (this.dist >= stride) {
      this.dist -= stride;
      const back = this.dist / d;
      this.queue.push([p.x - dx * back, p.y - dy * back, Math.atan2(dy, dx)]);
    }
    if (this.queue.length > 24) this.queue.splice(0, this.queue.length - 24); // 너무 밀리면 오래된 자리는 건너뜀
    this.pump();
    this.last = p;
  },
  // 도안(images/bunny-footprint.svg)을 발 하나씩 나눠 코드 안에 직접 넣음: 파일로 열어도(file://) 막히지 않게
  PAWS: {
    fl: `<path d="M26.9,32.3c-5.43.36-12.31-13.66-4.83-17.73,4.39-2.39,8.18-.78,8.77,4.4.39,3.41.59,13.03-3.95,13.33Z"/><path d="M22.77,1.89c2.61-4.72,6.02.37,5.03,5.03-1.91,8.91-6.91-1.62-5.03-5.03Z"/><path d="M18.19,3.58c4.08.08,3.65,9.43.9,9.99-3.66-.66-5.34-10.08-.9-9.99Z"/><path d="M35.93,6.86c.17,4.04-5.71,10.15-6,1.85-.24-6.81,5.79-6.85,6-1.85Z"/>`,
    fr: `<path d="M66.17,17.2c1.65-1.68,4.01-1.16,5.9-.1,10.85,6.07-3.78,21.62-9.12,16.07-2.5-2.6,1.03-13.75,3.22-15.97Z"/><path d="M77.75,18.73c-3.2-1.17.41-10.56,3.8-9.24,4.44,1.73-.14,9-3.8,9.24Z"/><path d="M72.56,5.91c2.94-3.9,7.02-1.16,4.15,4.07-4.69,8.53-7-.28-4.15-4.07Z"/><path d="M63.96,8.27c0-.15.05-2.02,1.33-3.28.56-.56,1.05-.68,1.17-.71.75-.18,1.47.13,1.74.31,1.79,1.22.43,8.09-1.44,8.31-1.18.14-2.84-2.35-2.8-4.64Z"/>`,
    hl: `<path d="M10.36,87.75c.85-3.44,3.98-5.8,7.23-6.81,5.35-1.67,7.26,2.96,8.56,7.23s4.84,18.42,4.51,22.48c-.55,6.93-7.84,1.78-10.53-.74-5.11-4.77-11.56-14.89-9.77-22.16Z"/><path d="M9.41,64.1c1.18-1.07,2.62-1.27,4.04-.65,2.74,1.18,3.85,7.47,3.66,10.2-.39,5.46-4.06,3.6-6.23.32-1.59-2.4-4.12-7.46-1.47-9.86Z"/><path d="M20.88,65.35c1.53-1.63,4.31-1.38,5.75.19,2.21,2.41,1.74,7.46.37,10.21-4.24,8.54-9.06-7.27-6.13-10.4Z"/><path d="M.94,71.67c2.94-3.07,5.62-.81,7.07,2.31.7,1.51,1.99,7.34,1.04,8.71-1.93,2.79-6.53-1.85-7.65-3.64-1.19-1.89-2.22-5.55-.46-7.38Z"/>`,
    hr: `<path d="M84.21,108.8c-1.44,5.71-4.48,12.9-9.67,16.23-5.69,3.64-5.73-7.09-5.86-10.24-.16-4.04-.55-17.36.81-20.45.21-.48.54-1.35,1.36-2.08,2.26-2.02,6.4-1.61,8.75-.33,6.26,3.39,4.94,15.52,4.6,16.88Z"/><path d="M81.1,78.02c-.19,2.14-1.8,7.96-4.07,8.58-2.88.78-3.61-4.7-3.75-6.57-.24-3.13.2-8.59,4.65-7.75,2.94.56,3.39,3.21,3.17,5.74Z"/><path d="M62.88,77.9c1.95-2.38,4.76-2.68,6.45.11,1.33,2.19,1.59,10.24-.82,11.71-.29.18-.9.35-1.24.28-3.49-.65-6.72-9.28-4.39-12.11Z"/><path d="M84.44,77.99c1.01-1,3.21-.94,4.36-.2,2.45,1.6,2.45,4.9,1.61,7.4-.68,2.05-4.13,8.14-6.56,5.16-1.83-2.26-1.53-10.26.58-12.36Z"/>`,
  },
  queue: [],
  // 쌓인 발자국 자리를 하나씩 찍음: 밀려 있을수록 조금 빨리 (그래도 한꺼번에 좌라락은 아님)
  pump() {
    if (this.pumping || !this.queue.length) return;
    this.pumping = true;
    const next = () => {
      if (!this.queue.length || currentPage !== 'about') { this.pumping = false; this.queue.length = 0; return; }
      this.stamp(...this.queue.shift());
      setTimeout(next, Math.max(70, this.GAP - this.queue.length * 12));
    };
    next();
  },
  stamp(x, y, ang) {
    // 한 번 뛸 때 네 발: 앞발 둘이 먼저 톡톡, 이어서 뒷발 둘 (같은 자리, 같은 방향)
    const side = (this.n++ % 2 ? 1 : -1) * 5; // 뛸 때마다 좌우로 살짝 번갈아
    [['fl', 0], ['fr', 45], ['hl', 105], ['hr', 150]].forEach(([k, d]) => setTimeout(() => this.put(k, x, y, ang, side), d));
  },
  put(k, x, y, ang, side) {
    if (currentPage !== 'about') return;
    const el = document.createElement('i');
    el.className = 'paw';
    el.innerHTML = `<svg viewBox="0 0 90.92 125.78" aria-hidden="true">${this.PAWS[k]}</svg>`;
    // 도안은 위쪽이 앞(앞발). 가는 방향으로 돌림
    const ox = Math.cos(ang + Math.PI / 2) * side, oy = Math.sin(ang + Math.PI / 2) * side;
    el.style.transform = `translate(${x + ox}px, ${y + oy}px) translate(-50%, -50%) rotate(${ang + Math.PI / 2}rad)`;
    el.style.color = this.colorAt(x, y);
    this.layer.appendChild(el);
    setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 980); }, this.LIFE); // 2.52초 뒤 흐려지기 시작, 0.98초에 걸쳐 사라짐 (총 3.5초)
    while (this.layer.children.length > this.MAX * 4) this.layer.firstChild.remove();
  },
  // 찍히는 쪽 바탕과 대비되게: 왼쪽 판이면 오른쪽 판 색, 오른쪽 판이면 왼쪽 판 색
  colorAt(x, y) {
    const L = $('#page-about .split-left'), R = L && L.nextElementSibling;
    if (!L || !R) return '';
    const bg = (el) => { let c = getComputedStyle(el).backgroundColor; return c && c !== 'rgba(0, 0, 0, 0)' ? c : getComputedStyle(document.body).backgroundColor; };
    // 발자국이 찍히는 칸: 가로, 세로 둘 다 보고 판단 (모바일은 칸이 위아래로 쌓임)
    const lr = L.getBoundingClientRect();
    const left = x >= lr.left && x < lr.right && y >= lr.top && y < lr.bottom;
    const here = bg(left ? L : R), other = bg(left ? R : L);
    // 반대쪽 판 색이 이 바탕에서 잘 안 보이면(예: 민트 바탕에 크림) 글자색(민트 모드는 브라운)으로
    const lum = (c) => { const v = (c.match(/[\d.]+/g) || [0, 0, 0]).slice(0, 3).map((n) => { n /= 255; return n <= .03928 ? n / 12.92 : Math.pow((n + .055) / 1.055, 2.4); }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
    const a = lum(here), b = lum(other), ratio = (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
    return ratio < 2 ? THEMES[document.documentElement.dataset.theme || DEFAULT_THEME].ink : other;
  },
  clear() { if (this.layer) this.layer.innerHTML = ''; this.last = null; this.dist = 0; this.queue.length = 0; },
};
Paws.init();

/* ---------- ABOUT: Contact 칸에서 토끼 무리가 마우스(대장 토끼)를 줄지어 깡총깡총 따라감 ---------- */
var Pack = {
  N: 5, GAP: 34, SIZE: 30,
  // 사이트 키 컬러들 (테마들에서 쓰는 색). 지금 칸 바탕과 잘 보이는 색만 골라 씀
  KEYS: ['#E0457E', '#2C5E60', '#F6ECB2', '#7563D8', '#A1F0EA', '#F7A58F', '#1F6B2A', '#FFD4E7', '#4B2B26', '#F4D0B5'],
  zone: null, layer: null, buns: [], mouse: null, raf: 0,
  init() {
    const src = document.querySelector('#homeBadge .bunny-jump:not(.bunny-top)');
    this.zone = $('#page-about .split-left');
    if (!src || !this.zone) return;
    this.zone.classList.add('pack-zone');
    this.layer = document.createElement('div'); this.layer.className = 'pack-layer'; this.zone.appendChild(this.layer);
    for (let i = 0; i < this.N; i++) {
      const el = document.createElement('i'); el.className = 'pack-bunny';
      const svg = src.cloneNode(true); svg.classList.remove('bunny-jump'); el.appendChild(svg);
      this.layer.appendChild(el); this.buns.push({ el, x: 0, y: 0, vx: 0, left: false, run: false });
    }
    // 마우스는 올리기만 해도, 터치는 누른 자리(끌면 따라감)로 토끼 무리가 따라옴. 손을 떼도 그 자리에 남아 있음
    const lead = (e) => { if (this.inside(e.clientX, e.clientY)) { const r = this.zone.getBoundingClientRect(); this.mouse = { x: e.clientX - r.left, y: e.clientY - r.top }; } };
    addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' || (e.pointerType === 'touch' && e.buttons)) lead(e); }, { passive: true });
    addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch' && !e.target.closest('a, button')) lead(e); }, { passive: true });
    addEventListener('hashchange', () => setTimeout(() => this.start(), 0));
    addEventListener('resize', () => this.home());
    this.start();
  },
  inside(x, y) { if (!this.zone || currentPage !== 'about') return false; const r = this.zone.getBoundingClientRect(); return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; },
  // 처음엔 칸 아래쪽에 한 줄로 앉아 있음
  home() {
    if (!this.zone) return;
    const r = this.zone.getBoundingClientRect(), pad = parseFloat(getComputedStyle(this.zone).paddingLeft) || 24;
    // 첫 토끼 왼쪽 끝 = 글 시작선 (토끼 자리는 가운데 기준이라 반 폭만큼 더)
    const x0 = Math.min(r.width - 40, pad + this.SIZE / 2);
    // 모바일: Download CV 아래에 간격을 두고 한 줄로. 넓은 화면은 칸 아래쪽
    const cv = this.zone.querySelector('.cv-btn'), mobile = innerWidth <= 760;
    const y0 = mobile && cv ? cv.getBoundingClientRect().bottom - r.top + 30 + this.SIZE : r.height - 70;
    this.buns.forEach((b, i) => { b.x = x0 + i * this.GAP; b.y = y0; });
    this.mouse = null; this.paint(); this.recolor();
  },
  recolor() {
    const bg = getComputedStyle(this.zone).backgroundColor, base = bg && bg !== 'rgba(0, 0, 0, 0)' ? bg : getComputedStyle(document.body).backgroundColor;
    const lum = (c) => { const v = (c.match(/[\d.]+/g) || [0, 0, 0]).slice(0, 3).map((n) => { n /= 255; return n <= .03928 ? n / 12.92 : Math.pow((n + .055) / 1.055, 2.4); }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
    const hex2rgb = (h) => `rgb(${parseInt(h.slice(1, 3), 16)},${parseInt(h.slice(3, 5), 16)},${parseInt(h.slice(5, 7), 16)})`;
    const L = lum(base), ok = this.KEYS.filter((h) => { const l = lum(hex2rgb(h)); return (Math.max(l, L) + .05) / (Math.min(l, L) + .05) > 2.4; });
    const th = THEMES[document.documentElement.dataset.theme || DEFAULT_THEME];
    const pool = th && th.pack ? th.pack : ok.length >= 2 ? ok : this.KEYS; // 테마에 정해 둔 토끼 색이 있으면 그것만
    this.buns.forEach((b, i) => { b.el.style.color = pool[i % pool.length]; });
  },
  start() {
    cancelAnimationFrame(this.raf);
    if (currentPage !== 'about' || !this.zone) return;
    this.home();
    const step = () => {
      if (currentPage !== 'about') return;
      this.tick(); this.raf = requestAnimationFrame(step);
    };
    this.raf = requestAnimationFrame(step);
  },
  tick() {
    if (!this.mouse) { this.buns.forEach((b) => this.setRun(b, false)); return; }
    // 대장 = 마우스. 첫 토끼는 마우스 뒤에, 다음 토끼는 앞 토끼 뒤에 GAP만큼 떨어져 줄지어 따라감
    // 헤더 밑으로는 못 들어감: 토끼 윗면이 헤더 아래선까지만 (칸 좌표)
    const navB = (($('.nav') && $('.nav').getBoundingClientRect().bottom) || 56) - this.zone.getBoundingClientRect().top;
    const minY = navB + this.SIZE + 4;
    let lead = { x: this.mouse.x, y: Math.max(minY, this.mouse.y + this.SIZE * .35) };
    this.buns.forEach((b, i) => {
      const dx = lead.x - b.x, dy = lead.y - b.y, d = Math.hypot(dx, dy), want = i ? this.GAP : this.GAP * .9;
      let mx = 0, my = 0;
      if (d > want) { const k = Math.min(1, (d - want) / d) * .16; mx = dx * k; my = dy * k; }
      b.x += mx; b.y = Math.max(minY, b.y + my);
      const moving = Math.hypot(mx, my) > .35;
      if (Math.abs(mx) > .3) b.left = mx < 0;
      this.setRun(b, moving);
      lead = b;
    });
    this.paint();
  },
  setRun(b, on) { if (b.run !== on) { b.run = on; b.el.classList.toggle('running', on); } },
  paint() { this.buns.forEach((b) => { b.el.style.transform = `translate(${b.x - this.SIZE / 2}px, ${b.y - this.SIZE}px)`; b.el.classList.toggle('left', b.left); }); },
};
Pack.init();

/* ---------- HOME: 'drop something interesting here' 글자가 동그라미처럼 쫀득하게 톡톡 등장 ---------- */
var DropText = { // var: 첫 화면(홈)에서 route가 먼저 불려도 에러 없이 넘어가게
  split() {
    const p = $('#dropText');
    if (!p || p.dataset.split) return p;
    const text = p.textContent.trim();
    p.setAttribute('aria-label', text);
    // 단어는 한 덩어리(줄바꿈 안 되게), 글자는 하나씩 움직이게
    p.innerHTML = text.split(' ').map((w) => `<span class="dt-word" aria-hidden="true">${[...w].map((c) => `<span class="dt-ch">${c}</span>`).join('')}</span>`).join(' ');
    p.dataset.split = '1';
    return p;
  },
  play() {
    const p = this.split();
    if (!p || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    p.querySelectorAll('.dt-ch').forEach((c, i) => c.animate([
      { opacity: 0, transform: 'translateY(.7em) scale(.6, .75)' },
      { opacity: 1, transform: 'translateY(-.18em) scale(.95, 1.1)', offset: .45 },
      { transform: 'translateY(.06em) scale(1.06, .94)', offset: .7 },
      { transform: 'translateY(-.02em) scale(.99, 1.01)', offset: .86 },
      { opacity: 1, transform: 'none' },
    ], { duration: 900, delay: 120 + i * 28, easing: 'cubic-bezier(.25,.8,.35,1)', fill: 'backwards' }));
  },
};
DropText.split();

// 처음 열 때도 토끼가 헤더 자리에 앉게 (폰트가 늦게 와서 이름 폭이 바뀐 뒤 한 번 더)
// 새로고침(처음 열 때)은 토끼가 헤더 자리에 그냥 있게: 처음 잠깐은 크기, 위치 전환 없이 바로 놓음
Badge.snapUntil = performance.now() + 2500;
{ const bd = document.getElementById('homeBadge'); if (bd) bd.style.transition = 'none'; }
addEventListener('load', () => setTimeout(() => { if (!Badge.free) Badge.settle(false); }, 60));
if (document.fonts) document.fonts.ready.then(() => { if (!Badge.free) Badge.settle(false); });

// 헤더 이름 AUDREY 글자의 왼쪽 끝 위치를 CSS 변수로: About의 Contact, Playground 소개글을 여기에 맞춰 정렬
function syncHeaderLeft() {
  const l = document.querySelector('.nav .logo');
  if (!l) return;
  // AUDREY 글자가 실제로 시작하는 위치 (앞의 토끼 자리는 빼고)
  const tn = [...l.childNodes].find((n) => n.nodeType === 3 && n.textContent.trim());
  let x = l.getBoundingClientRect().left;
  if (tn) { const r = document.createRange(); r.selectNodeContents(tn); x = r.getBoundingClientRect().left; }
  if (x > 0) document.documentElement.style.setProperty('--header-left', x + 'px');
}
addEventListener('resize', syncHeaderLeft);
addEventListener('hashchange', () => setTimeout(syncHeaderLeft, 30));
addEventListener('load', syncHeaderLeft);
syncHeaderLeft();

/* ---------- 상세: 양옆에 이전/다음 작업이 반투명하게 살짝 보이고, 좌우로 슥슥 넘기기 ---------- */
var Peek = { // var: 상세페이지로 바로 열어도(처음 route가 먼저 불려도) 에러 없이
  ready: false,
  dir: 0, // 넘길 방향 (1 = 다음, -1 = 이전): 새 페이지가 그쪽에서 밀려 들어옴
  init() {
    // 평소엔 가장자리에 세로 이름표, 마우스가 그쪽 가장자리에 오면 미리보기 카드가 나옴
    document.body.classList.add('peek-c');
    const page = $('#page-project');
    ['prev', 'next'].forEach((k) => {
      const a = document.createElement('a');
      a.className = 'peek peek-' + k;
      a.innerHTML = `<span class="peek-label"><span class="peek-dot"></span><span class="peek-lname"></span><span class="peek-arrow">${k === 'next' ? '→' : '←'}</span></span>`
        + '<span class="peek-card"><span class="peek-title"></span><span class="peek-img"></span><span class="peek-name"></span></span>';
      a.addEventListener('click', () => { this.dir = k === 'next' ? 1 : -1; });
      page.appendChild(a);
    });
    $('#projectPrev').addEventListener('click', () => { this.dir = -1; });
    $('#projectNext').addEventListener('click', () => { this.dir = 1; });
    // 트랙패드/마우스 가로 스크롤로 넘기기 (한 번 넘기면 잠깐 쉼)
    let acc = 0, lock = 0;
    addEventListener('wheel', (e) => {
      if (currentPage !== 'project' || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault(); // 브라우저의 '두 손가락 밀어 뒤로 가기' 대신 작업 넘기기로
      const now = performance.now();
      if (now < lock) return;
      acc += e.deltaX;
      clearTimeout(this.accT); this.accT = setTimeout(() => (acc = 0), 180);
      if (Math.abs(acc) > 90) { lock = now + 700; this.go(acc > 0 ? 1 : -1); acc = 0; }
    }, { passive: false });
    // 터치: 옆으로 쓸어 넘기기
    let tx = null, ty = null;
    addEventListener('touchstart', (e) => { if (currentPage === 'project') { tx = e.touches[0].clientX; ty = e.touches[0].clientY; } }, { passive: true });
    addEventListener('touchend', (e) => {
      if (tx == null) return;
      const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty; tx = null;
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) this.go(dx < 0 ? 1 : -1);
    }, { passive: true });
    // 키보드 ← →
    addEventListener('keydown', (e) => {
      if (currentPage !== 'project' || (e.target.closest && e.target.closest('input, textarea, [contenteditable]'))) return;
      if (e.key === 'ArrowRight') this.go(1); else if (e.key === 'ArrowLeft') this.go(-1);
    });
  },
  go(d) {
    if (this.leaving) return;
    this.dir = d;
    const href = (d > 0 ? $('#projectNext') : $('#projectPrev')).getAttribute('href');
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { location.hash = href; return; }
    // 떠날 때: 반대쪽으로 쏙 빨려 나가듯 (짧게)
    this.leaving = true;
    const els = ['.project-head', '#projectBody', '.project-pager'].map((sel) => $('#page-project ' + sel)).filter(Boolean);
    els.forEach((el) => el.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${-d * 60}px) skewX(${d * 3}deg)` }],
      { duration: 170, easing: 'cubic-bezier(.5,0,.75,0)', fill: 'forwards' }));
    setTimeout(() => { this.leaving = false; location.hash = href; }, 160); // 사라진 상태는 새 작업이 들어올 때(enter) 풀림
  },
  fill(prev, next) {
    [['prev', prev], ['next', next]].forEach(([k, w]) => {
      const a = $('.peek-' + k); if (!a) return;
      a.href = '#project/' + w.id; a.setAttribute('aria-label', (k === 'next' ? 'Next work: ' : 'Previous work: ') + w.title);
      const img = a.querySelector('.peek-img'); img.innerHTML = '';
      const cover = WORK_IMAGES[w.id] || WORK_COVERS.has(w.id) ? `images/work/${w.id}/${COVER_FILE[w.id] || 'cover.webp'}?v=${ASSET_V}` : '';
      if (cover) img.innerHTML = `<img src="${cover}" alt="" loading="lazy">`;
      else { const c = makeCircle(w, 120); c.style.position = 'static'; img.appendChild(c); }
      a.querySelector('.peek-name').textContent = w.title;
      a.querySelector('.peek-lname').textContent = w.title;
      a.querySelector('.peek-title').textContent = w.title;
      const dot = a.querySelector('.peek-dot'); dot.innerHTML = ''; const c = makeCircle(w, 80); c.style.position = 'static'; dot.appendChild(c); // 가장자리에 반쯤 걸치는 작업 동그라미
    });
  },
  // 새 작업이 넘긴 방향에서 밀려 들어옴 (화살표, 슥슥 넘기기, 양옆 미리보기 눌렀을 때)
  enter() {
    const d = this.dir; this.dir = 0;
    ['.project-head', '#projectBody', '.project-pager'].forEach((sel) => { const el = $('#page-project ' + sel); if (el) el.getAnimations().forEach((a) => a.cancel()); });
    if (!d || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    ['.project-head', '#projectBody', '.project-pager'].forEach((sel, i) => {
      const el = $('#page-project ' + sel); if (!el) return;
      // 쫀득: 밀려 들어와 살짝 지나쳤다가 되돌아오며 말랑하게 자리 잡음
      el.animate([
        { opacity: 0, transform: `translateX(${d * 110}px) skewX(${-d * 4}deg)` },
        { opacity: 1, transform: `translateX(${-d * 14}px) skewX(${d * 1.5}deg)`, offset: .5 },
        { transform: `translateX(${d * 5}px) skewX(${-d * .6}deg)`, offset: .74 },
        { transform: `translateX(${-d * 1.5}px)`, offset: .9 },
        { opacity: 1, transform: 'none' },
      ], { duration: 820, delay: i * 70, easing: 'cubic-bezier(.25,.8,.35,1)', fill: 'backwards' });
    });
    document.querySelectorAll('.peek').forEach((p) => p.animate([{ opacity: 0 }, { opacity: '' }], { duration: 500, easing: 'ease' }));
  },
};
Peek.init(); Peek.ready = true;
if (Project.peekLater) Peek.fill(...Project.peekLater);

// 메인에서도 헤더 이름 앞에 토끼가 보이게: 토끼 배지(문구 위에서 뛰는 토끼)는 그대로 두고, 같은 그림의 멈춘 토끼를 헤더 자리에 둠
(function () {
  const src = document.querySelector('#homeBadge .bunny-jump:not(.bunny-top)'), slot = document.getElementById('logoSlot');
  if (!src || !slot) return;
  const c = src.cloneNode(true);
  c.classList.remove('bunny-jump'); c.classList.add('logo-bunny');
  slot.appendChild(c);
})();
