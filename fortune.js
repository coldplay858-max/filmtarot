/* 사주 + 오늘 일진 + 뽑은 카드 → 오늘의 운세 */
(function (root) {
  const S = root.Saju, C = root.FT;
  function hash(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) } return h >>> 0 }
  function rng(seed) { let s = seed || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296 } }
  const pick = (r, a) => a[Math.floor(r() * a.length)];
  const pickN = (r, a, n) => { const c = [...new Set(a.filter(Boolean))], o = []; while (c.length && o.length < n) o.push(c.splice(Math.floor(r() * c.length), 1)[0]); return o };
  const ymd = d => { const t = new Date(d.getTime() + 9 * 3600000); return t.toISOString().slice(0, 10) };
  const CARD_TONE = { M0: 1, M1: 1, M3: 1, M6: 1, M7: 1, M10: 1, M17: 1, M19: 2, M20: 1, M21: 2, M13: -1, M15: -1, M16: -1, M18: -1, M12: 0 };

  function chart(profile) {
    const p = S.pillars(profile.y, profile.m, profile.d, profile.h, profile.mi, { correct: profile.correct });
    const hp = S.helpers(p), sh = S.shinsal(p);
    // 십신 그룹 분포(일간 제외 천간 + 지지 본기)
    const groups = { 비겁: 0, 식상: 0, 재성: 0, 관성: 0, 인성: 0 };
    p.list.forEach((g, i) => { if (i !== 2) groups[S.TEN_GROUP(S.tenGod(p.day.s, g.s))]++; groups[S.TEN_GROUP(S.tenGod(p.day.s, S.BR_MAIN[g.b]))]++ });
    const topGroup = Object.entries(groups).sort((a, b) => b[1] - a[1])[0][0];
    const cnt = hp.count, many = cnt.indexOf(Math.max(...cnt)), few = cnt.indexOf(Math.min(...cnt));
    return { p, hp, sh, groups, topGroup, cnt, many, few, day: C.DAY[p.day.s] };
  }

  function daily(profile, card, date, voice) {
    date = date || new Date();
    const ch = chart(profile), today = S.todayGanji(date), rel = S.dailyRelation(ch.p, today);
    const r = rng(hash(profile.key + '|' + ymd(date) + '|' + card.id));
    const td = C.TEN_DAY[rel.stemGod], tb = C.TEN_DAY[rel.branchGod], rd = C.REL_DAY[rel.dayBranch] || C.REL_DAY[''];
    let score = td.score * 0.6 + tb.score * 0.4 + rd.delta + (CARD_TONE[card.id] || 0) * 0.5;
    if (rel.stemHe) score += 0.5;
    if (card.el === ch.hp.good) score += 0.5; if (card.el === ch.hp.bad) score -= 0.5;
    score = Math.max(1, Math.min(5, Math.round(score)));
    const good = C.EL[ch.hp.good], bad = C.EL[ch.hp.bad];
    const goodHours = C.EL_HOURS[ch.hp.good].filter(b => S.branchRel(b, ch.p.day.b) !== '충');
    const lucky = {
      color: pick(r, good.colors), number: pick(r, good.nums) + (r() < 0.4 ? 10 * (1 + Math.floor(r() * 3)) : 0),
      dir: good.dir, item: pick(r, good.items), food: pick(r, good.foods), place: good.place,
      time: C.HOURS[pick(r, goodHours.length ? goodHours : C.EL_HOURS[ch.hp.good])]
    };
    const care = pickN(r, [...td.care, ...tb.care.slice(0, 1), rd.care], 3);
    const avoid = pickN(r, [...td.avoid, rd.avoid, `${bad.color} 계열 옷`, `${bad.dir} 방향 큰 이동`], 3);
    const line = pick(r, td.lines);
    const v = C.VOICES[voice || 'friend'];
    const mood = score >= 4 ? '좋은' : score <= 2 ? '조심할' : '무난한';
    const talk = voice === 'grandma' ? `${pick(r, v.pre)}, 오늘은 ${mood} 날이여. ${card.ko} 카드가 나왔구먼. 카드가 "${card.tip}" 하는구먼. ${pick(r, v.end)}`
      : voice === 'fact' ? `${pick(r, v.pre)} 오늘 운 ${score}/5. ${card.ko} 나옴. ${care[0]} 조심. ${pick(r, v.end)}`
      : `${pick(r, v.pre)} ${mood} 하루야. ${card.ko} 카드가 말해 주는 건 "${card.tip}" ${pick(r, v.end)}`;
    return {
      date: ymd(date), today, todayLabel: S.label(today), todayHanja: S.hanja(today), rel, score,
      theme: td.name + ' · ' + td.theme, line, cardLine: card.mean, relText: rd.txt,
      care, avoid, lucky, talk, card
    };
  }

  function match(a, b) {
    const ca = chart(a), cb = chart(b);
    const ea = S.STEM_EL[ca.p.day.s], eb = S.STEM_EL[cb.p.day.s];
    const rel = S.branchRel(ca.p.day.b, cb.p.day.b);
    let kind, score = 70;
    if (S.gen(ea) === eb || S.gen(eb) === ea) { kind = 'gen'; score += 15 } else if (ea === eb) { kind = 'same'; score += 5 } else { kind = 'ctl'; score -= 5 }
    if (Math.abs(ca.p.day.s - cb.p.day.s) === 5) score += 10;
    if (rel === '합' || rel === '삼합') score += 10; if (rel === '충') score -= 10;
    // 서로 부족한 오행을 채워 주면 가점
    if (cb.cnt[ca.few] >= 2) score += 5; if (ca.cnt[cb.few] >= 2) score += 5;
    score = Math.max(40, Math.min(99, score));
    const lines = [C.MATCH[kind]];
    if (rel === '합' || rel === '삼합') lines.push(C.MATCH.he); else if (rel === '충') lines.push(C.MATCH.chong);
    if (cb.cnt[ca.few] >= 2) lines.push(`${b.name}님이 ${a.name}님에게 부족한 ${C.EL[ca.few].img} 기운을 채워 줘요.`);
    if (ca.cnt[cb.few] >= 2) lines.push(`${a.name}님이 ${b.name}님에게 부족한 ${C.EL[cb.few].img} 기운을 채워 줘요.`);
    return { score, kind, rel, lines, ca, cb };
  }

  root.Fortune = { chart, daily, match, hash, rng, ymd };
})(typeof window !== 'undefined' ? window : globalThis);
