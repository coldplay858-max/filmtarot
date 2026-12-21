/* 상팔자 사주 엔진 — 만세력(절기 기준), 오행, 십신, 합충, 일진
   모든 계산은 기기 안에서. 시간대는 한국(UTC+9). */
(function (root) {
  const STEMS = ['갑', '을', '병', '정', '무', '기', '경', '신', '임', '계'];
  const STEMS_H = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
  const BRANCH = ['자', '축', '인', '묘', '진', '사', '오', '미', '신', '유', '술', '해'];
  const BRANCH_H = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
  const ANIMAL = ['쥐', '소', '호랑이', '토끼', '용', '뱀', '말', '양', '원숭이', '닭', '개', '돼지'];
  const ELEM = ['목', '화', '토', '금', '수'];
  const ELEM_H = ['木', '火', '土', '金', '水'];
  // 천간 오행/음양
  const STEM_EL = [0, 0, 1, 1, 2, 2, 3, 3, 4, 4];
  const STEM_YANG = [1, 0, 1, 0, 1, 0, 1, 0, 1, 0];
  // 지지 오행/음양(체용 기준: 자수양? 명리 관례: 자=양수로 보되 십신은 지장간 본기로)
  const BR_EL = [4, 2, 0, 0, 2, 1, 1, 2, 3, 3, 2, 4];
  // 지장간 본기(정기) 천간 인덱스
  const BR_MAIN = [9, 5, 0, 1, 4, 2, 3, 5, 6, 7, 4, 8];

  /* ---------- 천문: 율리우스일, 태양 황경 ---------- */
  function jdUTC(y, m, d, h, mi) { // 그레고리력
    if (m <= 2) { y -= 1; m += 12 }
    const A = Math.floor(y / 100), B = 2 - A + Math.floor(A / 4);
    return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5 + (h + mi / 60) / 24;
  }
  function sunLon(jd) { // Meeus 저정밀 (오차 약 0.01°)
    const T = (jd - 2451545.0) / 36525;
    const L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T * T;
    const M = (357.52911 + 35999.05029 * T - 0.0001537 * T * T) * Math.PI / 180;
    const C = (1.914602 - 0.004817 * T - 0.000014 * T * T) * Math.sin(M) + (0.019993 - 0.000101 * T) * Math.sin(2 * M) + 0.000289 * Math.sin(3 * M);
    const om = (125.04 - 1934.136 * T) * Math.PI / 180;
    let lon = L0 + C - 0.00569 - 0.00478 * Math.sin(om);
    lon %= 360; if (lon < 0) lon += 360; return lon;
  }
  // 주어진 황경(도)에 태양이 도달하는 JD (근처 추정값에서 뉴턴법)
  function termJD(targetLon, guessJD) {
    let jd = guessJD;
    for (let i = 0; i < 50; i++) {
      let diff = targetLon - sunLon(jd);
      diff = ((diff + 540) % 360) - 180;
      if (Math.abs(diff) < 1e-6) break;
      jd += diff / 0.98564736;
    }
    return jd;
  }
  // 그 해 입춘(315°) JD
  function ipchunJD(y) { return termJD(315, jdUTC(y, 2, 4, 0, 0)) }

  /* ---------- 기둥 계산 ---------- */
  const mod = (a, n) => ((a % n) + n) % n;
  function dayIndex(y, m, d) { // 0=갑자. 2024-01-01 = 갑자 로 검증
    const jdn = Math.floor(jdUTC(y, m, d, 12, 0) + 0.5);
    return mod(jdn + 49, 60);
  }
  const ganji = i => ({ s: i % 10, b: i % 12, i });

  /* opts.correct: 한국 표준시 보정(분). 서울 경도 기준 실제 태양시는 약 -32분.
     기본 -30분(많은 만세력이 쓰는 값). 시를 모르면 hour=null. */
  function pillars(y, m, d, hour, minute, opts) {
    opts = opts || {};
    const corr = opts.correct == null ? -30 : opts.correct;
    const hasTime = hour != null;
    const hh = hasTime ? hour : 12, mm = hasTime ? (minute || 0) : 0;
    // 출생 순간(KST) → UTC JD
    const jdBirth = jdUTC(y, m, d, hh - 9, mm);
    // 연주: 입춘 기준
    let yy = y; if (jdBirth < ipchunJD(y)) yy = y - 1;
    const yIdx = mod(yy - 4, 60);
    // 월주: 태양 황경으로 절(節) 판정. 인월 시작 315°
    const lon = sunLon(jdBirth);
    const monthNo = Math.floor(mod(lon - 315, 360) / 30); // 0=인월 … 11=축월
    const mBranch = (2 + monthNo) % 12;
    const mStem = mod((yIdx % 10) * 2 + 2 + monthNo, 10); // 오호둔: 갑기년 병인월
    const mIdx = sixty(mStem, mBranch);
    // 일주/시주: 보정 시간으로
    let t = new Date(Date.UTC(y, m - 1, d, hh, mm) + corr * 60000);
    let dy = t.getUTCFullYear(), dm = t.getUTCMonth() + 1, dd = t.getUTCDate(), th = t.getUTCHours(), tmin = t.getUTCMinutes();
    let dIdx = dayIndex(dy, dm, dd);
    let hIdx = null;
    if (hasTime) {
      const hb = Math.floor(((th + 1) % 24) / 2); // 23~01 자시
      let dsForHour = dIdx % 10;
      if (th >= 23) { // 자시 시작: 일주는 그대로(야자시), 시간은 다음날 기준 천간
        if (opts.zasiNextDay) { dIdx = mod(dIdx + 1, 60); dsForHour = dIdx % 10 } else dsForHour = (dIdx + 1) % 10;
      }
      const hs = mod((dsForHour % 5) * 2 + hb, 10); // 오서둔: 갑기일 갑자시
      hIdx = sixty(hs, hb);
    }
    const P = [ganji(yIdx), ganji(mIdx), ganji(dIdx)];
    if (hIdx != null) P.push(ganji(hIdx));
    return { year: P[0], month: P[1], day: P[2], hour: hIdx != null ? P[3] : null, list: P, animal: ANIMAL[yIdx % 12], hasTime };
  }
  function sixty(s, b) { for (let i = 0; i < 60; i++) if (i % 10 === s && i % 12 === b) return i; return 0 }

  /* ---------- 오행·십신 ---------- */
  // 생: 목→화→토→금→수→목 / 극: 목→토→수→화→금→목
  const gen = e => (e + 1) % 5, ctl = e => (e + 2) % 5;
  const TEN = ['비견', '겁재', '식신', '상관', '편재', '정재', '편관', '정관', '편인', '정인'];
  function tenGod(dayStem, otherStem) {
    const a = STEM_EL[dayStem], b = STEM_EL[otherStem], same = STEM_YANG[dayStem] === STEM_YANG[otherStem];
    let k;
    if (a === b) k = 0; else if (gen(a) === b) k = 2; else if (ctl(a) === b) k = 4; else if (ctl(b) === a) k = 6; else k = 8;
    return k + (same ? 0 : 1);
  }
  const TEN_GROUP = k => ['비겁', '식상', '재성', '관성', '인성'][Math.floor(k / 2)];
  function elements(p) {
    const cnt = [0, 0, 0, 0, 0];
    p.list.forEach(g => { cnt[STEM_EL[g.s]]++; cnt[BR_EL[g.b]]++ });
    return cnt;
  }
  // 일간 강약(간단 점수): 같은 오행+생해주는 오행 vs 나머지, 월지 가중
  function strength(p) {
    const me = STEM_EL[p.day.s], mother = mod(me - 1, 5);
    let s = 0, w = 0;
    p.list.forEach((g, i) => {
      const parts = [];
      if (i !== 2) parts.push([STEM_EL[g.s], 1]); // 일간 자신은 빼고
      parts.push([BR_EL[g.b], i === 1 ? 2.2 : 1]); // 월지는 가중
      parts.forEach(([e, wt]) => { w += wt; if (e === me || e === mother) s += wt });
    });
    const r = s / w; return { ratio: r, label: r >= 0.55 ? '신강' : r <= 0.38 ? '신약' : '중화' };
  }
  // 용신(간이): 신강 → 설기·극(식상/재/관 중 가장 부족), 신약 → 인성·비겁 중 부족한 쪽
  function helpers(p) {
    const me = STEM_EL[p.day.s], cnt = elements(p), st = strength(p);
    const cand = st.label === '신약' ? [mod(me - 1, 5), me] : st.label === '신강' ? [gen(me), ctl(me), mod(me - 2, 5)] : [gen(me), mod(me - 1, 5)];
    cand.sort((a, b) => cnt[a] - cnt[b]);
    const good = cand[0];
    // 꺼리는 기운: 가장 많은 오행 중 좋은 기운을 극하는 쪽 우선
    const order = [0, 1, 2, 3, 4].filter(e => e !== good).sort((a, b) => cnt[b] - cnt[a]);
    const bad = order.find(e => ctl(e) === good) ?? order[0];
    return { good, bad, strength: st, count: cnt };
  }

  /* ---------- 지지 관계 ---------- */
  const LIUHE = [[0, 1], [2, 11], [3, 10], [4, 9], [5, 8], [6, 7]];
  const CHONG = b => (b + 6) % 12;
  const SANHE = [[8, 0, 4], [2, 6, 10], [11, 3, 7], [5, 9, 1]]; // 수화목금국
  function branchRel(a, b) {
    if (a === b) return '같음';
    if (CHONG(a) === b) return '충';
    if (LIUHE.some(([x, y]) => (x === a && y === b) || (x === b && y === a))) return '합';
    if (SANHE.some(g => g.includes(a) && g.includes(b))) return '삼합';
    return '';
  }
  const STEM_HE = (a, b) => Math.abs(a - b) === 5; // 갑기, 을경 …

  /* ---------- 오늘 일진 ---------- */
  function todayGanji(date) {
    const t = new Date(date.getTime() + 9 * 3600000); // KST
    return ganji(dayIndex(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate()));
  }
  function dailyRelation(p, today) {
    const ds = p.day.s;
    return {
      stemGod: tenGod(ds, today.s),
      branchGod: tenGod(ds, BR_MAIN[today.b]),
      dayBranch: branchRel(p.day.b, today.b),
      yearBranch: branchRel(p.year.b, today.b),
      stemHe: STEM_HE(ds, today.s),
      todayEl: STEM_EL[today.s], todayBrEl: BR_EL[today.b]
    };
  }

  /* ---------- 신살(대표적인 것) ---------- */
  function shinsal(p) {
    const out = [];
    const base = [p.year.b, p.day.b];
    const brs = p.list.map(g => g.b);
    // 도화: 인오술→묘, 신자진→유, 사유축→오, 해묘미→자
    const peach = b => [9, 6, 3, 0][[[8, 0, 4], [5, 9, 1], [2, 6, 10], [11, 3, 7]].findIndex(g => g.includes(b))];
    const travel = b => [2, 11, 8, 5][[[8, 0, 4], [5, 9, 1], [2, 6, 10], [11, 3, 7]].findIndex(g => g.includes(b))];
    if (base.some(b => brs.includes(peach(b)))) out.push('도화살');
    if (base.some(b => brs.includes(travel(b)))) out.push('역마살');
    // 천을귀인(일간 기준)
    const TY = { 0: [1, 7], 4: [1, 7], 6: [1, 7], 1: [0, 8], 5: [0, 8], 2: [11, 9], 3: [11, 9], 7: [2, 6], 8: [3, 5], 9: [3, 5] };
    if ((TY[p.day.s] || []).some(b => brs.includes(b))) out.push('천을귀인');
    // 화개: 인오술→술, 신자진→진, 사유축→축, 해묘미→미
    const hwa = b => [10, 4, 1, 7][[[2, 6, 10], [8, 0, 4], [5, 9, 1], [11, 3, 7]].findIndex(g => g.includes(b))];
    if (base.some(b => brs.includes(hwa(b)))) out.push('화개살');
    return [...new Set(out)];
  }

  const label = g => STEMS[g.s] + BRANCH[g.b];
  const hanja = g => STEMS_H[g.s] + BRANCH_H[g.b];

  root.Saju = {
    STEMS, STEMS_H, BRANCH, BRANCH_H, ANIMAL, ELEM, ELEM_H, STEM_EL, BR_EL, BR_MAIN, TEN,
    jdUTC, sunLon, termJD, ipchunJD, dayIndex, pillars, elements, strength, helpers, tenGod, TEN_GROUP,
    branchRel, todayGanji, dailyRelation, shinsal, label, hanja, gen, ctl
  };
})(typeof window !== 'undefined' ? window : globalThis);
