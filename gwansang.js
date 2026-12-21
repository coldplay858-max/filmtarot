/* 상팔자 관상 — 얼굴 비율 측정, 점 찾기, 관상 풀이 (재미로 보는 관상) */
(function (root) {
  const OVAL = [10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109];
  const EYE_R = [33, 7, 163, 144, 145, 153, 154, 155, 133, 173, 157, 158, 159, 160, 161, 246];
  const EYE_L = [263, 249, 390, 373, 374, 380, 381, 382, 362, 398, 384, 385, 386, 387, 388, 466];
  const BROW_R = [70, 63, 105, 66, 107, 55, 65, 52, 53, 46];
  const BROW_L = [300, 293, 334, 296, 336, 285, 295, 282, 283, 276];
  const LIPS = [61, 146, 91, 181, 84, 17, 314, 405, 321, 375, 291, 409, 270, 269, 267, 0, 37, 39, 40, 185];

  /* ---------- 점 자리 (십이궁·부위) ---------- */
  // v: 'good' 복점 · 'keep' 매력점 · 'mid' 보통 · 'bad' 관상에서 빼라고 하는 점
  const ZONES = [
    { a: [151], n: '이마 가운데', g: '관록궁', v: 'bad', t: '직장과 명예를 보는 관록궁이에요. 이 자리 점은 윗사람과 부딪히기 쉽다고 해서 관상가들은 빼라고 하는 편이에요. 대신 독립심이 강해 내 사업 체질이에요.' },
    { a: [104, 333], n: '이마 옆', g: '천이궁', v: 'mid', t: '이사·여행·해외를 보는 천이궁이에요. 한곳에 머물기보다 돌아다닐수록 운이 트이는 점이에요. 출장, 해외와 인연이 있어요.' },
    { a: [9], n: '눈썹 사이 (인당)', g: '명궁', v: 'bad', t: '운의 문이라는 명궁(인당)이에요. 여기 점은 고집 때문에 문서·계약에서 고생한다고 보고, "부처점"이라 해서 고독하다고도 해요. 관상에서는 빼라고 하는 대표 자리예요.' },
    { a: [105, 334, 66, 296], n: '눈썹 속', g: '형제궁', v: 'good', t: '눈썹 속에 숨은 점은 "풀 속의 구슬(초중주)"이라 불러요. 재물과 형제·친구 덕이 있는 복점이에요. 절대 빼지 마세요.' },
    { a: [27, 257, 223, 443], n: '눈과 눈썹 사이', g: '전택궁', v: 'bad', t: '집·땅·재산을 보는 전택궁이에요. 이 자리 점은 집 문제로 속 썩이거나 재산이 흔들린다고 봐서, 관상에서는 빼라고 해요.' },
    { a: [130, 359, 226, 446], n: '눈꼬리 옆', g: '처첩궁', v: 'bad', t: '배우자를 보는 처첩궁(부부궁)이에요. 이성에게 인기가 많지만 연애에 굴곡이 생기기 쉬운 점이라, 영화 관상이었다면 "이 점은 빼시오" 했을 자리예요.' },
    { a: [230, 450, 231, 451, 23, 253], n: '눈 밑 (눈물점)', g: '남녀궁', v: 'keep', t: '눈물점이에요. 정이 많고 끼가 있어 사람을 끌어당기는 매력점이에요. 다만 마음이 여려 눈물 흘릴 일도 많다고 해서, 빼는 사람과 일부러 그리는 사람이 반반이에요.' },
    { a: [6, 197], n: '콧대 시작 (산근)', g: '질액궁', v: 'bad', t: '체력과 건강을 보는 질액궁이에요. 여기 점은 일이 막히고 몸이 지치기 쉽다고 봐요. 무리하지 말라는 신호로 받아들이세요.' },
    { a: [4, 1, 5, 195], n: '콧등·코끝', g: '재백궁', v: 'bad', t: '돈 창고인 재백궁이에요. 코에 점이 있으면 "곳간에 구멍 났다"고 해서 돈이 들어왔다 나간다고 봐요. 관상에서 빼라고 하는 1순위 점이에요.' },
    { a: [129, 358, 98, 327], n: '콧볼', g: '난대·정위', v: 'bad', t: '재물을 담아 두는 콧볼이에요. 씀씀이가 커서 돈이 새기 쉬운 점이에요. 지갑 관리만 잘하면 괜찮아요.' },
    { a: [117, 346, 118, 347], n: '광대', g: '권골', v: 'mid', t: '사회적인 힘을 보는 광대예요. 리더십이 있지만 주변의 시기나 구설수가 따를 수 있는 점이에요. 말을 아끼면 복이 돼요.' },
    { a: [205, 425, 50, 280, 187, 411], n: '볼', g: '협', v: 'keep', t: '볼 점은 사랑을 독차지하는 매력점이에요. 이성에게 인기가 많고 귀여움을 받는 관상이에요. 그냥 두세요.' },
    { a: [164, 167, 393], n: '인중', g: '인중', v: 'bad', t: '자녀운과 이성운을 보는 인중이에요. 자녀 걱정이 생기기 쉽다고 봐서 관상에서는 빼라고 하는 편이에요.' },
    { a: [57, 287, 186, 410, 43, 273], n: '입가', g: '식록', v: 'good', t: '먹을 복이 있는 식록 점이에요. 이성에게 매력적으로 보이고 평생 먹고살 걱정이 없는 복점이에요. 다만 물과 술은 조심하세요.' },
    { a: [18, 200, 83, 313], n: '아랫입술 아래', g: '승장', v: 'mid', t: '술과 음식 복을 보는 승장이에요. 대접받을 일이 많은 점이지만 과음은 조심하세요.' },
    { a: [152, 175, 199], n: '턱', g: '지각', v: 'good', t: '말년운과 집·땅 복을 보는 지각이에요. 턱 점은 나이 들수록 재산이 쌓이는 복점이에요. 빼지 마세요.' },
    { a: [136, 365, 172, 397, 150, 379], n: '턱 양옆', g: '노복궁', v: 'bad', t: '아랫사람과 부하를 보는 노복궁이에요. 아랫사람 때문에 속 썩을 일이 생긴다고 해서 관상에서는 빼라고 해요.' }
  ];
  const VERDICT = { good: '복점 · 그냥 두세요', keep: '매력점 · 두면 좋아요', mid: '보통 · 두어도 돼요', bad: '관상에서는 빼라는 점' };

  const ELN = ['목형', '화형', '토형', '금형', '수형'], ELH = ['木', '火', '土', '金', '水'];
  const SHAPE = [
    '목형(木形) — 길고 곧은 얼굴이에요. 나무처럼 위로 뻗는 기질이라 배우고 성장하는 힘이 강하고, 학자·기획자 타입이에요.',
    '화형(火形) — 턱으로 갈수록 갸름해지는 얼굴이에요. 불처럼 열정적이고 감각이 빨라 아이디어와 표현력이 뛰어나요.',
    '토형(土形) — 두툼하고 넓은 얼굴이에요. 흙처럼 믿음직해서 사람이 모이고, 재물을 차곡차곡 쌓는 타입이에요.',
    '금형(金形) — 각이 지고 반듯한 얼굴이에요. 쇠처럼 결단력과 의리가 있어 조직을 이끄는 리더 타입이에요.',
    '수형(水形) — 둥글고 부드러운 얼굴이에요. 물처럼 유연하고 지혜로워 어디서든 사람과 잘 어울려요.'
  ];

  /* ---------- 측정 ---------- */
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  function geo(L, W, H) {
    const P = i => ({ x: L[i].x * W, y: L[i].y * H });
    // 얼굴 기울기 보정: 두 눈 바깥 꼬리를 수평으로
    const e1 = P(33), e2 = P(263), ang = Math.atan2(e2.y - e1.y, e2.x - e1.x), c = Math.cos(-ang), s = Math.sin(-ang), o = P(168);
    const Q = i => { const p = P(i), dx = p.x - o.x, dy = p.y - o.y; return { x: dx * c - dy * s, y: dx * s + dy * c } };
    return { P, Q, ang };
  }
  function measure(L, W, H) {
    const { Q } = geo(L, W, H), d = (a, b) => dist(Q(a), Q(b));
    const fw = d(234, 454), top = Q(10).y, gl = Q(9).y, nb = Q(2).y, chin = Q(152).y, fh = chin - top;
    const up = (gl - top) * 2.0, mid = nb - gl, low = chin - nb, sum = up + mid + low; // 이마 위쪽은 머리카락에 가려 메시가 짧게 잡혀 보정
    const eyeW = (d(33, 133) + d(263, 362)) / 2;
    const tiltR = (Q(133).y - Q(33).y) / eyeW, tiltL = (Q(362).y - Q(263).y) / eyeW; // +면 눈꼬리가 올라감
    return {
      fw, fh, ratio: fh / fw,
      san: [up / sum, mid / sum, low / sum],
      forehead: d(54, 284) / fw,
      indang: d(55, 285) / eyeW,
      eye: eyeW / fw, eyeGap: d(133, 362) / eyeW, tilt: (tiltR + tiltL) / 2,
      browEye: ((Q(159).y - Q(105).y) + (Q(386).y - Q(334).y)) / 2 / eyeW,
      noseLen: (nb - Q(168).y) / fh, noseW: d(129, 358) / d(133, 362),
      mouth: d(61, 291) / d(129, 358), lips: (Q(17).y - Q(0).y) / fh,
      philtrum: (Q(0).y - nb) / fh,
      jaw: d(172, 397) / fw, chinLen: (chin - Q(17).y) / fh,
      cheek: fw / Math.max(d(54, 284), d(172, 397))
    };
  }
  function faceEl(m) {
    if (m.ratio > 1.42 && m.jaw < 0.86) return 0;
    if (m.jaw < 0.74 && m.forehead > 0.78) return 1;
    if (m.ratio < 1.24 && m.jaw >= 0.84) return 2;
    if (m.jaw >= 0.84) return 3;
    if (m.ratio < 1.3) return 4;
    return m.jaw < 0.78 ? 1 : 3;
  }

  /* ---------- 풀이 ---------- */
  function read(m, dayEl) {
    const out = [], hi = Math.max(...m.san), si = m.san.indexOf(hi);
    const sanTxt = hi < 0.37 ? '이마·코·턱이 고르게 나뉜 얼굴이에요. 초년·중년·말년 운이 고르게 좋은, 관상에서 가장 좋게 치는 균형이에요.'
      : ['이마(상정)가 가장 길어요. 초년운이 좋아 부모 덕과 공부 복이 있고, 머리로 먹고사는 타입이에요.',
        '눈썹부터 코끝까지(중정)가 가장 길어요. 30~40대 중년운이 강해서 일과 사회생활에서 크게 꽃피는 얼굴이에요.',
        '코 밑부터 턱(하정)이 가장 길어요. 말년운이 좋아 나이 들수록 재산과 사람이 모여요.'][si];
    out.push({ h: '三停', k: '삼정 · 인생의 흐름', t: sanTxt, z: 'san' });
    const fe = faceEl(m);
    const rel = (fe - dayEl + 5) % 5, relTxt = ['사주 일간과 같은 기운이라 타고난 성향이 얼굴에 그대로 드러나요.', '얼굴 기운이 사주의 기운을 표현해 주는 관계라 재능이 밖으로 잘 보여요.', '얼굴 기운이 사주가 다스리는 기운이라 재물을 손에 쥐는 힘이 있어요.', '얼굴 기운이 사주를 다그치는 관계라 책임감이 강하고 일복이 많아요.', '얼굴 기운이 사주를 도와주는 관계라 윗사람과 귀인의 도움을 받아요.'][rel];
    out.push({ h: ELH[fe], k: '얼굴형 · ' + ELN[fe], t: SHAPE[fe] + ' ' + relTxt, z: 'shape' });
    out.push({ h: '官祿', k: '이마 · 관록궁', z: 'forehead', t: m.forehead > 0.84 ? '이마가 넓고 시원해요. 윗사람 복과 일찍 자리 잡는 운이 있어요.' : m.forehead < 0.74 ? '이마가 단정하고 아담해요. 남의 덕보다 내 힘으로 일어서는 자수성가형이에요.' : '이마가 반듯해요. 생각이 정리돼 있고 판단이 빨라요.' });
    out.push({ h: '命宮', k: '눈썹 사이 · 명궁(인당)', z: 'indang', t: m.indang > 1.05 ? '눈썹 사이가 넓게 트였어요. 마음이 넓고 운이 막히지 않는, 관상에서 좋게 보는 인당이에요.' : m.indang < 0.8 ? '눈썹 사이가 가까워요. 집중력과 끈기가 강해요. 미간을 펴고 자주 웃으면 운이 더 열려요.' : '눈썹 사이가 알맞아요. 감정 조절을 잘하고 무난하게 운이 흘러가요.' });
    out.push({ h: '田宅', k: '눈과 눈썹 사이 · 전택궁', z: 'browEye', t: m.browEye > 0.62 ? '눈과 눈썹 사이가 넉넉해요. 집·땅 복이 있고 성격이 느긋해요.' : m.browEye < 0.42 ? '눈과 눈썹 사이가 가까워요. 추진력이 강하고 결정이 빨라요. 집은 서두르지 말고 따져 보고 사세요.' : '눈과 눈썹 사이가 알맞아요. 살림 감각이 좋고 집안이 편안해요.' });
    const eyeSz = m.eye > 0.23 ? '눈이 커서 감정이 풍부하고 표현력이 좋아요' : m.eye < 0.195 ? '눈이 가늘어 속이 깊고 관찰력이 뛰어나요' : '눈 크기가 알맞아 판단이 균형 잡혀 있어요';
    const eyeTilt = m.tilt > 0.09 ? ', 눈꼬리가 올라간 봉황눈이라 야망과 승부욕이 있어요' : m.tilt < -0.02 ? ', 눈꼬리가 살짝 내려가 순하고 정이 많아 보여요' : '';
    const gap = m.eyeGap > 1.15 ? ' 두 눈 사이가 넓어 마음이 너그러워요.' : m.eyeGap < 0.95 ? ' 두 눈 사이가 가까워 한 가지에 깊게 몰두해요.' : '';
    out.push({ h: '監察', k: '눈 · 감찰관', z: 'eye', t: eyeSz + eyeTilt + '.' + gap });
    const nose = m.noseLen > 0.34 ? '코가 길고 반듯해요. 자존심과 책임감이 강하고 중년에 크게 일어서요.' : m.noseLen < 0.28 ? '코가 아담해요. 친화력이 좋고 사람 덕으로 돈을 벌어요.' : '코 길이가 알맞아요. 재물운이 안정적이에요.';
    out.push({ h: '財帛', k: '코 · 재백궁', z: 'nose', t: nose + (m.noseW > 1.02 ? ' 콧볼이 넓어 들어온 돈을 잘 모으는 코예요.' : ' 콧볼이 단정해 씀씀이가 깔끔해요.') });
    const mouth = m.mouth > 1.6 ? '입이 커서 배포가 크고 먹을 복, 말 복이 있어요.' : m.mouth < 1.32 ? '입이 아담해 신중하고 말에 실수가 적어요.' : '입 크기가 알맞아 말과 행동이 균형 잡혀 있어요.';
    out.push({ h: '出納', k: '입 · 출납관', z: 'mouth', t: mouth + (m.lips > 0.105 ? ' 입술이 도톰해 정이 많고 애정운이 좋아요.' : '') + (m.philtrum > 0.11 ? ' 인중이 길어 건강과 장수 복이 있다고 봐요.' : '') });
    out.push({ h: '地閣', k: '턱 · 지각', z: 'jaw', t: m.jaw > 0.86 ? '턱이 넓고 단단해요. 말년에 집과 땅이 생기고 아랫사람이 따르는 턱이에요.' : m.jaw < 0.76 ? '턱이 갸름해요. 감각이 섬세하고 예술적이에요. 말년엔 저축을 미리 챙기면 든든해요.' : '턱이 알맞게 받쳐 줘서 말년이 편안해요.' });
    if (m.cheek > 1.22) out.push({ h: '權骨', k: '광대 · 권골', z: 'cheek', t: '광대가 살아 있어요. 사회적인 힘과 리더십이 있어 사람을 이끄는 자리에 어울려요.' });
    return { items: out, faceEl: fe };
  }

  /* ---------- 점 찾기 ---------- */
  function zoneOf(L, W, H, x, y) {
    const { P } = geo(L, W, H), fw = dist(P(234), P(454));
    let best = null, bd = 1e9;
    for (const z of ZONES) for (const a of z.a) { const p = P(a), dd = Math.hypot(p.x - x, p.y - y) / fw; if (dd < bd) { bd = dd; best = z } }
    return bd < 0.2 ? best : null;
  }
  function findMoles(src, L) {
    const W = src.width, H = src.height, { P } = geo(L, W, H), fw = dist(P(234), P(454));
    const pts = OVAL.map(P), xs = pts.map(p => p.x), ys = pts.map(p => p.y);
    const bx = Math.max(0, Math.min(...xs)), by = Math.max(0, Math.min(...ys)), bw = Math.min(W, Math.max(...xs)) - bx, bh = Math.min(H, Math.max(...ys)) - by;
    if (bw < 60 || bh < 60) return [];
    const S = 320 / bw, cw = 320, ch = Math.round(bh * S);
    const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c };
    const img = mk(cw, ch), ix = img.getContext('2d', { willReadFrequently: true }); ix.drawImage(src, bx, by, bw, bh, 0, 0, cw, ch);
    const blur = mk(cw, ch), bxc = blur.getContext('2d', { willReadFrequently: true }); bxc.filter = 'blur(6px)'; bxc.drawImage(img, 0, 0);
    const mask = mk(cw, ch), m = mask.getContext('2d', { willReadFrequently: true });
    const T = p => [(p.x - bx) * S, (p.y - by) * S], fwS = fw * S;
    const poly = (ids, fill, lw) => { m.beginPath(); ids.forEach((i, k) => { const [x, y] = T(P(i)); k ? m.lineTo(x, y) : m.moveTo(x, y) }); m.closePath(); if (fill) m.fill(); if (lw) { m.lineWidth = lw; m.stroke() } };
    m.fillStyle = '#fff'; poly(OVAL, true);
    m.fillStyle = '#000'; m.strokeStyle = '#000'; m.lineJoin = 'round';
    poly(OVAL, false, fwS * 0.05);
    poly(EYE_R, true, fwS * 0.13); poly(EYE_L, true, fwS * 0.13);
    poly(BROW_R, true, fwS * 0.09); poly(BROW_L, true, fwS * 0.09);
    poly(LIPS, true, fwS * 0.018);
    for (const i of [98, 327]) { const a2 = P(2), b2 = P(i), [x, y] = T({ x: (a2.x * 2 + b2.x * 3) / 5, y: (a2.y * 2 + b2.y * 3) / 5 }); m.beginPath(); m.arc(x, y, fwS * 0.04, 0, 7); m.fill() }
    const a = ix.getImageData(0, 0, cw, ch).data, b = bxc.getImageData(0, 0, cw, ch).data, k = m.getImageData(0, 0, cw, ch).data;
    const N = cw * ch, lum = new Float32Array(N), lb = new Float32Array(N), ok = new Uint8Array(N), vals = [];
    for (let i = 0; i < N; i++) { const j = i * 4; lum[i] = .299 * a[j] + .587 * a[j + 1] + .114 * a[j + 2]; lb[i] = .299 * b[j] + .587 * b[j + 1] + .114 * b[j + 2]; if (k[j] > 128) { ok[i] = 1; if (i % 7 === 0) vals.push(lum[i]) } }
    if (vals.length < 200) return [];
    vals.sort((p, q) => p - q); const med = vals[vals.length >> 1];
    const cand = new Uint8Array(N);
    for (let i = 0; i < N; i++) if (ok[i]) { const d = lb[i] - lum[i]; if (d > Math.max(16, lb[i] * 0.13) && lum[i] < med * 0.86) cand[i] = 1 }
    const seen = new Uint8Array(N), comps = [], stack = [];
    for (let i = 0; i < N; i++) {
      if (!cand[i] || seen[i]) continue;
      let area = 0, sx = 0, sy = 0, sd = 0, x0 = 1e9, x1 = -1, y0 = 1e9, y1 = -1; stack.length = 0; stack.push(i); seen[i] = 1;
      while (stack.length) {
        const p = stack.pop(), x = p % cw, y = (p / cw) | 0; area++; sx += x; sy += y; sd += lb[p] - lum[p];
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        if (area > 400) continue;
        for (const q of [p - 1, p + 1, p - cw, p + cw]) if (q >= 0 && q < N && cand[q] && !seen[q] && Math.abs((q % cw) - x) <= 1) { seen[q] = 1; stack.push(q) }
      }
      const w = x1 - x0 + 1, h = y1 - y0 + 1;
      if (area < 4 || area > 110) continue;
      if (Math.max(w, h) / Math.min(w, h) > 2.2 || area / (w * h) < 0.42) continue;
      const md = sd / area, score = md * Math.sqrt(area);
      if (md < 20 || score < 90) continue;
      // 주변이 피부색이어야 점 (머리카락·눈가 그림자 걸러 내기)
      const ccx = sx / area, ccy = sy / area, rr = Math.max(w, h) / 2 + 4; let rs = 0, rn = 0, rin = 0;
      for (let t = 0; t < 24; t++) { const qx = Math.round(ccx + Math.cos(t / 24 * 6.283) * rr), qy = Math.round(ccy + Math.sin(t / 24 * 6.283) * rr); if (qx < 0 || qy < 0 || qx >= cw || qy >= ch) continue; const q = qy * cw + qx; rn++; if (ok[q]) { rin++; rs += lum[q] } }
      if (rin < rn * 0.5 || rs / rin < med * 0.86) continue;
      comps.push({ x: bx + (sx / area) / S, y: by + (sy / area) / S, r: Math.max(3, Math.sqrt(area / Math.PI) / S * 1.6), score });
    }
    comps.sort((p, q) => q.score - p.score);
    return comps.slice(0, 6).map(c => ({ x: c.x, y: c.y, r: c.r, auto: true, s: Math.round(c.score) }));
  }

  /* ---------- 동물상 ---------- */
  const NORM = { ratio: [1.30, .08], jaw: [.80, .05], eye: [.21, .015], tilt: [.08, .05], eyeGap: [1.10, .10], noseLen: [.31, .03], mouth: [1.45, .12] };
  const ANIMAL = {
    dog: { n: '강아지상', h: '犬', w: { tilt: -1.2, eye: .8, ratio: -.4, eyeGap: .5 }, look: '살짝 처진 눈꼬리와 동그란 눈', t: '순하고 다정해 보여서 처음 만난 사람도 금방 마음을 열어요. 정이 많고 의리가 있어요.' },
    cat: { n: '고양이상', h: '猫', w: { tilt: 1.2, eye: .3, jaw: -.3 }, look: '올라간 눈꼬리와 또렷한 눈매', t: '도도해 보이지만 친해지면 누구보다 다정해요. 감각이 예민하고 자기 취향이 확실해요.' },
    fox: { n: '여우상', h: '狐', w: { tilt: 1.0, eye: -.6, ratio: .6, jaw: -.6, noseLen: .3 }, look: '가늘고 길게 빠진 눈매와 갸름한 턱', t: '눈치가 빠르고 분위기를 읽는 능력이 뛰어나요. 사람을 끄는 묘한 매력이 있어요.' },
    bear: { n: '곰상', h: '熊', w: { ratio: -.8, jaw: .9, eye: -.4, eyeGap: .4, tilt: -.3 }, look: '둥글고 넉넉한 얼굴선과 듬직한 턱', t: '믿음직하고 포근해서 옆에 있으면 편안해요. 한번 맡은 일은 끝까지 해내요.' },
    rabbit: { n: '토끼상', h: '兎', w: { eye: .9, mouth: -.8, ratio: -.4, noseLen: -.6 }, look: '큰 눈과 아담한 코와 입', t: '귀엽고 생기 있어 보여 어디서든 사랑받아요. 호기심이 많고 반응이 솔직해요.' },
    deer: { n: '사슴상', h: '鹿', w: { eye: 1.0, ratio: .6, jaw: -.5, tilt: -.2 }, look: '맑고 큰 눈과 길고 갸름한 얼굴', t: '맑고 차분한 분위기라 보호해 주고 싶은 마음이 들게 해요. 섬세하고 배려심이 깊어요.' },
    dino: { n: '공룡상', h: '龍', w: { ratio: .7, jaw: .8, noseLen: .7, mouth: .7, eye: -.5 }, look: '시원하게 큰 이목구비와 힘 있는 턱선', t: '존재감이 커서 한번 보면 잊히지 않아요. 털털하고 추진력이 강해요.' }
  };
  function animalOf(m) {
    const z = k => (m[k] - NORM[k][0]) / NORM[k][1];
    let best = null, bs = -1e9, sc = {};
    for (const [k, a] of Object.entries(ANIMAL)) { let s = 0, n = 0; for (const [f, w] of Object.entries(a.w)) { s += w * Math.max(-2.5, Math.min(2.5, z(f))); n += Math.abs(w) } sc[k] = s / n; if (sc[k] > bs) { bs = sc[k]; best = k } }
    return { key: best, ...ANIMAL[best], sc };
  }
  // 오행 → 얼굴(동물상)
  const EL_FACE = [
    { a: 'deer', b: 'fox', look: '길고 곧은 얼굴, 맑은 눈, 반듯한 콧대', why: '나무 기운의 얼굴' },
    { a: 'cat', b: 'fox', look: '갸름한 턱, 또렷하고 반짝이는 눈매', why: '불 기운의 얼굴' },
    { a: 'bear', b: 'dog', look: '두툼하고 넉넉한 얼굴, 도톰한 입술과 콧볼', why: '흙 기운의 얼굴' },
    { a: 'dino', b: 'cat', look: '각진 턱선, 반듯한 이마, 선이 분명한 이목구비', why: '쇠 기운의 얼굴' },
    { a: 'dog', b: 'rabbit', look: '둥글고 부드러운 얼굴, 순한 눈매', why: '물 기운의 얼굴' }
  ];
  const ELK = ['나무', '불', '흙', '쇠', '물'];
  // (파트너 - 나) 오행 차이: 0 같음, 1 내가 낳음, 2 내가 다스림, 3 나를 다스림, 4 나를 낳음
  const BIZREL = [
    '닮은 기운이라 말하지 않아도 호흡이 척척 맞아요. 역할만 확실히 나누면 최고의 동업자예요.',
    '내가 이끌어 주는 관계라 내 아이디어를 손발처럼 실행해 주는 파트너예요. 내가 방향을 잡고 그가 굴리면 돈이 돌아요.',
    '내가 주도권을 쥐는 관계라 내 뜻대로 일이 굴러가요. 대신 상대 몫을 넉넉히 챙겨 줘야 오래가요.',
    '나를 다잡아 주는 관계라 내가 들뜰 때 브레이크를 걸어 주는 파트너예요. 쓴소리가 곧 돈이 돼요.',
    '나를 밀어 주는 상생 관계예요. 내가 앞에서 뛰면 뒤에서 받쳐 주는 파트너라 돈과 일이 함께 굴러가요.'
  ];
  function partners(m, ch, myAnimal) {
    const good = ch.hp.good, bad = ch.hp.bad, fe = faceEl(m), dayEl = S_STEM_EL(ch);
    const lover = EL_FACE[good];
    let biz = (fe + 4) % 5; // 내 얼굴 기운을 낳아 주는 기운 = 밀어 주는 파트너
    if (biz === bad || biz === good) biz = (dayEl + 1) % 5 === bad ? (dayEl + 2) % 5 : (dayEl + 1) % 5;
    if (biz === good) biz = (good + 2) % 5;
    const B = EL_FACE[biz];
    const pickA = (F, avoid) => F.a !== avoid ? F.a : F.b;
    const la = pickA(lover, myAnimal), ba = pickA(B, la === B.a ? null : myAnimal);
    return {
      lover: { animal: ANIMAL[la], el: good, look: lover.look, t: `내 사주에 부족한 ${ELK[good]} 기운을 채워 주는 ${lover.why}이에요. 함께 있으면 마음이 편해지고 운이 같이 올라가요. ${ANIMAL[la].look}을 가진 사람에게 끌린다면 그게 인연의 신호예요.` },
      biz: { animal: ANIMAL[ba], el: biz, look: B.look, t: `${ELK[biz]} 기운의 얼굴은 내 ${ELK[fe]} 기운의 얼굴과 ${BIZREL[(biz - fe + 5) % 5]} 다만 ${ELK[bad]} 기운이 강한 사람과는 동업보다 거래만 하세요.` }
    };
  }
  const S_STEM_EL = ch => root.Saju.STEM_EL[ch.p.day.s];

  root.GS = { measure, read, findMoles, zoneOf, geo, ZONES, VERDICT, ELN, ELH, animalOf, partners, ANIMAL, faceEl };
})(window);
