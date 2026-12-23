/* 청담: 사주팔자 총운 리포트 엔진 v2 (2026-12-17, 협업자 "문체 및 콘텐츠 품질 고도화" 요청 반영).
   계산(saju.js, luck.js)으로 특징을 뽑고, 미리 쓴 글(report-texts.js)을 골라 블록으로 만든다. 글은 AI로 만들지 않는다.
   항목(sec)마다 ① 통찰형 제목 ② 핵심 통찰 ③ 심층 해석 ④ 현실적 적용 ⑤ 활용 전략 ⑥ 명리학적 근거(펼쳐보기) 순서.
   명리 용어는 근거(basis)에만 쓴다. 모든 장이 같은 판단값(top, second, frame, ys, st)을 쓴다 (일관성).
   v3 (2026-12-18, 협업자 "문체 및 필력 고도화 지침"): 항목마다 맺음 문장(close)을 더하고, 글 안의 "○○ 님"을 고객 성함(없으면 "당신")으로 바꾼다.
   v4 (2026-12-18, 협업자 "콘텐츠 구성·시각화 고도화"): 맨 앞 '한눈에 읽는 나의 사주', 장마다 핵심 통찰, 시각화 카드(역설·동력·공식·직업·재물·인연·대운 그래프·로드맵·큐레이션),
   항목별 활용 전략은 장 끝 실천 전략으로 모으고, 지나간 대운과 4년째 이후 세운은 간결하게. 기준: design/report_v4_visual_criteria.md, 글: design/texts-draft/report_v4/
   기획: website/design/report_plan.md, 글: design/texts-draft/report_v3/ */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory;
  else root.CheongdamReport = factory(root.Saju, root.CheongdamLuck, root.CheongdamTexts, root.CheongdamReportTexts);
})(typeof self !== 'undefined' ? self : this, function (S, LK, T, RT) {
  var EL = ['나무', '불', '흙', '쇠', '물'], HJ = ['木', '火', '土', '金', '水'];
  var POSN = { year: '연주', month: '월주', day: '일주', hour: '시주' }, POSB = { year: '연지', month: '월지', day: '일지', hour: '시지' };
  var GROUP = { '비견': 'peer', '겁재': 'peer', '식신': 'output', '상관': 'output', '편재': 'wealth', '정재': 'wealth', '편관': 'officer', '정관': 'officer', '편인': 'resource', '정인': 'resource' };
  var GSHORT = { peer: '비겁', output: '식상', wealth: '재성', officer: '관성', resource: '인성' };
  var GPLAIN = { peer: '자기 기준', output: '표현', wealth: '재물', officer: '책임', resource: '배움' };
  var RELN = { clash: '충', combine: '육합', triad: '삼합의 일부', punish: '형', break: '파', harm: '해' };
  var USEN = { yong: '용신', hee: '희신', gi: '기신', plain: '' };
  var STK = { strong: '신강', balanced: '중화', weak: '신약' };
  var REL5 = ['peer', 'output', 'wealth', 'officer', 'resource'];
  var ALTG = { '겁재': 1, '상관': 1, '편재': 1, '편관': 1, '편인': 1 };
  var APPLY = { work: '일', people: '사람', decision: '결정', growth: '성장', rest: '쉼', life: '생활', love: '관계', money: '돈', role: '역할', env: '환경', team: '함께 일할 때',
    earn: '벌 때', keep: '모을 때', grow: '불릴 때', spend: '쓸 때', leak: '새는 곳', judge: '판단', attract: '끌림', express: '표현', conflict: '갈등', daily: '일상', first: '첫인상', trust: '신뢰',
    who: '어떤 사람', where: '어디서', how: '어떻게', home: '집', signal: '신호', habit: '습관', recover: '회복' };
  var SB = [1, 1, 1, 1, 0, 0, 1, 1, 1, 0]; // 천간 읽기 받침
  var SKO = ['갑', '을', '병', '정', '무', '기', '경', '신', '임', '계'], BKO = ['자', '축', '인', '묘', '진', '사', '오', '미', '신', '유', '술', '해'];
  function dots(x) { return x >= 0.3 ? 5 : x >= 0.22 ? 4 : x >= 0.15 ? 3 : x >= 0.08 ? 2 : 1; } // 기준 3절
  function js(s, a, b) { return S.STEMS[s] + (SB[s] ? a : b); }
  function gz(p) { return S.STEMS[p.s] + S.BRANCHES[p.b]; }
  function season(b) { return b >= 2 && b <= 4 ? 'spring' : b >= 5 && b <= 7 ? 'summer' : b >= 8 && b <= 10 ? 'autumn' : 'winter'; }
  function useOf(el, ys) { return el === ys.yong ? 'yong' : el === ys.hee ? 'hee' : el === ys.gi ? 'gi' : 'plain'; }
  function lvl(u) { return u === 'yong' ? 2 : u === 'hee' ? 1 : u === 'gi' ? -1 : 0; }
  function pct(x) { return Math.round(x * 100) + '%'; }
  function plain(s) { return String(s).replace(/\*\*/g, ''); }

  // 분석 항목 하나: 글 조각(F)과 근거 줄(basis)을 묶는다.
  // 고객 성함 (협업자 요청 2026-12-17): 항목 이름의 "당신"을 "○○ 님"으로, 장마다 도입 한 문장. 이름이 없으면 그대로 둔다.
  var WHO = '';
  function cleanName(x) { var n = String(x || '').replace(/\s+/g, ' ').trim().replace(/\s*님$/, ''); return n.length > 12 ? n.slice(0, 12) : n; }
  function named(label) {
    if (!WHO) return label;
    if (label === '조직 안의 당신, 혼자 서는 당신') return '조직 안에서, 그리고 혼자 설 때의 ' + WHO + ' 님';
    return label.replace(/당신/g, WHO + ' 님');
  }
  var LEAD = {
    ch01: '{N} 님의 사주를 한 장의 설계도로 펼쳐, 삶 전체를 이끄는 큰 틀부터 살펴봅니다.',
    ch02: '겉으로 드러나는 모습과, 그 안에서 {N} 님을 움직이는 힘을 함께 읽어 봅니다.',
    ch03: '{N} 님이 가진 경쟁력과, 그 강점이 한계로 바뀌는 순간을 짚어 봅니다.',
    ch04: '일과 성취의 자리에서 {N} 님에게 맞는 무대와 일하는 방식을 살펴봅니다.',
    ch05: '{N} 님이 재물을 모으고 지키는 고유한 방식을 살펴봅니다.',
    ch06: '사랑과 결혼에서 {N} 님이 보여 주는 모습과, 삶을 넓혀 줄 인연을 살펴봅니다.',
    ch07: '{N} 님 곁의 사람들, 힘이 되어 줄 귀인과 거리를 두어야 할 관계를 살펴봅니다.',
    ch08: '{N} 님이 지치지 않고 오래 가기 위한 생활의 리듬을 살펴봅니다.',
    ch09: '{N} 님의 평생 흐름을 10년 단위로 따라가 봅니다.',
    ch10: '앞으로 10년, {N} 님에게 해마다 찾아올 기회와 과제를 차례로 살펴봅니다.',
    ch11: '{N} 님의 사주에 맞춘 생활 속 개운법을 정리했습니다.',
    final: '지금까지의 분석을 모아 {N} 님께 드리는 마지막 제언입니다.'
  };

  // 확인표 #13 (2026-12-19): 장 끝 실천 전략은 그 장 항목들의 구조별 전략(큰 틀·기질·용신에 따라 다름)에서 먼저 고르고, 모자라면 사주의 힘(강·중·약) 전략으로 채운다
  var SP = [];
  function acts(fallback) { var out = []; SP.concat(fallback || []).forEach(function (x) { if (x && out.indexOf(x) < 0 && out.length < 3) out.push(x); }); SP = []; return out; }
  function sec(label, F, basis, more) {
    if (F.strategy && F.strategy[0]) SP.push(F.strategy[0]);
    var b = { t: 'sec', label: named(label), title: F.title, core: F.core, deep: (F.deep || []).slice(), apply: [], strategy: [], close: F.close || '', basis: (basis || []).filter(Boolean) }; // v4: 활용 전략은 장 끝 실천 전략으로
    if (F.apply) Object.keys(F.apply).forEach(function (k) { b.apply.push([APPLY[k] || k, F.apply[k]]); });
    if (more) for (var k in more) if (more[k] !== undefined && more[k] !== null) b[k] = more[k];
    return b;
  }

  // 글 안의 성함 자리 "○○ 님" (v3). 이름이 없으면 "당신"으로. 같은 이름이면 다시 만들지 않는다.
  var RT0 = RT, RTWHO = null;
  function nameTexts() {
    if (RTWHO === WHO) return;
    RTWHO = WHO;
    var to = WHO ? JSON.stringify(WHO + ' 님').slice(1, -1) : '당신';
    var js0 = JSON.stringify(RT0).split('○○ 님').join(to);
    if (WHO) js0 = js0.split('당신').join(to); // 성함이 있으면 글 속 "당신"도 성함으로
    RT = JSON.parse(js0);
  }
  // 귀인·신살 (보조). 천을귀인·문창귀인은 일간 기준, 도화·역마·화개는 연지·일지의 삼합 묶음(지지 % 4) 기준.
  var GUIIN = [[1, 7], [0, 8], [11, 9], [11, 9], [1, 7], [0, 8], [1, 7], [2, 6], [5, 3], [5, 3]], MUNCHANG = [5, 6, 8, 9, 8, 9, 11, 0, 2, 3];
  var SAL = { dohwa: [9, 6, 3, 0], yeokma: [2, 11, 8, 5], hwagae: [4, 1, 10, 7] }, PKO = { year: '연지', month: '월지', day: '일지', hour: '시지' };
  function sinsal(P, dm, keys) {
    var out = [];
    function add(k, pos) { var w = PKO[pos] + ' ' + S.BRANCHES[P[pos].b]; var f = out.filter(function (x) { return x.k === k; })[0]; if (!f) out.push({ k: k, where: w }); else if (f.where.indexOf(w) < 0) f.where += ', ' + w; }
    keys.forEach(function (k) { var b = P[k].b; if (GUIIN[dm].indexOf(b) >= 0) add('guiin', k); if (MUNCHANG[dm] === b) add('munchang', k); });
    ['dohwa', 'yeokma', 'hwagae'].forEach(function (s) {
      ['year', 'day'].forEach(function (base) { var t = SAL[s][P[base].b % 4]; keys.forEach(function (k) { if (k !== base && P[k].b === t) add(s, k); }); });
    });
    return out;
  }
  function build(r, gender, now, name) {
    WHO = cleanName(name);
    nameTexts();
    var V = RT.v4, A = RT.ch01, dm = r.dayMaster, dmEl = S.STEM_ELEMENT[dm], P = r.pillars, N = LK.natal(r), ys = LK.yongsin(r), st = ys.strength.state;
    var g = gender === 'male' ? 'm' : gender === 'female' ? 'f' : '';
    var nowMs = (now || new Date()).getTime(), thisYear = S.yearAt(new Date(nowMs)).sajuYear;
    var keysPos = ['year', 'month', 'day', 'hour'].filter(function (k) { return P[k]; });

    // ── 기질 묶음: 글자 수(gc)와 실제 힘(gp). 힘은 자리 무게(월지 3, 일지 1.5, 나머지 1)와 지장간(0.3)을 더한다.
    var gc = { peer: 0, output: 0, wealth: 0, officer: 0, resource: 0 }, gp = { peer: 0, output: 0, wealth: 0, officer: 0, resource: 0 };
    for (var gname in N.gods) gc[GROUP[gname]] += N.gods[gname];
    var W = { year: 1, month: 3, day: 1.5, hour: 1 };
    keysPos.forEach(function (k) {
      if (k !== 'day') gp[GROUP[N.stems[k].god]] += 1;
      gp[GROUP[N.branches[k].god]] += W[k];
      N.hidden[k].slice(0, -1).forEach(function (h) { gp[GROUP[h.god]] += 0.3; });
    });
    var gpSum = REL5.reduce(function (s, k) { return s + gp[k]; }, 0) || 1;
    function share(k) { return gp[k] / gpSum; }
    function sttP(k) { return gc[k] === 0 && gp[k] < 0.6 ? 'none' : share(k) >= 0.3 ? 'many' : 'some'; }
    var byPow = REL5.slice().sort(function (a, b) { return gp[b] - gp[a] || gc[b] - gc[a]; });
    var top = byPow[0], second = byPow[1];
    var none = REL5.filter(function (k) { return sttP(k) === 'none'; });
    var yongG = REL5[(ys.yong - dmEl + 5) % 5], giG = REL5[(ys.gi - dmEl + 5) % 5];
    var monthG = GROUP[N.branches.month.god], dayG = GROUP[N.branches.day.god];
    function powLine(k) { return GSHORT[k] + ' 글자 ' + gc[k] + '개, 실제 힘의 비중 약 ' + pct(share(k)) + (gc[k] >= 3 && share(k) < 0.25 ? ' (글자 수에 비해 힘은 크지 않음)' : gc[k] <= 2 && share(k) >= 0.3 ? ' (글자 수는 적어도 자리 덕에 힘이 큼)' : ''); }

    // ── 큰 틀: 격국이 뚜렷하면 그 격국, 아니면 가장 힘이 큰 기질 쪽 틀로 읽는다 (뒤 장도 모두 같은 틀).
    var GY = N.gyeok, frame = GY.name, frameNote = '';
    if (!GY.clear) {
      var cnt = function (a) { return N.gods[a] || 0; };
      frame = top === 'peer' ? '건록격' : top === 'output' ? (cnt('식신') >= cnt('상관') ? '식신격' : '상관격') : top === 'wealth' ? (cnt('정재') >= cnt('편재') ? '정재격' : '편재격')
        : top === 'officer' ? (cnt('정관') >= cnt('편관') ? '정관격' : '편관격') : (cnt('정인') >= cnt('편인') ? '정인격' : '편인격');
      frameNote = '월지 ' + S.BRANCHES[P.month.b] + '의 지장간이 천간에 드러나지 않아 격국을 하나로 정하지 않았습니다. 대신 힘이 가장 큰 ' + GSHORT[top] + ' 쪽 틀(' + frame + '에 가까움)로 이 리포트 전체를 일관되게 읽었습니다.';
    }
    var frameBasis = GY.clear ? '월지 ' + S.BRANCHES[P.month.b] + '의 ' + GY.from + ' ' + js(N.hidden.month.filter(function (h) { return h.role === GY.from; })[0].stem, '이', '가') + ' 천간에 드러나 ' + GY.name + '으로 봅니다.' : frameNote;
    var yongCnt = r.elements[ys.yong], yongInNatal = '용신 ' + EL[ys.yong] + '(' + HJ[ys.yong] + ')은 균형을 위해 필요한 기운입니다. 원국에는 ' + EL[ys.yong] + ' 기운이 ' + yongCnt + '자 있고, 이 기운에 해당하는 ' + GSHORT[yongG] + '의 실제 힘 비중은 약 ' + pct(share(yongG)) + '입니다. "필요한 기운"과 "이미 많은 기운"은 다른 것입니다.';
    var nd = new Date(nowMs), yrs = LK.annual(r, gender, thisYear, 10), at0 = g ? LK.at(r, gender, nd.getUTCFullYear(), nd.getUTCMonth() + 1, nd.getUTCDate()) : null;
    var curD = at0 && at0.daeun ? { c: at0.daeun, god: LK.tenGod(dm, at0.daeun.s), use: useOf(S.STEM_ELEMENT[at0.daeun.s], ys) } : null;
    if (curD) { curD.grp = GROUP[curD.god]; curD.q = curD.use === 'gi' ? 'hard' : curD.use === 'plain' ? 'plain' : 'good'; }
    var chapters = [];
    function short(label, b) { return label + ' · ' + b.title; }

    SP = []; // ── CHAPTER 01 나의 사주 설계도
    var c1 = [], FR = A.frame[frame], rooted = N.rooted ? 'rooted' : 'unrooted', PW = A.power[st + '-' + rooted], ND = A.need[ys.why];
    c1.push({ t: 'pillars', cols: keysPos.slice().reverse().map(function (k) {
      return { pos: POSN[k], stem: S.STEMS[P[k].s], stemGod: N.stems[k].god, branch: S.BRANCHES[P[k].b], branchGod: N.branches[k].god,
        hidden: N.hidden[k].map(function (h) { return S.STEMS[h.stem]; }).join(' '), stemEl: S.STEM_ELEMENT[P[k].s], branchEl: S.BRANCH_ELEMENT[P[k].b] };
    }) });
    c1.push({ t: 'bars', label: '기질별 실제 힘 (자리의 무게를 반영)', items: REL5.map(function (k) { return { name: GPLAIN[k], value: Math.round(gp[k] * 10) / 10 }; }) });
    var s1 = sec('당신이라는 사람의 큰 틀', FR, [frameBasis, '태어난 날의 기운: ' + S.STEMS[dm] + EL[dmEl] + ' (' + A.stemImage[dm] + ').', !P.hour ? '태어난 시간을 몰라 시주를 빼고 여섯 글자로 읽었습니다.' : ''], { notes: GY.clear ? [] : [['해석이 갈리는 지점', A.diverge.unclear]] });
    c1.push(s1);
    var s2 = sec('타고난 에너지의 크기와 쓰임', PW, [
      '사주의 힘: ' + STK[st] + ' (나를 세우는 기운의 무게 비율 ' + pct(ys.strength.ratio) + ', 월지 3·일지 1.5·나머지 1로 계산).',
      '월지 ' + S.BRANCHES[P.month.b] + '의 정기는 ' + EL[S.STEM_ELEMENT[N.hidden.month[N.hidden.month.length - 1].stem]] + ', 일간은 ' + EL[dmEl] + (N.deukryeong ? ' (득령).' : ' (실령).'),
      N.rooted ? '일간과 같은 기운이 ' + N.roots.map(function (x) { return POSB[x.pos] + ' ' + S.STEMS[x.stem] + '(' + x.role + ')'; }).join(', ') + '에 있습니다 (통근).' : '지장간에 일간과 같은 기운이 없습니다 (통근 없음).'],
      { notes: st === 'balanced' ? [['해석이 갈리는 지점', A.diverge.balanced]] : [] });
    c1.push(s2);
    var n3 = [['필요한 기운 · ' + EL[ys.yong], A.elementNeed[ys.yong]]];
    if (ys.johu >= 0) { n3.push(['계절이 부르는 기운 · ' + EL[ys.johu], A.johu[String(ys.johu)]]); n3.push(['해석이 갈리는 지점', A.diverge.johu]); }
    var s3 = sec('균형을 잡아 주는 기운', ND, [
      STK[st] + ' 사주로 보고 억부법으로 용신 ' + EL[ys.yong] + ', 희신 ' + EL[ys.hee] + ', 기신 ' + EL[ys.gi] + (ys.gi === 2 ? '으로' : '로') + ' 정했습니다.' + (ys.johu >= 0 ? ' 조후로는 ' + EL[ys.johu] + ' 기운도 함께 필요합니다.' : ''),
      yongInNatal, '원국에서 가장 힘이 큰 기질: ' + powLine(top) + '.'], { notes: n3 });
    c1.push(s3);
    c1.push({ t: 'h3', text: '사주 안의 결합과 긴장' });
    var seenL = {}, links = [];
    N.links.forEach(function (x) {
      var key = (x.kind === 'stem' ? (x.type === 'combine' ? 'stemCombine' : 'stemClash') : x.type);
      var label = POSN[x.a] + '와 ' + POSN[x.b] + '의 ' + (x.kind === 'stem' ? '천간 ' + (x.type === 'combine' ? '합' : '충') : '지지 ' + RELN[x.type]);
      if (seenL[key]) seenL[key].basis.push(label); else { seenL[key] = { title: A.link[key].title, text: A.link[key].text, basis: [label] }; links.push(seenL[key]); }
    });
    if (links.length) c1.push({ t: 'cards', items: links.map(function (l) { return { title: l.title, text: l.text, basis: l.basis.join(', ') }; }) });
    else c1.push({ t: 'p', text: A.linkNone });
    var kw = [FR.keywords[0], FR.keywords[1], A.stemImage[dm], A.keyword[st]];
    var oneLine = FR.core;
    var TY4 = V.types[frame];
    function isWord(t) { return (WHO ? WHO + ' 님은 ' : '') + t + '입니다.'; }
    chapters.push({ id: 'ch01', no: '01', title: '나의 사주 설계도', insight: isWord(TY4.line), insightLabel: TY4.name, summary: [short('큰 틀', FR), short('에너지', PW), short('균형', ND)], blocks: c1, actions: acts(A.actions[st]), showActions: true });

    SP = []; // ── CHAPTER 02 타고난 기질과 본질
    var X2 = RT.ch02, c2 = [], DMF = X2.dm[dm][st], FC = X2.face[monthG][dayG], TH = X2.think[top][st];
    var pairKey = REL5.indexOf(top) < REL5.indexOf(second) ? top + '+' + second : second + '+' + top, PR = X2.pair[pairKey], EV = X2.env[st];
    c2.push(sec('당신을 움직이는 내면의 동력', DMF, ['태어난 날의 기운 ' + S.STEMS[dm] + EL[dmEl] + '(' + A.stemImage[dm] + ')에 사주의 힘(' + STK[st] + ')을 함께 보았습니다. 태어난 날 하나만으로 성격을 정하지 않습니다.']));
    // v4: "드러나는 얼굴과 숨은 마음"(FC)은 '나라는 사람의 역설' 카드와 같은 이야기라 뺌
    c2.push(sec('세상을 이해하고 판단하는 방식', TH, ['가장 힘이 큰 기질: ' + powLine(top) + '. 이 기질 하나로 사람 전체를 정하지 않고, 생각하고 결정하는 한 측면으로 읽었습니다.']));
    c2.push(sec('두 기질이 만드는 고유한 패턴', PR, ['힘이 큰 두 기질: ' + powLine(top) + ' / ' + powLine(second) + '. 두 기질이 함께 있을 때의 결합으로 읽었습니다.']));
    c2.push(sec('잠재력이 커지는 환경', EV, ['사주의 힘(' + STK[st] + ')과 균형을 잡아 주는 기운(' + EL[ys.yong] + ')을 함께 보았습니다.']));
    var PX = V.paradox.twist[dayG][monthG];
    c2.unshift({ t: 'paradox', inner: V.paradox.inner[dayG], outer: V.paradox.outer[monthG], line: PX.line, bold: PX.bold, basis: ['스스로 인식하는 나: 가장 가까운 자리(일지 ' + S.BRANCHES[P.day.b] + ')의 ' + GSHORT[dayG] + '. 타인에게 비칠 수 있는 나: 사회에서 드러나는 자리(월지 ' + S.BRANCHES[P.month.b] + ')의 ' + GSHORT[monthG] + '.'] });
    var drv = REL5.slice().sort(function (a, b) { return share(b) - share(a); });
    c2.splice(1, 0, { t: 'drive', items: drv.map(function (k) { return { name: V.drive.label[k], dots: dots(share(k)) }; }), line: V.drive.line[top], note: '명리학적 해석 지표이며 심리검사 결과가 아닙니다. 칸 수는 다섯 기질의 실제 힘 비중으로 정했습니다.',
      basis: drv.map(function (k) { return V.drive.label[k] + ' = ' + GSHORT[k] + ' 비중 ' + pct(share(k)); }) });
    chapters.push({ id: 'ch02', no: '02', title: '타고난 기질과 본질', insight: PX.bold, summary: [short('내면의 동력', DMF), '겉과 속 · ' + V.paradox.inner[dayG].name + '과 ' + V.paradox.outer[monthG].name, short('두 기질의 결합', PR)], blocks: c2, actions: [DMF.strategy[0], PR.strategy[0], EV.strategy[0]] });

    SP = []; // ── CHAPTER 03 강점과 취약점
    var X3 = RT.ch03, c3 = [], ED = X3.edge[top], FL = X3.flip[top][st], LK3 = X3.lack[none[0] || 'full'], F3 = X3.formula[frame];
    c3.push(sec('당신만의 대체 불가능한 경쟁력', ED, ['가장 힘이 큰 기질: ' + powLine(top) + '.'], { items: ED.items }));
    c3.push(sec('강점이 한계로 전환되는 순간', FL, ['같은 기질(' + GSHORT[top] + ')이 사주의 힘(' + STK[st] + ')에 따라 지나치게 쓰일 때를 보았습니다.']));
    c3.push(sec('되풀이되는 시행착오의 뿌리', LK3, [none.length ? '사주에 힘이 거의 없는 기질: ' + none.map(function (k) { return GSHORT[k] + '(' + GPLAIN[k] + ')'; }).join(', ') + '.' : '다섯 기질이 모두 조금씩 있습니다.']));
    var FS = V.formula.success[frame], FF = V.formula.fail[top];
    c3.push({ t: 'formula', label: named('당신의 성공 방정식'), success: FS, fail: FF, basis: [GY.clear ? '성공 방정식: 격국 ' + frame + '의 성취 방식입니다.' : frameNote, '실패 방정식: 가장 힘이 큰 기질(' + GSHORT[top] + ')이 지나치게 쓰일 때입니다.'] });
    chapters.push({ id: 'ch03', no: '03', title: '강점과 취약점', insight: '성취가 향하는 곳은 ' + FS.result + '입니다.', summary: [short('경쟁력', ED), short('강점의 그늘', FL), short('시행착오의 뿌리', LK3)], blocks: c3, actions: acts(X3.manual[st]), showActions: true });

    SP = []; // ── CHAPTER 04 직업운과 사회적 성취
    var X4 = RT.ch04, c4 = [], SG = X4.stage[frame], fields = [], fseen = {};
    (X4.fieldsGyeok[frame] || []).concat(X4.fieldsEl[ys.yong] || []).forEach(function (f) { if (!fseen[f] && fields.length < 10) { fseen[f] = 1; fields.push(f); } });
    c4.push(sec('당신의 재능이 가장 빛나는 무대', SG, [GY.clear ? '격국 ' + frame + '과 용신 ' + EL[ys.yong] + '에서 골랐습니다.' : frameNote], { notes: [['', X4.fieldNote]] }));
    var gF = X4.fieldsGyeok[frame] || [], eF = X4.fieldsEl[ys.yong] || [], top5 = [], t5 = {};
    gF.forEach(function (f) { if (top5.length < 3 && !t5[f]) { t5[f] = 1; top5.push({ name: f, why: '타고난 틀과 맞닿은 분야' }); } });
    eF.concat(gF).forEach(function (f) { if (top5.length < 5 && !t5[f]) { t5[f] = 1; top5.push({ name: f, why: eF.indexOf(f) >= 0 ? '필요한 ' + EL[ys.yong] + ' 기운을 채워 주는 분야' : '타고난 틀과 맞닿은 분야' }); } });
    var CR = V.career;
    c4.push({ t: 'career', top5: top5, rows: [['핵심 직업 유형', CR.kind[frame]], ['적합한 역할', CR.role[frame]], ['유리한 업무 환경', CR.env[st]], ['성취의 동기', CR.motive[top]], ['피로도가 높은 환경', CR.tired[giG]]],
      basis: ['직업 유형·역할: 큰 틀 ' + frame + (GY.clear ? '' : '에 가까움') + '. 업무 환경: 사주의 힘 ' + STK[st] + '. 동기: 가장 힘이 큰 기질 ' + GSHORT[top] + '. 피로한 환경: 기신 쪽 기질 ' + GSHORT[giG] + '.', 'TOP 5: 큰 틀의 분야 3개와 용신 ' + EL[ys.yong] + '의 분야 2개.'] });
    var OG = X4.org[sttP('officer') + '-' + sttP('peer')];
    c4.push(sec('조직 안의 당신, 혼자 서는 당신', OG, [powLine('officer') + '. ' + powLine('peer') + '.']));
    if (curD) { var DQ = X4.daeun[curD.grp][curD.q]; c4.push(sec('지금 10년의 커리어 전략 · ' + gz(curD.c) + ' 대운', DQ, ['대운 천간 ' + js(curD.c.s, '은', '는') + ' ' + curD.god + (USEN[curD.use] ? ', ' + USEN[curD.use] + '에 해당합니다.' : '입니다.')])); }
    var byG = {}; yrs.forEach(function (a) { var k = GROUP[a.stemGod]; (byG[k] = byG[k] || []).push(a.year); });
    // v4: "변화를 검토할 만한 해"는 10장 로드맵(해마다 영역)과 겹쳐 뺌
    c4.push({ t: 'h3', text: '커리어 로드맵' });
    c4.push({ t: 'p', text: X4.roadmap[st].text });
    chapters.push({ id: 'ch04', no: '04', title: '직업운과 사회적 성취', insight: '가장 빛나는 역할은 ' + CR.role[frame] + '입니다.', summary: [short('무대', SG), short('조직과 독립', OG), curD ? short('지금 10년', X4.daeun[curD.grp][curD.q]) : '대운은 성별을 넣으면 함께 봅니다.'], blocks: c4, actions: X4.roadmap[st].steps, showActions: true });

    SP = []; // ── CHAPTER 05 재물운과 자산 형성
    var X5 = RT.ch05, c5 = [], jc = N.gods['정재'] || 0, pc = N.gods['편재'] || 0;
    var jp = jc + pc === 0 ? 'none' : jc > pc ? 'jeong' : pc > jc ? 'pyeon' : 'mixed';
    var typ = (pc > jc && gc.output > 0) ? 'business' : (gc.resource + gc.peer >= 4 || (st === 'strong' && jc > 0)) ? 'asset' : 'labor';
    var STR5 = X5.structure[sttP('wealth') + '-' + st], TY = X5.style[typ], HB = X5.habit[top];
    c5.push(sec('재물을 만들어내는 고유한 방식', STR5, [powLine('wealth') + ' (정재 ' + jc + ', 편재 ' + pc + '), 사주의 힘 ' + STK[st] + '. 재물 기운이 많다고 넉넉한 사주로 보지 않고, 만들고 관리하고 지키는 힘을 함께 봅니다.'], { notes: [['꾸준한 돈과 움직이는 돈', X5.jp[jp]]] }));
    var WT = V.wealth.type[typ];
    c5.unshift({ t: 'wealthType', name: WT.name, desc: WT.desc, rows: [['재물을 만드는 주요 수단', V.wealth.means[top]], ['경제적 성향', V.wealth.tendency[jp]], ['관리의 취약점', V.wealth.weak[st]], ['가장 중요한 자산관리 원칙', V.wealth.rule[ys.yong]]],
      basis: ['유형: 편재가 정재보다 많고 식상이 있으면 기회포착형, 인성·비겁이 많거나 신강에 정재가 있으면 축적관리형, 그 밖은 가치창출형.', '수단: 가장 힘이 큰 기질 ' + GSHORT[top] + '. 성향: 정재 ' + jc + '·편재 ' + pc + '. 취약점: ' + STK[st] + '. 원칙: 용신 ' + EL[ys.yong] + '.'] });
    c5.push(sec('돈과 가까워지는 경로', TY, ['편재가 정재보다 많고 식상이 있으면 기회포착형, 인성·비겁이 많거나 신강에 정재가 있으면 축적관리형, 그 밖은 가치창출형으로 나눴습니다.']));
    c5.push(sec('돈을 대하는 습관', HB, ['가장 힘이 큰 기질: ' + powLine(top) + '.']));
    c5.push({ t: 'h3', text: '향후 10년의 재물 설계' });
    var kinds = { expand: [], keep: [], defend: [] };
    yrs.forEach(function (a) { var k = GROUP[a.stemGod], u = a.use || 'plain'; kinds[u === 'gi' ? 'defend' : ((u === 'yong' || u === 'hee') && (k === 'wealth' || k === 'output')) ? 'expand' : 'keep'].push(a.year); });
    c5.push({ t: 'bars', label: '해마다 재물 흐름 (필요한 기운 쪽일수록 길게)', items: yrs.map(function (a) { return { name: String(a.year).slice(2) + '년', value: 2 + lvl(a.use || 'plain') + (GROUP[a.stemGod] === 'wealth' ? 1 : 0) }; }) });
    c5.push({ t: 'list', items: ['expand', 'keep', 'defend'].filter(function (k) { return kinds[k].length; }).map(function (k) { return [X5.strategy[k].name, kinds[k].join(', ') + '년'] ; }) }); // v4: 설명은 줄이고 해만
    if (curD) c5.push({ t: 'p', lead: '지금 10년(' + gz(curD.c) + ' 대운)의 흐름', text: X5.daeun[curD.use] });
    c5.push({ t: 'p', lead: '오래 가져갈 방향', text: X5.longterm[ys.yong] });
    c5.push({ t: 'note', text: X5.note });
    chapters.push({ id: 'ch05', no: '05', title: '재물운과 자산 형성', insight: WT.desc + '입니다.', summary: [short('재물의 방식', STR5), short('경로', TY), short('습관', HB)], blocks: c5, actions: acts(X5.manual[st]), showActions: true });

    SP = []; // ── CHAPTER 06 연애운과 결혼운
    var X6 = RT.ch06, c6 = [], spG = g === 'f' ? 'officer' : g === 'm' ? 'wealth' : '', LV = X6.love[top], PL = X6.palace[dayG], PT = X6.partner[yongG];
    c6.push(sec('끌림과 사랑의 방식', LV, ['가장 힘이 큰 기질: ' + powLine(top) + '.']));
    c6.push(sec('가장 가까운 자리의 관계', PL, ['배우자궁(일지 ' + S.BRANCHES[P.day.b] + ')의 정기는 ' + N.branches.day.god + '(' + GSHORT[dayG] + ')입니다.', spG ? '배우자성은 ' + GSHORT[spG] + '으로 보았고, ' + powLine(spG) + '.' : ''],
      { notes: [['인연의 기운', spG ? X6.star[g + '-' + sttP(spG)] : X6.starUnknown]] }));
    c6.push(sec('당신의 삶을 확장시키는 인연', PT, ['균형을 잡아 주는 기운 ' + EL[ys.yong] + '은 이 사주에서 ' + GSHORT[yongG] + '에 해당합니다. 그 기질을 지닌 사람을 오래 조화를 이루는 인연으로 보았습니다.']));
    var LA = V.love.attract[dayG], LH = V.love.harmony[yongG];
    c6.splice(1, 0, { t: 'love', attract: LA, harmony: LH, line: dayG === yongG ? V.love.same : V.love.diff, basis: ['끌리는 상대: 가장 가까운 자리(일지)의 기질 ' + GSHORT[dayG] + '. 오래 조화를 이루는 상대: 용신 ' + EL[ys.yong] + ' 쪽 기질 ' + GSHORT[yongG] + '.'] });
    c6.push({ t: 'h3', text: '인연을 넓혀 볼 만한 해' });
    var starY = spG ? yrs.filter(function (a) { return GROUP[a.stemGod] === spG; }).map(function (a) { return a.year; }) : [];
    var combY = yrs.filter(function (a) { return a.withNatal.some(function (l) { return l.pos === 'day' && l.links.indexOf('combine') >= 0; }); }).map(function (a) { return a.year; });
    var tl = []; if (starY.length) tl.push([starY.join(', ') + '년', X6.timing.star]); if (combY.length) tl.push([combY.join(', ') + '년', X6.timing.combine]);
    if (tl.length) c6.push({ t: 'list', items: tl }); else c6.push({ t: 'p', text: X6.timing.none });
    c6.push({ t: 'p', lead: '오래 함께하기 위해', text: X6.marriage[st] });
    c6.push({ t: 'note', text: X6.note });
    chapters.push({ id: 'ch06', no: '06', title: '연애운과 결혼운', insight: LH.desc, summary: [short('사랑의 방식', LV), short('가까운 관계', PL), short('확장시키는 인연', PT)], blocks: c6, actions: acts(X6.actions[st]), showActions: true });

    SP = []; // ── CHAPTER 07 인간관계와 귀인운
    var X7 = RT.ch07, c7 = [], BS = X7.base[top], NB = X7.noble[yongG], BD = X7.boundary[st];
    c7.push(sec('사람 사이에서 드러나는 당신', BS, ['가장 힘이 큰 기질: ' + powLine(top) + '.']));
    c7.push(sec('당신을 끌어올리는 귀인', NB, ['귀인은 띠나 나이가 아니라 필요한 기운으로 봅니다. 용신 ' + EL[ys.yong] + ' = ' + GSHORT[yongG] + '.'], { notes: none.slice(0, 2).map(function (k) { return ['빈자리를 채워 주는 사람', X7.complement[k]]; }) }));
    c7.push(sec('관계의 경계', BD, ['균형을 흔드는 기운(기신) ' + EL[ys.gi] + ' = ' + GSHORT[giG] + '.'], { notes: [['살필 관계 패턴', X7.caution[giG]]] }));
    var BO = V.bond[yongG];
    c7.splice(1, 0, { t: 'bond', name: BO.name, traits: BO.traits, where: BO.where, use: BO.use, basis: ['성장시키는 인연: 균형을 잡아 주는 기운(용신) ' + EL[ys.yong] + '이 이 사주에서 ' + GSHORT[yongG] + '에 해당해, 그 기질을 지닌 사람의 모습을 골랐습니다.'] });
    // 확인표 total_report #11 (2026-12-19, C-53): 신살·귀인은 구조 뒤에 보조로만 덧붙인다
    var SS = V.sinsal, found = sinsal(P, dm, keysPos);
    c7.push({ t: 'p', lead: SS.lead, text: SS.intro });
    if (found.length) c7.push({ t: 'list', items: found.map(function (f) { return [SS.items[f.k].name + ' · ' + f.where, SS.items[f.k].text]; }) });
    else c7.push({ t: 'p', text: SS.none });
    c7.push({ t: 'note', text: '보조 해석의 근거: 천을귀인·문창귀인은 일간 ' + S.STEMS[dm] + ', 도화·역마·화개는 연지 ' + S.BRANCHES[P.year.b] + '·일지 ' + S.BRANCHES[P.day.b] + '의 삼합 묶음을 기준으로 찾았습니다.' });
    c7.push({ t: 'note', text: X7.note });
    chapters.push({ id: 'ch07', no: '07', title: '인간관계와 귀인운', insight: NB.title, summary: [short('사람 사이', BS), short('귀인', NB), short('경계', BD)], blocks: c7, actions: acts(X7.actions[st]), showActions: true });

    SP = []; // ── CHAPTER 08 생활과 심리적 균형
    var X8 = RT.ch08, c8 = [], sea = season(P.month.b), CM = X8.calm[dmEl], DR = X8.drain[top], RH = X8.rhythm[sea], RO = X8.routine[st];
    c8.push(sec('마음이 놓이는 자리', CM, ['태어난 날의 기운 ' + EL[dmEl] + '이 편안해지는 환경입니다.']));
    c8.push(sec('에너지가 새는 순간', DR, ['가장 힘이 큰 기질: ' + powLine(top) + '. 균형을 흔드는 기운: ' + EL[ys.gi] + '.'], { notes: [['감정이 넘치기 전에', X8.overload[ys.gi]]] }));
    c8.push(sec('나에게 맞는 생활 리듬', RH, ['태어난 달 ' + S.BRANCHES[P.month.b] + '의 계절과 사주의 온도(조후)를 보았습니다.']));
    var RC = V.recover[ys.yong];
    c8.splice(2, 0, { t: 'drain', env: V.drainEnv[giG], rname: RC.name, ways: RC.ways, basis: ['소진되는 환경: 균형을 흔드는 기운(기신) ' + EL[ys.gi] + '이 이 사주에서 ' + GSHORT[giG] + '에 해당합니다. 회복 방식: 용신 ' + EL[ys.yong] + '의 기운을 생활에서 채우는 방법입니다.'] });
    c8.push({ t: 'h3', text: '생활관리 루틴' });
    c8.push({ t: 'list', items: [['아침', RO.morning], ['낮', RO.day], ['저녁', RO.evening], ['한 주', RO.week]] });
    c8.push({ t: 'note', text: X8.note });
    chapters.push({ id: 'ch08', no: '08', title: '생활과 심리적 균형', insight: DR.title, summary: [short('편안한 자리', CM), short('에너지', DR), short('리듬', RH)], blocks: c8, actions: [RO.morning, RO.evening, RO.week] });

    SP = []; // ── CHAPTER 09 평생 대운
    var B = RT.ch09, c9 = [], luck = at0, cur = luck ? luck.luckIndex : -1, ninfo = null;
    if (!luck) c9.push({ t: 'p', text: '대운은 성별에 따라 흐르는 방향이 달라 성별을 넣어야 볼 수 있습니다. MY 사주에서 성별을 넣으면 이 장이 채워집니다.' });
    else {
      var cyc = luck.luck.cycles.slice(0, 8).map(function (c, i) {
        var god = LK.tenGod(dm, c.s), grp = GROUP[god], u = useOf(S.STEM_ELEMENT[c.s], ys), ub = useOf(S.BRANCH_ELEMENT[c.b], ys), stages = [];
        if (u === 'yong' || u === 'hee') stages.push(grp === 'wealth' || grp === 'officer' ? 'achieve' : 'expand');
        else if (u === 'gi') stages.push(grp === 'wealth' || grp === 'officer' ? 'keep' : 'reset');
        if (grp === 'resource' && stages.indexOf('prep') < 0) stages.push('prep');
        if (grp === 'output' && stages.indexOf('growth') < 0) stages.push('growth');
        if (!stages.length) stages.push('keep');
        var lk = keysPos.map(function (k) { return { pos: k, links: LK.branchLinks(c.b, P[k].b) }; }).filter(function (x) { return x.links.length; });
        return { c: c, i: i, god: god, grp: grp, use: u, level: lvl(u) + lvl(ub) / 2, stages: stages.slice(0, 2), links: lk, F: ((ALTG[god] && B.flowAlt) ? B.flowAlt : B.flow)[grp][u] };
      });
      var LF = V.life, peaks = {}, pk = [], seenStage = {};
      var adult = function (x) { return x.c.fromAge >= 15; }; // 기준 8절: 성취기는 15세 이후 대운에서만 고름
      cyc.forEach(function (x) { if (adult(x) && x.level > 0 && (!peaks[x.grp] || x.level > peaks[x.grp].level)) peaks[x.grp] = x; });
      REL5.forEach(function (k) { if (peaks[k]) pk.push({ age: Math.round(peaks[k].c.fromAge), label: LF.peak[k] }); });
      pk.sort(function (a, b) { return a.age - b.age; });
      var best = cyc.filter(adult).sort(function (a, b) { return b.level - a.level || a.i - b.i; })[0];
      c9.push({ t: 'graph', cur: cur, items: cyc.map(function (x) { return { age: Math.round(x.c.fromAge), gz: gz(x.c), level: x.level, stage: x.stages.map(function (s) { return B.stage[s].name; }).join('·'), now: x.i === cur }; }),
        peak: best && best.level > 0 ? Math.round(best.c.fromAge) : -1, peaks: pk.map(function (p) { return [p.age + '세 무렵', p.label]; }), note: LF.graphNote });
      if (luck.luck.approx) c9.push({ t: 'note', text: '태어난 시간을 몰라 대운이 시작하는 나이는 어림값입니다.' });
      var seenR9 = {};
      cyc.forEach(function (x) {
        var F = x.F, isCur = x.i === cur, rel = [];
        x.links.forEach(function (l) { l.links.forEach(function (t) { if (!seenR9[t]) { seenR9[t] = 1; rel.push(['원래 사주와 만나는 지점', B.rel[t]]); } }); });
        var age0 = Math.round(x.c.fromAge), stg = LF.stage.filter(function (s) { return age0 >= s.from; }).pop(), deepOn = x.i === cur || x.i === cur + 1 || (cur < 0 && x.i === 0);
        var stageLine = [stg.name, age0 + '세부터의 이 10년 동안 ' + LF.grp[x.grp] + '의 기운은 주로 ' + stg.where + '에서 드러납니다.'];
        var b = sec(age0 + '세 ' + gz(x.c) + ' 대운 · ' + F.keyword + (isCur ? ' · 지금' : ''), { title: F.title, core: F.core, deep: deepOn ? [F.text] : [], close: F.close }, [
          x.c.fromYear + '~' + x.c.toYear + '년 무렵. 대운 천간 ' + js(x.c.s, '은', '는') + ' ' + x.god + (USEN[x.use] ? ', ' + EL[S.STEM_ELEMENT[x.c.s]] + ' 기운이라 ' + USEN[x.use] + '입니다.' : '입니다.') + ' 시기 구분: ' + x.stages.map(function (s) { return B.stage[s].name; }).join(', ') + '.',
          x.links.length ? x.links.map(function (l) { return '원국 ' + POSB[l.pos] + '와 ' + l.links.map(function (t) { return RELN[t]; }).join('·'); }).join(', ') + '.' : ''], { id: isCur ? 'now' : '', now: isCur, notes: rel });
        b.apply = isCur ? [['일', F.work], ['돈', F.money], ['사람', F.people], ['기회', F.chance], ['조심할 점', F.caution]] : [];
        if (!deepOn) { b.notes = []; b.brief = true; }
        if (!seenStage[stg.name + x.grp]) { seenStage[stg.name + x.grp] = 1; b.notes = [stageLine].concat(b.notes); }
        if (isCur) { b.intro = B.currentIntro; b.notes = b.notes.concat(x.stages.map(function (s) { return [B.stage[s].name, B.stage[s].text]; })); }
        c9.push(b);
      });
      var lv = cyc.map(function (x) { return x.level; }), half = Math.floor(lv.length / 2);
      var avg = function (a) { return a.reduce(function (s, v) { return s + v; }, 0) / (a.length || 1); };
      var d = avg(lv.slice(half)) - avg(lv.slice(0, half)), flips = 0;
      for (var i = 1; i < lv.length; i++) if ((lv[i] > 0) !== (lv[i - 1] > 0)) flips++;
      var shape = d >= 0.75 ? 'rising' : d <= -0.75 ? 'falling' : flips >= 3 ? 'wave' : 'steady';
      c9.push({ t: 'h3', text: '인생의 계절과 결정적 전환점' });
      c9.push({ t: 'p', text: B.overall[shape] });
      var turns = []; for (var j = 1; j < cyc.length; j++) if ((cyc[j].level > 0) !== (cyc[j - 1].level > 0)) turns.push(Math.round(cyc[j].c.fromAge) + '세(' + gz(cyc[j].c) + ')');
      if (turns.length) c9.push({ t: 'p', lead: '전환점 · ' + turns.join(', '), text: B.turning });
      ninfo = cyc[cur] || null;
      var c9in = best && best.level > 0 ? '가장 빛나는 계절은 ' + Math.round(best.c.fromAge) + '세 무렵부터의 10년입니다.' : '어느 한 시기에 치우치지 않고 고르게 이어지는 흐름입니다.';
    }
    chapters.push({ id: 'ch09', no: '09', title: '평생 대운 분석', insight: luck ? c9in : '', summary: luck ? [
      (luck.luck.forward ? '순행' : '역행') + ' 대운, 약 ' + Math.round(luck.luck.startAge) + '세에 첫 대운이 시작됩니다.',
      ninfo ? '지금 · ' + ninfo.F.title : '지금은 첫 대운이 시작되기 전입니다.',
      '표의 높낮이는 그 10년이 균형에 필요한 기운 쪽인지를 나타낼 뿐, 좋고 나쁨이 아닙니다.'] : ['성별을 넣으면 대운이 채워집니다.'],
      blocks: c9, actions: ninfo ? [ninfo.F.strategy, ninfo.F.chance] : [] });

    SP = []; // ── CHAPTER 10 향후 10년 세운
    var seenR10 = {}, C = RT.ch10, c10 = [{ t: 'p', text: C.intro }], road = { challenge: [], build: [], keep: [], explore: [] }, road4 = [], yearBlocks = [];
    yrs.forEach(function (a) {
      var grp = GROUP[a.stemGod], u = a.use || 'plain', Y = (ALTG[a.stemGod] && C.yearAlt ? C.yearAlt : C.year)[grp][u];
      a.Y = Y;
      var kind = (u === 'yong' || u === 'hee') ? (grp === 'resource' || grp === 'peer' ? 'build' : 'challenge') : u === 'gi' ? 'keep' : (grp === 'resource' ? 'build' : 'explore');
      road[kind].push(a.year);
      var ph = (u === 'yong' || u === 'hee') ? (grp === 'resource' || grp === 'peer' ? 'grow' : 'expand') : u === 'gi' ? 'reset' : 'hold';
      road4.push({ year: a.year, phase: ph, name: V.road.name[ph], area: V.road.area[grp] });
      var full = road4.length <= 3;
      var rels = [];
      a.withNatal.forEach(function (l) { l.links.forEach(function (t) { if (!seenR10[t]) { seenR10[t] = 1; rels.push(C.rel[t]); } }); });
      a.withDayStem.forEach(function (t) { if (!seenR10['d' + t]) { seenR10['d' + t] = 1; rels.push(C.dayStem[t]); } });
      yearBlocks.push({ t: 'year', year: a.year, gz: S.STEMS[a.s] + S.BRANCHES[a.b], age: a.age, road: V.road.name[ph] + ' · ' + V.road.area[grp], keywords: Y.keywords, title: Y.title, core: Y.core, flow: full ? Y.flow : '', brief: !full,
        items: full ? [['돈', Y.money], ['일', Y.work], ['관계', Y.love], ['생활', Y.life], ['기회', Y.chance], ['조심할 점', Y.caution]] : [], act: Y.act, rels: full ? rels : [],
        basis: ['천간/지지 십성 ' + a.stemGod + ' / ' + a.branchGod + (USEN[u] ? ', 천간 기운이 ' + USEN[u] + '입니다.' : '.') + (a.daeun ? ' 이때의 대운: ' + gz(a.daeun) + '.' : ''),
          a.withNatal.length ? a.withNatal.map(function (l) { return '원국 ' + POSB[l.pos] + '와 ' + l.links.map(function (t) { return RELN[t]; }).join('·'); }).join(', ') + '.' : '', a.withDayStem.length ? '일간과 천간' + a.withDayStem.map(function (t) { return t === 'combine' ? '합' : '충'; }).join('·') + '.' : ''].filter(Boolean) });
    });
    var phases = ['expand', 'grow', 'hold', 'reset'].filter(function (k) { return road4.some(function (y) { return y.phase === k; }); });
    c10.splice(1, 0, { t: 'road', years: road4, legend: phases.map(function (k) { return [V.road.name[k], V.road.text[k]]; }),
      basis: ['확장: 용신·희신 해에 천간이 재성·관성·식상. 성장: 용신·희신 해에 인성·비겁. 수성: 쓰임이 없는 해. 재정비: 기신 해. 영역은 그해 천간의 십성 묶음입니다.'] });
    yearBlocks.forEach(function (b) { c10.push(b); });
    var seq = []; road4.forEach(function (y) { if (seq[seq.length - 1] !== y.name) seq.push(y.name); });
    c10.push({ t: 'p', text: C.outro });
    chapters.push({ id: 'ch10', no: '10', title: '향후 10년 세운 분석', insight: '앞으로 10년은 ' + seq.slice(0, 5).join(' → ') + (seq.length > 5 ? ' …' : '') + '의 흐름으로 이어집니다.', summary: [
      thisYear + '년부터 ' + (thisYear + 9) + '년까지 열 해를 같은 틀로 봅니다.',
      (road.challenge.length ? '도전의 해: ' + road.challenge.join(', ') + '년' : '도전의 해로 고른 해는 없습니다') + '.',
      (road.keep.length ? '내실을 다질 해: ' + road.keep.join(', ') + '년' : '속도를 늦출 해로 고른 해는 없습니다') + '.'],
      blocks: c10, actions: yrs.slice(0, 3).map(function (a) { return a.year + '년: ' + a.Y.act; }), showActions: true });

    SP = []; // ── CHAPTER 11 맞춤형 개운법
    var D = RT.ch11, E = D.el[ys.yong], c11 = [];
    c11.push(sec('타고난 운을 확장하는 생활 설계', { title: E.title, core: E.core, deep: [E.why], close: E.close }, ['용신 ' + EL[ys.yong] + '(' + HJ[ys.yong] + ') 기운을 생활 속에서 가까이하는 방법입니다.'],
      null));
    var c11s = c11[0];
    c11s.apply = [['집', E.home], ['일하는 자리', E.work], ['취미', E.hobby], ['생활습관', E.habit], ['사람과 활동', E.social]];
    var CU = V.curation[ys.yong];
    c11.unshift({ t: 'curation', names: E.color.names, hex: E.color.hex, text: E.color.text, items: [['추천 소품', CU.item], ['추천 공간', CU.space], ['추천 장소', CU.place], ['추천 패션', CU.fashion]],
      basis: ['색과 큐레이션은 용신 ' + EL[ys.yong] + '(' + HJ[ys.yong] + ') 기운을 상징하는 것들입니다. 전통 명리학에 바탕을 둔 상징적인 생활 제안입니다.'] });
    c11s.strategy = [];
    if (ninfo) c11.push({ t: 'p', lead: '지금 10년(' + gz(ninfo.c) + ' 대운)의 개운', text: D.daeun[ninfo.grp] });
    c11.push({ t: 'p', lead: '오래 가져갈 방향', text: E.longterm });
    c11.push({ t: 'list', items: [['매일', E.daily.join(' / ')], ['매주', E.weekly.join(' / ')], ['오래', E.lasting.join(' / ')]] });
    c11.push({ t: 'note', text: D.note });
    chapters.push({ id: 'ch11', no: '11', title: '맞춤형 개운법', insight: '나를 위한 색은 ' + E.color.names.join(' · ') + '입니다.', summary: [short('생활 설계', E), '색 · ' + E.color.names.join(', '), E.daily[0]], blocks: c11, actions: E.daily });

    SP = []; // ── 최종 종합 제언
    var XF = RT.final, cf = [], byNo = {}, CO = XF.core[ys.why];
    chapters.forEach(function (c) { byNo[c.no] = c; });
    var lv2 = yrs.map(function (a) { return lvl(a.use || 'plain'); }), h1 = (lv2[0] + lv2[1] + lv2[2] + lv2[3] + lv2[4]) / 5, h2 = (lv2[5] + lv2[6] + lv2[7] + lv2[8] + lv2[9]) / 5, fl = 0;
    for (var q = 1; q < lv2.length; q++) if ((lv2[q] > 0) !== (lv2[q - 1] > 0)) fl++;
    var dec = h2 - h1 >= 0.6 ? 'rising' : h1 - h2 >= 0.6 ? 'falling' : fl >= 5 ? 'wave' : 'steady';
    cf.push(sec('인생을 관통하는 핵심', CO, ['1장의 큰 틀(' + (GY.clear ? frame : frame + '에 가까움') + '), 사주의 힘(' + STK[st] + '), 균형을 잡아 주는 기운(' + EL[ys.yong] + ')을 하나로 묶었습니다.']));
    cf.push({ t: 'h3', text: '키워야 할 강점' });
    cf.push({ t: 'chips', items: ED.items.map(function (x) { return x.title; }) });
    cf.push({ t: 'p', text: XF.develop[top] });
    cf.push({ t: 'h3', text: '되풀이하지 않을 패턴' });
    cf.push({ t: 'p', lead: FL.title, text: XF.avoid[top] });
    cf.push({ t: 'p', lead: '재물과 관계', text: XF.wealthRel[st] });
    if (curD) cf.push({ t: 'p', lead: '지금 집중할 과제 · ' + gz(curD.c) + ' 대운', text: XF.now[curD.grp][curD.q] });
    cf.push({ t: 'p', lead: '향후 10년의 전략 · ' + thisYear + '~' + (thisYear + 9), text: XF.decade[dec] });
    cf.push({ t: 'h3', text: '오늘부터 할 수 있는 다섯 가지' });
    cf.push({ t: 'p', text: XF.todayIntro });
    var five = [], f5 = {}, RPS = { '02': '기질', '03': '강점', '04': '일', '05': '재물', '06': '연애', '07': '관계', '08': '생활', '11': '개운' };
    ['02', '04', '05', '06', '07', '08', '03', '11'].forEach(function (no) { var c = byNo[no]; if (!c) return; for (var i = 0; i < c.actions.length; i++) { if (!f5[c.actions[i]] && five.length < 5) { f5[c.actions[i]] = 1; five.push([RPS[no], c.actions[i]]); break; } } });
    cf.push({ t: 'list', items: five.map(function (x, i) { return [(i + 1) + ' · ' + x[0], x[1]]; }) });
    cf.push({ t: 'p', text: XF.closing[st] });
    chapters.push({ id: 'final', no: 'final', title: '최종 종합 제언', summary: [short('핵심', CO), curD ? '지금은 ' + gz(curD.c) + ' 대운을 지나고 있습니다.' : '대운은 성별을 넣으면 함께 봅니다.', '오늘부터 할 일 다섯 가지를 마지막에 모았습니다.'], blocks: cf, actions: [] });

    chapters.forEach(function (ch) { if (WHO) { ch.lead = LEAD[ch.id].replace('{N}', WHO); ch.actionsTitle = WHO + ' 님을 위한 실천 전략'; } });
    var total = 0;
    chapters.forEach(function (ch) { ch.chars = plain(JSON.stringify(ch.blocks.concat(ch.summary, ch.showActions ? ch.actions : [], ch.lead || []))).replace(/"[a-zA-Z]+":/g, '').replace(/[^가-힣一-鿿\s.,0-9]/g, '').length; total += ch.chars; });
    var glance = { pillar: S.STEMS[P.day.s] + S.BRANCHES[P.day.b] + ' · ' + SKO[P.day.s] + BKO[P.day.b] + '일주', type: TY4.name, line: TY4.line,
      rows: [['타고난 경쟁력', ED.items.slice(0, 2).map(function (x) { return x.title; }).join(' · ')], ['성취의 원동력', drv.slice(0, 2).map(function (k) { return V.drive.label[k]; }).join(' · ')], ['재물 성향', WT.name + ' · ' + WT.desc],
        ['경계해야 할 기질', FF.result], ['성장의 핵심 과제', V.growth[ys.why]]] };
    return { chapters: chapters, chars: total, name: WHO, oneLine: plain(oneLine), keywords: kw, thisYear: thisYear, missing: [], glance: glance,
      judge: { top: top, second: second, frame: frame, frameClear: GY.clear, st: st, yong: ys.yong, why: ys.why, power: gp, count: gc } };
  }
  return { build: build };
});
