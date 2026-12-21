/* 전문 사주 리포트 (49,000원 상품) — 대운, 결혼운, 배우자상, 연간·월간 운세, 재물·직업·건강 */
(function (root) {
  const S = root.Saju, C = root.FT, Fo = root.Fortune;
  const mod = (a, n) => ((a % n) + n) % n;
  const sixty = (s, b) => { for (let i = 0; i < 60; i++) if (i % 10 === s && i % 12 === b) return i; return 0 };
  const G = i => ({ s: i % 10, b: i % 12, i });

  const TEN_DECADE = {
    비견: '내 힘으로 서는 시기예요. 독립, 창업, 자기 일을 키우기 좋아요. 다만 경쟁자도 늘어요.',
    겁재: '사람과 돈이 크게 오가는 시기예요. 동업과 보증은 조심하고, 승부는 계산 후에 하세요.',
    식신: '여유와 재능이 꽃피는 시기예요. 먹고사는 걱정이 줄고 취미가 일이 되기도 해요.',
    상관: '변화와 도전의 시기예요. 틀을 깨고 새 길을 여는 대신, 윗사람과 부딪히지 않게 조심하세요.',
    편재: '큰돈과 기회가 오가는 시기예요. 사업, 투자, 이동이 많아지고 활동 범위가 넓어져요.',
    정재: '안정적으로 재산을 쌓는 시기예요. 저축과 내 집 마련에 좋고, 결혼 인연과도 닿아 있어요.',
    편관: '압박과 책임이 커지는 시기예요. 힘들지만 버티면 큰 자리에 올라요. 건강 관리가 중요해요.',
    정관: '인정받고 자리를 잡는 시기예요. 승진, 합격, 명예운이 좋고 결혼 인연과도 닿아 있어요.',
    편인: '공부와 전환의 시기예요. 자격증, 전문 기술, 새 분야로 방향을 트는 일이 생겨요.',
    정인: '도움과 배움의 시기예요. 어른과 귀인의 도움을 받고, 마음이 안정돼요.'
  };
  const TEN_YEAR = {
    비견: ['동료와 함께 성장하는 해', '내 몫을 지키며 독립심이 커져요'], 겁재: ['지출과 경쟁을 조심할 해', '돈 관리와 인간관계 정리가 필요해요'],
    식신: ['편안하고 즐거운 해', '하고 싶은 일을 시작하기 좋아요'], 상관: ['재능을 드러내는 해', '말조심만 하면 큰 성과가 나요'],
    편재: ['활동이 넓어지고 돈이 도는 해', '기회를 잡되 무리한 투자는 피하세요'], 정재: ['차곡차곡 모으는 해', '계획한 일이 결실을 맺어요'],
    편관: ['책임이 무거워지는 해', '건강과 안전을 챙기면 위기가 기회가 돼요'], 정관: ['인정받는 해', '시험, 승진, 계약에 좋은 기운이에요'],
    편인: ['방향을 고민하는 해', '배우고 준비하면 다음 해에 크게 써먹어요'], 정인: ['도움받는 해', '귀인이 나타나고 마음이 편안해져요']
  };
  const MONTH_NAME = ['1월(인월)', '2월(묘월)', '3월(진월)', '4월(사월)', '5월(오월)', '6월(미월)', '7월(신월)', '8월(유월)', '9월(술월)', '10월(해월)', '11월(자월)', '12월(축월)'];
  const SPOUSE_BRANCH = [ // 일지(배우자 자리)
    '지혜롭고 생각이 깊은 배우자. 다정하지만 속마음을 다 말하지 않는 타입이에요.',
    '성실하고 묵묵한 배우자. 살림과 재산을 알뜰하게 지켜 줘요.',
    '활동적이고 리더십 있는 배우자. 추진력이 강하고 듬직해요.',
    '부드럽고 섬세한 배우자. 감성이 풍부하고 다정해요.',
    '포용력 있고 든든한 배우자. 큰 그릇으로 집안을 품어요.',
    '똑똑하고 열정적인 배우자. 말솜씨가 좋고 센스가 있어요.',
    '밝고 화끈한 배우자. 표현이 솔직하고 에너지가 넘쳐요.',
    '온화하고 가정적인 배우자. 맛있는 밥과 따뜻한 집을 좋아해요.',
    '능력 있고 바쁜 배우자. 일 처리가 빠르고 현실적이에요.',
    '깔끔하고 세련된 배우자. 자기 관리가 철저하고 기준이 높아요.',
    '의리 있고 책임감 강한 배우자. 한번 약속하면 지켜요.',
    '자유롭고 마음 넓은 배우자. 유머가 있고 정이 많아요.'
  ];
  const LIUHE = [1, 0, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2]; // 육합 짝
  const HEALTH = ['간·담, 눈, 근육', '심장·혈관, 혈압, 눈 피로', '위장·소화기, 피부', '폐·호흡기, 대장, 피부 건조', '신장·방광, 허리, 냉증'];
  const LOVE_PATTERN = {
    비겁: '친구 같은 연애를 좋아해요. 대등한 관계가 편하지만, 자존심 싸움으로 번지지 않게 조심하세요.',
    식상: '표현이 풍부하고 다정해요. 상대를 챙기다 지치기 쉬우니 내 마음도 챙기세요.',
    재성: '현실적이고 책임감 있는 연애를 해요. 마음을 돈이나 선물로만 표현하지 않게 주의하세요.',
    관성: '안정적이고 진지한 관계를 원해요. 상대에게 기대가 커서 실망도 클 수 있어요.',
    인성: '배려받고 이해받는 연애를 원해요. 먼저 마음을 열고 표현하면 인연이 깊어져요.'
  };

  // 대운: 남자 양년·여자 음년 = 순행
  function daewoon(profile, gender) {
    const p = S.pillars(profile.y, profile.m, profile.d, profile.h, profile.mi);
    const yangYear = p.year.s % 2 === 0, forward = (gender === 'M') === yangYear;
    const jdBirth = S.jdUTC(profile.y, profile.m, profile.d, (profile.h ?? 12) - 9, profile.mi || 0);
    const lon = S.sunLon(jdBirth), base = 315 + 30 * Math.floor(mod(lon - 315, 360) / 30);
    const target = mod(forward ? base + 30 : base, 360);
    let jdT = S.termJD(target, jdBirth + (forward ? 15 : -15));
    if (forward && jdT < jdBirth) jdT += 365.2422; if (!forward && jdT > jdBirth) jdT -= 365.2422;
    const days = Math.abs(jdT - jdBirth), startAge = Math.max(1, Math.round(days / 3));
    const list = [];
    for (let k = 1; k <= 8; k++) {
      const idx = mod(p.month.i + (forward ? k : -k), 60), g = G(idx);
      const ts = S.TEN[S.tenGod(p.day.s, g.s)], tb = S.TEN[S.tenGod(p.day.s, S.BR_MAIN[g.b])];
      list.push({ age: startAge + (k - 1) * 10, g, ts, tb, text: TEN_DECADE[ts], sub: TEN_DECADE[tb] });
    }
    return { startAge, forward, list, p };
  }
  function yearGanji(y) { return G(mod(y - 4, 60)) }
  function report(profile, gender, now) {
    now = now || new Date();
    const ch = Fo.chart(profile), p = ch.p, dw = daewoon(profile, gender);
    const thisYear = now.getFullYear(), age = thisYear - profile.y + 1;
    const cur = dw.list.filter(d => d.age <= age).pop() || dw.list[0];
    // 배우자 별: 남=재성(4,5), 여=관성(6,7)
    const spouseGods = gender === 'M' ? [4, 5] : [6, 7];
    const spouseEl = gender === 'M' ? S.ctl(S.STEM_EL[p.day.s]) : mod(S.STEM_EL[p.day.s] - 2, 5); // 내가 극하는 / 나를 극하는
    const marry = [];
    for (let y = thisYear; y <= thisYear + 10; y++) {
      const g = yearGanji(y), tg = S.tenGod(p.day.s, g.s), tb = S.tenGod(p.day.s, S.BR_MAIN[g.b]);
      let w = 0, why = [];
      if (spouseGods.includes(tg)) { w += 2; why.push('배우자 별이 하늘에 뜨는 해') }
      if (spouseGods.includes(tb)) { w += 1.5; why.push('배우자 별이 땅에 들어오는 해') }
      const r = S.branchRel(p.day.b, g.b); if (r === '합' || r === '삼합') { w += 2; why.push('배우자 자리와 합이 드는 해') }
      if (r === '충') { w += .5; why.push('배우자 자리가 움직이는 해(만남·변화)') }
      if (w >= 2) marry.push({ y, g, w, why });
    }
    marry.sort((a, b) => b.w - a.w); const marryTop = marry.slice(0, 4).sort((a, b) => a.y - b.y);
    const spouse = {
      seat: SPOUSE_BRANCH[p.day.b], el: C.EL[spouseEl],
      animal: S.ANIMAL[LIUHE[p.day.b]], animal2: S.ANIMAL[(p.day.b + 4) % 12], animal3: S.ANIMAL[(p.day.b + 8) % 12]
    };
    const yg = yearGanji(thisYear + (now.getMonth() >= 10 ? 1 : 0));
    const yTen = S.TEN[S.tenGod(p.day.s, yg.s)], yy = thisYear + (now.getMonth() >= 10 ? 1 : 0);
    // 월운: 그 해 인월부터
    const yStem = yg.s, months = [];
    for (let k = 0; k < 12; k++) { const ms = mod(yStem * 2 + 2 + k, 10), mb = (2 + k) % 12, t = S.TEN[S.tenGod(p.day.s, ms)]; months.push({ name: MONTH_NAME[k], g: G(sixty(ms, mb)), t, line: TEN_YEAR[t][1], rel: S.branchRel(p.day.b, mb) }) }
    // 재물 시기: 재성 대운/세운
    const moneyDecades = dw.list.filter(d => ['편재', '정재', '식신'].includes(d.ts) || ['편재', '정재'].includes(d.tb)).map(d => d.age);
    const weak = ch.cnt.indexOf(Math.min(...ch.cnt)), strong = ch.many;
    return { ch, dw, cur, age, marry: marryTop, spouse, year: { y: yy, g: yg, ten: yTen, txt: TEN_YEAR[yTen] }, months, moneyDecades, health: { weak: HEALTH[weak], strong: HEALTH[strong], weakEl: C.EL[weak], strongEl: C.EL[strong] }, love: LOVE_PATTERN[ch.topGroup], gender };
  }
  root.Premium = { report, daewoon };
})(typeof window !== 'undefined' ? window : globalThis);
