/* 청담: 사주팔자 총운 리포트 엔진 (2026-12-16, R1: 01·09·10·11, R2: 02~05).
   계산(saju.js, luck.js)으로 특징을 뽑고, 미리 쓴 글(report-texts.js)을 골라 블록으로 만든다. 글은 AI로 만들지 않는다.
   기획: website/design/report_plan.md. 블록 모양: {t:'p'|'h3'|'basis'|'list'|'pillars'|'bars'|'chips'|'cycles'|'year'|'swatch', ...} */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory;
  else root.CheongdamReport = factory(root.Saju, root.CheongdamLuck, root.CheongdamTexts, root.CheongdamReportTexts);
})(typeof self !== 'undefined' ? self : this, function (S, LK, T, RT) {
  var EL = ['나무', '불', '흙', '쇠', '물'], POSN = { year: '연주', month: '월주', day: '일주', hour: '시주' }, POSB = { year: '연지', month: '월지', day: '일지', hour: '시지' };
  var GROUP = { '비견': 'peer', '겁재': 'peer', '식신': 'output', '상관': 'output', '편재': 'wealth', '정재': 'wealth', '편관': 'officer', '정관': 'officer', '편인': 'resource', '정인': 'resource' };
  var GNAME = { peer: '비겁(나와 같은 기운)', output: '식상(내가 낳는 기운)', wealth: '재성(내가 다스리는 기운)', officer: '관성(나를 다스리는 기운)', resource: '인성(나를 돕는 기운)' };
  var GSHORT = { peer: '비겁', output: '식상', wealth: '재성', officer: '관성', resource: '인성' };
  var RELN = { clash: '충(부딪힘)', combine: '육합(묶임)', triad: '삼합의 일부(모임)', punish: '형(긴장)', break: '파(흔들림)', harm: '해(어긋남)' };
  var USEN = { yong: '용신', hee: '희신', gi: '기신', plain: '' };
  // 한자 뒤 조사: 받침 있는 읽기(갑을병정 경신임)면 앞 것
  var SB = [1, 1, 1, 1, 0, 0, 1, 1, 1, 0];
  function js(s, a, b) { return S.STEMS[s] + (SB[s] ? a : b); }
  function gz(p) { return S.STEMS[p.s] + S.BRANCHES[p.b]; }
  var ALTG = { '겁재': 1, '상관': 1, '편재': 1, '편관': 1, '편인': 1 };
  var RP_SHORT = { '02': '기질', '03': '강점', '04': '일', '05': '재물', '06': '연애', '07': '관계', '08': '생활', '11': '개운' };
  function season(b) { return b >= 2 && b <= 4 ? 'spring' : b >= 5 && b <= 7 ? 'summer' : b >= 8 && b <= 10 ? 'autumn' : 'winter'; }
  function useOf(el, ys) { return el === ys.yong ? 'yong' : el === ys.hee ? 'hee' : el === ys.gi ? 'gi' : 'plain'; }
  function lvl(u) { return u === 'yong' ? 2 : u === 'hee' ? 1 : u === 'gi' ? -1 : 0; }

  function build(r, gender, now) {
    var A = RT.ch01, B = RT.ch09, C = RT.ch10, D = RT.ch11;
    var dm = r.dayMaster, dmEl = S.STEM_ELEMENT[dm], P = r.pillars, N = LK.natal(r), ys = LK.yongsin(r), st = ys.strength.state;
    var DM = T.total.dayMaster[dm], g = gender === 'male' ? 'm' : gender === 'female' ? 'f' : '';
    var nowMs = (now || new Date()).getTime(), thisYear = S.yearAt(new Date(nowMs)).sajuYear;
    var keysPos = ['year', 'month', 'day', 'hour'].filter(function (k) { return P[k]; });
    var gc = { peer: 0, output: 0, wealth: 0, officer: 0, resource: 0 };
    for (var gname in N.gods) gc[GROUP[gname]] += N.gods[gname];
    var many = Object.keys(gc).filter(function (k) { return gc[k] >= 3; }).sort(function (a, b) { return gc[b] - gc[a]; });
    var none = Object.keys(gc).filter(function (k) { return gc[k] === 0; });
    var GY = N.gyeok, GT = A.gyeok[GY.name];
    var chapters = [];

    // ── CHAPTER 01 나의 사주 설계도
    var c1 = [];
    c1.push({ t: 'pillars', cols: keysPos.slice().reverse().map(function (k) {
      return { pos: POSN[k], stem: S.STEMS[P[k].s], stemGod: N.stems[k].god, branch: S.BRANCHES[P[k].b], branchGod: N.branches[k].god,
        hidden: N.hidden[k].map(function (h) { return S.STEMS[h.stem]; }).join(' '), stemEl: S.STEM_ELEMENT[P[k].s], branchEl: S.BRANCH_ELEMENT[P[k].b] };
    }) });
    c1.push({ t: 'h3', text: '원국의 글자 하나하나' });
    keysPos.forEach(function (k) {
      var s = A.stem[P[k].s], b = A.branch[P[k].b];
      c1.push({ t: 'p', lead: POSN[k] + ' ' + gz(P[k]), text: A.pos[k] + ' ' + (k === 'day' ? '이 자리의 천간 ' + js(P[k].s, '은', '는') + ' 바로 나 자신입니다. ' : S.STEMS[P[k].s] + '(' + s.image + '): ') + s.text + ' ' + S.BRANCHES[P[k].b] + '(' + b.image + '): ' + b.text });
    });
    if (!P.hour) c1.push({ t: 'basis', text: '태어난 시간을 몰라 시주를 빼고 여섯 글자로 읽었습니다.' });
    c1.push({ t: 'h3', text: '태어난 계절과 뿌리' });
    c1.push({ t: 'p', text: A.season[dmEl][season(P.month.b)] });
    c1.push({ t: 'p', text: A.deuk[N.deukryeong ? 'yes' : 'no'] + ' ' + A.root[N.rooted ? 'yes' : 'no'] });
    c1.push({ t: 'basis', text: '월지 ' + S.BRANCHES[P.month.b] + '의 정기는 ' + EL[S.STEM_ELEMENT[N.hidden.month[N.hidden.month.length - 1].stem]] + ', 일간은 ' + EL[dmEl] + '입니다' + (N.deukryeong ? ' (득령).' : ' (실령).') +
      (N.rooted ? ' 일간과 같은 기운이 ' + N.roots.map(function (x) { return POSB[x.pos] + ' ' + S.STEMS[x.stem] + '(' + x.role + ')'; }).join(', ') + '에 있습니다 (통근).' : ' 지장간에 일간과 같은 기운이 없습니다.') });
    c1.push({ t: 'h3', text: '오행과 십성의 분포' });
    c1.push({ t: 'bars', label: '오행 (글자 수)', items: EL.map(function (n, e) { return { name: n, value: r.elements[e], el: e }; }) });
    c1.push({ t: 'bars', label: '십성 묶음 (일간 제외 일곱 자리)', items: Object.keys(gc).map(function (k) { return { name: GSHORT[k], value: gc[k] }; }) });
    c1.push({ t: 'p', text: A.strength[st] });
    many.slice(0, 2).forEach(function (k) { c1.push({ t: 'p', lead: GNAME[k] + '이 많음', text: A.groupMany[k] }); });
    none.slice(0, 2).forEach(function (k) { c1.push({ t: 'p', lead: GNAME[k] + '이 없음', text: A.groupNone[k] }); });
    c1.push({ t: 'h3', text: '격국 · ' + (GY.clear ? GY.name : '뚜렷하지 않음') });
    if (GY.clear) {
      c1.push({ t: 'p', lead: GT.phrase, text: GT.text });
      c1.push({ t: 'basis', text: '월지 ' + S.BRANCHES[P.month.b] + '의 ' + GY.from + ' ' + js(N.hidden.month.filter(function (h) { return h.role === GY.from; })[0].stem, '이', '가') + ' 천간에 드러나 ' + GY.name + '으로 봅니다.' });
    } else {
      c1.push({ t: 'p', text: A.gyeokUnclear });
      c1.push({ t: 'basis', text: '월지 ' + S.BRANCHES[P.month.b] + '의 지장간이 천간에 드러나지 않았습니다. 참고로 월지 정기로만 보면 ' + GY.name + '에 가깝습니다.' });
    }
    c1.push({ t: 'h3', text: '용신 · ' + EL[ys.yong] });
    c1.push({ t: 'p', text: A.yong[ys.yong].text });
    c1.push({ t: 'basis', text: (st === 'weak' ? '신약' : st === 'strong' ? '신강' : '중화') + ' 사주로 보고 억부법으로 용신을 ' + EL[ys.yong] + ', 희신을 ' + EL[ys.hee] + ', 기신을 ' + EL[ys.gi] + (ys.gi === 2 ? '으로' : '로') + ' 정했습니다.' + (ys.johu >= 0 ? ' 조후로는 ' + EL[ys.johu] + ' 기운도 함께 필요합니다.' : '') });
    if (ys.johu >= 0) c1.push({ t: 'p', text: A.johu[String(ys.johu)] });
    c1.push({ t: 'h3', text: '원국 안의 합과 충' });
    var seenL = {};
    N.links.forEach(function (x) {
      var key = (x.kind === 'stem' ? (x.type === 'combine' ? 'stemCombine' : 'stemClash') : x.type);
      var label = POSN[x.a] + '와 ' + POSN[x.b] + '의 ' + (x.kind === 'stem' ? '천간이 ' + (x.type === 'combine' ? '합(묶임)' : '충(부딪힘)') : '지지가 ' + RELN[x.type]);
      if (seenL[key]) c1.push({ t: 'basis', text: label + '입니다.' });
      else { seenL[key] = 1; c1.push({ t: 'p', lead: label, text: A.link[key] }); }
    });
    if (!N.links.length) c1.push({ t: 'p', text: A.linkNone });
    var kw = [GT.keywords[0], GT.keywords[1], DM.keywords[0], DM.keywords[1], A.strengthKeyword[st]];
    c1.push({ t: 'h3', text: '나를 설명하는 다섯 낱말' });
    c1.push({ t: 'chips', items: kw });
    var oneLine = DM.title + '의 일간에 ' + GT.phrase + '의 구조를 지닌 사주입니다. 균형을 맞추는 열쇠는 ' + EL[ys.yong] + ' 기운입니다.';
    c1.push({ t: 'p', lead: '한 문장으로', text: oneLine });
    chapters.push({ id: 'ch01', no: '01', title: '나의 사주 설계도', summary: [
      '일간 ' + S.STEMS[dm] + EL[dmEl] + ', ' + (N.deukryeong ? '득령' : '실령') + ', ' + (st === 'weak' ? '신약으로' : st === 'strong' ? '신강으로' : '중화로') + ' 봅니다.',
      '격국은 ' + (GY.clear ? GY.name : '뚜렷하지 않음(정기로는 ' + GY.name + ')') + ', 용신은 ' + EL[ys.yong] + ', 희신은 ' + EL[ys.hee] + '입니다.',
      many.length ? GSHORT[many[0]] + '이 두드러지고' + (none.length ? ' ' + none.map(function (k) { return GSHORT[k]; }).join('·') + '이 비어 있습니다.' : ' 나머지가 고르게 있습니다.') : '십성이 한쪽에 크게 몰리지 않았습니다.'],
      blocks: c1, actions: A.actions[st] });

    // ── R2 공통: 가장 두드러진 묶음, 월지·일지 묶음, 묶음 상태, 용신 쪽 묶음, 10년 세운, 지금 대운
    var REL5 = ['peer', 'output', 'wealth', 'officer', 'resource'];
    var top = many[0] || Object.keys(gc).sort(function (a, b) { return gc[b] - gc[a]; })[0];
    var second = Object.keys(gc).filter(function (k) { return k !== top; }).sort(function (a, b) { return gc[b] - gc[a]; })[0];
    var monthG = GROUP[N.branches.month.god], dayG = GROUP[N.branches.day.god], yongG = REL5[(ys.yong - dmEl + 5) % 5];
    function stt(k) { return gc[k] === 0 ? 'none' : gc[k] >= 3 ? 'many' : 'some'; }
    var STK = { strong: '신강', balanced: '중화', weak: '신약' }, STN = { none: '없음', some: '1~2개', many: '3개 이상' };
    var yrs = LK.annual(r, gender, thisYear, 10), nd = new Date(nowMs), at0 = g ? LK.at(r, gender, nd.getUTCFullYear(), nd.getUTCMonth() + 1, nd.getUTCDate()) : null;
    var curD = at0 && at0.daeun ? { c: at0.daeun, grp: GROUP[LK.tenGod(dm, at0.daeun.s)], use: useOf(S.STEM_ELEMENT[at0.daeun.s], ys) } : null;
    function pairs(list) { return list.map(function (x) { return [x.title, x.text + (x.fix ? ' 보완: ' + x.fix : '')]; }); }

    // ── CHAPTER 02 타고난 기질과 본질
    if (RT.ch02) {
      var X2 = RT.ch02, c2 = [], M = X2.mind[top];
      c2.push({ t: 'h3', text: '타고난 성격' });
      c2.push({ t: 'p', text: X2.dmStrength[dm][st] });
      c2.push({ t: 'basis', text: '일간 ' + S.STEMS[dm] + EL[dmEl] + '의 성질에 사주의 힘(' + STK[st] + ')을 함께 보았습니다. 일간 하나만으로 성격을 정하지 않습니다.' });
      c2.push({ t: 'h3', text: '겉으로 보이는 나, 속의 나' });
      c2.push({ t: 'p', text: X2.outerInner[dmEl][monthG] });
      c2.push({ t: 'basis', text: '월지 ' + S.BRANCHES[P.month.b] + '의 정기가 ' + N.branches.month.god + '(' + GSHORT[monthG] + ')입니다. 월지는 사회에서 드러나는 환경과 태도를 보여 줍니다.' });
      c2.push({ t: 'h3', text: '생각하고 결정하는 방식' });
      c2.push({ t: 'list', items: [['생각', M.thinking], ['결정', M.decision], ['감정', M.emotion], ['인정', M.esteem], ['동기', M.motive], ['변화', M.change], ['독립', M.control], ['위기', M.crisis]] });
      c2.push({ t: 'basis', text: '사주에서 가장 두드러진 십성 묶음은 ' + GNAME[top] + '(' + gc[top] + '자리)입니다.' });
      c2.push({ t: 'p', lead: '좋게 드러날 때', text: M.light });
      c2.push({ t: 'p', lead: '지나칠 때', text: M.shadow });
      c2.push({ t: 'h3', text: '남이 보는 나' });
      c2.push({ t: 'p', text: X2.image[dayG].seen });
      c2.push({ t: 'p', lead: '내가 보는 나와의 차이', text: X2.image[dayG].gap });
      c2.push({ t: 'basis', text: '일지(나와 가장 가까운 자리) ' + S.BRANCHES[P.day.b] + '의 정기가 ' + N.branches.day.god + '입니다.' });
      c2.push({ t: 'h3', text: '움직이는 원리' });
      c2.push({ t: 'p', text: X2.gyeokMind[GY.name] });
      if (!GY.clear) c2.push({ t: 'basis', text: '격국이 뚜렷하지 않아 월지 정기(' + GY.name + ') 쪽으로 읽었습니다.' });
      c2.push({ t: 'h3', text: '기질을 잘 쓰는 환경' });
      c2.push({ t: 'p', text: X2.env[st].text });
      chapters.push({ id: 'ch02', no: '02', title: '타고난 기질과 본질', summary: [DM.title + '의 일간, 사주의 힘은 ' + STK[st] + '입니다.', GSHORT[top] + '의 기질이 생각과 결정의 방식에 가장 크게 드러납니다.', '겉으로는 ' + GSHORT[monthG] + ', 가까운 자리에서는 ' + GSHORT[dayG] + '의 얼굴이 보입니다.'], blocks: c2, actions: X2.env[st].actions });
    }

    // ── CHAPTER 03 강점과 취약점
    if (RT.ch03) {
      var X3 = RT.ch03, c3 = [], seenT = {}, pick = function (list, n) { var out = []; list.forEach(function (x) { if (x && !seenT[x.title] && out.length < n) { seenT[x.title] = 1; out.push(x); } }); return out; };
      var stg = pick([X3.strength[top][0], X3.strength[top][1], X3.strength[yongG][0], X3.gyeokStrength[GY.name], X3.strength[second][0], X3.strength[top][2], X3.strength[yongG][1]], 5);
      var wk = pick([X3.weakness[top][0], X3.weakness[top][1], none.length ? X3.lackWeakness[none[0]] : null, X3.weakness[top][2], X3.weakness[second][0], none.length > 1 ? X3.lackWeakness[none[1]] : null, X3.weakness[second][1]], 5);
      c3.push({ t: 'h3', text: '타고난 강점 다섯' });
      c3.push({ t: 'list', items: pairs(stg) });
      c3.push({ t: 'basis', text: '가장 두드러진 ' + GSHORT[top] + ', 용신 쪽인 ' + GSHORT[yongG] + ', 격국(' + GY.name + ')에서 골랐습니다.' });
      c3.push({ t: 'p', lead: '키워 볼 재능', text: X3.talent[yongG] });
      c3.push({ t: 'p', lead: '남과 다른 경쟁력', text: X3.gyeokStrength[GY.name].text });
      c3.push({ t: 'h3', text: '되풀이되기 쉬운 취약점 다섯' });
      c3.push({ t: 'list', items: pairs(wk) });
      c3.push({ t: 'basis', text: '강점과 같은 기질이 지나칠 때와, 사주에 없는 ' + (none.length ? none.map(function (k) { return GSHORT[k]; }).join('·') : '기운') + '의 빈자리에서 골랐습니다.' });
      c3.push({ t: 'p', lead: '판단이 흐려지기 쉬울 때', text: X3.blur[st] });
      c3.push({ t: 'p', lead: '스트레스를 받을 때', text: X3.stress[dmEl] });
      c3.push({ t: 'p', lead: '되풀이되는 시행착오', text: X3.failPattern[top] });
      c3.push({ t: 'p', lead: '강점을 성취로 잇는 길', text: X3.bridge[top] });
      var F3 = X3.formula[GY.name];
      c3.push({ t: 'h3', text: '나의 성공 공식 · ' + F3.title });
      c3.push({ t: 'list', items: F3.steps.map(function (x, i) { return [(i + 1) + '단계', x]; }) });
      c3.push({ t: 'h3', text: '나의 실패 방지 매뉴얼' });
      c3.push({ t: 'list', items: X3.manual[st][top].map(function (x, i) { return [String(i + 1), x]; }) });
      chapters.push({ id: 'ch03', no: '03', title: '강점과 취약점', summary: ['강점: ' + stg.slice(0, 3).map(function (x) { return x.title; }).join(', '), '취약점: ' + wk.slice(0, 3).map(function (x) { return x.title; }).join(', '), '같은 기질이 자리에 따라 강점도 약점도 됩니다.'], blocks: c3, actions: wk.slice(0, 3).filter(function (x) { return x.fix; }).map(function (x) { return x.fix; }) });
    }

    // ── CHAPTER 04 직업운과 사회적 성취
    if (RT.ch04) {
      var X4 = RT.ch04, c4 = [], fields = [], fseen = {};
      X4.fieldsGyeok[GY.name].concat(X4.fieldsEl[ys.yong]).forEach(function (f) { if (!fseen[f] && fields.length < 10) { fseen[f] = 1; fields.push(f); } });
      c4.push({ t: 'h3', text: '타고난 직업 적성' });
      c4.push({ t: 'p', text: X4.aptitude[GY.name] });
      c4.push({ t: 'p', lead: '업무 성향 · ' + X4.workType[top].name, text: X4.workType[top].text });
      c4.push({ t: 'h3', text: '조직과 독립' });
      c4.push({ t: 'p', text: X4.org[stt('officer') + '-' + stt('peer')] });
      c4.push({ t: 'basis', text: '관성(나를 다스리는 기운) ' + STN[stt('officer')] + ', 비겁(나와 같은 기운) ' + STN[stt('peer')] + '으로 보았습니다.' });
      c4.push({ t: 'p', lead: '명예와 권한', text: X4.honor[stt('officer')] });
      c4.push({ t: 'p', lead: '힘이 나는 업무 환경', text: X4.env[ys.yong] });
      c4.push({ t: 'h3', text: '추천 분야 열 가지' });
      c4.push({ t: 'chips', items: fields });
      c4.push({ t: 'basis', text: '격국(' + GY.name + ')과 용신(' + EL[ys.yong] + ')에서 골랐습니다. ' + X4.fieldNote });
      c4.push({ t: 'p', lead: '적응에 시간이 걸릴 수 있는 환경', text: X4.hardEnv[ys.gi] });
      c4.push({ t: 'p', lead: '상사·동료·후배와의 관계', text: X4.people[top] });
      c4.push({ t: 'h3', text: '변화를 검토할 만한 해' });
      var byG = {}; yrs.forEach(function (a) { var k = GROUP[a.stemGod]; (byG[k] = byG[k] || []).push(a.year); });
      ['officer', 'wealth', 'output', 'resource', 'peer'].forEach(function (k) { if (byG[k]) c4.push({ t: 'p', lead: byG[k].join(', ') + '년', text: X4.timing[k] }); });
      if (curD) {
        c4.push({ t: 'h3', text: '지금 대운(' + gz(curD.c) + ')의 커리어 전략' });
        c4.push({ t: 'p', text: X4.daeun[curD.grp][curD.use === 'gi' ? 'hard' : curD.use === 'plain' ? 'plain' : 'good'] });
      }
      c4.push({ t: 'h3', text: '커리어 로드맵' });
      c4.push({ t: 'p', text: X4.roadmap[st].text });
      chapters.push({ id: 'ch04', no: '04', title: '직업운과 사회적 성취', summary: [GY.name + (GY.clear ? '' : '(뚜렷하지 않음)') + ', 업무 성향은 ' + X4.workType[top].name + '입니다.', '추천 분야: ' + fields.slice(0, 3).join(', ') + ' 등', curD ? '지금 대운은 ' + gz(curD.c) + ', ' + (curD.use === 'gi' ? '속도를 조절하며 내실을 다질 때' : curD.use === 'plain' ? '꾸준히 기반을 넓힐 때' : '힘을 받아 넓혀 갈 때') + '입니다.' : '대운은 성별을 넣으면 함께 봅니다.'], blocks: c4, actions: X4.roadmap[st].steps });
    }

    // ── CHAPTER 05 재물운과 자산 형성
    if (RT.ch05) {
      var X5 = RT.ch05, c5 = [], jc = N.gods['정재'] || 0, pc = N.gods['편재'] || 0;
      var jp = jc + pc === 0 ? 'none' : jc > pc ? 'jeong' : pc > jc ? 'pyeon' : 'mixed';
      var typ = (pc > jc && gc.output > 0) ? 'business' : (gc.resource + gc.peer >= 4 || (st === 'strong' && jc > 0)) ? 'asset' : 'labor';
      c5.push({ t: 'h3', text: '타고난 재물 구조' });
      c5.push({ t: 'p', text: X5.structure[stt('wealth') + '-' + st] });
      c5.push({ t: 'basis', text: '재성(내가 다스리는 기운) ' + STN[stt('wealth')] + ' (정재 ' + jc + ', 편재 ' + pc + '), 사주의 힘 ' + STK[st] + '. 재성이 많다고 넉넉한 사주로 보지 않고, 만들고 관리하고 지키는 힘을 함께 봅니다.' });
      c5.push({ t: 'p', text: X5.jp[jp] });
      c5.push({ t: 'p', text: X5.siksang[gc.output > 0 && gc.wealth > 0 ? 'yes' : 'no'] });
      c5.push({ t: 'p', lead: '경제적 성향 · ' + X5.type[typ].name, text: X5.type[typ].text });
      c5.push({ t: 'h3', text: '쓰고 모으고 지키는 습관' });
      c5.push({ t: 'p', lead: '소비와 저축', text: X5.spend[top] });
      c5.push({ t: 'p', lead: '관리와 위험', text: X5.risk[st] });
      c5.push({ t: 'p', lead: '판단에서 조심할 점', text: X5.weak[top] });
      c5.push({ t: 'p', lead: '새기 쉬운 곳', text: X5.loss[top] });
      if (curD) c5.push({ t: 'p', lead: '지금 대운(' + gz(curD.c) + ')의 재물 흐름', text: X5.daeun[curD.use] });
      c5.push({ t: 'h3', text: '향후 10년 재물 전략' });
      var kinds = { expand: [], keep: [], defend: [] };
      yrs.forEach(function (a) { var k = GROUP[a.stemGod], u = a.use || 'plain'; kinds[u === 'gi' ? 'defend' : ((u === 'yong' || u === 'hee') && (k === 'wealth' || k === 'output')) ? 'expand' : 'keep'].push(a.year); });
      c5.push({ t: 'bars', label: '해마다 재물 흐름 (용신 쪽일수록 길게)', items: yrs.map(function (a) { return { name: String(a.year).slice(2) + '년', value: 2 + lvl(a.use || 'plain') + (GROUP[a.stemGod] === 'wealth' ? 1 : 0) }; }) });
      ['expand', 'keep', 'defend'].forEach(function (k) { if (kinds[k].length) c5.push({ t: 'p', lead: X5.strategy[k].name + ' · ' + kinds[k].join(', '), text: X5.strategy[k].text }); });
      c5.push({ t: 'p', lead: '오래 가져갈 방향', text: X5.longterm[ys.yong] });
      c5.push({ t: 'basis', text: '특정 상품의 사고팔기나 수익을 예측하지 않습니다. 결정을 내리기 전에 기준을 세우는 데 참고해 주세요.' });
      chapters.push({ id: 'ch05', no: '05', title: '재물운과 자산 형성', summary: ['재성 ' + STN[stt('wealth')] + ', ' + X5.type[typ].name + '에 가깝습니다.', kinds.expand.length ? '넓혀 볼 해: ' + kinds.expand.join(', ') : '10년 안에 크게 넓힐 해보다 다지는 해가 많습니다.', kinds.defend.length ? '지출을 줄이고 지킬 해: ' + kinds.defend.join(', ') : '크게 방어할 해는 없습니다.'], blocks: c5, actions: X5.manual[st] });
    }

    // ── R3 공통
    var giG = REL5[(ys.gi - dmEl + 5) % 5];
    function act3(o) { return Array.isArray(o) ? o : []; }

    // ── CHAPTER 06 연애운과 결혼운
    if (RT.ch06) {
      var X6 = RT.ch06, c6 = [], spG = g === 'f' ? 'officer' : g === 'm' ? 'wealth' : '';
      c6.push({ t: 'h3', text: '타고난 연애 성향' });
      c6.push({ t: 'p', text: X6.style[top] });
      c6.push({ t: 'p', lead: '상대에게 전해지는 이미지', text: X6.image[dmEl] });
      c6.push({ t: 'p', lead: '애정을 표현하는 방식', text: X6.express[st] });
      c6.push({ t: 'p', lead: '관계에서 중요하게 여기는 것', text: X6.value[GY.name] });
      c6.push({ t: 'h3', text: '끌리는 사람, 잘 맞는 사람' });
      c6.push({ t: 'p', lead: '끌리기 쉬운 상대', text: X6.attract[top] });
      c6.push({ t: 'p', lead: '오래 조화를 이루는 상대', text: X6.longterm[ys.yong] });
      c6.push({ t: 'h3', text: '배우자궁과 배우자성' });
      c6.push({ t: 'p', text: X6.palace[dayG] });
      c6.push({ t: 'basis', text: '일지 ' + S.BRANCHES[P.day.b] + '의 정기가 ' + N.branches.day.god + '(' + GSHORT[dayG] + ')입니다.' });
      if (spG) {
        c6.push({ t: 'p', text: X6.star[g + '-' + stt(spG)] });
        c6.push({ t: 'basis', text: '배우자성으로 ' + GNAME[spG] + '을 보았고, 원국에 ' + STN[stt(spG)] + '입니다.' });
      } else c6.push({ t: 'p', text: X6.starUnknown });
      c6.push({ t: 'p', lead: '되풀이될 수 있는 갈등', text: X6.conflict[top] });
      c6.push({ t: 'p', lead: '보완할 행동', text: X6.fix[top] });
      c6.push({ t: 'h3', text: '인연을 넓혀 볼 만한 해' });
      var starY = spG ? yrs.filter(function (a) { return GROUP[a.stemGod] === spG; }).map(function (a) { return a.year; }) : [];
      var combY = yrs.filter(function (a) { return a.withNatal.some(function (l) { return l.pos === 'day' && l.links.indexOf('combine') >= 0; }); }).map(function (a) { return a.year; });
      if (starY.length) c6.push({ t: 'p', lead: starY.join(', ') + '년', text: X6.timing.star });
      if (combY.length) c6.push({ t: 'p', lead: combY.join(', ') + '년', text: X6.timing.combine });
      if (!starY.length && !combY.length) c6.push({ t: 'p', text: X6.timing.none });
      c6.push({ t: 'h3', text: '오래 함께하기 위해' });
      c6.push({ t: 'p', lead: '결혼생활에서 살필 것', text: X6.marriage[st] });
      c6.push({ t: 'p', lead: '안정적인 관계를 만드는 법', text: X6.stable[dmEl] });
      c6.push({ t: 'p', lead: '잘 맞는 배우자 유형 · ' + X6.partnerType[yongG].title, text: X6.partnerType[yongG].text });
      c6.push({ t: 'basis', text: X6.note });
      chapters.push({ id: 'ch06', no: '06', title: '연애운과 결혼운', summary: [GSHORT[top] + '의 기질이 연애 방식에 크게 드러납니다.', '배우자궁(일지)은 ' + GSHORT[dayG] + (spG ? ', 배우자성은 원국에 ' + STN[stt(spG)] : '') + '입니다.', '잘 맞는 유형: ' + X6.partnerType[yongG].title], blocks: c6, actions: act3(X6.actions[st]) });
    }

    // ── CHAPTER 07 인간관계와 귀인운
    if (RT.ch07) {
      var X7 = RT.ch07, c7 = [];
      c7.push({ t: 'h3', text: '사람을 대하는 나' });
      c7.push({ t: 'p', text: X7.base[top] });
      c7.push({ t: 'p', lead: '사회적 매력과 영향력', text: X7.charm[dmEl] });
      c7.push({ t: 'p', lead: '사람을 대하는 방식', text: X7.manner[st] });
      c7.push({ t: 'p', lead: '신뢰를 쌓는 방식', text: X7.trust[GY.name] });
      c7.push({ t: 'p', lead: '되풀이되는 갈등', text: X7.conflict[top] });
      c7.push({ t: 'h3', text: '나를 돕는 사람들' });
      c7.push({ t: 'p', lead: '좋은 영향을 주는 사람', text: X7.goodPeople[ys.yong] });
      none.slice(0, 2).forEach(function (k) { c7.push({ t: 'p', lead: GSHORT[k] + '이 강한 사람과의 보완', text: X7.complement[k] }); });
      c7.push({ t: 'list', items: [['협업의 강점', X7.partner[top].good], ['협업의 약점', X7.partner[top].risk]] });
      c7.push({ t: 'h3', text: '귀인의 구조' });
      c7.push({ t: 'p', text: X7.noble[yongG] });
      c7.push({ t: 'basis', text: '용신 ' + EL[ys.yong] + ' 기운은 나에게 ' + GNAME[yongG] + '에 해당합니다. ' + X7.note });
      c7.push({ t: 'p', lead: '귀인을 만나기 쉬운 곳', text: X7.nobleEnv[ys.yong] });
      c7.push({ t: 'p', lead: '관계의 경계', text: X7.boundary[st] });
      c7.push({ t: 'p', lead: '네트워크 활용', text: X7.network[top] });
      c7.push({ t: 'list', items: [['나를 키우는 인연', X7.grow[yongG]], ['살필 관계 패턴', X7.caution[giG]]] });
      chapters.push({ id: 'ch07', no: '07', title: '인간관계와 귀인운', summary: [GSHORT[top] + '의 방식으로 사람을 대합니다.', '귀인은 ' + GNAME[yongG] + '의 모습으로 옵니다.', '띠나 나이가 아니라 나에게 필요한 기질로 인연을 봅니다.'], blocks: c7, actions: act3(X7.actions[st]) });
    }

    // ── CHAPTER 08 생활과 심리적 균형
    if (RT.ch08) {
      var X8 = RT.ch08, c8 = [], sea = season(P.month.b), RO = X8.routine[st];
      c8.push({ t: 'h3', text: '마음이 놓이는 자리' });
      c8.push({ t: 'p', text: X8.calm[dmEl] });
      c8.push({ t: 'p', lead: '스트레스에 약해지는 때', text: X8.stress[top] });
      c8.push({ t: 'p', lead: '에너지가 새는 습관', text: X8.drain[st] });
      c8.push({ t: 'p', lead: '몰입과 휴식', text: X8.focusRest[top] });
      c8.push({ t: 'p', lead: '감정이 넘치기 전에', text: X8.overload[ys.gi] });
      c8.push({ t: 'basis', text: '기신(균형을 흔드는 쪽)은 ' + EL[ys.gi] + ' 기운입니다.' });
      c8.push({ t: 'h3', text: '나에게 맞는 생활 리듬' });
      c8.push({ t: 'p', text: X8.rhythm[sea] });
      c8.push({ t: 'basis', text: '태어난 달 ' + S.BRANCHES[P.month.b] + '의 계절과 사주의 온도(조후)를 보았습니다.' });
      c8.push({ t: 'chips', items: X8.hobby[top] });
      c8.push({ t: 'p', text: X8.hobbyText[top] });
      c8.push({ t: 'p', lead: '일과 사생활', text: X8.workLife[st] });
      c8.push({ t: 'p', lead: '꾸준한 자기관리', text: X8.selfCare[GY.name] });
      c8.push({ t: 'h3', text: '생활관리 루틴' });
      c8.push({ t: 'list', items: [['아침', RO.morning], ['낮', RO.day], ['저녁', RO.evening], ['한 주', RO.week]] });
      c8.push({ t: 'basis', text: X8.note });
      chapters.push({ id: 'ch08', no: '08', title: '생활과 심리적 균형', summary: ['일간 ' + EL[dmEl] + '의 기질은 ' + (dmEl === 0 ? '자라날 여지가 있는' : dmEl === 1 ? '밝고 트인' : dmEl === 2 ? '안정되고 익숙한' : dmEl === 3 ? '정돈되고 분명한' : '조용하고 깊은') + ' 곳에서 편안해집니다.', '감정이 넘치기 쉬운 쪽은 ' + EL[ys.gi] + ' 기운입니다.', '아침·낮·저녁·한 주의 루틴을 정해 두면 좋습니다.'], blocks: c8, actions: [RO.morning, RO.evening, RO.week] });
    }

    // ── CHAPTER 09 평생 대운
    var c9 = [], luck = g ? LK.at(r, gender, new Date(nowMs).getUTCFullYear(), new Date(nowMs).getUTCMonth() + 1, new Date(nowMs).getUTCDate()) : null, cur = luck ? luck.luckIndex : -1, ninfo = null;
    if (!luck) c9.push({ t: 'p', text: '대운은 성별에 따라 흐르는 방향이 달라 성별을 넣어야 볼 수 있습니다. MY 청담에서 성별을 넣으면 이 장이 채워집니다.' });
    else {
      var cyc = luck.luck.cycles.slice(0, 8).map(function (c, i) {
        var god = LK.tenGod(dm, c.s), grp = GROUP[god], u = useOf(S.STEM_ELEMENT[c.s], ys), ub = useOf(S.BRANCH_ELEMENT[c.b], ys);
        var stages = [];
        if (u === 'yong' || u === 'hee') stages.push(grp === 'wealth' || grp === 'officer' ? 'achieve' : 'expand');
        else if (u === 'gi') stages.push(grp === 'wealth' || grp === 'officer' ? 'keep' : 'reset');
        if (grp === 'resource' && stages.indexOf('prep') < 0) stages.push('prep');
        if (grp === 'output' && stages.indexOf('growth') < 0) stages.push('growth');
        if (!stages.length) stages.push('keep');
        var links = keysPos.map(function (k) { return { pos: k, links: LK.branchLinks(c.b, P[k].b) }; }).filter(function (x) { return x.links.length; });
        return { c: c, i: i, god: god, grp: grp, use: u, level: lvl(u) + lvl(ub) / 2, stages: stages.slice(0, 2), links: links };
      });
      c9.push({ t: 'cycles', cur: cur, items: cyc.map(function (x) { return { age: Math.round(x.c.fromAge), gz: gz(x.c), level: x.level, god: x.god, use: USEN[x.use], stage: x.stages.map(function (s) { return B.stage[s].name; }).join('·'), now: x.i === cur }; }) });
      if (luck.luck.approx) c9.push({ t: 'basis', text: '태어난 시간을 몰라 대운이 시작하는 나이는 어림값입니다.' });
      // 음양이 다른 짝(겁재·상관·편재·편관·편인)은 두 번째 벌을 써서 이웃한 대운이 같은 글이 되지 않게 한다
      cyc.forEach(function (x) { x.F = (ALTG[x.god] && B.flowAlt ? B.flowAlt : B.flow)[x.grp][x.use]; });
      cyc.forEach(function (x) {
        var F = x.F, isCur = x.i === cur;
        c9.push({ t: 'h3', text: Math.round(x.c.fromAge) + '세 ' + gz(x.c) + ' 대운 · ' + F.keyword + (isCur ? ' (지금)' : ''), id: isCur ? 'now' : '' });
        if (isCur) c9.push({ t: 'p', text: B.currentIntro });
        c9.push({ t: 'basis', text: x.c.fromYear + '~' + x.c.toYear + '년 무렵. 천간 ' + js(x.c.s, '은', '는') + ' ' + x.god + (USEN[x.use] ? ', ' + EL[S.STEM_ELEMENT[x.c.s]] + ' 기운이라 ' + USEN[x.use] + '입니다.' : '입니다.') + ' 시기: ' + x.stages.map(function (s) { return B.stage[s].name; }).join(', ') });
        c9.push({ t: 'p', text: F.text });
        x.links.forEach(function (l) { l.links.forEach(function (t) { c9.push({ t: 'p', lead: '원국 ' + POSB[l.pos] + '와 ' + RELN[t], text: B.rel[t] }); }); });
        if (isCur) {
          x.stages.forEach(function (s) { c9.push({ t: 'p', lead: B.stage[s].name, text: B.stage[s].text }); });
          c9.push({ t: 'list', items: [['일과 성취', F.work], ['재물', F.money], ['사람', F.people], ['기회', F.chance], ['조심할 점', F.caution], ['전략', F.strategy]] });
        } else c9.push({ t: 'list', items: [['일과 재물', F.work + ' ' + F.money], ['사람', F.people], ['전략', F.strategy]] });
      });
      var lv = cyc.map(function (x) { return x.level; }), half = Math.floor(lv.length / 2);
      var avg = function (a) { return a.reduce(function (s, v) { return s + v; }, 0) / (a.length || 1); };
      var d = avg(lv.slice(half)) - avg(lv.slice(0, half)), flips = 0;
      for (var i = 1; i < lv.length; i++) if ((lv[i] > 0) !== (lv[i - 1] > 0)) flips++;
      var shape = d >= 0.75 ? 'rising' : d <= -0.75 ? 'falling' : flips >= 3 ? 'wave' : 'steady';
      c9.push({ t: 'h3', text: '평생 대운의 모양' });
      c9.push({ t: 'p', text: B.overall[shape] });
      var turns = []; for (var j = 1; j < cyc.length; j++) if ((cyc[j].level > 0) !== (cyc[j - 1].level > 0)) turns.push(Math.round(cyc[j].c.fromAge) + '세(' + gz(cyc[j].c) + ')');
      if (turns.length) c9.push({ t: 'p', lead: '전환점 · ' + turns.join(', '), text: B.turning });
      ninfo = cyc[cur] || null;
    }
    chapters.push({ id: 'ch09', no: '09', title: '평생 대운 분석', summary: luck ? [
      (luck.luck.forward ? '순행' : '역행') + ' 대운으로, 약 ' + Math.round(luck.luck.startAge) + '세에 첫 대운이 시작됩니다.',
      ninfo ? '지금은 ' + gz(ninfo.c) + ' 대운(' + ninfo.F.keyword + ')을 지나고 있습니다.' : '지금은 첫 대운이 시작되기 전입니다.',
      '대운 표의 높낮이는 그 10년의 기운이 용신 쪽인지를 나타낼 뿐, 좋고 나쁨의 점수가 아닙니다.'] : ['성별을 넣으면 대운이 채워집니다.'],
      blocks: c9, actions: ninfo ? [ninfo.F.strategy, ninfo.F.chance] : [] });

    // ── CHAPTER 10 향후 10년 세운
    var c10 = [{ t: 'p', text: C.intro }], years = LK.annual(r, gender, thisYear, 10), road = { challenge: [], build: [], keep: [], explore: [] };
    years.forEach(function (a) {
      var grp = GROUP[a.stemGod], u = a.use || 'plain';
      a.Y = (ALTG[a.stemGod] && C.yearAlt ? C.yearAlt : C.year)[grp][u];
      var Y = a.Y;
      var kind = (u === 'yong' || u === 'hee') ? (grp === 'resource' || grp === 'peer' ? 'build' : 'challenge') : u === 'gi' ? 'keep' : (grp === 'resource' ? 'build' : 'explore');
      road[kind].push(a.year);
      var rels = [];
      a.withNatal.forEach(function (l) { l.links.forEach(function (t) { rels.push({ lead: '원국 ' + POSB[l.pos] + '와 ' + RELN[t], text: C.rel[t] }); }); });
      a.withDayStem.forEach(function (t) { rels.push({ lead: '일간과 천간' + (t === 'combine' ? '합' : '충'), text: C.dayStem[t] }); });
      c10.push({ t: 'year', year: a.year, gz: S.STEMS[a.s] + S.BRANCHES[a.b], age: a.age, god: a.stemGod + ' / ' + a.branchGod, use: USEN[u], daeun: a.daeun ? gz(a.daeun) : '', road: C.roadmap[kind].name,
        keywords: Y.keywords, flow: Y.flow, items: [['재물', Y.money], ['일', Y.work], ['사람', Y.love], ['생활', Y.life], ['기회', Y.chance], ['조심할 점', Y.caution], ['실천', Y.act]], rels: rels });
    });
    c10.push({ t: 'h3', text: '10년 로드맵' });
    ['challenge', 'build', 'keep', 'explore'].forEach(function (k) { if (road[k].length) c10.push({ t: 'p', lead: C.roadmap[k].name + ' · ' + road[k].join(', '), text: C.roadmap[k].text }); });
    c10.push({ t: 'p', text: C.outro });
    chapters.push({ id: 'ch10', no: '10', title: '향후 10년 세운 분석', summary: [
      thisYear + '년부터 ' + (thisYear + 9) + '년까지 열 해를 같은 틀로 봅니다.',
      (road.challenge.length ? '도전의 해는 ' + road.challenge.join(', ') + '년' : '도전의 해로 고른 해는 없습니다') + '.',
      (road.keep.length ? '내실을 다질 해는 ' + road.keep.join(', ') + '년' : '속도를 늦출 해로 고른 해는 없습니다') + '.'],
      blocks: c10, actions: years.slice(0, 3).map(function (a) { var Y = a.Y; return a.year + '년: ' + Y.act; }) });

    // ── CHAPTER 11 맞춤형 개운법
    var E = D.el[ys.yong], c11 = [];
    c11.push({ t: 'p', lead: '필요한 기운 · ' + EL[ys.yong], text: E.why });
    c11.push({ t: 'swatch', names: E.color.names, hex: E.color.hex });
    c11.push({ t: 'p', lead: '색', text: E.color.text });
    [['패션과 액세서리', 'fashion'], ['소재와 질감', 'material'], ['집과 인테리어', 'home'], ['일하는 자리', 'work'], ['곁에 둘 소품', 'items'], ['취미와 여가', 'hobby'], ['마음이 편한 환경', 'calm'], ['자연과 장소', 'nature'], ['생활습관', 'habit'], ['사람과 사회 활동', 'social']].forEach(function (x) { c11.push({ t: 'p', lead: x[0], text: E[x[1]] }); });
    if (ninfo) c11.push({ t: 'p', lead: '지금 대운(' + gz(ninfo.c) + ')의 개운', text: D.daeun[ninfo.grp] });
    c11.push({ t: 'p', lead: '오래 가져갈 방향', text: E.longterm });
    c11.push({ t: 'list', items: [['매일', E.daily.join(' / ')], ['매주', E.weekly.join(' / ')], ['오래', E.lasting.join(' / ')]] });
    c11.push({ t: 'basis', text: D.note });
    chapters.push({ id: 'ch11', no: '11', title: '맞춤형 개운법', summary: ['용신 ' + EL[ys.yong] + ' 기운을 생활 속에서 가까이하는 방법입니다.', '색 · ' + E.color.names.join(', '), E.daily[0]], blocks: c11, actions: E.daily });

    // ── 최종 종합 제언
    if (RT.final) {
      var XF = RT.final, cf = [], byNo = {};
      chapters.forEach(function (c) { byNo[c.no] = c; });
      var lv = yrs.map(function (a) { return lvl(a.use || 'plain'); }), h1 = (lv[0] + lv[1] + lv[2] + lv[3] + lv[4]) / 5, h2 = (lv[5] + lv[6] + lv[7] + lv[8] + lv[9]) / 5, fl = 0;
      for (var q = 1; q < lv.length; q++) if ((lv[q] > 0) !== (lv[q - 1] > 0)) fl++;
      var dec = h2 - h1 >= 0.6 ? 'rising' : h1 - h2 >= 0.6 ? 'falling' : fl >= 5 ? 'wave' : 'steady';
      cf.push({ t: 'h3', text: '인생을 관통하는 핵심 기질' });
      cf.push({ t: 'p', text: XF.core[GY.name] });
      if (typeof stg !== 'undefined') {
        cf.push({ t: 'h3', text: '키워야 할 강점' });
        cf.push({ t: 'chips', items: stg.slice(0, 3).map(function (x) { return x.title; }) });
        cf.push({ t: 'p', text: XF.develop[top] });
        cf.push({ t: 'h3', text: '되풀이하지 않을 패턴' });
        cf.push({ t: 'chips', items: wk.slice(0, 3).map(function (x) { return x.title; }) });
        cf.push({ t: 'p', text: XF.avoid[top] });
      }
      cf.push({ t: 'p', lead: '사회적 성취를 위한 전략', text: XF.social[GY.name] });
      cf.push({ t: 'p', lead: '재물과 관계', text: XF.wealthRel[st] });
      if (curD) cf.push({ t: 'p', lead: '지금 집중할 과제 · ' + gz(curD.c) + ' 대운', text: XF.now[curD.grp][curD.use === 'gi' ? 'hard' : curD.use === 'plain' ? 'plain' : 'good'] });
      cf.push({ t: 'p', lead: '향후 10년의 전략 · ' + thisYear + '~' + (thisYear + 9), text: XF.decade[dec] });
      cf.push({ t: 'h3', text: '오늘부터 할 수 있는 다섯 가지' });
      cf.push({ t: 'p', text: XF.todayIntro });
      var five = [], fseen5 = {};
      ['02', '04', '05', '06', '07', '08', '03', '11'].forEach(function (no) { var c = byNo[no]; if (!c) return; for (var i = 0; i < c.actions.length; i++) { if (!fseen5[c.actions[i]] && five.length < 5) { fseen5[c.actions[i]] = 1; five.push([RP_SHORT[no], c.actions[i]]); break; } } });
      cf.push({ t: 'list', items: five.map(function (x, i) { return [(i + 1) + ' · ' + x[0], x[1]]; }) });
      cf.push({ t: 'p', text: XF.closing[st] });
      chapters.push({ id: 'final', no: 'final', title: '최종 종합 제언', summary: [GY.name + '의 힘을 중심에 두고, ' + EL[ys.yong] + ' 기운으로 균형을 잡습니다.', curD ? '지금은 ' + gz(curD.c) + ' 대운입니다.' : '대운은 성별을 넣으면 함께 봅니다.', '오늘부터 할 일 다섯 가지를 마지막에 모았습니다.'], blocks: cf, actions: [] });
    }

    var total = 0;
    chapters.forEach(function (ch) { ch.chars = JSON.stringify(ch).replace(/"[a-zA-Z]+":/g, '').replace(/[^가-힣一-鿿\s.,0-9]/g, '').length; total += ch.chars; });
    return { chapters: chapters, chars: total, oneLine: oneLine, keywords: kw, thisYear: thisYear, missing: ['02', '03', '04', '05', '06', '07', '08'].filter(function (no) { return !RT['ch' + no]; }) };
  }
  return { build: build };
});
