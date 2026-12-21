/* 코드로 그린 레트로 타로 카드 78장 (SVG) */
(function (root) {
  const EL_COL = ['#4f7a52', '#c8553d', '#c9a24a', '#6f7f8a', '#2f4a6d'];
  const INK = '#2a211b', PAPER = '#f1e6cf', PAPER2 = '#e6d6b6';
  const ROMAN = ['0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI'];

  function star(cx, cy, r, n, inner) { let d = ''; for (let i = 0; i < n * 2; i++) { const a = Math.PI * i / n - Math.PI / 2, rr = i % 2 ? r * (inner || .45) : r; d += (i ? 'L' : 'M') + (cx + Math.cos(a) * rr).toFixed(1) + ' ' + (cy + Math.sin(a) * rr).toFixed(1) } return d + 'Z' }
  function rays(cx, cy, r1, r2, n, col, w) { let s = ''; for (let i = 0; i < n; i++) { const a = Math.PI * 2 * i / n; s += `<line x1="${cx + Math.cos(a) * r1}" y1="${cy + Math.sin(a) * r1}" x2="${cx + Math.cos(a) * r2}" y2="${cy + Math.sin(a) * r2}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>` } return s }

  // 메이저 상징 (중심 150,230 / 영역 약 220x240)
  function sym(k, c) {
    const i = INK, sw = 'stroke-width="5" stroke-linecap="round" stroke-linejoin="round"';
    switch (k) {
      case 'sun-cliff': return `<circle cx="205" cy="150" r="34" fill="${c}"/>${rays(205, 150, 44, 62, 12, c, 5)}<path d="M50 330 L120 250 L170 330 Z" fill="${i}"/><circle cx="118" cy="232" r="12" fill="${i}"/><path d="M118 244 L118 285 M118 260 L100 275 M118 260 L140 250" stroke="${i}" ${sw}/>`;
      case 'infinity': return `<path d="M150 200 C120 160 70 160 70 200 C70 240 120 240 150 200 C180 160 230 160 230 200 C230 240 180 240 150 200Z" fill="none" stroke="${c}" stroke-width="12"/><path d="M150 260 V340 M120 300 H180" stroke="${i}" stroke-width="7" stroke-linecap="round"/>`;
      case 'moon': return `<circle cx="150" cy="215" r="70" fill="${c}"/><circle cx="178" cy="200" r="62" fill="${PAPER}"/><rect x="70" y="300" width="22" height="60" fill="${i}"/><rect x="208" y="300" width="22" height="60" fill="${c}"/>`;
      case 'venus': return `<circle cx="150" cy="190" r="50" fill="none" stroke="${c}" stroke-width="12"/><path d="M150 240 V320 M115 285 H185" stroke="${c}" stroke-width="12" stroke-linecap="round"/>${[0, 1, 2, 3, 4].map(k => `<circle cx="${80 + k * 35}" cy="350" r="9" fill="${i}"/>`).join('')}`;
      case 'throne': return `<rect x="95" y="170" width="110" height="160" rx="6" fill="${c}"/><path d="M95 170 L95 130 L125 150 L150 115 L175 150 L205 130 L205 170Z" fill="${i}"/><rect x="85" y="320" width="130" height="20" fill="${i}"/>`;
      case 'keys': return `<g stroke="${i}" stroke-width="9" fill="none" stroke-linecap="round"><circle cx="118" cy="170" r="22"/><path d="M118 192 V330 M118 300 H140 M118 320 H136"/><circle cx="182" cy="170" r="22" stroke="${c}"/><path d="M182 192 V330 M182 300 H204 M182 320 H200" stroke="${c}"/></g>`;
      case 'hearts': return `<path d="M120 250 C80 215 80 170 115 170 C135 170 145 190 150 200 C155 190 165 170 185 170 C220 170 220 215 180 250 L150 280 Z" fill="${c}"/>${rays(150, 150, 30, 48, 8, i, 4)}<circle cx="150" cy="150" r="20" fill="${i}"/>`;
      case 'chariot': return `<rect x="85" y="170" width="130" height="90" rx="8" fill="${c}"/><circle cx="110" cy="290" r="28" fill="none" stroke="${i}" stroke-width="9"/><circle cx="190" cy="290" r="28" fill="none" stroke="${i}" stroke-width="9"/><path d="${star(150, 210, 24, 5)}" fill="${PAPER}"/>`;
      case 'lion': return `<circle cx="150" cy="215" r="72" fill="${c}"/><circle cx="150" cy="215" r="44" fill="${PAPER}"/><circle cx="136" cy="208" r="6" fill="${i}"/><circle cx="164" cy="208" r="6" fill="${i}"/><path d="M138 232 Q150 242 162 232" stroke="${i}" ${sw} fill="none"/><path d="M110 120 C110 95 150 95 150 120 C150 95 190 95 190 120" stroke="${i}" stroke-width="7" fill="none"/>`;
      case 'lantern': return `<path d="M150 120 V160" stroke="${i}" stroke-width="6"/><path d="M118 160 H182 L174 240 H126Z" fill="${c}"/><path d="${star(150, 200, 18, 6)}" fill="${PAPER}"/><path d="M90 350 L150 280 L210 350" stroke="${i}" stroke-width="7" fill="none"/>`;
      case 'wheel': return `<circle cx="150" cy="225" r="85" fill="none" stroke="${c}" stroke-width="12"/><circle cx="150" cy="225" r="20" fill="${i}"/>${rays(150, 225, 24, 80, 8, i, 6)}`;
      case 'scale': return `<path d="M150 130 V330 M80 170 H220" stroke="${i}" stroke-width="8" stroke-linecap="round"/><path d="M80 170 L55 240 H105Z M220 170 L195 240 H245Z" fill="${c}"/><rect x="115" y="325" width="70" height="16" fill="${i}"/>`;
      case 'hanged': return `<path d="M80 140 H220 M150 140 V200" stroke="${i}" stroke-width="8" stroke-linecap="round"/><circle cx="150" cy="300" r="26" fill="${c}"/><path d="M150 200 V270 M150 220 L125 245 M150 220 L175 245" stroke="${i}" ${sw}/>${rays(150, 300, 32, 46, 10, c, 4)}`;
      case 'scythe': return `<path d="M115 340 L175 140" stroke="${i}" stroke-width="9" stroke-linecap="round"/><path d="M175 140 C120 130 80 160 75 205 C110 175 150 165 180 160Z" fill="${c}"/><path d="M200 330 C200 300 230 300 230 330 C230 300 260 300 260 330" fill="none" stroke="${c}" stroke-width="5"/>`;
      case 'cups2': return `<path d="M80 170 H140 L130 230 H90Z M160 210 H220 L210 270 H170Z" fill="${c}"/><path d="M135 225 C150 240 155 250 165 265" stroke="${EL_COL[4]}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M150 300 V350" stroke="${i}" stroke-width="6"/>`;
      case 'horns': return `<path d="M95 230 C70 170 85 130 110 120 C100 160 120 190 130 205Z M205 230 C230 170 215 130 190 120 C200 160 180 190 170 205Z" fill="${c}"/><circle cx="150" cy="240" r="45" fill="${i}"/><path d="${star(150, 240, 26, 5)}" fill="${c}"/><path d="M110 320 Q150 345 190 320" stroke="${i}" stroke-width="7" fill="none"/>`;
      case 'tower': return `<rect x="115" y="160" width="70" height="180" fill="${i}"/><path d="M105 160 H195 L185 140 H115Z" fill="${c}"/><path d="M200 100 L165 160 L185 165 L150 220" stroke="${c}" stroke-width="8" fill="none" stroke-linejoin="round"/><rect x="138" y="200" width="24" height="30" fill="${c}"/>`;
      case 'star': return `<path d="${star(150, 190, 70, 8, .4)}" fill="${c}"/>${[[85, 120], [220, 130], [80, 260], [225, 270], [150, 110]].map(([x, y]) => `<path d="${star(x, y, 12, 8, .4)}" fill="${i}"/>`).join('')}<path d="M70 330 Q150 300 230 330" stroke="${EL_COL[4]}" stroke-width="8" fill="none"/>`;
      case 'moon2': return `<circle cx="150" cy="180" r="60" fill="${c}"/><circle cx="130" cy="170" r="54" fill="${PAPER}"/>${rays(150, 180, 72, 88, 16, i, 3)}<path d="M60 340 Q150 290 240 340" stroke="${i}" stroke-width="7" fill="none"/><path d="M150 270 V330" stroke="${c}" stroke-width="6" stroke-dasharray="8 8"/>`;
      case 'sun': return `<circle cx="150" cy="210" r="62" fill="${c}"/>${rays(150, 210, 74, 104, 16, c, 7)}<circle cx="132" cy="200" r="7" fill="${i}"/><circle cx="168" cy="200" r="7" fill="${i}"/><path d="M128 228 Q150 248 172 228" stroke="${i}" ${sw} fill="none"/>`;
      case 'trumpet': return `<path d="M80 250 L190 170 L210 190 L100 270Z" fill="${c}"/><path d="M190 170 L235 135 L250 215 L210 190Z" fill="${i}"/>${rays(240, 175, 30, 48, 6, c, 4)}<rect x="90" y="300" width="120" height="40" rx="6" fill="${i}"/>`;
      case 'wreath': return `<ellipse cx="150" cy="225" rx="70" ry="100" fill="none" stroke="${c}" stroke-width="16" stroke-dasharray="18 7"/><path d="${star(150, 225, 30, 5)}" fill="${i}"/>`;
    }
    return '';
  }
  // 수트 아이콘
  function suitIcon(s, x, y, r, c) {
    const i = INK;
    if (s === 'wands') return `<path d="M${x} ${y - r} V${y + r}" stroke="${c}" stroke-width="${r * .28}" stroke-linecap="round"/><circle cx="${x + r * .3}" cy="${y - r * .55}" r="${r * .22}" fill="${i}"/><circle cx="${x - r * .3}" cy="${y - r * .1}" r="${r * .18}" fill="${i}"/>`;
    if (s === 'cups') return `<path d="M${x - r * .7} ${y - r * .7} H${x + r * .7} Q${x + r * .6} ${y + r * .2} ${x} ${y + r * .25} Q${x - r * .6} ${y + r * .2} ${x - r * .7} ${y - r * .7}Z" fill="${c}"/><path d="M${x} ${y + r * .25} V${y + r * .8} M${x - r * .4} ${y + r * .85} H${x + r * .4}" stroke="${i}" stroke-width="${r * .18}" stroke-linecap="round"/>`;
    if (s === 'swords') return `<path d="M${x} ${y - r} L${x + r * .16} ${y + r * .45} H${x - r * .16}Z" fill="${c}"/><path d="M${x - r * .5} ${y + r * .45} H${x + r * .5} M${x} ${y + r * .45} V${y + r}" stroke="${i}" stroke-width="${r * .18}" stroke-linecap="round"/>`;
    return `<circle cx="${x}" cy="${y}" r="${r * .85}" fill="${c}"/><path d="${star(x, y, r * .6, 5)}" fill="${PAPER}"/>`;
  }
  function minorArt(card, c) {
    const s = card.suit, n = card.rank + 1;
    if (card.rank >= 10) { // 궁정 카드
      const crown = card.rank >= 12 ? `<path d="M110 150 L110 120 L130 135 L150 110 L170 135 L190 120 L190 150Z" fill="${INK}"/>` : card.rank === 11 ? `<path d="M100 330 L130 300 L170 300 L200 330" stroke="${INK}" stroke-width="7" fill="none"/>` : '';
      return `<circle cx="150" cy="230" r="78" fill="${PAPER2}"/>${crown}${suitIcon(s, 150, 230, 58, c)}<text x="150" y="350" text-anchor="middle" font-family="Osw,sans-serif" font-size="26" fill="${INK}" letter-spacing="6">${['PAGE', 'KNIGHT', 'QUEEN', 'KING'][card.rank - 10]}</text>`;
    }
    if (n === 1) return `${rays(150, 225, 70, 96, 12, c, 4)}${suitIcon(s, 150, 225, 64, c)}`;
    // 2~10: 격자 배치
    const pos = { 2: [[150, 170], [150, 290]], 3: [[150, 150], [150, 230], [150, 310]], 4: [[105, 170], [195, 170], [105, 290], [195, 290]], 5: [[105, 160], [195, 160], [150, 230], [105, 300], [195, 300]], 6: [[105, 150], [195, 150], [105, 230], [195, 230], [105, 310], [195, 310]], 7: [[105, 145], [195, 145], [150, 190], [105, 235], [195, 235], [105, 315], [195, 315]], 8: [[105, 140], [195, 140], [105, 200], [195, 200], [105, 260], [195, 260], [105, 320], [195, 320]], 9: [[95, 150], [150, 150], [205, 150], [95, 230], [150, 230], [205, 230], [95, 310], [150, 310], [205, 310]], 10: [[95, 135], [150, 135], [205, 135], [95, 205], [205, 205], [150, 230], [95, 275], [205, 275], [95, 335], [205, 335]] }[n];
    const r = n <= 3 ? 34 : n <= 6 ? 28 : 24;
    return pos.map(([x, y]) => suitIcon(s, x, y, r, c)).join('');
  }
  function grain(id) { return `<filter id="g${id}"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="${id.length * 7}"/><feColorMatrix values="0 0 0 0 .2  0 0 0 0 .15  0 0 0 0 .1  0 0 0 .22 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>` }

  const url = card => `cards/${card.id}.webp`;
  function front(card) { return `<img class="tc" src="${url(card)}" alt="${card.ko}" draggable="false">` }
  function frontSvg(card) {
    const c = EL_COL[card.el], id = card.id;
    const art = card.major ? sym(card.sym, c) : minorArt(card, c);
    const top = card.major ? ROMAN[card.no] : (card.rank === 0 ? 'A' : card.rank < 10 ? String(card.rank + 1) : ['P', 'N', 'Q', 'K'][card.rank - 10]);
    return `<svg viewBox="0 0 300 500" xmlns="http://www.w3.org/2000/svg"><defs>${grain(id)}</defs>
<rect width="300" height="500" rx="18" fill="${PAPER}"/>
<rect x="14" y="14" width="272" height="472" rx="10" fill="none" stroke="${INK}" stroke-width="3"/>
<rect x="22" y="22" width="256" height="456" rx="7" fill="none" stroke="${c}" stroke-width="2"/>
<text x="150" y="70" text-anchor="middle" font-family="Osw,sans-serif" font-size="30" fill="${INK}" letter-spacing="3">${top}</text>
<g>${art}</g>
<text x="150" y="${card.major ? 418 : 420}" text-anchor="middle" font-family="Osw,sans-serif" font-size="${card.en.length > 16 ? 17 : 21}" fill="${INK}" letter-spacing="2">${card.en}</text>
<text x="150" y="452" text-anchor="middle" font-family="sans-serif" font-weight="700" font-size="20" fill="${c}">${card.ko}</text>
<rect width="300" height="500" rx="18" filter="url(#g${id})" opacity=".9"/></svg>`;
  }
  function back() {
    return `<svg viewBox="0 0 300 538" xmlns="http://www.w3.org/2000/svg"><rect width="300" height="538" rx="14" fill="#1f1a16"/><rect x="12" y="12" width="276" height="514" rx="8" fill="none" stroke="#c9a24a" stroke-width="3"/>
<rect x="26" y="26" width="248" height="486" rx="5" fill="none" stroke="#c9a24a" stroke-width="1.5" stroke-dasharray="4 6"/>
<circle cx="150" cy="262" r="80" fill="none" stroke="#c9a24a" stroke-width="3"/><path d="${star(150, 262, 58, 8, .42)}" fill="#a8321f"/><circle cx="150" cy="262" r="16" fill="#f4eee2"/>
${rays(150, 262, 92, 112, 24, '#c9a24a', 2)}<text x="150" y="462" text-anchor="middle" font-family="serif" font-weight="700" font-size="24" fill="#c9a24a" letter-spacing="10">運</text></svg>`;
  }
  root.Cards = { front, back, url, EL_COL };
})(typeof window !== 'undefined' ? window : globalThis);
