/* 청담 화면 코드.
   - 계산은 saju.js(window.Saju), 글은 texts.js(window.CheongdamTexts).
   - 생년월일은 이 기기(localStorage)에만 저장한다. 서버로 보내지 않는다.
   - 주소는 #/ 뒤에 붙는다: #/ 홈, #/total 총운, #/today 오늘, #/wealth 재물, #/career 직업, #/match 궁합,
     #/intimacy 속궁합, #/child 자녀 진로, #/luck 개운법, #/calendar 캘린더, #/consult 상담, #/my MY 사주,
     #/person 사람 넣기·고치기, #/menu 전체 메뉴.
   - 오늘의 운 지표(재물운, 건강운, 애정운 %)는 그날 일진과 내 사주(일간, 신강·신약, 오행 많고 적음, 일지, 성별)로 정한 해석 지표다. 확률이 아니다.
     근거와 점수표: website/design/indicator_research.md */
(function () {
  'use strict';
  var S = window.Saju, T = window.CheongdamTexts, LK = window.CheongdamLuck;
  var EL = ['나무', '불', '흙', '쇠', '물'], ELH = ['木', '火', '土', '金', '水'];
  var REL = ['same', 'output', 'wealth', 'power', 'resource'];
  var GROUPS = ['peer', 'output', 'wealth', 'officer', 'resource'];
  var WEN = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
  var WKO = ['일', '월', '화', '수', '목', '금', '토'];
  var ROLE = { self: '나', partner: '연인·배우자', child: '자녀', other: '가족·지인' };
  var view = document.getElementById('view');

  // ---------- 작은 도구 ----------
  function mod(n, m) { return ((n % m) + m) % m; }
  function rel(a, b) { return REL[mod(b - a, 5)]; }
  function h(tag, attrs) {
    var e = document.createElement(tag);
    if (attrs) for (var k in attrs) {
      var v = attrs[k];
      if (v == null || v === false) continue;
      if (k === 'text') e.textContent = v;
      else if (k === 'html') e.innerHTML = v;
      else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? '' : v);
    }
    for (var i = 2; i < arguments.length; i++) add(e, arguments[i]);
    return e;
  }
  function add(e, c) {
    if (c == null || c === false) return;
    if (Array.isArray(c)) { c.forEach(function (x) { add(e, x); }); return; }
    e.appendChild(typeof c === 'string' || typeof c === 'number' ? document.createTextNode(String(c)) : c);
  }
  function paras(list) { return (Array.isArray(list) ? list : [list]).map(function (t) { return h('p', { text: t }); }); }
  function pad(n) { return String(n).padStart(2, '0'); }
  function today() { var d = new Date(); return { y: d.getFullYear(), m: d.getMonth() + 1, d: d.getDate(), w: d.getDay() }; }
  function dateLine(t) { return t.y + '.' + pad(t.m) + '.' + pad(t.d) + ' · ' + WEN[t.w]; }

  // ---------- 문양 (운문, 수파문, 송문). 같은 선 굵기의 단순한 선으로 그린다 ----------
  var NS = 'http://www.w3.org/2000/svg';
  function sv(n, a) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); return e; }
  function spiral(cx, cy, r, turns, dir) {
    var d = '', n = 40 * turns;
    for (var i = 0; i <= n; i++) { var t = i / n, a = dir * t * turns * 2 * Math.PI, rr = r * (1 - t * 0.85); d += (i ? 'L' : 'M') + (cx + rr * Math.cos(a)).toFixed(1) + ' ' + (cy + rr * Math.sin(a)).toFixed(1); }
    return d;
  }
  var PAT = {
    cloud: function (s, c) {
      s.setAttribute('viewBox', '0 0 200 92');
      var g = sv('g', { fill: 'none', stroke: c, 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
      g.appendChild(sv('path', { d: 'M38 64 C22 64 20 46 36 45 C34 30 54 25 63 36 C66 18 92 12 103 28 C112 14 140 16 141 36 C152 30 168 38 162 52 C176 52 178 66 164 66' }));
      [[64, 52, 9, 1.6, 1], [102, 44, 12, 1.8, -1], [138, 52, 8, 1.6, 1]].forEach(function (p) { g.appendChild(sv('path', { d: spiral(p[0], p[1], p[2], p[3], p[4]) })); });
      g.appendChild(sv('path', { d: 'M6 76 C40 66 70 82 104 72 S160 62 194 74' }));
      g.appendChild(sv('path', { d: 'M30 84 C60 76 92 88 124 80 S166 74 184 80', 'stroke-width': 1.4 }));
      s.appendChild(g);
    },
    wave: function (s, c, bg) {
      s.setAttribute('viewBox', '0 0 120 64');
      var R = 16;
      [[44, [28, 60, 92]], [56, [12, 44, 76, 108]], [68, [28, 60, 92]]].forEach(function (row) {
        row[1].forEach(function (cx) {
          var cy = row[0];
          s.appendChild(sv('path', { d: 'M' + (cx - R) + ' ' + cy + ' A' + R + ' ' + R + ' 0 0 1 ' + (cx + R) + ' ' + cy + 'Z', fill: bg, stroke: 'none' }));
          [R, R - 4.5, R - 9, R - 13].forEach(function (r) { s.appendChild(sv('path', { d: 'M' + (cx - r) + ' ' + cy + ' A' + r + ' ' + r + ' 0 0 1 ' + (cx + r) + ' ' + cy, fill: 'none', stroke: c, 'stroke-width': 1.5 })); });
        });
      });
    },
    pine: function (s, c) {
      s.setAttribute('viewBox', '0 0 160 100');
      var g = sv('g', { fill: 'none', stroke: c, 'stroke-linecap': 'round' });
      g.appendChild(sv('path', { d: 'M158 70 C134 66 120 48 96 46 C76 44 60 56 36 52', 'stroke-width': 2.2 }));
      g.appendChild(sv('path', { d: 'M158 75 C132 72 118 54 96 52', 'stroke-width': 1.3 }));
      g.appendChild(sv('path', { d: 'M110 50 C106 38 96 30 86 26', 'stroke-width': 1.6 }));
      g.appendChild(sv('path', { d: 'M76 48 C70 62 60 70 50 74', 'stroke-width': 1.6 }));
      [[38, 50, 17], [86, 26, 18], [66, 44, 15], [50, 74, 14], [120, 40, 14]].forEach(function (p) {
        for (var a = -168; a <= -12; a += 13) { var r = a * Math.PI / 180; g.appendChild(sv('line', { x1: p[0], y1: p[1], x2: (p[0] + p[2] * Math.cos(r)).toFixed(1), y2: (p[1] + p[2] * Math.sin(r)).toFixed(1), 'stroke-width': 1.1 })); }
      });
      s.appendChild(g);
    }
  };
  function pat(kind, cls, bg) { var s = sv('svg', { class: cls, 'aria-hidden': 'true' }); PAT[kind](s, kind === 'pine' ? '#D9BE86' : '#B89A60', bg || '#F7F0E6'); return s; }

  // ---------- 메뉴 아이콘 ----------
  var IC = {
    total: '<rect x="7" y="4" width="20" height="26" rx="2"/><path d="M11 4v26"/><rect x="14.5" y="8" width="9" height="15" rx="1"/><text x="19" y="14.6" font-size="5.6" text-anchor="middle" fill="currentColor" stroke="none" font-family="serif" font-weight="700">四</text><text x="19" y="21" font-size="5.6" text-anchor="middle" fill="currentColor" stroke="none" font-family="serif" font-weight="700">柱</text>',
    today: '<rect x="5" y="7" width="24" height="22" rx="3"/><path d="M5 13h24M11 4v6M23 4v6"/><path d="M10 18h3M15.5 18h3M21 18h3M10 23h3M15.5 23h3"/>',
    wealth: '<ellipse cx="14" cy="26" rx="9" ry="3"/><path d="M5 26v-4M23 26v-4"/><ellipse cx="14" cy="22" rx="9" ry="3"/><path d="M5 22v-4M23 22v-4"/><ellipse cx="14" cy="18" rx="9" ry="3"/><circle cx="25" cy="10" r="5"/>',
    career: '<rect x="4" y="10" width="26" height="18" rx="3"/><path d="M12 10V7a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v3M4 17h26"/><rect x="14.5" y="15" width="5" height="4" rx="1"/>',
    match: '<circle cx="12" cy="14" r="6.5"/><circle cx="22" cy="14" r="6.5"/><path d="M9 26c2-2 5-3 8-3s6 1 8 3"/>',
    intimacy: '<path d="M17 28s-10-6-10-13a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3c0 7-10 13-10 13z"/><path d="M13 15c1-1.5 2.5-2 4-1.5"/>',
    child: '<circle cx="17" cy="9" r="4"/><path d="M9 29c0-6 3.5-10 8-10s8 4 8 10"/><path d="M6 14l3 2M28 14l-3 2"/>',
    g_item: '<rect x="6" y="13" width="22" height="15" rx="2"/><path d="M4 9h26v4H4zM17 9v19"/><path d="M17 9c-2-4-7-5-7-2s4 2 7 2c3 0 7 1 7-2s-5-2-7 2"/>',
    g_place: '<path d="M17 30s-9-8.5-9-15a9 9 0 0 1 18 0c0 6.5-9 15-9 15z"/><circle cx="17" cy="15" r="3.2"/>',
    g_time: '<circle cx="17" cy="17" r="12"/><path d="M17 10v7l5 3"/>',
    g_health: '<path d="M17 29s-11-6.5-11-14a6 6 0 0 1 11-3.3A6 6 0 0 1 28 15c0 7.5-11 14-11 14z"/><path d="M8 17h5l2-4 3 7 2-3h6"/>',
    g_action: '<circle cx="17" cy="17" r="12"/><path d="M11.5 17.5l3.8 3.8 7.4-8"/>',
    luck: '<path d="M17 4v6M17 24v6M4 17h6M24 17h6"/><circle cx="17" cy="17" r="6"/><path d="M8 8l3 3M26 8l-3 3M8 26l3-3M26 26l-3-3"/>',
  };
  function icon(k) { var s = sv('svg', { class: 'ic', viewBox: '0 0 34 34', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.9', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' }); s.innerHTML = IC[k]; return s; }
  var MENU = [
    { k: 'total', t: '사주팔자 총운', d: '타고난 기질과 인생의 큰 흐름' },
    { k: 'today', t: '오늘의 운세', d: '오늘의 운 흐름과 활용 가이드' },
    { k: 'wealth', t: '재물운', d: '재물의 흐름과 투자 타이밍' },
    { k: 'career', t: '직업운', d: '이직 · 승진 · 커리어 방향' },
    { k: 'match', t: '궁합', d: '두 사람의 기운이 만나는 결' },
    { k: 'intimacy', t: '속궁합', d: '가까워지는 온도와 리듬' },
    { k: 'child', t: '자녀 진로', d: '아이의 성향과 맞는 배움' },
    { k: 'luck', t: '개운법', d: '부족한 기운을 채우는 습관' },
  ];
  function menuCard(m, mini) {
    return h('a', { class: 'card c-' + m.k, href: '#/' + m.k }, icon(m.k), h('div', {}, h('h3', { text: m.t }), h('p', { text: m.d })), h('img', { class: 'wv', src: 'img/wave.png', alt: '', 'aria-hidden': 'true' }));
  }

  // ---------- 사람 저장 (이 기기에만) ----------
  var KEY = 'cheongdam.people.v1';
  function load() { try { var l = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(l) ? l : []; } catch (e) { return []; } }
  function save(l) { try { localStorage.setItem(KEY, JSON.stringify(l)); } catch (e) { } }
  function me() { var l = load(); return l.filter(function (p) { return p.role === 'self'; })[0] || null; }
  function byId(id) { return load().filter(function (p) { return p.id === id; })[0] || null; }
  function calc(p) {
    return S.compute({ calendar: p.calendar, leap: p.leap, year: p.y, month: p.m, day: p.d, hour: p.hh, minute: p.mm, unknownTime: p.unknown, place: p.place, trueSolar: p.trueSolar });
  }
  function nameOf(p) { return p.name || ROLE[p.role] || '이름 없음'; }
  function birthLine(p) {
    var s = (p.gender === 'female' ? '여성 · ' : p.gender === 'male' ? '남성 · ' : '') + (p.calendar === 'lunar' ? '음력 ' + (p.leap ? '윤' : '') : '양력 ') + p.y + '.' + pad(p.m) + '.' + pad(p.d);
    s += p.unknown ? ' · 시간 모름' : ' · ' + pad(p.hh) + ':' + pad(p.mm);
    var pl = S.placeById(p.place); if (pl.id !== 'seoul') s += ' · ' + pl.ko;
    return s;
  }

  // ---------- 지표와 고르기 ----------
  // 오늘의 지표 [재물운, 건강운, 애정운]: 기본 점수에 그날 일진이 내 사주와 맺는 관계를 더하고 빼서 50~95 안에 둔다.
  // 점수표와 근거(적천수, 연해자평, 삼명통회, 오행대의 등)는 website/design/indicator_research.md.
  // 같은 사람, 같은 날짜면 늘 같은 값이다. 날마다 -2~+2 의 작은 흔들림만 더한다.
  var DOHWA = [9, 6, 3, 0]; // 삼합 묶음(지지 % 4)마다의 도화: 申子辰→酉, 巳酉丑→午, 寅午戌→卯, 亥卯未→子
  function clamp(x) { return Math.max(50, Math.min(95, Math.round(x))); }
  function scores(r, gender, dp, n, cx) {
    var e = S.STEM_ELEMENT[r.dayMaster], el = r.elements, se = S.STEM_ELEMENT[dp.s], be = S.BRANCH_ELEMENT[dp.b];
    var ds = rel(e, se), db = rel(e, be), L = S.luckElements(r);
    var power = el[e] + el[(e + 4) % 5], strong = power >= 5, weak = power <= 3; // 나와 같은 기운 + 나를 돕는 기운
    var jb = r.pillars.day.b, br = S.branchRelation(dp.b, jb), yb = r.pillars.year.b;
    var many = L.many >= 0 ? L.many : -1, f = {};
    // 재물운
    var w = 70;
    if (ds === 'wealth') w += strong ? 15 : weak ? 5 : 12;
    if (db === 'wealth') w += weak ? 3 : 7;
    if (ds === 'output') w += 8 + (el[(e + 2) % 5] > 0 ? 3 : 0);
    if (ds === 'same') w += strong ? -10 : weak ? 6 : -4;
    if (ds === 'power') w -= 3;
    if (ds === 'resource') w += weak ? 2 : -3;
    if (se === L.fill) w += 5;
    if (se === many) w -= 5;
    if (br === 'combine' || br === 'triad') w += 4;
    if (br === 'clash') w -= 6;
    // 건강운 (의학적 판단이 아니라 기운의 균형으로 본 생활 지표)
    var hl = 72;
    if (se === L.fill) hl += 10;
    if (be === L.fill) hl += 5;
    if (se === many) hl -= 8;
    if (be === many) hl -= 4;
    if (ds === 'resource') hl += 6;
    if (ds === 'same') hl += weak ? 5 : strong ? -2 : 0;
    if (ds === 'power') hl += weak ? -8 : strong ? 0 : -4;
    if (ds === 'output') hl += weak ? -3 : strong ? 3 : 0;
    if (br === 'clash') hl -= 8;
    if (br === 'combine' || br === 'triad') hl += 3;
    if (br === 'same') hl -= 2;
    f.health = br === 'clash' ? 'clash' : se === many ? 'excess' : se === L.fill || be === L.fill ? 'fill' : ds === 'power' && !strong ? 'pressure' : ds === 'resource' ? 'support' : 'steady';
    // 애정운: 배우자 별은 남자 재성, 여자 관성. 성별을 모르면 둘 다 반만 본다.
    var lv = 70, star = gender === 'male' ? ['wealth'] : gender === 'female' ? ['power'] : ['wealth', 'power'];
    var hurt = gender === 'male' ? 'same' : gender === 'female' ? 'output' : '';
    var half = star.length > 1 ? 0.5 : 1, starDay = star.indexOf(ds) >= 0;
    if (starDay) {
      var big = 12;
      if (gender === 'female' && el[(e + 3) % 5] >= 4) big = 4; // 관성이 이미 많으면 덜 더한다
      if (gender === 'male' && weak) big = 7; // 재성을 감당할 힘이 약하면 덜 더한다
      lv += big * half;
    }
    if (star.indexOf(db) >= 0) lv += 5 * half;
    var stemCombine = S.stemsCombine(r.dayMaster, dp.s);
    if (stemCombine) lv += 8;
    if (br === 'combine') lv += 8;
    if (br === 'triad') lv += 5;
    if (br === 'clash') lv -= 8;
    if (hurt && ds === hurt) lv -= 6;
    var dohwa = dp.b === DOHWA[jb % 4] || dp.b === DOHWA[yb % 4];
    if (dohwa) lv += 4;
    f.love = br === 'clash' ? 'clash' : starDay ? 'partner' : br === 'combine' || br === 'triad' || stemCombine ? 'combine' : dohwa ? 'charm' : hurt && ds === hurt ? 'damage' : 'steady';
    // 용신·희신·기신, 세운·대운과 일진 (2026-12-16, design/yongsin_daeun_rules.md). cx 가 없으면 바뀌지 않는다.
    var yy = 0, ycl = false, dcl = false;
    if (cx) {
      yy = se === cx.yong ? 5 : se === cx.hee ? 3 : se === cx.gi ? -5 : 0;
      w += yy; hl += yy; lv += yy / 2;
      ycl = cx.yearB >= 0 && S.branchRelation(dp.b, cx.yearB) === 'clash';
      var dr = cx.daeunB >= 0 ? S.branchRelation(dp.b, cx.daeunB) : 'none';
      dcl = dr === 'clash';
      if (ycl) hl -= 3;
      if (dcl) w -= 3;
      if (dr === 'combine') w += 3;
      f.yongDay = se === cx.yong;
    }
    // 오늘 주의할 점 (2026-12-16): 일지 충 > 올해 충 > 대운 충 > 일지 형·파·해 > 넘침 > 누름 > 재물 나눔 > 인연 별 눌림. 없으면 steady.
    var sig = [];
    if (br === 'clash') sig.push('clash');
    if (ycl) sig.push('yearclash');
    if (dcl) sig.push('luckclash');
    // 일지와 형·파·해 (2026-12-19, C-50): 충보다 약한 마찰. 형은 건강, 파는 재물, 해는 관계를 조금 낮춘다.
    var ln = cx && cx.links ? cx.links : [];
    if (ln.indexOf('punish') >= 0) { sig.push('punish'); hl -= 4; }
    if (ln.indexOf('break') >= 0) { sig.push('break'); w -= 4; }
    if (ln.indexOf('harm') >= 0) { sig.push('harm'); lv -= 4; }
    if (many >= 0 && se === many) sig.push('excess');
    if (ds === 'power' && !strong) sig.push('pressure');
    if (ds === 'same' && !weak) sig.push('rob');
    if (hurt && ds === hurt) sig.push('damage');
    f.caution = sig.length ? sig : ['steady'];
    f.many = many;
    var j = function (k) { return ((n * 7 + k * 13) % 5) - 2; };
    return { idx: [clamp(w + j(0)), clamp(hl + j(1)), clamp(lv + j(2))], factor: f };
  }
  function dayInfo(r, y, m, d, gender) {
    var dp = S.dayPillar(y, m, d), e = S.STEM_ELEMENT[r.dayMaster];
    var rs = rel(e, S.STEM_ELEMENT[dp.s]);
    var cx = luckCtx(r, gender, y, m, d);
    var sc = scores(r, gender, dp, S.dayIndex(y, m, d, 997), cx);
    var L = S.luckElements(r);
    return { cx: cx, yongDay: !!sc.factor.yongDay, pillar: dp, rel: rs, idx: sc.idx, factor: sc.factor, text: T.today.rel[rs][S.dayIndex(y, m, d, T.today.rel[rs].length)], mood: T.today.mood[S.STEM_ELEMENT[dp.s]], fill: S.STEM_ELEMENT[dp.s] === L.fill };
  }
  // 용신과 그날의 대운·세운·월운 (luck.js). 용신은 사람마다 한 번만 계산한다.
  function luckCtx(r, gender, y, m, d) {
    if (!LK) return null;
    var ys = r._ys || (r._ys = LK.yongsin(r)), a = LK.at(r, gender, y, m, d);
    return { ys: ys, at: a, yong: ys.yong, hee: ys.hee, gi: ys.gi, yearB: a.year.b, daeunB: a.daeun ? a.daeun.b : -1, links: LK.branchLinks ? LK.branchLinks(a.day.b, r.pillars.day.b) : [] };
  }
  function gz(p) { return S.STEMS[p.s] + S.BRANCHES[p.b]; }
  function bars(idx, light, labels) {
    return h('div', { class: 'bars' + (light ? ' light' : '') }, (labels || ['재물운', '건강운', '애정운']).map(function (t, i) {
      return h('div', { class: 'barrow' }, h('span', { text: t }), h('span', { class: 'bar', role: 'img', 'aria-label': t + ' ' + idx[i] + '%' }, h('i', { style: 'width:' + idx[i] + '%' })), h('b', { text: idx[i] + '%' }));
    }));
  }
  var IDX_NOTE = '수치는 명리학적 해석 지표이며, 검증된 확률이 아닙니다.';
  // 지표 점수 → 주의 단계 (1 가볍게, 2 살펴서, 3 신중하게)
  function cautionLevel(v) { return v >= 80 ? 1 : v >= 68 ? 2 : 3; }
  var LV_WORD = ['', '가볍게', '살펴서', '신중하게'];
  var BR_KO = ['자', '축', '인', '묘', '진', '사', '오', '미', '신', '유', '술', '해'];
  // 그날 일지와 부딪히는(충) 시진: 시진 b 는 (2b-1)시부터 2시간
  function clashHour(dayBranch) {
    var b = (dayBranch + 6) % 12, s = (b * 2 + 23) % 24, e = (s + 2) % 24, z = function (x) { return (x < 10 ? '0' : '') + x + ':00'; };
    return { b: b, text: z(s) + ' – ' + z(e) };
  }
  var FUN_NOTE = 'AI 박사의 풀이는 명리학을 바탕으로 한 해석입니다. 삶의 결정은 여러 사정을 함께 살펴 스스로 내려 주세요.';
  function monthStem(y, m) { // 그달 15일 낮 기준 월주 (절기로 바뀌므로 달 초는 앞 달 흐름일 수 있다)
    var r = S.compute({ calendar: 'solar', year: y, month: m, day: 15, hour: 12, minute: 0, place: 'seoul' });
    return r.ok ? r.pillars.month : null;
  }

  // ---------- 공통 화면 조각 ----------
  function head(title, lead) {
    return h('div', { class: 'page-head' }, h('img', { class: 'cloud', src: 'img/cloud.png', alt: '', 'aria-hidden': 'true' }), h('div', { class: 'date', text: dateLine(today()) }), h('h1', { class: 'title', text: title }), lead ? h('p', { class: 'lead', text: lead }) : null);
  }
  function needPerson(title, lead, role, back) {
    return [head(title, lead), h('div', { class: 'paper' }, h('p', { text: role === 'self' ? '먼저 생년월일을 입력해 주세요. 생년월일은 이 기기에만 저장되고 어디로도 보내지 않습니다.' : (role === 'child' ? '자녀의 생년월일을 입력해 주세요.' : '상대의 생년월일을 입력해 주세요.') + ' 생년월일은 이 기기에만 저장됩니다.' }),
      h('a', { class: 'btn wide', href: '#/person?role=' + role + '&back=' + back, text: '생년월일 입력' }))];
  }
  function picker(role, selId, back) {
    var list = load().filter(function (p) { return role === 'child' ? p.role === 'child' : p.role !== 'self'; });
    return h('div', { class: 'who-pick', role: 'group', 'aria-label': '사람 고르기' },
      list.map(function (p) { return h('button', { type: 'button', 'aria-pressed': p.id === selId ? 'true' : 'false', text: nameOf(p), onclick: function () { go(back + '?id=' + p.id); } }); }),
      h('button', { type: 'button', text: '+ 새로 입력', onclick: function () { go('person?role=' + role + '&back=' + back); } }));
  }
  function pillarsView(r) {
    var cols = [['시주', r.pillars.hour], ['일주', r.pillars.day], ['월주', r.pillars.month], ['년주', r.pillars.year]];
    return h('div', { class: 'pillars' }, cols.map(function (c, i) {
      var p = c[1];
      if (!p) return h('div', { class: 'pillar' }, h('span', { class: 'lab', text: c[0] }), h('span', { class: 'none', text: '모름' }));
      var se = S.STEM_ELEMENT[p.s], be = S.BRANCH_ELEMENT[p.b];
      return h('div', { class: 'pillar' + (i === 1 ? ' day' : '') }, h('span', { class: 'lab', text: c[0] }),
        h('span', { class: 'ch c' + se, text: S.STEMS[p.s] }), h('span', { class: 'el', text: EL[se] }),
        h('span', { class: 'ch c' + be, text: S.BRANCHES[p.b] }), h('span', { class: 'el', text: EL[be] }));
    }));
  }
  function elementBars(r) {
    var max = Math.max.apply(null, r.elements) || 1;
    return h('div', { class: 'elbars' }, r.elements.map(function (n, i) {
      return h('div', { class: 'elrow' }, h('span', { class: 'c' + i, text: EL[i] }), h('span', { class: 'bar' }, h('i', { style: 'width:' + Math.round(n / max * 100) + '%;background:var(--el' + i + ')' })), h('b', { text: n }));
    }));
  }

  // ---------- 화면들 ----------
  var pages = {};

  pages.home = function () {
    var t = today(), p = me(), out = [];
    // 메인 화면 (2026-12-23 새 디자인): AI 박사와 오방색·색동. 다른 화면은 그대로 (css 의 [data-page="home"])
    out.push(h('section', { class: 'hero-baksa' },
      h('div', { class: 'hero-text' }, h('div', { class: 'date', text: dateLine(t) }),
        h('h1', { class: 'title', text: '오늘, 운을 어떻게 쓰시겠습니까?' }), h('p', { class: 'lead', text: '당신의 사주에 맞춘 일상의 의사결정 가이드' }),
        h('p', { class: 'bubble', text: '반갑습니다, AI 박사입니다. 오늘의 운을 함께 살펴볼까요?' })),
      h('img', { class: 'baksa', src: 'img/baksa.svg', alt: '', 'aria-hidden': 'true' })),
      h('div', { class: 'saek', 'aria-hidden': 'true' }, [0, 1, 2, 3, 4, 5, 6].map(function () { return h('i'); })));
    var card = h('section', { class: 'guide fest' }, h('div', { class: 'en', text: 'PERSONAL FORTUNE GUIDE' }), h('h2', { text: '오늘의 운 활용 전략' }));
    var r = p && calc(p);
    if (r && r.ok) {
      var di = dayInfo(r, t.y, t.m, t.d, p.gender);
      add(card, [h('p', { class: 'msg', text: di.text.headline }), bars(di.idx)]);
      out.push(card, h('p', { class: 'small', text: IDX_NOTE }));
    } else {
      add(card, [h('p', { class: 'msg two-line', html: '생년월일을 입력하시면 오늘의 일진과 당신의 일간으로<br>하루를 쓰는 법을 알려 드립니다.' }), h('a', { class: 'btn', href: '#/person?role=self&back=', text: '생년월일 입력' })]);
      out.push(card, h('p', { class: 'small', text: '생년월일은 이 기기에만 저장되며, 가입 없이 쓸 수 있습니다.' }));
    }
    out.push(h('h2', { class: 'more-title', text: 'AI 박사의 풀이 메뉴' }));
    out.push(h('section', { class: 'menu', 'aria-label': '주요 풀이' }, MENU.slice(0, 4).map(function (m) { return menuCard(m); })));
    out.push(h('h2', { class: 'more-title', text: '두 사람과 가족, 그리고 개운' }));
    out.push(h('section', { class: 'menu mini', 'aria-label': '더 보기' }, MENU.slice(4).map(function (m) { return menuCard(m, true); })));
    return out;
  };

  pages.menu = function () {
    return [head('전체 메뉴', '보고 싶은 풀이를 골라 주세요.'), h('section', { class: 'menu mini' }, MENU.map(function (m) { return menuCard(m, true); })),
      h('div', { class: 'row-btns' }, h('a', { class: 'btn ghost small-btn', href: '#/calendar', text: '캘린더' }), h('a', { class: 'btn ghost small-btn', href: '#/my', text: 'MY 사주' }))];
  };

  pages.total = function () {
    var p = me(); if (!p) return needPerson('사주팔자 총운', '타고난 기질과 인생의 큰 흐름', 'self', 'total');
    var r = calc(p); if (!r.ok) return [head('사주팔자 총운'), h('p', { text: '생년월일을 다시 확인해 주세요.' })];
    var D = T.total.dayMaster[r.dayMaster], e = S.STEM_ELEMENT[r.dayMaster], L = S.luckElements(r);
    var out = [head('사주팔자 총운', nameOf(p) + ' · ' + birthLine(p)), pillarsView(r)];
    if (r.notes.unknownTime) out.push(h('p', { class: 'small', text: '태어난 시간을 몰라 시주는 비워 두고 여섯 글자로 풀었습니다.' }));
    out.push(h('div', { class: 'paper' }, h('div', { class: 'tag', text: S.STEMS[r.dayMaster] + ELH[e] + ' 일간' }), h('h3', { text: D.title }),
      h('div', { class: 'kw' }, D.keywords.map(function (k) { return h('span', { text: k }); })), paras(D.nature)));
    out.push(h('h2', { class: 'sec', text: '인생의 큰 흐름' }), h('div', { class: 'paper' }, paras(D.flow)));
    out.push(h('h2', { class: 'sec', text: '다섯 기운의 균형' }), elementBars(r));
    var many = r.elements.map(function (n, i) { return n >= 3 ? i : -1; }).filter(function (i) { return i >= 0; });
    var none = r.elements.map(function (n, i) { return n === 0 ? i : -1; }).filter(function (i) { return i >= 0; });
    many.forEach(function (i) { out.push(h('div', { class: 'paper' }, h('span', { class: 'tag', text: EL[i] + ' 기운이 많음' }), paras(T.total.many[i]))); });
    none.forEach(function (i) { out.push(h('div', { class: 'paper' }, h('span', { class: 'tag', text: EL[i] + ' 기운이 없음' }), paras(T.total.none[i]))); });
    if (!many.length && !none.length) out.push(h('p', { class: 'small', text: '다섯 기운이 한쪽으로 크게 치우치지 않은 편입니다.' }));
    if (LK) { // 용신과 대운 (2026-12-16, design/yongsin_daeun_rules.md)
      var F = T.fortune, ys = LK.yongsin(r), st = ys.strength.state;
      out.push(h('h2', { class: 'sec', text: '나에게 필요한 기운' }), h('div', { class: 'paper' },
        h('span', { class: 'tag', text: '용신 ' + EL[ys.yong] + ' · 희신 ' + EL[ys.hee] }),
        h('p', { style: 'margin-top:8px', text: F.strength[st] + ' ' + F.why[ys.why] }), h('p', { text: F.use[ys.yong] }),
        ys.johu >= 0 ? h('p', { class: 'small', text: F.johu[String(ys.johu)] }) : null));
      out.push(h('h2', { class: 'sec', text: '대운의 흐름' }));
      var tt = today(), a = LK.at(r, p.gender, tt.y, tt.m, tt.d);
      if (!a.luck) out.push(h('p', { class: 'muted', text: F.noGender }));
      else {
        out.push(h('p', { class: 'small', text: F.daeunNote + (a.luck.approx ? ' ' + F.approx : '') }));
        out.push(h('div', { class: 'daeun' }, a.luck.cycles.slice(0, 8).map(function (c, i) {
          return h('div', { class: 'drow' + (i === a.luckIndex ? ' now' : '') }, h('span', { class: 'age', text: Math.round(c.fromAge) + '세' }), h('b', { class: 'gz', text: gz(c) }),
            h('p', { text: (i === a.luckIndex ? '지금 · ' : '') + F.daeun[rel(e, S.STEM_ELEMENT[c.s])] }));
        })));
      }
    }
    out.push(h('div', { class: 'row-btns' }, h('a', { class: 'btn ghost small-btn', href: '#/luck', text: '부족한 ' + EL[L.fill] + ' 기운 채우기 →' }), h('a', { class: 'btn ghost small-btn', href: '#/report', text: '총운 리포트 보기 →' })));
    out.push(h('p', { class: 'note', text: FUN_NOTE }));
    return out;
  };

  // 오늘의 운세: 디자인 시안의 "오늘의 운세 페이지" 순서. AI 없이, 그날 일진과 내 일간의 관계(5가지)와 내 사주에 부족한 오행으로 미리 쓴 글을 고른다.
  // 같은 사람, 같은 날짜면 늘 같은 결과가 나온다.
  // ---------- 오늘의 운세 카드 (C-73, 2026-12-23) ----------
  // 그림 한 장(1080×1350)으로 저장하거나 공유한다. 이름과 생년월일은 넣지 않는다. 만드는 일은 이 기기 안에서만 한다.
  var CARD_URL = 'cheongdam-saju.github.io/app';
  function wrapText(c, text, width) {
    var lines = [], line = '';
    String(text).split(/\s+/).forEach(function (w) {
      var t = line ? line + ' ' + w : w;
      if (c.measureText(t).width <= width) { line = t; return; }
      if (line) lines.push(line);
      line = '';
      Array.from(w).forEach(function (ch) { if (c.measureText(line + ch).width > width && line) { lines.push(line); line = ch; } else line += ch; });
    });
    if (line) lines.push(line);
    return lines;
  }
  function loadImg(src) { return new Promise(function (ok) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = function () { ok(null); }; i.src = src; }); }
  function drawCard(d) {
    var W = 1080, H = 1350, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    var c = cv.getContext('2d'), SER = '"Noto Serif KR", serif', SAN = '"Cheongdam Sans", sans-serif', EN = '"EB Garamond", Georgia, serif';
    var fonts = ['900 50px ' + SER, '500 28px ' + EN, '700 34px ' + SER, '900 64px ' + SER, '600 30px ' + SAN, '700 40px ' + SER];
    var all = [d.date, d.day, d.title, d.kw.join(' '), d.msg, CARD_URL, "AI 박사가 알려주는 사주 TODAY'S FORTUNE MESSAGE"].join(' ');
    return Promise.all(fonts.map(function (f) { return document.fonts ? document.fonts.load(f, all).catch(function () { }) : null; }).concat([loadImg('img/pine.png'), loadImg('img/wave.png')])).then(function (r) {
      var pine = r[fonts.length], wave = r[fonts.length + 1];
      c.fillStyle = '#F7F0E6'; c.fillRect(0, 0, W, H);
      c.strokeStyle = '#D8CEBD'; c.lineWidth = 2; c.strokeRect(44, 44, W - 88, H - 88);
      if (pine) { c.globalAlpha = .4; c.drawImage(pine, W - 44 - 360, 50, 360, 360 * pine.height / pine.width); c.globalAlpha = 1; }
      if (wave) { c.globalAlpha = .35; var ww = 520; c.drawImage(wave, 44, H - 44 - ww * wave.height / wave.width, ww, ww * wave.height / wave.width); c.globalAlpha = 1; }
      c.textAlign = 'center'; c.textBaseline = 'alphabetic';
      c.fillStyle = '#3B1E62'; c.font = fonts[0]; c.fillText('AI 박사가 알려주는 사주', W / 2, 170);
      c.fillStyle = '#B89A60'; c.font = fonts[1]; c.fillText("TODAY'S FORTUNE", W / 2, 236);
      c.fillStyle = '#756D60'; c.fillText(d.date, W / 2, 284);
      c.fillStyle = '#3B1E62'; c.font = fonts[2]; c.fillText(d.day, W / 2, 372);
      c.font = fonts[3]; var tl = wrapText(c, d.title, 860).slice(0, 3); c.font = fonts[5]; var ml = wrapText(c, d.msg, 840).slice(0, 5);
      var y = 480 + Math.max(0, (1180 - 480 - (tl.length * 90 + 340 + ml.length * 70)) / 2); c.font = fonts[3];
      tl.forEach(function (l) { c.fillText(l, W / 2, y); y += 90; });
      c.fillStyle = '#A8874F'; c.font = fonts[4]; c.fillText(d.kw.map(function (k) { return '#' + k; }).join('   '), W / 2, y + 10);
      y += 90; c.strokeStyle = '#B89A60'; c.lineWidth = 2; c.beginPath(); c.moveTo(W / 2 - 60, y); c.lineTo(W / 2 + 60, y); c.stroke();
      y += 70; c.fillStyle = '#B89A60'; c.font = fonts[1]; c.fillText("TODAY'S MESSAGE", W / 2, y);
      y += 80; c.fillStyle = '#22221E'; c.font = fonts[5];
      ml.forEach(function (l) { c.fillText(l, W / 2, y); y += 70; });
      c.fillStyle = '#756D60'; c.font = fonts[1]; c.fillText(CARD_URL, W / 2, H - 100);
      return new Promise(function (ok) { cv.toBlob(function (b) { ok(b); }, 'image/png'); });
    });
  }
  function cardButton(d) {
    var file = null, btn = h('button', { class: 'btn ghost small-btn', type: 'button', text: '오늘의 운세 카드 저장 · 공유' });
    var ready = drawCard(d).then(function (b) { if (b) file = new File([b], 'saju_' + d.stamp + '.png', { type: 'image/png' }); return file; }).catch(function () { return null; });
    function down(f) { var a = h('a', { href: URL.createObjectURL(f), download: f.name }); document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000); }
    function use(f) {
      if (!f) { say('카드를 만들지 못했습니다. 잠시 뒤 다시 눌러 주세요.'); return; }
      if (navigator.canShare && navigator.share && navigator.canShare({ files: [f] })) navigator.share({ files: [f], title: 'AI 박사가 알려주는 사주 · 오늘의 운세' }).catch(function () { });
      else { down(f); say('카드 그림을 저장했습니다.'); }
    }
    btn.onclick = function () { if (file) use(file); else ready.then(use); }; // 미리 만들어 두어 누르자마자 공유 창이 뜨게 한다
    return btn;
  }
  function say(t) { var s = document.getElementById('card-say'); if (s) { s.textContent = ''; setTimeout(function () { s.textContent = t; }, 50); } }

  pages.today = function () {
    var p = me(); if (!p) return needPerson('오늘의 운세', '오늘의 운 흐름과 활용 가이드', 'self', 'today');
    var r = calc(p); if (!r.ok) return [head('오늘의 운세')];
    var t = today(), di = dayInfo(r, t.y, t.m, t.d, p.gender), D = T.daily, k = di.rel, n = S.dayIndex(t.y, t.m, t.d, 9973);
    function pick(a, off) { return a[(n + off) % a.length]; }
    var tot = pick(D.total[k], 0), L = S.luckElements(r), YS = di.cx ? di.cx.ys : null, gel = YS ? YS.yong : L.fill, G = D.gaeun[gel], skip = n % 4;
    var col = pick(G.color, 0), item = pick(G.item, 1), place = pick(G.place, Math.floor(n / 2)), act = pick(G.action, Math.floor(n / 3));
    function three(a) { return a.filter(function (x, i) { return i !== skip; }); }
    function gcard(label, ic, name, sub, why, use) {
      return h('div', { class: 'gcard' }, h('div', { class: 'glabel', text: label }), ic, h('h3', { text: name }), sub ? h('div', { class: 'hex', text: sub }) : null, h('p', { text: why }), use ? h('p', { class: 'use', text: use }) : null);
    }
    var swatch = h('span', { class: 'swatch', style: 'background:' + col.hex, 'aria-hidden': 'true' });
    var who = (p.name || '나') + ' · ' + birthLine(p);
    function luckStrip() { // 오늘을 둘러싼 운: 대운·세운·월운·일진과 용신 (오늘의 운세 기획 Ⅱ·Ⅲ장)
      if (!di.cx) return null;
      var a = di.cx.at, cells = [['대운', a.daeun ? gz(a.daeun) : '—'], ['세운', gz(a.year)], ['월운', gz(a.month)], ['일진', gz(a.day)]];
      var tail = a.daeun ? '' : p.gender ? ' · 대운 시작 전' : ' · 성별을 넣으면 대운이 보여요';
      return h('section', { class: 'luck-strip', 'aria-label': '오늘을 둘러싼 운' },
        h('div', { class: 'cells' }, cells.map(function (c) { return h('div', {}, h('span', { text: c[0] }), h('b', { text: c[1] })); })),
        h('p', { class: 'yl', text: '용신 ' + EL[YS.yong] + ' · 희신 ' + EL[YS.hee] + ' · 기신 ' + EL[YS.gi] + tail }));
    }
    function cautionCard() { // 오늘 주의할 점 (안 A, 2026-12-16): 기존 내용은 그대로 두고 더한 카드
      var C = D.caution, sig = di.factor.caution, main = sig[0], ch = clashHour(di.pillar.b);
      var chips = sig.slice(0, 2).map(function (x) { return h('span', { text: C.chip[x].replace('{el}', EL[di.factor.many] || '') }); });
      var rows = [['재물', 'wealth', di.idx[0]], ['건강', 'health', di.idx[1]], ['관계', 'relation', di.idx[2]]].map(function (a, i) {
        var lv = cautionLevel(a[2]), bar = [1, 2, 3].map(function (x) { return h('i', { class: x <= lv ? 'on' : '' }); });
        return h('div', { class: 'crow' }, h('div', {}, h('b', { text: a[0] }), h('div', { class: 'lv', role: 'img', 'aria-label': a[0] + ' ' + LV_WORD[lv] }, bar), h('span', { class: 'lvw', text: LV_WORD[lv] })), h('p', { text: pick(C[a[1]][String(lv)], i) }));
      });
      return h('section', { class: 'caution' }, h('img', { class: 'wave-c', src: 'img/wave.png', alt: '', 'aria-hidden': 'true' }),
        h('div', { class: 'en', text: "TODAY'S CAUTION" }), h('h2', { text: pick(C.title[main], 0) }),
        h('div', { class: 'why' }, chips), rows,
        h('div', { class: 'ctime' }, icon('g_time'), h('div', {}, '더 살필 시간 ', h('b', { text: ch.text }), h('br'), h('span', { class: 'small', text: '오늘 일진(' + BR_KO[di.pillar.b] + ')과 부딪히는 ' + BR_KO[ch.b] + '시' }))),
        h('p', { class: 'prep' }, h('b', { text: '이렇게 대비하세요 ' }), pick(C.prep[main], 1)));
    }
    return [head('오늘의 운세', S.STEMS[di.pillar.s] + S.BRANCHES[di.pillar.b] + '일 · ' + T.calendar.label[di.rel]),
      h('p', { class: 'who-line', text: who }),
      luckStrip(),
      h('section', { class: 'guide' }, h('img', { class: 'pine', src: 'img/pine.png', alt: '', 'aria-hidden': 'true' }),
        h('div', { class: 'en', text: "TODAY'S FORTUNE" }), h('h2', { class: 'tt', text: tot.title }),
        h('div', { class: 'kw' }, tot.keywords.map(function (x) { return h('span', { text: '#' + x }); })),
        h('p', { class: 'msg wide', text: tot.body }),
        h('p', { class: 'use' }, h('b', { text: '활용 방향 ' }), tot.use)),
      h('section', { class: 'paper' }, h('h3', { class: 'sec', text: '오늘의 운세 지표' }), bars(di.idx, true), h('p', { class: 'small', text: IDX_NOTE })),
      h('section', { class: 'paper areas' },
        [['wealth', '재물운', pick(D.area.wealth[k], 0)], ['career', '직업운', pick(D.area.career[k], 1)], ['g_health', '건강운', pick(D.health[di.factor.health], 0)], ['intimacy', '애정운', pick(D.love[di.factor.love], 1)]].map(function (a) {
          return h('div', { class: 'area' }, icon(a[0]), h('div', {}, h('h3', { text: a[1] }), h('p', { text: a[2] })));
        })),
      cautionCard(),
      di.yongDay ? h('div', { class: 'paper' }, h('span', { class: 'tag', text: '용신 날' }), h('p', { text: '오늘은 나에게 필요한 ' + EL[gel] + ' 기운이 들어오는 날입니다. 미뤄 둔 일을 차분히 시작하기 좋습니다.' }))
        : di.fill ? h('div', { class: 'paper' }, h('span', { class: 'tag', text: '채움 날' }), h('p', { text: T.luck.fillDay })) : null,
      h('h2', { class: 'more-title', text: '오늘의 개운법' }),
      h('p', { class: 'small lead-in', text: YS ? '내 사주에 필요한 ' + EL[gel] + ' 기운(용신)을 오늘 생활 속에서 채워 보세요.' : '내 사주에 부족한 ' + EL[L.fill] + ' 기운을 오늘 생활 속에서 채워 보세요.' }),
      h('div', { class: 'gaeun' },
        gcard('추천 색상', swatch, col.name, col.hex, col.why, col.use),
        gcard('추천 소품', icon('g_item'), item.name, null, item.why, item.use),
        gcard('추천 장소', icon('g_place'), place.name, null, place.why, place.do),
        gcard('추천 행동', icon('g_action'), act.name, null, act.why, null)),
      h('section', { class: 'paper dodont' },
        h('div', {}, h('div', { class: 'en', text: 'DO' }), h('h3', { text: '오늘 권장하는 행동' }), h('ul', {}, three(D.do[k]).map(function (x) { return h('li', { text: x }); }))),
        h('div', {}, h('div', { class: 'en', text: "DON'T" }), h('h3', { text: '오늘 주의할 행동' }), h('ul', {}, three(D.dont[k]).map(function (x) { return h('li', { text: x }); })))),
      h('section', { class: 'today-msg' }, h('div', { class: 'en', text: "TODAY'S MESSAGE" }), h('p', { text: pick(D.message[k], 0) }),
        h('div', { class: 'row-btns' }, cardButton({ date: t.y + '.' + pad(t.m) + '.' + pad(t.d) + ' · ' + WEN[t.w], stamp: t.y + pad(t.m) + pad(t.d), day: S.STEMS[di.pillar.s] + S.BRANCHES[di.pillar.b] + '일 · ' + T.calendar.label[di.rel], title: tot.title, kw: tot.keywords, msg: pick(D.message[k], 0) })),
        h('p', { class: 'small', text: '카드에는 이름과 생년월일이 들어가지 않습니다.' }),
        h('p', { class: 'sr', id: 'card-say', 'aria-live': 'polite' })),
      h('section', { class: 'guide premium' }, h('img', { class: 'cloud', src: 'img/cloud.png', alt: '', 'aria-hidden': 'true' }),
        h('div', { class: 'en', text: 'PREMIUM REPORT' }), h('h2', { text: '오늘의 운을 넘어, 인생의 큰 흐름을 읽다.' }),
        h('p', { class: 'msg wide', text: '타고난 기질과 잠재력, 평생 대운부터 향후 10년의 인생 전략까지 담은 당신만의 인생설계서.' }),
        h('a', { class: 'btn', href: '#/total', text: '나의 사주 깊이 알아보기' })),
      h('div', { class: 'row-btns' }, h('a', { class: 'btn ghost small-btn', href: '#/calendar', text: '이달의 흐름 보기 →' })),
      h('p', { class: 'note', text: '오늘의 운세는 전통 명리학을 바탕으로 한 해석이며, 과학적으로 검증된 미래 예측이 아닙니다. ' + FUN_NOTE })];
  };

  pages.wealth = function () {
    var p = me(); if (!p) return needPerson('재물운', '재물의 흐름과 투자 타이밍', 'self', 'wealth');
    var r = calc(p); if (!r.ok) return [head('재물운')];
    var g = T.wealth.group[GROUPS.indexOf(S.strongestGroup(r))], e = S.STEM_ELEMENT[r.dayMaster], t = today();
    var rows = [];
    for (var i = 0; i < 12; i++) {
      var y = t.y + Math.floor((t.m - 1 + i) / 12), m = (t.m - 1 + i) % 12 + 1, mp = monthStem(y, m);
      if (!mp) continue;
      var M = T.wealth.timing.month[rel(e, S.STEM_ELEMENT[mp.s])];
      rows.push(h('div', { class: 'mrow' + (i === 0 ? ' now' : '') }, h('b', { text: (y !== t.y ? String(y).slice(2) + '년 ' : '') + m + '월' }), h('span', { class: 'tag', text: M.label }), h('span', { class: 'muted', text: S.STEMS[mp.s] + S.BRANCHES[mp.b] + '월' })));
    }
    var now = monthStem(t.y, t.m), NM = now && T.wealth.timing.month[rel(e, S.STEM_ELEMENT[now.s])];
    return [head('재물운', '재물의 흐름과 투자 타이밍'),
      h('div', { class: 'paper' }, h('h3', { text: g.title }), paras(g.flow)),
      h('h2', { class: 'sec', text: '재물을 잘 쓰고 지키는 법' }), h('div', { class: 'paper' }, paras(g.use)),
      h('h2', { class: 'sec', text: '투자 타이밍' }), h('p', { class: 'muted', text: T.wealth.timing.intro }),
      NM ? h('div', { class: 'paper' }, h('span', { class: 'tag', text: '이달 · ' + NM.label }), h('p', { style: 'margin-top:8px', text: NM.text })) : null,
      h('div', { class: 'months' }, rows),
      h('p', { class: 'small', text: '달은 절기로 바뀌므로 그달 초순은 앞 달의 흐름이 이어질 수 있습니다.' }),
      h('p', { class: 'note', text: T.wealth.timing.note })];
  };

  pages.career = function () {
    var p = me(); if (!p) return needPerson('직업운', '이직 · 승진 · 커리어 방향', 'self', 'career');
    var r = calc(p); if (!r.ok) return [head('직업운')];
    var g = T.career.group[GROUPS.indexOf(S.strongestGroup(r))];
    return [head('직업운', '이직 · 승진 · 커리어 방향'),
      h('div', { class: 'paper' }, h('h3', { text: g.title }), paras(g.body), h('p', { class: 'muted', text: T.career.dayMaster[r.dayMaster] })),
      h('h2', { class: 'sec', text: '잘 맞는 일의 환경' }), h('div', { class: 'paper' }, h('ul', { class: 'list' }, g.fit.map(function (x) { return h('li', { text: x }); }))),
      h('h2', { class: 'sec', text: '이직 · 승진을 생각할 때' }), h('div', { class: 'paper' }, paras(g.move)),
      h('p', { class: 'note', text: FUN_NOTE })];
  };

  function pairPage(kind, title, lead, q) {
    var p = me(); if (!p) return needPerson(title, lead, 'self', kind);
    var others = load().filter(function (x) { return x.role !== 'self'; });
    var other = q.id ? byId(q.id) : (others.filter(function (x) { return x.role === 'partner'; })[0] || others[0]);
    if (!other) return needPerson(title, lead, 'partner', kind);
    var a = calc(p), b = calc(other); if (!a.ok || !b.ok) return [head(title), h('p', { text: '생년월일을 다시 확인해 주세요.' })];
    var ea = S.STEM_ELEMENT[a.dayMaster], eb = S.STEM_ELEMENT[b.dayMaster], rr = rel(ea, eb);
    var out = [head(title, lead), picker('partner', other.id, kind),
      h('p', { class: 'muted', text: nameOf(p) + ' ' + S.STEMS[a.dayMaster] + ELH[ea] + ' · ' + nameOf(other) + ' ' + S.STEMS[b.dayMaster] + ELH[eb] })];
    if (kind === 'match') {
      var M = T.match.rel[rr], br = S.branchRelation(a.pillars.day.b, b.pillars.day.b);
      out.push(h('div', { class: 'paper' }, h('h3', { text: M.title }), paras(M.body), h('p', { class: 'muted', text: M.tip })),
        h('h2', { class: 'sec', text: '두 사람의 하루 리듬' }), h('div', { class: 'paper' }, h('p', { text: T.match.branch[br] })),
        S.stemsCombine(a.dayMaster, b.dayMaster) ? h('p', { class: 'small', text: '두 사람의 일간이 서로 끌어당기는 짝(천간합)을 이룹니다.' }) : null,
        h('div', { class: 'row-btns' }, h('a', { class: 'btn ghost small-btn', href: '#/intimacy?id=' + other.id, text: '속궁합도 보기 →' })));
    } else {
      var I = T.intimacy.rel[rr];
      out.push(h('p', { class: 'small', text: T.intimacy.intro }),
        h('div', { class: 'paper' }, h('h3', { text: I.title }), paras(I.body), h('p', { class: 'muted', text: I.tip })),
        h('h2', { class: 'sec', text: '각자 다가가는 방식' }),
        h('div', { class: 'paper' }, h('p', {}, h('b', { text: nameOf(p) + ' ' }), T.intimacy.element[ea]), h('p', {}, h('b', { text: nameOf(other) + ' ' }), T.intimacy.element[eb])));
    }
    out.push(h('p', { class: 'note', text: FUN_NOTE }));
    return out;
  }
  pages.match = function (q) { return pairPage('match', '궁합', '두 사람의 기운이 만나는 결', q); };
  pages.intimacy = function (q) { return pairPage('intimacy', '속궁합', '가까워지는 온도와 리듬', q); };

  pages.child = function (q) {
    var kids = load().filter(function (x) { return x.role === 'child'; });
    var c = q.id ? byId(q.id) : kids[0];
    if (!c) return needPerson('자녀 진로', '아이의 성향과 맞는 배움', 'child', 'child');
    var r = calc(c); if (!r.ok) return [head('자녀 진로')];
    var g = T.child.group[GROUPS.indexOf(S.strongestGroup(r))];
    return [head('자녀 진로', '아이의 성향과 맞는 배움'), picker('child', c.id, 'child'),
      h('div', { class: 'paper' }, h('h3', { text: g.title }), paras(g.nature), h('p', { class: 'muted', text: T.child.element[S.STEM_ELEMENT[r.dayMaster]] })),
      h('h2', { class: 'sec', text: '잘 맞는 배움 환경' }), h('div', { class: 'paper' }, h('ul', { class: 'list' }, g.env.map(function (x) { return h('li', { text: x }); }))),
      h('h2', { class: 'sec', text: '부모가 해 줄 수 있는 것' }), h('div', { class: 'paper' }, paras(g.parent)),
      h('p', { class: 'note', text: T.child.note })];
  };

  pages.luck = function () {
    var p = me(); if (!p) return needPerson('개운법', '부족한 기운을 채우는 습관', 'self', 'luck');
    var r = calc(p); if (!r.ok) return [head('개운법')];
    var L = S.luckElements(r), F = T.luck.fill[L.fill], M = L.many >= 0 ? T.luck.many[L.many] : null, t = today();
    var days = [], n = new Date(t.y, t.m, 0).getDate();
    for (var d = 1; d <= n; d++) if (S.STEM_ELEMENT[S.dayPillar(t.y, t.m, d).s] === L.fill) days.push(d);
    return [head('개운법', '부족한 ' + EL[L.fill] + ' 기운을 채우는 습관'),
      h('div', { class: 'paper' }, h('h3', { text: F.title }), paras(F.body),
        h('ul', { class: 'list' }, T.luck.labels.map(function (l, i) { return h('li', {}, h('b', { text: l + ' ' }), F.items[i]); })), h('p', { class: 'muted', style: 'margin-top:10px', text: F.tip })),
      M ? [h('h2', { class: 'sec', text: '넘치는 ' + EL[L.many] + ' 기운 고르기' }), h('div', { class: 'paper' }, h('h3', { text: M.title }), paras(M.body))] : null,
      h('h2', { class: 'sec', text: '이달의 채움 날' }), h('p', { class: 'muted', text: T.luck.fillDay }),
      h('div', { class: 'paper' }, h('p', { text: days.map(function (d) { return t.m + '월 ' + d + '일'; }).join(', ') || '이달에는 없습니다.' })),
      h('p', { class: 'note', text: T.luck.note })];
  };

  var calState = null;
  pages.calendar = function () {
    var p = me(); if (!p) return needPerson('캘린더', '날마다의 기운과 채움 날', 'self', 'calendar');
    var r = calc(p); if (!r.ok) return [head('캘린더')];
    var t = today();
    if (!calState) calState = { y: t.y, m: t.m, sel: t.d };
    var y = calState.y, m = calState.m, first = new Date(y, m - 1, 1).getDay(), n = new Date(y, m, 0).getDate();
    var detail = h('div', { class: 'detail' });
    function show(d) {
      calState.sel = d; detail.innerHTML = '';
      grid.querySelectorAll('button').forEach(function (b) { b.classList.toggle('sel', +b.dataset.d === d); });
      var di = dayInfo(r, y, m, d, p.gender), w = new Date(y, m - 1, d).getDay();
      add(detail, h('div', { class: 'paper' }, h('div', { class: 'date', text: y + '.' + pad(m) + '.' + pad(d) + ' · ' + WEN[w] }),
        h('h3', { text: S.STEMS[di.pillar.s] + S.BRANCHES[di.pillar.b] + '일 · ' + T.calendar.label[di.rel] }), h('p', { text: T.calendar.line[di.rel] }), h('p', { text: di.text.headline }), bars(di.idx, true),
        di.fill ? h('p', { class: 'small', text: '채움 날 · ' + T.luck.fillDay }) : null));
    }
    var grid = h('div', { class: 'calgrid' }, WKO.map(function (w) { return h('div', { class: 'wd', text: w }); }));
    for (var i = 0; i < first; i++) grid.appendChild(h('div'));
    for (var d = 1; d <= n; d++) {
      var di = dayInfo(r, y, m, d, p.gender), isToday = y === t.y && m === t.m && d === t.d;
      grid.appendChild(h('button', { type: 'button', 'data-d': d, class: (isToday ? 'today ' : '') + ((first + d - 1) % 7 === 0 ? 'sun' : ''), 'aria-label': m + '월 ' + d + '일 ' + T.calendar.label[di.rel] + (di.fill ? ' (채움 날)' : ''), onclick: (function (dd) { return function () { show(dd); }; })(d) },
        h('span', { class: 'n', text: d }), h('span', { class: 'lb', text: T.calendar.label[di.rel] }), di.fill ? h('i', { class: 'filldot', 'aria-hidden': 'true' }) : null));
    }
    function move(k) { var mm = m + k, yy = y; if (mm < 1) { mm = 12; yy--; } if (mm > 12) { mm = 1; yy++; } calState = { y: yy, m: mm, sel: yy === t.y && mm === t.m ? t.d : 1 }; render(); }
    var out = [head('캘린더', '날마다의 기운과 채움 날'),
      h('div', { class: 'calhead' }, h('button', { type: 'button', 'aria-label': '이전 달', text: '‹', onclick: function () { move(-1); } }), h('b', { text: y + '년 ' + m + '월' }), h('button', { type: 'button', 'aria-label': '다음 달', text: '›', onclick: function () { move(1); } })),
      grid, h('div', { class: 'legend' }, h('i'), '채움 날: 부족한 ' + EL[S.luckElements(r).fill] + ' 기운이 들어오는 날'), detail];
    setTimeout(function () { show(Math.min(calState.sel, n)); }, 0);
    return out;
  };

  pages.consult = function () {
    return [head('상담', '1:1 상담은 준비 중입니다.'),
      h('div', { class: 'paper' }, h('p', { text: '명리 상담가와 나누는 1:1 상담을 준비하고 있습니다. 문을 열면 이곳에서 알려 드리겠습니다.' }), h('p', { class: 'muted', text: '그동안 아래 풀이로 먼저 흐름을 살펴보세요.' })),
      h('section', { class: 'menu mini' }, MENU.map(function (m) { return menuCard(m, true); }))];
  };

  pages.my = function () {
    var list = load();
    return [head('MY 사주', '저장한 사람과 이용 안내'),
      h('div', { class: 'people' }, list.length ? list.map(function (p) {
        return h('div', { class: 'person-row' }, h('div', {}, h('div', { class: 'nm', text: nameOf(p) + (p.role === 'self' ? '' : ' · ' + ROLE[p.role]) }), h('div', { class: 'bd', text: birthLine(p) })),
          h('div', { class: 'acts' }, h('a', { href: '#/person?id=' + p.id + '&back=my', text: '고치기' }),
            h('button', { type: 'button', text: '지우기', onclick: function () { if (confirm(nameOf(p) + '의 생년월일을 이 기기에서 지울까요?')) { save(load().filter(function (x) { return x.id !== p.id; })); render(); } } })));
      }) : h('p', { class: 'muted', text: '아직 저장한 사람이 없습니다.' })),
      h('div', { class: 'row-btns' }, me() ? null : h('a', { class: 'btn small-btn', href: '#/person?role=self&back=my', text: '생년월일 입력' }),
        h('a', { class: 'btn ghost small-btn', href: '#/person?role=partner&back=my', text: '+ 연인·배우자' }), h('a', { class: 'btn ghost small-btn', href: '#/person?role=child&back=my', text: '+ 자녀' }), h('a', { class: 'btn ghost small-btn', href: '#/person?role=other&back=my', text: '+ 가족·지인' })),
      h('h2', { class: 'sec', text: '개인 정보' }),
      h('div', { class: 'paper' }, h('p', { text: '생년월일은 이 기기의 브라우저에만 저장됩니다. 이 사이트는 생년월일을 서버로 보내거나 모으지 않으며, 가입도 필요 없습니다. AI 박사는 이 서비스를 안내하는 이름입니다. 실제 사람이나 학위를 뜻하지 않으며, 풀이는 명리학 규칙으로 계산하고 미리 써 둔 글로 보여 드립니다.' }), h('p', { class: 'muted', text: '브라우저의 사이트 데이터를 지우면 저장한 생년월일도 함께 지워집니다.' })),
      h('h2', { class: 'sec', text: '풀이에 대하여' }),
      h('div', { class: 'paper' }, h('p', { text: '만세력은 절기와 태어난 곳의 시간대, 서머타임을 따져 셉니다. 풀이는 명리학적 해석이며 재미와 참고용입니다.' }), h('p', { class: 'muted', text: IDX_NOTE }), h('p', { class: 'muted', text: T.wealth.timing.note }))];
  };

  pages.person = function (q) {
    var editing = q.id ? byId(q.id) : null, role = editing ? editing.role : (q.role || 'self');
    if (role === 'self' && !editing && me()) { editing = me(); }
    var p = editing || { role: role, calendar: 'solar', leap: false, y: '', m: '', d: '', hh: '', mm: '', unknown: false, place: 'seoul', trueSolar: false, name: '' };
    var err = h('p', { class: 'err', 'aria-live': 'polite' });
    function seg(name, opts, val) { return h('div', { class: 'seg' }, opts.map(function (o) { return h('label', {}, h('input', { type: 'radio', name: name, value: o[0], checked: o[0] === val }), o[1]); })); }
    var kr = S.PLACES.filter(function (x) { return x.kr; }), ab = S.PLACES.filter(function (x) { return !x.kr; });
    var place = h('select', { name: 'place' }, h('optgroup', { label: '한국' }, kr.map(function (x) { return h('option', { value: x.id, selected: x.id === p.place, text: x.ko }); })), h('optgroup', { label: '해외' }, ab.map(function (x) { return h('option', { value: x.id, selected: x.id === p.place, text: x.ko }); })));
    var unknown = h('input', { type: 'checkbox', name: 'unknown', checked: !!p.unknown });
    var hh = h('input', { type: 'number', name: 'hh', inputmode: 'numeric', min: 0, max: 23, placeholder: '시 (0~23)', value: p.unknown ? '' : p.hh });
    var mm = h('input', { type: 'number', name: 'mm', inputmode: 'numeric', min: 0, max: 59, placeholder: '분', value: p.unknown ? '' : p.mm });
    var solar = h('input', { type: 'checkbox', name: 'trueSolar', checked: !!p.trueSolar });
    var leap = h('label', { class: 'check' }, h('input', { type: 'checkbox', name: 'leap', checked: !!p.leap }), '윤달');
    function sync() { hh.disabled = mm.disabled = solar.disabled = unknown.checked; leap.hidden = form.calendar.value !== 'lunar'; }
    var form = h('form', { class: 'person', novalidate: true },
      h('label', { class: 'f' }, '이름 (선택)', h('input', { type: 'text', name: 'name', maxlength: 20, placeholder: ROLE[role], value: p.name || '' })),
      h('div', { class: 'f' }, h('span', { class: 'muted', style: 'font-size:var(--fs-sub);font-weight:600', text: '누구인가요' }), seg('role', [['self', '나'], ['partner', '연인·배우자'], ['child', '자녀'], ['other', '가족·지인']], role)),
      h('div', { class: 'f' }, h('span', { class: 'muted', style: 'font-size:var(--fs-sub);font-weight:600', text: '성별' }), seg('gender', [['female', '여성'], ['male', '남성']], p.gender)),
      seg('calendar', [['solar', '양력'], ['lunar', '음력']], p.calendar),
      h('div', { class: 'f' }, h('span', { class: 'muted', style: 'font-size:var(--fs-sub);font-weight:600', text: '태어난 날' }),
        h('div', { class: 'three' }, h('input', { type: 'number', name: 'y', inputmode: 'numeric', placeholder: '년 (1990)', value: p.y }), h('input', { type: 'number', name: 'm', inputmode: 'numeric', placeholder: '월', value: p.m }), h('input', { type: 'number', name: 'd', inputmode: 'numeric', placeholder: '일', value: p.d })), leap),
      h('div', { class: 'f' }, h('span', { class: 'muted', style: 'font-size:var(--fs-sub);font-weight:600', text: '태어난 시간' }), h('div', { class: 'two' }, hh, mm), h('label', { class: 'check' }, unknown, '시간을 모릅니다')),
      h('label', { class: 'f' }, '태어난 곳', place),
      h('label', { class: 'check' }, solar, '태어난 곳의 경도로 시간 보정 (진태양시)'),
      err,
      h('button', { class: 'btn wide', type: 'submit', text: '저장하고 풀이 보기' }),
      h('p', { class: 'small', text: '생년월일은 이 기기에만 저장되고 어디로도 보내지 않습니다.' }));
    form.addEventListener('change', sync);
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var f = form, n = function (k) { return f[k].value === '' ? NaN : +f[k].value; };
      if (!f.gender.value) { err.textContent = '성별을 선택해 주세요.'; return; }
      var np = { id: p.id || ('p' + Date.now().toString(36)), role: f.role.value, gender: f.gender.value, name: f.name.value.trim().slice(0, 20), calendar: f.calendar.value, leap: f.calendar.value === 'lunar' && f.leap.checked,
        y: n('y'), m: n('m'), d: n('d'), unknown: unknown.checked, hh: unknown.checked ? 12 : n('hh'), mm: unknown.checked ? 0 : (f.mm.value === '' ? 0 : n('mm')), place: place.value, trueSolar: solar.checked && !unknown.checked };
      var r = calc(np);
      if (!r.ok) { err.textContent = { date: '날짜를 확인해 주세요.', range: '1900년부터 2100년 사이로 입력해 주세요.', time: '시간을 확인해 주세요. 모르면 "시간을 모릅니다"를 눌러 주세요.', 'lunar-date': '음력 날짜를 확인해 주세요.', 'lunar-unsupported': '이 브라우저는 음력 바꾸기를 지원하지 않습니다. 양력으로 입력해 주세요.' }[r.error] || '입력을 확인해 주세요.'; return; }
      var l = load().filter(function (x) { return x.id !== np.id; });
      if (np.role === 'self') l.forEach(function (x) { if (x.role === 'self') x.role = 'other'; });
      l.push(np); save(l);
      var back = q.back || '';
      go(back && back !== 'my' && np.role !== 'self' ? back + '?id=' + np.id : back);
    });
    setTimeout(sync, 0);
    return [head(editing ? '생년월일 수정' : '생년월일 입력', '양력이나 음력으로 입력해 주세요. 시간을 모르면 비워 두셔도 됩니다.'), h('div', { class: 'paper' }, form)];
  };

  // 사주팔자 총운 리포트 (2026-12-16, 1단계 R1, 로컬에서만). 글과 엔진은 이 화면에 들어올 때만 받는다.
  var RLOAD = null;
  function loadReport(done) {
    if (window.CheongdamReport && window.CheongdamReportTexts) return done();
    if (RLOAD) return RLOAD.push(done);
    RLOAD = [done];
    var files = ['js/report-texts.js', 'js/report.js'], i = 0;
    (function next() {
      if (i >= files.length) { window.CheongdamReport = window.CheongdamReport || null; var q = RLOAD; RLOAD = null; return q.forEach(function (f) { f(); }); }
      var s = document.createElement('script'); s.src = files[i++]; s.onload = next; s.onerror = function () { var q = RLOAD; RLOAD = null; q.forEach(function (f) { f(true); }); }; document.head.appendChild(s);
    })();
  }
  var RP_TITLES = { '01': '나의 사주 설계도', '02': '타고난 기질과 본질', '03': '강점과 취약점', '04': '직업운과 사회적 성취', '05': '재물운과 자산 형성', '06': '연애운과 결혼운', '07': '인간관계와 귀인운', '08': '생활과 심리적 균형', '09': '평생 대운 분석', '10': '향후 10년 세운 분석', '11': '맞춤형 개운법' };
  // 글 안의 **굵게** 를 <strong>으로 (textContent만 씀, HTML을 넣지 않음)
  function rich(t) { return String(t).split('**').map(function (x, i) { return i % 2 ? h('strong', { text: x }) : x; }); }
  function rpWhy(list) { return list && list.length ? h('details', { class: 'rp-why' }, h('summary', { text: '명리학적 해석 근거' }), list.map(function (t) { return h('p', { text: t }); })) : null; }
  function rpBlock(b) {
    if (b.t === 'sec') return h('section', { class: 'rp-sec' + (b.now ? ' now' : ''), id: b.id ? 'rp-' + b.id : null },
      h('div', { class: 'rp-label', text: b.label }), h('h3', { class: 'rp-title', text: b.title }),
      b.intro ? h('p', { class: 'rp-intro', text: b.intro }) : null,
      h('p', { class: 'rp-core' }, rich(b.core)),
      b.deep.map(function (t) { return h('p', {}, rich(t)); }),
      b.items ? h('div', { class: 'rp-cards' }, b.items.map(function (x) { return h('div', { class: 'rp-card' }, h('b', { text: x.title }), h('span', { text: x.text })); })) : null,
      (b.notes || []).map(function (x) { return h('p', { class: 'rp-note' }, x[0] ? h('b', { class: 'rp-lead', text: x[0] + ' ' }) : null, rich(x[1])); }),
      b.swatch ? [h('div', { class: 'rp-swatch' }, b.swatch.names.map(function (n, i) { return h('span', {}, h('i', { style: 'background:' + b.swatch.hex[i] }), n); })), h('p', { class: 'rp-note', text: b.swatch.text })] : null,
      b.apply.length ? h('div', { class: 'rp-apply' }, b.apply.map(function (x) { return h('div', {}, h('b', { text: x[0] }), h('span', { text: x[1] })); })) : null,
      b.close ? h('p', { class: 'rp-close' }, rich(b.close)) : null,
      b.chips ? h('div', { class: 'rp-chipbox' }, h('b', { text: b.chipsLabel || '' }), h('div', { class: 'kw rp-chips' }, b.chips.map(function (k) { return h('span', { text: k }); }))) : null,
      b.strategy.length ? h('div', { class: 'rp-strat' }, h('b', { text: '활용 전략' }), h('ul', {}, b.strategy.map(function (s) { return h('li', { text: s }); }))) : null,
      rpWhy(b.basis));
    if (b.t === 'h3') return h('h3', { class: 'rp-h', id: b.id ? 'rp-' + b.id : null, text: b.text });
    if (b.t === 'p') return h('p', {}, b.lead ? h('b', { class: 'rp-lead', text: b.lead + ' ' }) : null, rich(b.text));
    if (b.t === 'note') return h('p', { class: 'rp-basis', text: b.text });
    if (b.t === 'chips') return h('div', { class: 'kw rp-chips' }, b.items.map(function (k) { return h('span', { text: k }); }));
    if (b.t === 'list') return h('div', { class: 'rp-list' }, b.items.map(function (x) { return h('div', {}, h('b', { text: x[0] }), h('span', { text: x[1] })); }));
    if (b.t === 'cards') return h('div', { class: 'rp-cards' }, b.items.map(function (x) { return h('div', { class: 'rp-card' }, h('b', { text: x.title }), h('span', { text: x.text }), x.basis ? h('small', { text: x.basis }) : null); }));
    if (b.t === 'steps') return h('section', { class: 'rp-sec' }, h('div', { class: 'rp-label', text: b.label }), h('h3', { class: 'rp-title', text: b.title }),
      h('ol', { class: 'rp-steps' }, b.items.map(function (s) { return h('li', { text: s }); })), rpWhy(b.basis));
    if (b.t === 'pillars') return h('div', { class: 'rp-pillars' }, b.cols.map(function (c) {
      return h('div', {}, h('span', { class: 'pos', text: c.pos }), h('small', { text: c.stemGod }), h('b', { class: 'el' + c.stemEl, text: c.stem }), h('b', { class: 'el' + c.branchEl, text: c.branch }), h('small', { text: c.branchGod }), h('span', { class: 'hid', text: c.hidden }));
    }));
    if (b.t === 'bars') { var mx = Math.max.apply(null, b.items.map(function (x) { return x.value; }).concat([1]));
      return h('div', { class: 'rp-bars' }, h('div', { class: 'lab', text: b.label }), b.items.map(function (x) { return h('div', { class: 'row' }, h('span', { text: x.name }), h('i', {}, h('em', { style: 'width:' + Math.round(x.value / mx * 100) + '%' })), h('b', { text: String(x.value) })); })); }
    if (b.t === 'cycles') return h('div', { class: 'rp-cycles' }, b.items.map(function (x) {
      return h('div', { class: x.now ? 'now' : '' }, h('i', { style: 'height:' + (28 + x.level * 12) + 'px' }), h('b', { text: x.gz }), h('span', { text: x.age + '세' }), h('small', { text: x.stage }));
    }));
    // v4 시각화 카드 (2026-12-18, 기준 design/report_v4_visual_criteria.md)
    if (b.t === 'paradox') return h('section', { class: 'rp-viz' }, h('div', { class: 'en', text: 'THE PARADOX OF YOU' }), h('h3', { class: 'rp-vt', text: '나라는 사람의 역설' }),
      h('div', { class: 'rp-two' }, [['스스로 인식하는 나', b.inner], ['타인에게 비칠 수 있는 나', b.outer]].map(function (x) { return h('div', {}, h('small', { text: x[0] }), h('b', { text: x[1].name }), h('span', { text: x[1].desc })); })),
      h('p', { class: 'rp-vline', text: b.line }), h('p', { class: 'rp-vbold', text: b.bold }), rpWhy(b.basis));
    if (b.t === 'drive') return h('section', { class: 'rp-viz' }, h('div', { class: 'en', text: 'DRIVING FORCE' }), h('h3', { class: 'rp-vt', text: '무엇이 나를 움직이는가' }),
      h('div', { class: 'rp-dots' }, b.items.map(function (x) { var d = []; for (var i = 0; i < 5; i++) d.push(h('i', { class: i < x.dots ? 'on' : '' })); return h('div', { 'aria-label': x.name + ' 5칸 중 ' + x.dots + '칸' }, h('span', { text: x.name }), h('em', {}, d)); })),
      h('p', { class: 'rp-vline', text: b.line }), h('p', { class: 'rp-vnote', text: b.note }), rpWhy(b.basis));
    if (b.t === 'formula') return h('section', { class: 'rp-viz' }, h('div', { class: 'en', text: 'PERSONAL SUCCESS FORMULA' }), h('h3', { class: 'rp-vt', text: b.label }),
      h('div', { class: 'rp-fx' }, b.success.terms.map(function (t, i) { return [i ? h('i', { text: '+' }) : null, h('b', { text: t })]; }), h('hr'), h('strong', { text: b.success.result })),
      h('h4', { class: 'rp-vs', text: '반대로 경계해야 할 실패 방정식' }),
      h('div', { class: 'rp-fx bad' }, h('b', { text: b.fail.terms.join(' + ') }), h('i', { text: '↓' }), h('strong', { text: b.fail.result })), rpWhy(b.basis));
    if (b.t === 'career') return h('section', { class: 'rp-viz' }, h('div', { class: 'en', text: 'BEST STAGE' }), h('h3', { class: 'rp-vt', text: '재능이 가장 빛나는 무대' }),
      h('ol', { class: 'rp-top5' }, b.top5.map(function (x) { return h('li', {}, h('b', { text: x.name }), h('span', { text: x.why })); })),
      h('div', { class: 'rp-rows' }, b.rows.map(function (x) { return h('div', {}, h('span', { text: x[0] }), h('b', { text: x[1] })); })), rpWhy(b.basis));
    if (b.t === 'wealthType') return h('section', { class: 'rp-viz' }, h('div', { class: 'en', text: 'WEALTH PROFILE' }), h('h3', { class: 'rp-vt', text: '나는 어떤 방식으로 돈을 버는 사람인가' }),
      h('div', { class: 'rp-type' }, h('small', { text: '재물 성향 유형' }), h('b', { text: b.name }), h('span', { text: b.desc })),
      h('div', { class: 'rp-rows' }, b.rows.map(function (x) { return h('div', {}, h('span', { text: x[0] }), h('b', { text: x[1] })); })), rpWhy(b.basis));
    if (b.t === 'love') return h('section', { class: 'rp-viz' }, h('div', { class: 'en', text: 'ATTRACTION & HARMONY' }), h('h3', { class: 'rp-vt', text: '끌리는 사람과 잘 맞는 사람' }),
      h('div', { class: 'rp-two' }, [['처음 끌리는 상대', b.attract], ['오래 조화를 이루는 상대', b.harmony]].map(function (x) { return h('div', {}, h('small', { text: x[0] }), h('b', { text: x[1].name }), h('span', { text: x[1].desc })); })),
      h('p', { class: 'rp-vline', text: b.line }), rpWhy(b.basis));
    if (b.t === 'bond') return h('section', { class: 'rp-viz' }, h('div', { class: 'en', text: 'PEOPLE WHO GROW YOU' }), h('h3', { class: 'rp-vt', text: '나를 성장시키는 인연' }),
      h('div', { class: 'rp-type' }, h('small', { text: '이런 사람을 곁에 두세요' }), h('b', { text: b.name })),
      h('ul', { class: 'rp-checks' }, b.traits.map(function (x) { return h('li', { text: x }); })),
      h('div', { class: 'rp-rows' }, [['만나기 쉬운 자리', b.where], ['인연을 살리는 법', b.use]].map(function (x) { return h('div', {}, h('span', { text: x[0] }), h('b', { text: x[1] })); })), rpWhy(b.basis));
    if (b.t === 'drain') return h('section', { class: 'rp-viz' }, h('div', { class: 'en', text: 'DRAIN & RECOVERY' }), h('h3', { class: 'rp-vt', text: '나를 소진시키는 환경과 회복 방식' }),
      h('div', { class: 'rp-two one' }, [['기운이 새는 환경', b.env], [b.rname, b.ways]].map(function (x, i) { return h('div', { class: i ? 'on' : '' }, h('small', { text: x[0] }), h('ul', { class: 'rp-checks' + (i ? '' : ' minus') }, x[1].map(function (y) { return h('li', { text: y }); }))); })), rpWhy(b.basis));
    if (b.t === 'graph') {
      var W = 320, H = 130, n = b.items.length, xs = function (i) { return 16 + i * (W - 32) / Math.max(1, n - 1); }, ys = function (v) { return 100 - (v + 1.5) / 4.5 * 80; };
      var pts = b.items.map(function (x, i) { return [xs(i), ys(x.level)]; }), d = 'M' + pts.map(function (p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' L');
      var svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="평생 대운 흐름 그래프"><path d="' + d + ' L' + xs(n - 1).toFixed(1) + ' 108 L16 108 Z" fill="#EDE3D2" opacity=".7"/><path d="' + d + '" fill="none" stroke="#3B1E62" stroke-width="2.2" stroke-linejoin="round"/>' +
        b.items.map(function (x, i) { var on = x.now || x.age === b.peak; return '<circle cx="' + xs(i).toFixed(1) + '" cy="' + ys(x.level).toFixed(1) + '" r="' + (on ? 5 : 3) + '" fill="' + (x.now ? '#3B1E62' : x.age === b.peak ? '#B89A60' : '#FFFDF8') + '" stroke="#3B1E62" stroke-width="1.2"/><text x="' + xs(i).toFixed(1) + '" y="124" text-anchor="middle" font-size="10" fill="#756D60">' + x.age + '세</text>'; }).join('') + '</svg>';
      var g = h('div', { class: 'rp-graph' }); g.innerHTML = svg; // 숫자와 고정 문자열만 들어감
      return h('section', { class: 'rp-viz' }, h('div', { class: 'en', text: 'LIFETIME ROADMAP' }), h('h3', { class: 'rp-vt', text: '내 인생의 가장 빛나는 계절' }), g,
        h('p', { class: 'rp-vnote', text: '● 짙은 점: 지금 대운 · 금색 점: 가장 높은 대운' }),
        b.peaks.length ? h('div', { class: 'rp-rows gold' }, b.peaks.map(function (x) { return h('div', {}, h('span', { text: x[0] }), h('b', { text: x[1] })); })) : null,
        h('p', { class: 'rp-vnote', text: b.note }));
    }
    if (b.t === 'road') return h('section', { class: 'rp-viz' }, h('div', { class: 'en', text: '10-YEAR ROADMAP' }), h('h3', { class: 'rp-vt', text: '앞으로 10년의 로드맵' }),
      h('div', { class: 'rp-road' }, b.years.map(function (y) { return h('div', { class: 'ph-' + y.phase }, h('b', { text: String(y.year) }), h('span', { text: y.name }), h('small', { text: y.area })); })),
      h('div', { class: 'rp-rows' }, b.legend.map(function (x) { return h('div', {}, h('span', { text: x[0] }), h('b', { text: x[1] })); })), rpWhy(b.basis));
    if (b.t === 'curation') return h('section', { class: 'rp-viz' }, h('div', { class: 'en', text: 'PERSONAL LIFESTYLE CURATION' }), h('h3', { class: 'rp-vt', text: '나를 위한 개운 큐레이션' }),
      h('div', { class: 'rp-cur' }, b.items.map(function (x) { return h('div', {}, h('small', { text: x[0] }), h('b', { text: x[1] })); })),
      h('h4', { class: 'rp-vs', text: '나의 개운 컬러 팔레트' }),
      h('div', { class: 'rp-pal' }, b.names.map(function (n, i) { return h('div', {}, h('i', { style: 'background:' + b.hex[i] }), h('span', { text: n })); })),
      h('p', { class: 'rp-vnote', text: b.text }), rpWhy(b.basis));
    if (b.t === 'year') return h('section', { class: 'rp-year' + (b.brief ? ' brief' : '') },
      h('div', { class: 'top' }, h('b', { text: b.year + ' ' + b.gz }), h('span', { text: '만 ' + b.age + '세' }), h('span', { class: 'tag', text: b.road })),
      h('h3', { class: 'rp-title', text: b.title }), h('p', { class: 'rp-core' }, rich(b.core)),
      h('div', { class: 'kw rp-chips' }, b.keywords.map(function (k) { return h('span', { text: k }); })), b.flow ? h('p', {}, rich(b.flow)) : null,
      b.rels.map(function (t) { return h('p', { class: 'rp-note', text: t }); }),
      b.items.length ? h('div', { class: 'rp-apply' }, b.items.map(function (x) { return h('div', {}, h('b', { text: x[0] }), h('span', { text: x[1] })); })) : null,
      h('div', { class: 'rp-strat' }, h('b', { text: '그해의 한 가지' }), h('ul', {}, h('li', { text: b.act }))), rpWhy(b.basis));
    return null;
  }
  // 리포트 로딩 화면 (2026-12-19, C-54): 청담 문양(구름·소나무·물결)을 표지와 같은 결로
  function rpLoading() {
    return h('section', { class: 'rp-loading', role: 'status', 'aria-live': 'polite' }, h('img', { class: 'cloud', src: 'img/cloud.png', alt: '', 'aria-hidden': 'true' }),
      h('img', { class: 'wave-c', src: 'img/wave.png', alt: '', 'aria-hidden': 'true' }), h('img', { class: 'gat', src: 'img/gat.svg', alt: '', 'aria-hidden': 'true' }), h('div', { class: 'en', text: 'PREMIUM REPORT' }),
      h('p', { text: '리포트를 준비하고 있습니다.' }), h('div', { class: 'rp-wait', 'aria-hidden': 'true' }, h('i'), h('i'), h('i')));
  }
  pages.report = function () {
    var p = me(); if (!p) return needPerson('사주팔자 총운 리포트', '11개 챕터로 읽는 나의 사주', 'self', 'report');
    var r = calc(p); if (!r.ok) return [head('사주팔자 총운 리포트'), h('p', { text: '생년월일을 다시 확인해 주세요.' })];
    if (!window.CheongdamReport) { loadReport(function (err) { if (parse().name === 'report') { if (err) view.replaceChildren(h('p', { class: 'muted', text: '리포트를 불러오지 못했습니다. 인터넷 연결을 확인해 주세요.' })); else render(); } }); return [head('사주팔자 총운 리포트'), rpLoading()]; }
    var R = window.CheongdamReport.build(r, p.gender, new Date(), p.name), have = {};
    R.chapters.forEach(function (c) { have[c.no] = c; });
    var out = [head('사주팔자 총운 리포트', nameOf(p) + ' · ' + birthLine(p)),
      h('section', { class: 'rp-cover' }, h('img', { class: 'pine', src: 'img/pine.png', alt: '', 'aria-hidden': 'true' }), h('img', { class: 'wave-c', src: 'img/wave.png', alt: '', 'aria-hidden': 'true' }), h('div', { class: 'en', text: 'PREMIUM REPORT' }), R.name ? h('p', { class: 'rp-for', text: R.name + ' 님의 사주팔자 총운 리포트' }) : null, h('h2', { text: R.oneLine }), h('div', { class: 'kw rp-chips' }, R.keywords.map(function (k) { return h('span', { text: k }); }))),
      h('p', { class: 'rp-basis', text: (R.missing.length ? '아직 ' + R.missing.join('·') + ' 챕터는 준비 중입니다. ' : '') + '지금은 모든 챕터를 무료로 볼 수 있습니다. 전통 명리학의 규칙으로 사주의 구조를 계산하고, 그 구조에 맞춰 미리 써 둔 풀이를 골라 자동으로 만든 리포트입니다. 상담사가 직접 쓴 글이 아닙니다. 항목마다 "명리학적 해석 근거"를 누르면 판단의 근거를 볼 수 있습니다.' }),
      R.glance ? h('section', { class: 'rp-glance' }, h('div', { class: 'en', text: 'PERSONAL BLUEPRINT' }), h('p', { class: 'rp-gk', text: '한눈에 읽는 나의 사주' }),
        h('h2', { text: (R.name ? R.name + (function (c) { return c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28 ? '이라는' : '라는'; })(R.name.charCodeAt(R.name.length - 1)) + ' 사람' : '나라는 사람') }), h('p', { class: 'rp-gp', text: R.glance.pillar + ' · ' + R.glance.type }), h('hr'),
        h('p', { class: 'rp-gl', text: R.glance.line }), h('hr'),
        h('div', { class: 'rp-grows' }, R.glance.rows.map(function (x) { return h('div', {}, h('small', { text: x[0] }), h('b', { text: x[1] })); }))) : null,
      h('nav', { class: 'rp-toc', 'aria-label': '목차' }, ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11'].map(function (no) {
        return have[no] ? h('a', { href: '#/report', onclick: function (ev) { ev.preventDefault(); var el = document.getElementById('rp-ch' + no); if (el) el.scrollIntoView({ behavior: 'smooth' }); }, text: no + ' ' + RP_TITLES[no] }) : h('span', { text: no + ' ' + RP_TITLES[no] + ' · 준비 중' });
      }).concat(have.final ? [h('a', { href: '#/report', onclick: function (ev) { ev.preventDefault(); var el = document.getElementById('rp-chfinal'); if (el) el.scrollIntoView({ behavior: 'smooth' }); }, text: '최종 종합 제언' })] : [])),
      h('div', { class: 'row-btns' }, h('button', { class: 'btn ghost small-btn', type: 'button', onclick: function () { document.querySelectorAll('details.rp-why').forEach(function (d) { d.open = true; }); window.print(); }, text: 'PDF로 저장 (인쇄)' }))];
    R.chapters.forEach(function (c) {
      out.push(h('section', { class: 'rp-ch', id: 'rp-ch' + c.no },
        h('div', { class: 'en', text: c.no === 'final' ? 'FINAL ADVICE' : 'CHAPTER ' + c.no }), h('h2', { text: c.title }), c.lead ? h('p', { class: 'rp-chlead', text: c.lead }) : null,
        c.insight ? h('blockquote', { class: 'rp-insight' }, c.insightLabel ? h('small', { text: c.insightLabel }) : null, h('p', { text: c.insight })) : null,
        h('div', { class: 'rp-sum' }, h('b', { text: '핵심 요약' }), h('ul', {}, c.summary.map(function (s) { return h('li', { text: s }); }))),
        c.blocks.map(rpBlock),
        c.showActions && c.actions.length ? h('div', { class: 'rp-act' }, h('b', { text: c.actionsTitle || '실천 전략' }), h('ul', {}, c.actions.map(function (s) { return h('li', { text: s }); }))) : null));
    });
    out.push(h('p', { class: 'note', text: '본 리포트는 전통 사주명리학에 바탕을 둔 해석으로, 과학적으로 검증된 미래 예측이나 의료·법률·금융 분야의 전문적 판단을 대신하지 않습니다.' }));
    return out;
  };

  // ---------- 주소 ----------
  function parse() {
    var raw = location.hash.replace(/^#\/?/, ''), qi = raw.indexOf('?'), name = qi < 0 ? raw : raw.slice(0, qi), q = {};
    if (qi >= 0) raw.slice(qi + 1).split('&').forEach(function (kv) { var a = kv.split('='); if (a[0]) q[decodeURIComponent(a[0])] = decodeURIComponent(a[1] || ''); });
    return { name: name || 'home', q: q };
  }
  function go(path) { location.hash = '#/' + (path || ''); }
  var TAB = { home: 'home', calendar: 'calendar', consult: 'consult', my: 'my' };
  var TITLES = { home: '', total: '사주팔자 총운', today: '오늘의 운세', wealth: '재물운', career: '직업운', match: '궁합', intimacy: '속궁합', child: '자녀 진로', luck: '개운법', calendar: '캘린더', consult: '상담', my: 'MY 사주', person: '생년월일 입력', menu: '전체 메뉴', report: '사주팔자 총운 리포트' };
  var last = null;
  function render() {
    var r = parse(), fn = pages[r.name] || pages.home;
    if (r.name !== 'calendar') calState = null;
    view.innerHTML = '';
    document.body.setAttribute('data-page', r.name === 'home' || !pages[r.name] ? 'home' : r.name);
    add(view, fn(r.q));
    document.querySelector('.back').hidden = r.name === 'home';
    document.querySelectorAll('nav.tabs a').forEach(function (a) { var on = a.dataset.tab === (TAB[r.name] || (r.name === 'home' ? 'home' : '')); a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    document.title = (TITLES[r.name] ? TITLES[r.name] + ' · ' : '') + 'AI 박사가 알려주는 사주';
    if (last !== location.hash) { window.scrollTo(0, 0); if (last !== null) view.focus({ preventScroll: true }); }
    last = location.hash;
  }
  window.addEventListener('hashchange', render);
  window.addEventListener('beforeprint', function () { document.querySelectorAll('details.rp-why').forEach(function (d) { d.open = true; }); });
  render();

  // 오프라인에서도 열리도록 (http(s)에서만)
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(function () { });
  window.CheongdamApp = { render: render, dayInfo: dayInfo };
})();
