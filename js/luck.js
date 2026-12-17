/* 청담: 신강·신약, 용신·희신·기신, 대운·세운·월운, 원국 분석(십성·지장간·격국), 10년 세운 (2026-12-16).
   규칙과 근거: website/design/yongsin_daeun_rules.md. saju.js(복사해 온 계산)는 고치지 않고 그 결과만 쓴다. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory;
  else root.CheongdamLuck = factory(root.Saju);
})(typeof self !== 'undefined' ? self : this, function (S) {
  function mod(n, m) { return ((n % m) + m) % m; }
  var SE = S.STEM_ELEMENT, BE = S.BRANCH_ELEMENT;

  // 1. 신강·신약: 일간을 뺀 일곱 자리 중 비겁·인성 자리의 무게 비율 (월지 3, 일지 1.5, 나머지 1)
  function strength(r) {
    var e = SE[r.dayMaster], P = r.pillars, help = 0, total = 0;
    function add(el, w) { total += w; if (el === e || el === mod(e - 1, 5)) help += w; }
    add(SE[P.year.s], 1); add(SE[P.month.s], 1); if (P.hour) add(SE[P.hour.s], 1);
    add(BE[P.year.b], 1); add(BE[P.month.b], 3); add(BE[P.day.b], 1.5); if (P.hour) add(BE[P.hour.b], 1);
    var ratio = help / total;
    return { ratio: ratio, state: ratio >= 0.55 ? 'strong' : ratio <= 0.40 ? 'weak' : 'balanced', lean: ratio >= 0.475 ? 'strong' : 'weak' };
  }

  // 2. 용신(억부) + 조후 보조
  function yongsin(r) {
    var e = SE[r.dayMaster], el = r.elements, st = strength(r);
    var same = el[e] - 1, out = el[(e + 1) % 5], wealth = el[(e + 2) % 5], power = el[(e + 3) % 5], res = el[(e + 4) % 5];
    var yong, why, side = st.state === 'balanced' ? st.lean : st.state;
    if (side === 'weak') {
      if (wealth > power && wealth > out) { yong = e; why = 'wealth-heavy'; }          // 재다신약 → 비겁
      else { yong = (e + 4) % 5; why = power >= out ? 'power-heavy' : 'output-heavy'; } // 관살·식상 많음 → 인성
    } else {
      if (res > same) { yong = (e + 2) % 5; why = 'resource-heavy'; }                  // 인성 많음 → 재성
      else if (power > 0) { yong = (e + 3) % 5; why = 'peer-heavy-power'; }            // 비겁 많음 → 관성
      else { yong = (e + 1) % 5; why = 'peer-heavy-output'; }                          // 관성이 없으면 → 식상
    }
    var mb = r.pillars.month.b, johu = -1;
    if ((mb === 11 || mb === 0 || mb === 1) && el[1] === 0) johu = 1;  // 겨울생, 불이 없음
    if ((mb === 5 || mb === 6 || mb === 7) && el[4] === 0) johu = 4;   // 여름생, 물이 없음
    return { strength: st, yong: yong, hee: mod(yong - 1, 5), gi: mod(yong - 2, 5), why: why, johu: johu === yong ? -1 : johu,
      rel: ['same', 'output', 'wealth', 'power', 'resource'][mod(yong - e, 5)] };
  }

  // 3. 그날의 대운·세운·월운. gender: 'female' | 'male' | ''
  function at(r, gender, y, m, d) {
    var noon = S.compute({ calendar: 'solar', year: y, month: m, day: d, hour: 12, minute: 0, place: 'seoul' });
    var g = gender === 'male' ? 'm' : gender === 'female' ? 'f' : '';
    var luck = g ? (r['_luck' + g] || (r['_luck' + g] = S.luckCycles(r, g, 10))) : null, cur = null, idx = -1;
    if (luck) {
      idx = S.luckIndexAt(r, luck, Date.UTC(y, m - 1, d, 3)); // 그날 정오(한국 시간)
      cur = idx >= 0 ? luck.cycles[idx] : null;
    }
    return { year: noon.pillars.year, month: noon.pillars.month, day: noon.pillars.day, luck: luck, luckIndex: idx, daeun: cur };
  }

  // 4. 원국 분석: 십성, 지장간, 통근·투간, 격국, 원국 안의 관계 (design/yongsin_daeun_rules.md 7장)
  var TEN = [['비견', '겁재'], ['식신', '상관'], ['편재', '정재'], ['편관', '정관'], ['편인', '정인']];
  // 지장간: 여기 · 중기 · 정기 (마지막이 정기)
  var HIDDEN = [[8, 9], [9, 7, 5], [4, 2, 0], [0, 1], [1, 9, 4], [4, 6, 2], [2, 5, 3], [3, 1, 5], [4, 8, 6], [6, 7], [7, 3, 4], [4, 0, 8]];
  var HROLE = { 2: ['여기', '정기'], 3: ['여기', '중기', '정기'] };
  function tenGod(dm, s) { return TEN[mod(SE[s] - SE[dm], 5)][(s % 2) === (dm % 2) ? 0 : 1]; }
  function mainStem(b) { var h = HIDDEN[b]; return h[h.length - 1]; }
  var XING = [[2, 5], [5, 8], [2, 8], [1, 10], [10, 7], [1, 7], [0, 3]], PO = [[0, 9], [1, 4], [2, 11], [3, 6], [5, 8], [7, 10]], HAI = [[0, 7], [1, 6], [2, 5], [3, 4], [8, 11], [9, 10]];
  function inPairs(list, a, b) { return list.some(function (p) { return (p[0] === a && p[1] === b) || (p[0] === b && p[1] === a); }); }
  function branchLinks(a, b) { // 두 지지 사이의 관계를 모두
    var out = [], r = S.branchRelation(a, b);
    if (r === 'combine' || r === 'triad' || r === 'clash') out.push(r);
    if (inPairs(XING, a, b) || (a === b && (a === 4 || a === 6 || a === 9 || a === 11))) out.push('punish');
    if (inPairs(PO, a, b)) out.push('break');
    if (inPairs(HAI, a, b)) out.push('harm');
    return out;
  }
  var STEM_CLASH = [[0, 6], [1, 7], [2, 8], [3, 9]];
  function stemLinks(a, b) {
    var out = [];
    if (S.stemsCombine(a, b)) out.push('combine');
    if (inPairs(STEM_CLASH, a, b)) out.push('clash'); // 甲庚 乙辛 丙壬 丁癸
    return out;
  }
  var POS = ['year', 'month', 'day', 'hour'];
  function natal(r) {
    var P = r.pillars, dm = r.dayMaster, keys = POS.filter(function (k) { return P[k]; });
    var stems = {}, branches = {}, hidden = {}, roots = [], reveals = [];
    keys.forEach(function (k) {
      stems[k] = { stem: P[k].s, god: k === 'day' ? '일간' : tenGod(dm, P[k].s) };
      branches[k] = { branch: P[k].b, god: tenGod(dm, mainStem(P[k].b)) };
      var hs = HIDDEN[P[k].b], roles = HROLE[hs.length];
      hidden[k] = hs.map(function (s, i) { return { stem: s, role: roles[i], god: tenGod(dm, s) }; });
      hidden[k].forEach(function (h) {
        if (SE[h.stem] === SE[dm]) roots.push({ pos: k, stem: h.stem, role: h.role });
        keys.forEach(function (k2) { if (k2 !== 'day' && P[k2].s === h.stem) reveals.push({ pos: k, stem: h.stem, role: h.role, at: k2 }); });
      });
    });
    // 격국: 월지 정기 → 중기 → 여기 순으로 투간한 것, 없으면 정기 (뚜렷하지 않음)
    var mh = hidden.month.slice().reverse(), pick = null;
    for (var i = 0; i < mh.length && !pick; i++) if (reveals.some(function (v) { return v.pos === 'month' && v.stem === mh[i].stem; })) pick = mh[i];
    var clear = !!pick; if (!pick) pick = mh[0];
    var g = pick.god, name = g === '비견' ? '건록격' : g === '겁재' ? (dm % 2 === 0 ? '양인격' : '월겁격') : g + '격';
    var links = [];
    for (var a = 0; a < keys.length; a++) for (var b = a + 1; b < keys.length; b++) {
      var ka = keys[a], kb = keys[b];
      stemLinks(P[ka].s, P[kb].s).forEach(function (t) { links.push({ kind: 'stem', type: t, a: ka, b: kb }); });
      branchLinks(P[ka].b, P[kb].b).forEach(function (t) { links.push({ kind: 'branch', type: t, a: ka, b: kb }); });
    }
    var gods = {}; // 십성 개수 (천간 3 + 지지 정기 4, 일간 제외)
    keys.forEach(function (k) { if (k !== 'day') gods[stems[k].god] = (gods[stems[k].god] || 0) + 1; gods[branches[k].god] = (gods[branches[k].god] || 0) + 1; });
    return { stems: stems, branches: branches, hidden: hidden, roots: roots, rooted: roots.length > 0,
      deukryeong: SE[mainStem(P.month.b)] === SE[dm], reveals: reveals, gyeok: { name: name, god: g, from: pick.role, clear: clear },
      links: links, gods: gods };
  }

  // 5. 향후 n해 세운 (입춘 기준 올해부터)
  function annual(r, gender, fromYear, n) {
    var ys = yongsin(r), dm = r.dayMaster, P = r.pillars, g = gender === 'male' ? 'm' : gender === 'female' ? 'f' : '';
    var luck = g ? (r['_luck' + g] || (r['_luck' + g] = S.luckCycles(r, g, 10))) : null, out = [];
    for (var y = fromYear; y < fromYear + (n || 10); y++) {
      var s = mod(y - 4, 10), b = mod(y - 4, 12), el = SE[s];
      var li = luck ? S.luckIndexAt(r, luck, Date.UTC(y, 6, 1, 3)) : -1;
      var withNatal = POS.filter(function (k) { return P[k]; }).map(function (k) { return { pos: k, links: branchLinks(b, P[k].b) }; }).filter(function (x) { return x.links.length; });
      out.push({ year: y, s: s, b: b, age: y - r.solar.y, stemGod: tenGod(dm, s), branchGod: tenGod(dm, mainStem(b)),
        use: el === ys.yong ? 'yong' : el === ys.hee ? 'hee' : el === ys.gi ? 'gi' : '', daeun: li >= 0 ? luck.cycles[li] : null,
        withNatal: withNatal, withDayStem: stemLinks(s, dm) });
    }
    return out;
  }

  return { strength: strength, yongsin: yongsin, at: at, natal: natal, annual: annual, tenGod: tenGod, HIDDEN: HIDDEN, branchLinks: branchLinks };
});
