/* 청담: 신강·신약, 용신·희신·기신, 대운·세운·월운 (2026-12-16).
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

  return { strength: strength, yongsin: yongsin, at: at };
});
