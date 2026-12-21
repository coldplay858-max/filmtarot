/* 상팔자 — 화면과 동작 */
const $ = id => document.getElementById(id);
const S = window.Saju, C = window.FT, Fo = window.Fortune, K = window.Cards;
const bridge = window.RollBridge || null;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const p2 = n => String(n).padStart(2, '0');
let st = {}; try { st = JSON.parse(localStorage.getItem('ft') || '{}') } catch (e) {}
st.draws = st.draws || {}; st.hist = st.hist || []; st.voice = st.voice || 'friend';
const save = () => { try { localStorage.setItem('ft', JSON.stringify(st)) } catch (e) {} };
function toast(t) { const e = $('toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), 2200) }
const deckById = id => C.DECK.find(c => c.id === id);

/* ---------- 평생 이용권 ---------- */
const WEB = !bridge; // 앱 밖(웹사이트)에서 열렸을 때 = 웹 체험판
const LAUNCH_URL = ''; // 출시 알림 받을 곳(인스타 계정 등) — 정해지면 넣기
const TEST_ALL_FREE = true && !WEB; // 테스트 기간: 앱은 전부 무료 · 출시 전에 true를 false로
let pro = TEST_ALL_FREE || (!WEB && !bridge.billingStatus), price = '', restoring = false;
let premium = TEST_ALL_FREE || (!WEB && !bridge.billingStatus), premPrice = '';
if (bridge && bridge.billingStatus) { try { const [s, p, ps, pp] = String(bridge.billingStatus()).split('|'); if (p) price = p; if (s === 'owned') pro = true; if (pp) premPrice = pp; if (ps === 'owned') premium = true } catch (e) {} }
function setPro(v) { pro = v || TEST_ALL_FREE; applyLocks() }
function applyLocks() { ['lkAvoid', 'lkLucky', 'lkMe', 'lkMatch'].forEach(id => $(id).classList.toggle('locked', !pro)); $('proBox').hidden = pro && !TEST_ALL_FREE ? true : false; $('voiceNote').textContent = pro ? '' : '할머니·팩폭 말투는 평생 이용권 기능이에요' }
function paywall(why) { $('pwWhy').textContent = why || '모든 기능을 평생 쓸 수 있어요.'; $('pwPrice').textContent = WEB ? '앱 출시 알림 받기' : '평생 이용권 ' + (price || '990원'); $('pwRestore').hidden = WEB; $('pw').hidden = false }
document.querySelectorAll('.lockcover').forEach(e => e.onclick = () => paywall());
$('pwClose').onclick = () => $('pw').hidden = true;
function launchSheet() { $('pw').hidden = true; $('wl').hidden = false }
const buy = () => { if (WEB) { launchSheet(); return } if (!bridge.buy) { toast('앱에서 결제할 수 있어요'); return } toast('구글 플레이 결제 여는 중…'); bridge.buy() };
const restore = () => { if (!bridge || !bridge.restore) return; restoring = true; toast('구매 내역 확인 중…'); bridge.restore() };
$('pwBuy').onclick = buy; $('bBuy').onclick = buy; $('pwRestore').onclick = restore; $('bRestore').onclick = restore;
window.__billing = (state, p, ps, pp) => {
  if (p) price = p; if (pp) { premPrice = pp; $('premPrice').textContent = pp }
  if (ps === 'owned') premium = true; if (ps === 'bought') { premium = true; toast('전문 리포트가 열렸어요!'); openPrem() }
  if (ps === 'none' && !TEST_ALL_FREE) premium = false;
  if (state === 'owned' || state === 'bought') { setPro(true); if (state === 'bought') { $('pw').hidden = true; toast('평생 이용권 완료! 모두 열렸어요') } }
  else if (state === 'none') { if (!TEST_ALL_FREE) setPro(false); if (restoring) toast('구매 내역이 없어요') }
  else if (state === 'pending') toast('결제 승인을 기다리는 중이에요');
  else if (state === 'cancel') toast('결제를 취소했어요');
  else if (state === 'error' || state === 'unavailable') toast('지금은 결제할 수 없어요');
  else if (state === 'noproduct') toast('상품 정보를 불러오는 중이에요');
  restoring = false;
};

/* ---------- 탭 ---------- */
let tab = 'tToday';
function showTab(t) { tab = t; document.querySelectorAll('section.tab').forEach(s => s.hidden = s.id !== t); document.querySelectorAll('nav button').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === t)); window.scrollTo(0, 0); if (t === 'tMe') renderMe(); if (t === 'tToday' && st.profile) renderToday(); if (t === 'tAsk' && st.profile) { if (!askDone) askReset(); else renderWho() } if (t === 'tAlbum') renderAlbum() }
document.querySelectorAll('nav button').forEach(b => b.onclick = () => showTab(b.dataset.t));

/* ---------- 생년월일 입력 ---------- */
const HOUR_OPT = '<option value="">태어난 시간 모름</option>' + S.BRANCH.map((b, i) => `<option value="${(i * 2 + 23) % 24}">${b}시 · ${C.HOURS[i]}</option>`).join('');
$('oHour').innerHTML = HOUR_OPT; $('mHour').innerHTML = HOUR_OPT; $('pHour').innerHTML = HOUR_OPT;
function readBirth(dateEl, hourEl, name) {
  const v = dateEl.value; if (!v) return null; const [y, m, d] = v.split('-').map(Number);
  const hv = hourEl.value; const h = hv === '' ? null : (Number(hv) + 1) % 24; // 시진 가운데 시각
  return { key: `${name}|${v}|${hv}`, name, y, m, d, h, mi: hv === '' ? 0 : 0 };
}
function openOnb() { const p = st.profile; if (p) { $('oName').value = p.name; $('oDate').value = `${p.y}-${p2(p.m)}-${p2(p.d)}`; $('oHour').value = p.hv ?? '' } document.querySelectorAll('#oGender button').forEach(b => b.setAttribute('aria-pressed', b.dataset.g === st.gender)); $('onb').hidden = false }
document.querySelectorAll('#oGender button').forEach(b => b.onclick = () => document.querySelectorAll('#oGender button').forEach(x => x.setAttribute('aria-pressed', x === b)));
$('bOnb').onclick = () => {
  const name = $('oName').value.trim() || '나', b = readBirth($('oDate'), $('oHour'), name);
  if (!b || b.y < 1900 || b.y > 2030) { toast('생년월일을 확인해 주세요'); return }
  const gb = document.querySelector('#oGender button[aria-pressed=true]'); if (gb) { st.gender = gb.dataset.g; gender = st.gender }
  b.hv = $('oHour').value; st.profile = b; save(); $('onb').hidden = true; boot();
};

/* ---------- 웹 체험판 ---------- */
if (WEB) { document.body.classList.add('web'); $('webBar').hidden = false }
$('bWl').onclick = () => { if (LAUNCH_URL) window.open(LAUNCH_URL, '_blank'); else { toast('곧 출시돼요. 조금만 기다려 주세요!'); $('wl').hidden = true } };
$('bWlClose').onclick = () => $('wl').hidden = true;
$('webBar').onclick = () => launchSheet();

/* ---------- 다른 사람 사주 ---------- */
st.people = st.people || []; let viewKey = null, ppEdit = null;
const VP = () => (viewKey && st.people.find(x => x.key === viewKey)) || st.profile;
function renderWho() {
  const me = st.profile, cur = VP();
  const html = [me, ...st.people].map(x => `<button class="whob" data-k="${x === me ? '' : x.key}" aria-pressed="${x === cur}">${x === me ? '나 · ' : ''}${x.name}</button>`).join('') + '<button class="whob add" data-add="1">+ 다른 사람</button>';
  $('who').innerHTML = html; $('whoT').innerHTML = html; $('whoA').innerHTML = html;
  $('whoEdit').hidden = cur === me;
}
function refreshView() { if (tab === 'tMe') renderMe(); else if (tab === 'tToday') renderToday(); else if (tab === 'tAsk') askReset(); else renderWho() }
['who', 'whoT', 'whoA'].forEach(id => $(id).onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.add) return openPP(null); viewKey = b.dataset.k || null; refreshView() });
function openPP(person) {
  ppEdit = person; $('ppH').textContent = person ? '정보 고치기' : '다른 사람 사주 보기';
  $('pName').value = person ? person.name : ''; $('pDate').value = person ? `${person.y}-${p2(person.m)}-${p2(person.d)}` : '1990-01-01'; $('pHour').value = person ? (person.hv ?? '') : '';
  document.querySelectorAll('#pGender button').forEach(b => b.setAttribute('aria-pressed', !!person && b.dataset.g === person.g));
  $('pp').hidden = false;
}
document.querySelectorAll('#pGender button').forEach(b => b.onclick = () => document.querySelectorAll('#pGender button').forEach(x => x.setAttribute('aria-pressed', x === b)));
$('bPPSave').onclick = () => {
  const name = $('pName').value.trim(); if (!name) { toast('이름을 넣어 주세요'); return }
  const b = readBirth($('pDate'), $('pHour'), name); if (!b || b.y < 1900 || b.y > 2030) { toast('생년월일을 확인해 주세요'); return }
  b.hv = $('pHour').value; const gb = document.querySelector('#pGender button[aria-pressed=true]'); b.g = gb ? gb.dataset.g : '';
  b.key = 'p' + Date.now().toString(36) + '|' + b.key;
  if (ppEdit) { const i = st.people.indexOf(ppEdit); b.key = ppEdit.key; st.people[i] = b } else { if (st.people.length >= 30) { toast('30명까지 저장할 수 있어요'); return } st.people.push(b) }
  viewKey = b.key; save(); $('pp').hidden = true; refreshView(); window.scrollTo(0, 0);
};
$('bPPClose').onclick = () => $('pp').hidden = true;
$('bEditP').onclick = () => openPP(VP());
$('bDelP').onclick = () => { const cur = VP(); if (cur === st.profile) return; if (!confirmDel.armed) { confirmDel.armed = true; $('bDelP').textContent = '한 번 더 누르면 삭제'; setTimeout(() => { confirmDel.armed = false; $('bDelP').textContent = '삭제' }, 3000); return } confirmDel.armed = false; $('bDelP').textContent = '삭제'; st.people = st.people.filter(x => x !== cur); for (const k in st.draws) if (k.startsWith(cur.key + '@')) delete st.draws[k]; viewKey = null; save(); renderMe() };
function confirmDel() {}

/* ---------- 오늘의 카드 ---------- */
let today = null;
const todayKey = () => Fo.ymd(new Date());
const drawKey = () => VP() === st.profile ? todayKey() : VP().key + '@' + todayKey();
function dealSeven() {
  const r = Fo.rng(Fo.hash(VP().key + todayKey())), ids = C.DECK.map(c => c.id);
  for (let i = ids.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1));[ids[i], ids[j]] = [ids[j], ids[i]] }
  return ids.slice(0, 7);
}
function renderFan() {
  const ids = dealSeven(), back = K.back();
  $('fan').innerHTML = ids.map((id, i) => { const a = (i - 3) * 9; return `<button class="c" data-id="${id}" style="transform:rotate(${a}deg) translateY(${Math.abs(i - 3) * 6}px)" aria-label="카드 ${i + 1}">${back}</button>` }).join('');
  $('fan').querySelectorAll('.c').forEach(b => b.onclick = () => pickCard(b.dataset.id));
}
async function pickCard(id) {
  st.draws[drawKey()] = id; save();
  showResult(id, true);
}
function stars(n) { return '★'.repeat(n) + '☆'.repeat(5 - n) }
function showResult(id, anim) {
  const card = deckById(id); today = Fo.daily(VP(), card, new Date(), st.voice);
  $('pickArea').hidden = true; $('resultArea').hidden = false;
  $('todayH').textContent = `${VP().name}님의 오늘`;
  $('cBack').innerHTML = K.back(); $('cFront').innerHTML = K.front(card);
  const f = $('flip');
  if (anim) { f.classList.remove('on'); $('cFront').classList.remove('dev'); requestAnimationFrame(() => setTimeout(() => { f.classList.add('on'); $('cFront').classList.add('dev') }, 60)) } else f.classList.add('on');
  const t = today;
  $('rDay').innerHTML = `오늘의 일진 · ${t.todayLabel}일 <span class="hj">${t.todayHanja}</span>`;
  $('rTheme').textContent = t.theme; $('rStars').textContent = stars(t.score);
  const idx = Math.min(98, 36 + t.score * 11 + (Fo.hash(t.date + VP().key) % 8)); $('dialNum').textContent = idx;
  const arc = $('dialArc'); arc.style.transition = 'none'; arc.setAttribute('stroke-dasharray', '0 100'); requestAnimationFrame(() => setTimeout(() => { arc.style.transition = 'stroke-dasharray 1.4s ease-out'; arc.setAttribute('stroke-dasharray', idx + ' 100') }, anim ? 900 : 30));
  $('rLine').textContent = t.line; $('rCard').innerHTML = `<b>${card.ko}</b> 카드 — ${card.mean}`; $('rRel').textContent = t.relText;
  $('rCare').innerHTML = t.care.map(x => `<span class="chip">${x}</span>`).join('');
  $('rAvoid').innerHTML = t.avoid.map(x => `<span class="chip">${x}</span>`).join('');
  $('rColor').textContent = t.lucky.color; $('rItem').textContent = t.lucky.item; $('rNum').textContent = t.lucky.number; $('rDir').textContent = t.lucky.dir; $('rTime').textContent = t.lucky.time; $('rFood').textContent = t.lucky.food;
  $('voiceK').textContent = '한마디 · ' + C.VOICES[st.voice].name; $('rTalk').textContent = t.talk;
  // 기록
  if (VP() === st.profile && !st.hist.find(h => h.date === t.date)) { st.hist.unshift({ date: t.date, id, score: t.score, line: t.line }); st.hist = st.hist.slice(0, 120); save() }
}

/* ---------- 캔버스 도우미 ---------- */
function loadImg(src) { return new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = src }) }
function svgImg(svg) { return new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg) }) }
const SEG = { '0': 'abcdef', '1': 'bc', '2': 'abged', '3': 'abgcd', '4': 'fgbc', '5': 'afgcd', '6': 'afgedc', '7': 'abc', '8': 'abcdefg', '9': 'abcdfg', "'": 'q' };
function segDigit(x, ch, X, Y, s) {
  const w = s * .56, hh = s, t = s * .1, g = t * .35, P = { a: [X + g, Y, w - 2 * g, t], d: [X + g, Y + hh - t, w - 2 * g, t], g: [X + g, Y + hh / 2 - t / 2, w - 2 * g, t], f: [X, Y + g, t, hh / 2 - 2 * g], b: [X + w - t, Y + g, t, hh / 2 - 2 * g], e: [X, Y + hh / 2 + g, t, hh / 2 - 2 * g], c: [X + w - t, Y + hh / 2 + g, t, hh / 2 - 2 * g], q: [X + w * .45, Y, t, hh * .32] };
  for (const k of SEG[ch] || '') { const [a, b, c, d] = P[k]; x.save(); x.transform(1, 0, -.12, 1, (Y + hh) * .12, 0); x.fillRect(a, b, c, d); x.restore() }
  return ch === "'" ? w * .55 : w + s * .2;
}
function stamp(x, right, bottom, s) {
  const t = new Date(), txt = `'${String(t.getFullYear()).slice(2)}  ${t.getMonth() + 1}  ${t.getDate()}`; let tw = 0; const m = document.createElement('canvas').getContext('2d');
  for (const c of txt) tw += c === ' ' ? s * .32 : segDigit(m, c, 0, 0, s);
  let X = right - tw; x.save(); x.shadowColor = 'rgba(255,80,20,.85)'; x.shadowBlur = s * .35; x.fillStyle = 'rgba(255,128,48,.95)';
  for (const c of txt) X += c === ' ' ? s * .32 : segDigit(x, c, X, bottom - s, s); x.restore();
}
function wrap(x, text, X, Y, maxW, lh) { let line = '', y = Y; for (const ch of text) { if (x.measureText(line + ch).width > maxW && line) { x.fillText(line, X, y); line = ch === ' ' ? '' : ch; y += lh } else line += ch } if (line) x.fillText(line, X, y); return y + lh }
function grainOver(x, W, H, a) { const n = document.createElement('canvas'); n.width = 256; n.height = 256; const g = n.getContext('2d'), d = g.createImageData(256, 256); for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255 * a } g.putImageData(d, 0, 0); x.save(); x.globalCompositeOperation = 'overlay'; x.fillStyle = x.createPattern(n, 'repeat'); x.fillRect(0, 0, W, H); x.restore() }
const FONT = '"Noto Sans KR",-apple-system,sans-serif';
async function saveCanvas(cv, tag) {
  const blob = await new Promise(r => cv.toBlob(r, 'image/jpeg', .93)), t = new Date();
  const name = `SANGPALJA_${tag}_${t.getFullYear()}${p2(t.getMonth() + 1)}${p2(t.getDate())}_${p2(t.getHours())}${p2(t.getMinutes())}${p2(t.getSeconds())}.jpg`;
  if (bridge && bridge.begin) { try { const buf = new Uint8Array(await blob.arrayBuffer()); bridge.begin(name, 'image/jpeg'); for (let i = 0; i < buf.length; i += 393216) { let s = ''; const part = buf.subarray(i, i + 393216); for (let k = 0; k < part.length; k += 8192) s += String.fromCharCode.apply(null, part.subarray(k, k + 8192)); bridge.chunk(btoa(s)) } toast(bridge.end() === 'ok' ? '갤러리에 저장했어요' : '저장하지 못했어요'); return } catch (e) { toast('저장하지 못했어요'); return } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); toast('저장했어요');
}

/* ---------- 오늘 폴라로이드 ---------- */
async function todayPolaroid() {
  const t = today, W = 1080, H = 1560, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d');
  x.fillStyle = '#f3ecdf'; x.fillRect(0, 0, W, H);
  x.fillStyle = '#1b1411'; x.fillRect(60, 60, W - 120, 1000);
  const im = await loadImg(K.url(t.card)); if (im) { const ch = 900, cw = ch * .557; x.drawImage(im, (W - cw) / 2, 110, cw, ch) }
  stamp(x, W - 90, 1030, 46);
  x.fillStyle = '#2a211b'; x.textAlign = 'left'; x.font = `800 44px ${FONT}`;
  let y = wrap(x, t.line, 80, 1140, W - 160, 58);
  x.font = `500 30px ${FONT}`; x.fillStyle = '#6b5a48';
  x.fillText(`${t.date.replace(/-/g, '.')} ${t.todayLabel}일 · ${C.FT ? '' : ''}${'★'.repeat(t.score)}${'☆'.repeat(5 - t.score)}`, 80, y + 6);
  x.fillText(`행운의 색 ${t.lucky.color} · 조심 ${t.care[0]}${pro ? ' · 행운템 ' + t.lucky.item : ''}`, 80, y + 52);
  x.font = `500 26px Osw,${FONT}`; x.fillStyle = '#b08a3a'; x.textAlign = 'right'; x.fillText('SANGPALJA · 상팔자', W - 80, H - 50);
  grainOver(x, W, H, .08); return cv;
}
$('bSaveToday').onclick = async () => { toast('현상하는 중…'); saveCanvas(await todayPolaroid(), 'TODAY') };

/* ---------- 내 사주 ---------- */
function renderMe() {
  const pr = VP(), ch = Fo.chart(pr), p = ch.p, X = window.EX; renderWho();
  $('meH').textContent = pr === st.profile ? `${pr.name}님의 사주` : `${pr.name}님의 사주`;
  $('meBirth').innerHTML = `${pr.y}. ${p2(pr.m)}. ${p2(pr.d)}${p.hasTime ? ` ${p2(pr.h)}:${p2(pr.mi || 0)}` : ''}<br>양력 · ${p.animal}띠`;
  const cols = INK_COL, order = [3, 2, 1, 0], ds = p.day.s;
  const head = order.map(i => `<th>${X.PILLAR[i].n}${i === 2 ? ' · 나' : ''}</th>`).join('');
  const stemGod = i => i === 2 ? '일간' : S.TEN[S.tenGod(ds, p.list[i].s)], brGod = i => S.TEN[S.tenGod(ds, S.BR_MAIN[p.list[i].b])];
  const cell = (i, fn) => { const g = p.list[i]; return g ? fn(g) : '<span style="color:#b8ab95">?</span>' };
  const row = (lab, fn, cls) => `<tr><th class="rl">${lab}</th>${order.map(i => `<td class="${i === 2 ? 'me ' : ''}${cls || ''}">${cell(i, g => fn(g, i))}</td>`).join('')}</tr>`;
  $('wonguk').innerHTML = `<thead><tr><th class="rl"></th>${head}</tr></thead><tbody>` +
    row('십신', (g, i) => `<span class="tap" data-ex="ten:${stemGod(i)}">${stemGod(i)}</span>`) +
    row('천간', (g, i) => `<span class="tap hj" data-ex="stem:${g.s}:${i}" style="color:${cols[S.STEM_EL[g.s]]}">${S.STEMS_H[g.s]}</span><span class="rd">${X.STEM[g.s][0]}</span>`, 'gz') +
    row('지지', (g, i) => `<span class="tap hj" data-ex="br:${g.b}:${i}" style="color:${cols[S.BR_EL[g.b]]}">${S.BRANCH_H[g.b]}</span><span class="rd">${X.BRANCH[g.b][0]} · ${X.BRANCH[g.b][1]}</span>`, 'gz') +
    row('십신', (g, i) => `<span class="tap" data-ex="ten:${brGod(i)}">${brGod(i)}</span>`) + '</tbody>';
  $('pmean').innerHTML = order.map(i => `<button data-ex="pil:${i}"><b>${X.PILLAR[i].tag}</b>${X.PILLAR[i].who.replace(' · ', '<br>')}</button>`).join('');
  $('meNote').textContent = p.hasTime ? '오른쪽 년주에서 왼쪽 시주로, 뿌리에서 열매로 읽어요.' : '태어난 시간을 넣으면 시주까지 보여서 더 정확해요.';
  $('meDayH').textContent = S.STEMS_H[ds]; $('meKey').textContent = `${X.STEM[ds][0]} — ${X.STEM[ds][1]}`; $('meDayImg').textContent = `"${ch.day.key}"`;
  $('meNature').textContent = ch.day.nature; $('meGood').textContent = `강점: ${ch.day.good} · 약점: ${ch.day.weak}`;
  const mx = Math.max(...ch.cnt, 1);
  $('bars').innerHTML = ch.cnt.map((n, i) => `<button class="bar" data-ex="el:${i}"><span class="n"><span class="hj">${X.EL[i].h}</span> ${X.EL[i].n}</span><i style="width:${n ? Math.max(6, n / mx * 46) : 1}%;background:${n ? cols[i] : '#cbbfa9'}"></i><b>${n}</b><em>${X.EL[i].power} ›</em></button>`).join('');
  const none = ch.cnt.map((n, i) => n ? '' : X.EL[i].n).filter(Boolean);
  $('meEl').textContent = `${C.EL[ch.many].many}${none.length ? ` ${none.join('·')} 기운이 없어서, 나를 돕는 ${C.EL[ch.hp.good].img} 기운(${C.EL[ch.hp.good].color}·${C.EL[ch.hp.good].dir})으로 채우면 좋아요. 오늘의 행운 아이템이 여기서 나와요.` : ''}`;
  $('meStr').textContent = `${ch.hp.strength.label} — ${C.STRENGTH[ch.hp.strength.label]} 나를 돕는 기운은 ${C.EL[ch.hp.good].img}(${C.EL[ch.hp.good].color}·${C.EL[ch.hp.good].dir})이에요.`;
  $('meTen').textContent = C.TEN_LIFE[ch.topGroup];
  $('meShin').innerHTML = ch.sh.length ? ch.sh.map(s => `<p style="margin:6px 0"><span class="chip">${s}</span>${C.SHINSAL[s]}</p>`).join('') : '';
  const pl = Past.read(pr, pr === st.profile ? st.gender : pr.g); pastNow = pl; $('plTitle').innerHTML = (pl.rare ? '<span class="rare">稀 희귀 전생</span><br>' : '') + pl.title; $('plBody').innerHTML = pl.lines.map((l, i) => (pro || i < 1) ? `<p>${l}</p>` : '').join('') + (pro ? '' : '<p class="muted">그때의 인연, 못다 이룬 꿈, 이번 생의 숙제는 평생 이용권에서 볼 수 있어요.</p>');
  $('meLove').textContent = ch.day.love; $('meMoney').textContent = ch.day.money; $('meWork').textContent = ch.day.work;
}

/* ---------- 전생 ---------- */
let pastNow = null;
$('bSavePast').onclick = async () => {
  const pl = pastNow; if (!pl) return; const W = 1080, H = 1620, pad = 90, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d');
  x.fillStyle = '#1f1a16'; x.fillRect(0, 0, W, H); if (pl.rare) { const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#f3d98a'); g.addColorStop(.5, '#b8862f'); g.addColorStop(1, '#f3d98a'); x.fillStyle = g; x.fillRect(16, 16, W - 32, H - 32); x.fillStyle = '#1f1a16'; x.fillRect(34, 34, W - 68, H - 68) } x.strokeStyle = '#c9a24a'; x.lineWidth = 4; x.strokeRect(40, 40, W - 80, H - 80); x.lineWidth = 1.5; x.setLineDash([6, 10]); x.strokeRect(62, 62, W - 124, H - 124); x.setLineDash([]);
  x.textAlign = 'center'; x.fillStyle = '#c9a24a'; x.font = `700 110px Hanja,serif`; x.fillText('前生', W / 2, 250);
  x.fillStyle = '#cbbfae'; x.font = `400 30px ${FONT}`; x.fillText(`${VP().name}님의 전생`, W / 2, 320);
  if (pl.rare) { x.save(); x.translate(W - 170, 150); x.rotate(.18); x.strokeStyle = '#d0533a'; x.lineWidth = 5; x.strokeRect(-80, -50, 160, 100); x.fillStyle = '#d0533a'; x.font = `700 40px Hanja,${FONT}`; x.fillText('稀貴', 0, -2); x.font = `700 22px ${FONT}`; x.fillText('희귀 전생', 0, 32); x.restore() }
  x.fillStyle = '#f4eee2'; let fs = 54; do { x.font = `800 ${fs}px "Nanum Myeongjo",${FONT}`; fs -= 2 } while (x.measureText(pl.role).width > W - 220 && fs > 30); x.fillText(pl.role, W / 2, 420); x.fillStyle = '#e0937f'; x.font = `700 32px ${FONT}`; x.fillText(`${pl.era.y} · ${pl.era.n}`, W / 2, 475);
  x.textAlign = 'left'; x.fillStyle = '#f4eee2'; x.font = `400 33px ${FONT}`; let y = 570;
  pl.lines.forEach((l, i) => { if (pro || i < 1) y = wrap(x, l, pad + 20, y, W - pad * 2 - 40, 50) + 26 });
  x.textAlign = 'center'; x.fillStyle = '#8a7d70'; x.font = `400 24px ${FONT}`; x.fillText('재미로 보는 전생 · 상팔자', W / 2, H - 90);
  saveCanvas(cv, 'pastlife');
};

/* ---------- 관상 ---------- */
let gs = null;
function gsStart(c, L, ch) {
  const m = GS.measure(L, c.width, c.height), rep = GS.read(m, S.STEM_EL[ch.p.day.s]);
  const animal = GS.animalOf(m), pt = GS.partners(m, ch, animal.key);
  gs = { c, L, m, rep, animal, pt, moles: GS.findMoles(c, L) };
  const { P } = GS.geo(L, c.width, c.height), xs = [234, 454, 10, 152].map(P);
  const fw = Math.hypot(xs[1].x - xs[0].x, xs[1].y - xs[0].y), cx = (xs[0].x + xs[1].x) / 2, cy = (xs[2].y + xs[3].y) / 2, half = fw * 0.78;
  const w = Math.min(c.width, half * 2), h = Math.min(c.height, half * 2.5);
  gs.crop = { x: Math.max(0, Math.min(c.width - w, cx - w / 2)), y: Math.max(0, Math.min(c.height - h, cy - h / 2)), w, h };
  $('gsOut').hidden = false; gsDraw(); gsText();
}
function gsPaint(x, W) {
  const { c, L, crop } = gs, k = W / crop.w, H = Math.round(crop.h * k), { P, ang } = GS.geo(L, c.width, c.height);
  x.save(); x.beginPath(); x.rect(0, 0, W, H); x.clip();
  x.drawImage(c, crop.x, crop.y, crop.w, crop.h, 0, 0, W, H);
  const T = p => [(p.x - crop.x) * k, (p.y - crop.y) * k];
  const ca = Math.cos(ang), sa = Math.sin(ang), fw = Math.hypot(P(454).x - P(234).x, P(454).y - P(234).y) * k;
  x.save(); x.strokeStyle = 'rgba(168,50,31,.85)'; x.lineWidth = Math.max(1.5, W / 360); x.setLineDash([W / 90, W / 120]);
  const p9 = P(9), p10 = P(10), lv = [{ x: p9.x + (p10.x - p9.x) * 2, y: p9.y + (p10.y - p9.y) * 2 }, p9, P(2), P(152)].map(T);
  lv.forEach(([px, py]) => { x.beginPath(); x.moveTo(px - ca * fw * .62, py - sa * fw * .62); x.lineTo(px + ca * fw * .62, py + sa * fw * .62); x.stroke() });
  x.setLineDash([]); x.fillStyle = 'rgba(31,26,22,.78)'; x.font = `700 ${Math.round(W / 26)}px Hanja,"Nanum Myeongjo",serif`; x.textBaseline = 'middle';
  ['上停', '中停', '下停'].forEach((t, i) => { const [ax, ay] = lv[i], [bx, by] = lv[i + 1], mx = (ax + bx) / 2 - ca * fw * .62, my = (ay + by) / 2 - sa * fw * .62; const tw = x.measureText(t).width + W / 40; x.fillRect(Math.max(2, mx - tw - 4), my - W / 34, tw, W / 17); x.fillStyle = '#f4eee2'; x.fillText(t, Math.max(2, mx - tw - 4) + W / 80, my); x.fillStyle = 'rgba(31,26,22,.78)' });
  gs.moles.forEach((mo, i) => { const [mx, my] = T(mo); const r = Math.max(W / 40, mo.r * k * 1.4); x.strokeStyle = '#ff3b1f'; x.lineWidth = Math.max(2, W / 260); x.beginPath(); x.arc(mx, my, r, 0, 7); x.stroke(); x.fillStyle = '#a8321f'; x.beginPath(); x.arc(mx + r * .9, my - r * .9, W / 42, 0, 7); x.fill(); x.fillStyle = '#fff'; x.font = `700 ${Math.round(W / 34)}px sans-serif`; x.textAlign = 'center'; x.fillText(i + 1, mx + r * .9, my - r * .9 + 1); x.textAlign = 'left' });
  x.restore(); x.restore(); return H;
}
function gsDraw() {
  const cv = $('gsCv'), W = 720; cv.width = W; cv.height = Math.round(gs.crop.h * W / gs.crop.w); gsPaint(cv.getContext('2d'), W);
}
function gsMoleInfo(mo) { const z = GS.zoneOf(gs.L, gs.c.width, gs.c.height, mo.x, mo.y); return z || { n: '얼굴 가장자리', g: '', v: 'mid', t: '관상에서 크게 보지 않는 자리예요. 그냥 두어도 괜찮아요.' } }
function gsText() {
  const items = gs.rep.items, A = gs.animal, pt = gs.pt;
  const pcard = (lab, o) => `<div class="pcard"><div class="pa hj">${o.animal.h}</div><div><div class="ps">${lab}</div><b>${o.animal.n} · ${GS.ELN[o.el]}</b><p class="muted" style="margin:2px 0 4px">${o.look}</p><p>${o.t}</p></div></div>`;
  $('gsAnimal').innerHTML = `<div class="anim"><div class="pa big hj">${A.h}</div><div><div class="ps">내 동물상</div><b style="font-size:20px">${A.n}</b><p class="muted" style="margin:2px 0 4px">${A.look}</p><p>${A.t}</p></div></div>
    <div class="k" style="margin-top:14px">緣 · 나와 잘 맞는 얼굴</div>` + (pro ? pcard('연인 궁합', pt.lover) + pcard('사업 파트너 궁합', pt.biz) : `<div class="pcard"><div class="pa hj">鎖</div><div><b>연인 · 사업 파트너 얼굴</b><p>평생 이용권에서 볼 수 있어요.</p></div></div>`);
  $('gsItems').innerHTML = items.map((it, i) => (pro || i < 3) ? `<div class="gsi"><span class="hj">${it.h}</span><div><b>${it.k}</b><p>${it.t}</p></div></div>` : '').join('') + (pro ? '' : `<div class="gsi"><span class="hj">鎖</span><div><b>나머지 ${items.length - 3}가지</b><p>이마·눈·코·입·턱 풀이는 평생 이용권에서 볼 수 있어요.</p></div></div>`);
  $('gsMoles').innerHTML = gs.moles.length ? gs.moles.map((mo, i) => { const z = gsMoleInfo(mo); return (pro || i < 1) ? `<div class="mole"><span class="no">${i + 1}</span><div><b>${z.n}${z.g ? ' · ' + z.g : ''}</b><span class="vd ${z.v}">${GS.VERDICT[z.v]}</span><p style="margin:4px 0 0;font-size:14px;line-height:1.65">${z.t}</p></div></div>` : '' }).join('') + (!pro && gs.moles.length > 1 ? '<p class="muted">나머지 점 풀이는 평생 이용권에서 볼 수 있어요.</p>' : '')
    : '<p class="muted" style="margin:0">자동으로 찾은 점이 없어요. 사진에서 내 점이 있는 자리를 눌러 추가해 보세요.</p>';
}
$('gsCv').onclick = e => {
  if (!gs) return; const r = $('gsCv').getBoundingClientRect(), ox = gs.crop.x + (e.clientX - r.left) / r.width * gs.crop.w, oy = gs.crop.y + (e.clientY - r.top) / r.height * gs.crop.h;
  const tol = gs.crop.w * 0.045, hit = gs.moles.findIndex(mo => Math.hypot(mo.x - ox, mo.y - oy) < Math.max(tol, mo.r * 1.6));
  if (hit >= 0) { gs.moles.splice(hit, 1); toast('점을 지웠어요') } else { if (gs.moles.length >= 12) { toast('점은 12개까지 표시돼요'); return } gs.moles.push({ x: ox, y: oy, r: gs.crop.w * 0.012 }); const z = gsMoleInfo(gs.moles[gs.moles.length - 1]); toast(`${z.n} 점을 추가했어요`) }
  gsDraw(); gsText();
};
$('bSaveGs').onclick = async () => {
  if (!gs) return; const W = 1080, pad = 80, me = document.createElement('canvas').getContext('2d');
  const blocks = [{ h: `내 동물상 · ${gs.animal.n}`, t: gs.animal.look + '. ' + gs.animal.t }];
  if (pro) { blocks.push({ h: `연인 궁합 · ${gs.pt.lover.animal.n}`, t: gs.pt.lover.look + '. ' + gs.pt.lover.t }); blocks.push({ h: `사업 파트너 · ${gs.pt.biz.animal.n}`, t: gs.pt.biz.look + '. ' + gs.pt.biz.t }) }
  gs.rep.items.forEach((it, i) => { if (pro || i < 3) blocks.push({ h: it.k, t: it.t }) });
  gs.moles.forEach((mo, i) => { if (pro || i < 1) { const z = gsMoleInfo(mo); blocks.push({ h: `점 ${i + 1} · ${z.n} — ${GS.VERDICT[z.v]}`, t: z.t }) } });
  const lines = (t, font, maxW) => { me.font = font; let n = 1, line = ''; for (const chh of t) { if (me.measureText(line + chh).width > maxW && line) { n++; line = chh } else line += chh } return n };
  const imgH = Math.round(gs.crop.h * (W - pad * 2) / gs.crop.w);
  let H = 230 + imgH + 60; blocks.forEach(b => { H += 66 + lines(b.t, `400 31px ${FONT}`, W - pad * 2) * 46 + 20 }); H += 120;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d');
  x.fillStyle = '#f4eee2'; x.fillRect(0, 0, W, H);
  x.fillStyle = '#a8321f'; x.fillRect(pad, 70, 70, 70); x.fillStyle = '#f8efe0'; x.font = `700 44px Hanja,serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('觀', pad + 35, 107); x.textAlign = 'left'; x.textBaseline = 'alphabetic';
  x.fillStyle = '#1f1a16'; x.font = `800 50px "Nanum Myeongjo",${FONT}`; x.fillText(`${VP().name}님의 관상 감정서`, pad + 96, 122);
  x.fillStyle = '#6f6258'; x.font = `400 26px ${FONT}`; x.fillText(`${todayKey().replace(/-/g, '. ')} · 상팔자 觀相`, pad + 96, 168);
  x.save(); x.translate(pad, 210); gsPaint(x, W - pad * 2); x.restore(); x.strokeStyle = '#1f1a16'; x.lineWidth = 3; x.strokeRect(pad, 210, W - pad * 2, imgH);
  let y = 210 + imgH + 80;
  for (const b of blocks) { x.fillStyle = '#a8321f'; x.font = `800 34px "Nanum Myeongjo",${FONT}`; x.fillText(b.h, pad, y); y += 54; x.fillStyle = '#1f1a16'; x.font = `400 31px ${FONT}`; y = wrap(x, b.t, pad, y, W - pad * 2, 46) + 20 }
  x.fillStyle = '#8a7d70'; x.font = `400 24px ${FONT}`; x.fillText('재미로 보는 관상이에요 · 상팔자', pad, H - 50);
  saveCanvas(cv, 'gwansang');
};

/* ---------- 고민 타로 ---------- */
let askTopic = 'love', askIds = [], askPicks = [], askRes = null, askDone = false;
$('topics').innerHTML = Object.entries(Ask.TOPIC).map(([k, t]) => `<button data-k="${k}"><b>${t.h}</b>${t.n}</button>`).join('');
function syncTopic() { document.querySelectorAll('#topics button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === askTopic)); $('askQ').placeholder = '예: ' + Ask.TOPIC[askTopic].q }
$('topics').onclick = e => { const b = e.target.closest('button'); if (b) { askTopic = b.dataset.k; syncTopic() } };
function askReset() { renderWho(); askDone = false; askPicks = []; $('askStep1').hidden = false; $('askStep2').hidden = true; $('askStep3').hidden = true; $('askH').textContent = VP() === st.profile ? '고민을 고르고 카드 3장을 뽑아요' : `${VP().name}님의 고민을 봐 드려요`; syncTopic() }
$('bAskGo').onclick = () => {
  const d = todayKey(); st.askUsed = st.askUsed && st.askUsed.d === d ? st.askUsed : { d, n: 0 };
  if (!pro && st.askUsed.n >= 1) { paywall('고민 타로는 하루 1번 무료예요. 평생 이용권이면 몇 번이든 볼 수 있어요.'); return }
  const ids = C.DECK.map(c => c.id); for (let i = ids.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[ids[i], ids[j]] = [ids[j], ids[i]] }
  askIds = ids.slice(0, 18); askPicks = [];
  const pos = Ask.TOPIC[askTopic].pos || ['과거', '현재', '미래'];
  $('slots').innerHTML = pos.map((p, i) => `<div class="slot"><div class="sb" id="sb${i}"></div>${p.split(' · ')[0]}</div>`).join('');
  const back = K.back();
  $('spread').innerHTML = askIds.map((id, i) => `<button data-i="${i}" aria-label="카드 ${i + 1}">${back}</button>`).join('');
  $('askStep1').hidden = true; $('askStep2').hidden = false; $('askHint').textContent = '끌리는 카드를 차례로 3장 눌러요';
  $('askH').textContent = $('askQ').value.trim() || Ask.TOPIC[askTopic].q;
  $('spread').animate([{ transform: 'translateY(30px) rotate(-3deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 600, easing: 'ease-out' });
};
$('spread').onclick = async e => {
  const b = e.target.closest('button'); if (!b || askPicks.length >= 3 || b.classList.contains('used')) return;
  b.classList.add('used'); const card = deckById(askIds[+b.dataset.i]), n = askPicks.length; askPicks.push(card);
  $('sb' + n).innerHTML = `<div class="fl"><div>${K.back()}</div><div class="fr">${K.front(card)}</div></div>`;
  $('sb' + n).style.borderStyle = 'none';
  $('askHint').textContent = askPicks.length < 3 ? `${3 - askPicks.length}장 더 골라요` : '카드를 펼치는 중…';
  if (askPicks.length === 3) {
    st.askUsed.n++; save();
    for (let i = 0; i < 3; i++) { await sleep(450); $('sb' + i).querySelector('.fl').classList.add('on') }
    await sleep(900); askShow();
  }
};
function askShow() {
  const r = Ask.reading(VP(), askTopic, askPicks, st.voice); askRes = r; askDone = true;
  const vc = { good: '#2f5d3a', mid: '#6f6258', bad: '#a8321f' }[r.verdict.s];
  const q = $('askQ').value.trim();
  $('askOut').innerHTML = `<div class="box">${q ? `<p class="muted" style="margin:0 0 8px">"${q}"</p>` : ''}${r.parts.map(p => `<div class="rd">${K.front(p.card)}<div><div class="ps">${p.pos}</div><b>${p.card.ko} · ${p.card.key}</b><p>${p.line}</p><p class="muted" style="font-size:13px">${p.card.mean}${p.el ? ' ' + p.el : ''}</p></div></div>`).join('')}</div>
    <div class="box ink"><div class="verdict"><div class="big hj" style="color:${r.verdict.s === 'bad' ? '#e0937f' : '#e0b866'};border-color:${r.verdict.s === 'bad' ? '#d0533a' : '#e0b866'}">${r.verdict.k}</div><div><div class="k" style="color:#e0937f">결론 · ${r.T.n}</div><h3 style="margin:2px 0 4px;font-size:19px">${r.verdict.t}</h3><p class="muted" style="margin:0">${r.timing}</p></div></div>
    <div class="talk" style="margin-top:14px;border-color:#d0533a">${r.advice}</div></div>`;
  $('askStep2').hidden = true; $('askStep3').hidden = false; window.scrollTo({ top: 0, behavior: 'smooth' });
  if (VP() === st.profile) { st.draws['ask@' + Date.now()] = askPicks[0].id; save() }
}
$('bAskAgain').onclick = () => { askReset(); window.scrollTo(0, 0) };
$('bAskSave').onclick = async () => {
  const r = askRes; if (!r) return; const W = 1080, pad = 70, me = document.createElement('canvas').getContext('2d');
  const q = $('askQ').value.trim() || r.T.q;
  const nl = (t, f, w) => { me.font = f; let n = 1, l = ''; for (const c of t) { if (me.measureText(l + c).width > w && l) { n++; l = c } else l += c } return n };
  let H = 260 + 560 + 40; r.parts.forEach(p => { H += 70 + nl(p.line + ' ' + (p.el || ''), `400 30px ${FONT}`, W - pad * 2) * 44 + 20 }); H += 90 + nl(r.timing, `400 28px ${FONT}`, W - pad * 2 - 140) * 40 + nl(r.advice, `700 30px ${FONT}`, W - pad * 2) * 46 + 160;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d');
  x.fillStyle = '#f4eee2'; x.fillRect(0, 0, W, H);
  x.fillStyle = '#a8321f'; x.fillRect(pad, 60, 70, 70); x.fillStyle = '#f8efe0'; x.font = `700 44px Hanja,serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('問', pad + 35, 97); x.textBaseline = 'alphabetic'; x.textAlign = 'left';
  x.fillStyle = '#1f1a16'; x.font = `800 46px "Nanum Myeongjo",${FONT}`; x.fillText(`${VP().name}님의 ${r.T.n} 타로`, pad + 96, 112);
  x.fillStyle = '#6f6258'; x.font = `400 28px ${FONT}`; x.fillText(`"${q}"`.slice(0, 34), pad + 96, 156);
  const cw = 280, chh = 502, gap = (W - pad * 2 - cw * 3) / 2;
  for (let i = 0; i < 3; i++) { const im = await loadImg(K.url(r.parts[i].card)), cx = pad + i * (cw + gap); if (im) x.drawImage(im, cx, 210, cw, chh); x.fillStyle = '#a8321f'; x.font = `700 26px ${FONT}`; x.textAlign = 'center'; x.fillText(r.parts[i].pos.split(' · ')[0], cx + cw / 2, 210 + chh + 40); x.textAlign = 'left' }
  let y = 210 + chh + 110;
  for (const p of r.parts) { x.fillStyle = '#a8321f'; x.font = `800 32px "Nanum Myeongjo",${FONT}`; x.fillText(`${p.pos} — ${p.card.ko}`, pad, y); y += 50; x.fillStyle = '#1f1a16'; x.font = `400 30px ${FONT}`; y = wrap(x, p.line + (p.el ? ' ' + p.el : ''), pad, y, W - pad * 2, 44) + 20 }
  y += 20; x.fillStyle = '#1f1a16'; x.fillRect(pad, y, W - pad * 2, H - y - 110);
  x.strokeStyle = '#e0b866'; x.lineWidth = 4; x.strokeRect(pad + 30, y + 30, 100, 100); x.fillStyle = '#e0b866'; x.font = `700 60px Hanja,serif`; x.textAlign = 'center'; x.fillText(r.verdict.k, pad + 80, y + 102); x.textAlign = 'left';
  x.fillStyle = '#f4eee2'; x.font = `800 36px "Nanum Myeongjo",${FONT}`; x.fillText(`결론 · ${r.verdict.t}`, pad + 160, y + 75); x.fillStyle = '#cbbfae'; x.font = `400 28px ${FONT}`; let y2 = wrap(x, r.timing, pad + 160, y + 120, W - pad * 2 - 190, 40);
  x.fillStyle = '#f4eee2'; x.font = `700 30px ${FONT}`; wrap(x, r.advice, pad + 30, Math.max(y2, y + 160) + 20, W - pad * 2 - 60, 46);
  x.fillStyle = '#8a7d70'; x.font = `400 24px ${FONT}`; x.fillText('재미로 보는 타로예요 · 상팔자', pad, H - 45);
  saveCanvas(cv, 'ask');
};

/* ---------- 풀이 창 ---------- */
const INK_COL = ['#2f5d3a', '#b23a22', '#9a7322', '#5f6f7a', '#1f3a5f'];
function showEx(key) {
  const X = window.EX, [k, a, b] = key.split(':'), cols = INK_COL, ELN = ['나무', '불', '흙', '쇠', '물'];
  let h = '';
  if (k === 'ten') {
    h = `<div class="k">十神 · 십신</div><h2>${a}</h2><p style="font-size:15px">${X.TEN[a]}</p><p class="muted">십신은 나(일간)와 다른 글자가 어떤 관계인지 열 가지로 나눈 거예요. 같은 기운이면 비견·겁재, 내가 낳으면 식신·상관, 내가 누르면 정재·편재, 나를 누르면 정관·편관, 나를 낳아 주면 정인·편인이에요.</p>`;
  } else if (k === 'stem' || k === 'br') {
    const i = +a, pi = +b, isS = k === 'stem', d = isS ? X.STEM[i] : X.BRANCH[i], el = isS ? S.STEM_EL[i] : S.BR_EL[i];
    const ch = Fo.chart(VP()), god = pi === 2 && isS ? '일간' : S.TEN[S.tenGod(ch.p.day.s, isS ? i : S.BR_MAIN[i])];
    h = `<div class="k">${isS ? '天干 · 천간 (위 글자)' : '地支 · 지지 (아래 글자)'}</div>
      <div class="exh"><div class="big hj" style="color:${cols[el]}">${isS ? S.STEMS_H[i] : S.BRANCH_H[i]}</div><div><h2 style="margin:0">${isS ? d[0] + ' · ' + d[1] : d[0] + ' · ' + d[1] + '띠'}</h2><div class="muted">${ELN[el]} 기운 · ${X.PILLAR[pi].n}(${X.PILLAR[pi].tag})</div></div></div>
      <p style="font-size:15px">${isS ? d[2] : d[2]}</p>
      <p style="font-size:15px"><b>${X.PILLAR[pi].n} 자리</b> — ${isS ? '겉으로 드러나는 모습이에요. ' : '속마음과 내가 처한 환경이에요. '}${X.PILLAR[pi].txt}</p>
      <p style="font-size:15px"><b>${god}</b> — ${X.TEN[god]}</p>`;
  } else if (k === 'pil') {
    const P = X.PILLAR[+a];
    h = `<div class="k">四柱 · 네 기둥</div><h2>${P.n} — ${P.tag}</h2><p style="font-size:15px">${P.txt}</p><p class="muted">사주는 태어난 연·월·일·시를 각각 위아래 두 글자로 바꾼 네 기둥, 모두 여덟 글자예요. 위 글자(천간)는 겉모습, 아래 글자(지지)는 속마음과 환경이에요.</p>`;
  } else if (k === 'el') {
    const E = X.EL[+a], c = Fo.chart(VP()), n = c.cnt[+a];
    h = `<div class="k">五行 · 오행</div><div class="exh"><div class="big hj" style="color:${cols[+a]}">${E.h}</div><div><h2 style="margin:0">${E.n} — ${E.power}</h2><div class="muted">${E.season} · ${E.dir} · ${E.color}</div></div></div>
      <p style="font-size:15px">뜻 · ${E.trait}<br>내 사주에는 <b>${n}개</b> 있어요.</p><p style="font-size:15px">${n >= 3 ? C.EL[+a].many : n === 0 ? C.EL[+a].few : '알맞게 있어서 이 기운이 고르게 작동해요.'}</p><p class="muted">${X.CYCLE}</p>`;
  } else if (k === 'guide') {
    h = `<div class="k">사주 읽는 법</div><h2>사주 원국 쉽게 읽기</h2>
      <p><b>① 네 기둥</b> — 태어난 해·달·날·시간이 각각 기둥 하나예요. ${X.PILLAR.map(P => `${P.n}=${P.tag}(${P.who})`).join(', ')}.</p>
      <p><b>② 위 글자와 아래 글자</b> — 위(천간)는 겉으로 드러나는 나, 아래(지지)는 속마음과 환경이에요.</p>
      <p><b>③ 일간</b> — 일주의 위 글자가 바로 나예요. 나머지 일곱 글자는 나와의 관계로 읽어요.</p>
      <p><b>④ 십신</b> — 나와의 관계를 열 가지 이름(비견·겁재·식신·상관·편재·정재·편관·정관·편인·정인)으로 불러요.</p>
      <p><b>⑤ 오행</b> — 모든 글자는 나무·불·흙·쇠·물 중 하나예요. 많은 기운은 성격이 되고, 없는 기운은 색·방향·물건으로 채워요.</p>
      <div class="ellist">${X.EL.map((E, i) => `<div><b style="color:${cols[i]}"><span class="hj">${E.h}</span> ${E.n}</b><span>${E.power} · ${E.trait} · ${E.season} · ${E.dir} · ${E.color}</span></div>`).join('')}</div>`;
  }
  $('exBody').innerHTML = h; $('ex').hidden = false; $('ex').querySelector('.in').scrollTop = 0;
}
document.addEventListener('click', e => { const t = e.target.closest('[data-ex]'); if (t) showEx(t.dataset.ex) });
$('bExClose').onclick = () => $('ex').hidden = true;
$('ex').onclick = e => { if (e.target.id === 'ex') $('ex').hidden = true };
$('bGuide').onclick = () => showEx('guide');

/* ---------- 앨범 ---------- */
function renderAlbum() {
  const got = new Set(Object.values(st.draws));
  $('albCount').textContent = `${got.size} / 78`;
  $('album').innerHTML = C.DECK.map(c => got.has(c.id) ? `<div title="${c.ko}">${K.front(c)}</div>` : `<div>?</div>`).join('');
  $('history').innerHTML = st.hist.length ? st.hist.slice(0, 30).map(h => `<p style="margin:6px 0"><b style="color:var(--txt)">${h.date}</b> ${'★'.repeat(h.score)} ${deckById(h.id).ko}<br>${h.line}</p>`).join('') : '아직 기록이 없어요';
}

/* ---------- 궁합 4컷 ---------- */
let matchCv = null;
$('bMatch').onclick = async () => {
  if (!pro) { paywall('궁합 4컷은 평생 이용권 기능이에요.'); return }
  const name = $('mName').value.trim() || '상대', b = readBirth($('mDate'), $('mHour'), name);
  if (!b) { toast('상대 생년월일을 넣어 주세요'); return }
  const m = Fo.match(st.profile, b), r = Fo.rng(Fo.hash(st.profile.key + b.key + todayKey()));
  const c1 = C.DECK[Math.floor(r() * 78)], c2 = C.DECK[Math.floor(r() * 78)];
  const W = 1080, H = 1500, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d');
  x.fillStyle = '#f3ecdf'; x.fillRect(0, 0, W, H);
  const cell = (i) => { const cx = 50 + (i % 2) * 500, cy = 50 + Math.floor(i / 2) * 640; x.fillStyle = '#1b1411'; x.fillRect(cx, cy, 480, 620); return [cx, cy] };
  const [a1, b1] = cell(0), [a2, b2] = cell(1), [a3, b3] = cell(2), [a4, b4] = cell(3);
  const i1 = await loadImg(K.url(c1)), i2 = await loadImg(K.url(c2));
  if (i1) x.drawImage(i1, a1 + 90, b1 + 18, 300, 538); if (i2) x.drawImage(i2, a2 + 90, b2 + 18, 300, 538);
  x.fillStyle = '#f1e6cf'; x.textAlign = 'center'; x.font = `800 36px ${FONT}`; x.fillText(st.profile.name, a1 + 240, b1 + 585); x.fillText(name, a2 + 240, b2 + 585);
  x.fillStyle = '#c8553d'; x.font = `220px ${FONT}`; x.fillText('♥', a3 + 240, b3 + 330);
  x.fillStyle = '#f1e6cf'; x.font = `500 120px Osw,${FONT}`; x.fillText(m.score, a3 + 240, b3 + 300); x.font = `700 34px ${FONT}`; x.fillText('궁합 점수', a3 + 240, b3 + 420);
  x.textAlign = 'left'; x.font = `600 30px ${FONT}`; let y = b4 + 70; m.lines.slice(0, 3).forEach(l => { y = wrap(x, l, a4 + 30, y, 420, 42) + 12 });
  x.textAlign = 'right'; x.fillStyle = '#b08a3a'; x.font = `500 28px Osw,${FONT}`; x.fillText('SANGPALJA · 궁합 4컷', W - 60, H - 40);
  stamp(x, a4 + 460, b4 + 600, 34); grainOver(x, W, H, .07);
  matchCv = cv; $('matchImg').src = cv.toDataURL('image/jpeg', .9); $('matchOut').hidden = false;
  $('matchTxt').innerHTML = `<b>${st.profile.name} ♥ ${name} · ${m.score}점</b>${m.lines.map(l => `<p style="margin:6px 0">${l}</p>`).join('')}<p class="muted">${c1.ko} × ${c2.ko}: ${c1.key} 그리고 ${c2.key}</p>`;
};
$('bSaveMatch').onclick = () => matchCv && saveCanvas(matchCv, 'MATCH');

/* ---------- 얼굴·착장 운세 ---------- */
let fStream = null, fm = null, fmReady = null, faceCv = null;
async function loadFM() {
  if (fmReady) return fmReady;
  fmReady = (async () => {
    if (!window.FaceMesh) await new Promise((ok, no) => { const sc = document.createElement('script'); sc.src = 'vendor/facemesh/face_mesh.js'; sc.onload = ok; sc.onerror = no; document.head.appendChild(sc) });
    fm = new FaceMesh({ locateFile: f => 'vendor/facemesh/' + f });
    fm.setOptions({ maxNumFaces: 1, refineLandmarks: false, minDetectionConfidence: .5, minTrackingConfidence: .5, selfieMode: false });
    await Promise.race([fm.initialize(), sleep(12000).then(() => { throw new Error('timeout') })]); return true;
  })().catch(e => { console.warn('facemesh', e); fm = null; return false });
  return fmReady;
}
function detectFace(canvas) { return new Promise(res => { if (!fm) return res(null); let done = false; fm.onResults(r => { if (done) return; done = true; res((r.multiFaceLandmarks || [])[0] || null) }); fm.send({ image: canvas }).catch(() => { if (!done) { done = true; res(null) } }); setTimeout(() => { if (!done) { done = true; res(null) } }, 4000) }) }
async function openFace() {
  $('face').hidden = false; $('faceOut').hidden = true; $('fShot').hidden = true; $('fVideo').hidden = false;
  loadFM();
  try { fStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 960 } }, audio: false }); $('fVideo').srcObject = fStream; await $('fVideo').play() } catch (e) { toast('카메라를 못 켰어요 · 앨범에서 골라 주세요') }
}
function closeFace() { $('face').hidden = true; if (fStream) fStream.getTracks().forEach(t => t.stop()); fStream = null }
$('bFace').onclick = () => { if (!st.profile) return; openFace() };
$('bFaceClose').onclick = closeFace;
$('bShoot').onclick = () => { const v = $('fVideo'); if (!v.videoWidth) { toast('카메라 준비 중이에요'); return } const c = document.createElement('canvas'); c.width = v.videoWidth; c.height = v.videoHeight; const x = c.getContext('2d'); x.translate(c.width, 0); x.scale(-1, 1); x.drawImage(v, 0, 0); analyzeShot(c) };
let picking = false;
$('bPick').onclick = () => { picking = true; $('fPick').click() };
$('fPick').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; const b = await createImageBitmap(f, { imageOrientation: 'from-image' }).catch(() => null); picking = false; if (!b) { toast('이 사진은 열 수 없어요. 다른 사진을 골라 주세요'); return } const k = Math.min(1, 1600 / Math.max(b.width, b.height)), c = document.createElement('canvas'); c.width = Math.round(b.width * k); c.height = Math.round(b.height * k); c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); analyzeShot(c) };

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
function readFace(L, W, H) {
  const P = i => ({ x: L[i].x * W, y: L[i].y * H });
  const fw = dist(P(234), P(454)), fh = dist(P(10), P(152));
  const mouthW = dist(P(61), P(291)) / fw;
  const lift = (((P(13).y + P(14).y) / 2) - ((P(61).y + P(291).y) / 2)) / fh;
  const eye = (dist(P(159), P(145)) / dist(P(33), P(133)) + dist(P(386), P(374)) / dist(P(362), P(263))) / 2;
  const ratio = fh / fw, jaw = dist(P(172), P(397)) / fw;
  const smile = Math.max(0, Math.min(1, (lift * 18 + (mouthW - .36) * 4) + .35));
  const shape = jaw > .86 ? '각진형' : ratio < 1.18 ? '둥근형' : ratio > 1.38 ? '긴형' : '계란형';
  return { smile, eye, shape, chinY: P(152).y, faceBox: [P(234).x, P(10).y, fw, fh] };
}
function colorEl(r, g, b) {
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), v = mx / 255, s = mx ? (mx - mn) / mx : 0;
  if (v < .22) return 4; // 검정 → 수
  if (s < .14) return v > .62 ? 3 : 4; // 흰·회색 → 금, 진회색 → 수
  let h; const d = mx - mn; if (mx === r) h = ((g - b) / d) % 6; else if (mx === g) h = (b - r) / d + 2; else h = (r - g) / d + 4; h = (h * 60 + 360) % 360;
  if (h < 18 || h >= 330) return 1; if (h < 50) return v < .55 || s < .5 ? 2 : 1; if (h < 70) return 2; if (h < 170) return 0; if (h < 260) return 4; return 1;
}
const EL_COLOR_NAME = ['초록 계열', '빨강·주황 계열', '노랑·베이지 계열', '흰색·회색 계열', '검정·남색 계열'];
function readOutfit(c, fromY) {
  const x = c.getContext('2d'), W = c.width, H = c.height, y0 = Math.min(H - 10, Math.max(0, Math.round(fromY))), h = H - y0;
  if (h < H * .12) return null;
  const d = x.getImageData(Math.round(W * .2), y0, Math.round(W * .6), h).data, cnt = [0, 0, 0, 0, 0];
  for (let i = 0; i < d.length; i += 4 * 23) cnt[colorEl(d[i], d[i + 1], d[i + 2])]++;
  const tot = cnt.reduce((a, b) => a + b, 0) || 1, order = [0, 1, 2, 3, 4].sort((a, b) => cnt[b] - cnt[a]);
  return { main: order[0], second: cnt[order[1]] / tot > .18 ? order[1] : null, share: cnt[order[0]] / tot };
}
async function analyzeShot(c) {
  if (analyzeShot.busy) return; analyzeShot.busy = true;
  $('fShot').src = c.toDataURL('image/jpeg', .85); $('fShot').hidden = false; $('fVideo').hidden = true;
  $('faceOut').hidden = false; $('faceImg').hidden = true; $('bSaveFace').hidden = true; $('faceTxt').innerHTML = '<p style="margin:0">얼굴 표정과 옷 색을 읽는 중이에요… (처음엔 10초쯤 걸려요)</p>';
  $('faceOut').scrollIntoView({ behavior: 'smooth', block: 'start' });
  try { await analyzeCore(c) } catch (e) { console.warn(e); $('faceTxt').innerHTML = '<p style="margin:0">사진을 읽다가 문제가 생겼어요. 다시 한 번 찍어 주세요.</p>' }
  analyzeShot.busy = false;
}
async function analyzeCore(c) {
  const ok = await loadFM(); const L = ok ? await detectFace(c) : null;
  const ch = Fo.chart(VP()), t = today || Fo.daily(VP(), deckById(st.draws[drawKey()] || 'M19'), new Date(), st.voice);
  const good = ch.hp.good, bad = ch.hp.bad, lines = [];
  let f = null;
  if (L) {
    f = readFace(L, c.width, c.height);
    lines.push(f.smile > .62 ? '입꼬리가 활짝 올라갔어요. 웃는 얼굴에 재물운과 인연운이 붙는 날이에요.' : f.smile > .38 ? '표정이 편안해요. 오늘은 먼저 웃으며 인사하면 일이 술술 풀려요.' : '오늘은 조금 진지한 얼굴이에요. 입꼬리를 살짝만 올려도 막힌 운이 열려요.');
    lines.push(f.eye > .3 ? '눈빛이 또렷해요. 집중력과 판단력이 좋은 날, 중요한 일을 먼저 하세요.' : '눈이 조금 피곤해 보여요. 오늘은 무리하지 말고 일찍 쉬는 게 행운이에요.');
    const SH = { '둥근형': '둥근 얼굴은 사람 복이 많은 관상이에요. 오늘은 모임과 만남에서 기회가 와요.', '계란형': '계란형 얼굴은 균형과 인기의 관상이에요. 오늘은 어디서든 호감을 얻어요.', '긴형': '갸름하고 긴 얼굴은 지혜와 계획의 관상이에요. 오늘은 계획을 세우면 잘 풀려요.', '각진형': '턱선이 또렷한 얼굴은 의지와 추진력의 관상이에요. 오늘은 밀어붙이면 성과가 나요.' };
  } else lines.push('얼굴이 잘 안 보여서 옷 색깔로만 봤어요. 얼굴이 정면으로 나오게 찍으면 얼굴 운세도 나와요.');
  const o = readOutfit(c, f ? f.chinY + (f.faceBox[3] * .25) : c.height * .45);
  if (o) {
    const nm = EL_COLOR_NAME[o.main];
    if (o.main === good || o.second === good) lines.push(`오늘 옷에 ${EL_COLOR_NAME[good]}이 들어가 있어요. 오늘 나를 돕는 색이라 아주 좋아요!`);
    else if (o.main === bad) lines.push(`오늘 옷은 ${nm}이 많아요. 오늘 기운과 살짝 부딪히는 색이에요. ${C.EL[good].items[0]}처럼 ${C.EL[good].color} 소품을 하나 더해 보세요.`);
    else lines.push(`오늘 옷은 ${nm}이 중심이에요. 무난해요. ${C.EL[good].color} 계열 소품을 더하면 운이 한층 올라가요.`);
  }
  $('faceTxt').innerHTML = lines.map((l, i) => `<p style="margin:${i ? 8 : 0}px 0 0">${pro || i < 2 ? l : '나머지 풀이는 평생 이용권에서 볼 수 있어요'}</p>`).join('');
  if (L && window.GS) { try { gsStart(c, L, ch) } catch (e) { console.warn('gs', e); $('gsOut').hidden = true } } else $('gsOut').hidden = true;
  faceCv = await facePolaroid(c, pro ? lines : lines.slice(0, 2), t);
  $('faceImg').src = faceCv.toDataURL('image/jpeg', .9); $('faceImg').hidden = false; $('bSaveFace').hidden = false;
  $('faceOut').scrollIntoView({ behavior: 'smooth', block: 'start' });
}
async function facePolaroid(src, lines, t) {
  const W = 1080, H = 1620, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d');
  x.fillStyle = '#f3ecdf'; x.fillRect(0, 0, W, H);
  const pw = W - 120, ph = 1080, k = Math.max(pw / src.width, ph / src.height), sw = pw / k, sh = ph / k;
  x.save(); x.filter = 'sepia(.22) contrast(1.06) saturate(.92) brightness(1.03)';
  x.drawImage(src, (src.width - sw) / 2, Math.max(0, (src.height - sh) * .35), sw, sh, 60, 60, pw, ph); x.restore();
  const g = x.createRadialGradient(W / 2, 600, 200, W / 2, 600, 760); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(30,15,5,.35)'); x.fillStyle = g; x.fillRect(60, 60, pw, ph);
  stamp(x, W - 90, 1110, 44);
  x.fillStyle = '#2a211b'; x.font = `800 38px ${FONT}`; x.textAlign = 'left';
  let y = 1205; x.fillText(`${VP().name}님의 오늘 · ${'★'.repeat(t.score)}`, 80, y); y += 56;
  x.font = `500 29px ${FONT}`; x.fillStyle = '#4a3c30';
  for (const l of lines.slice(0, 3)) { y = wrap(x, l.replace(/^\S+\s/, ''), 80, y, W - 160, 40) + 6; if (y > H - 100) break }
  x.font = `500 26px Osw,${FONT}`; x.fillStyle = '#b08a3a'; x.textAlign = 'right'; x.fillText('SANGPALJA · 오늘의 얼굴 운세', W - 80, H - 44);
  grainOver(x, W, H, .07); return cv;
}
$('bSaveFace').onclick = () => faceCv && saveCanvas(faceCv, 'FACE');


/* ---------- 전문 리포트 ---------- */
let gender = st.gender || '', premCv = null, premRep = null;
function syncGender() { document.querySelectorAll('#genderSeg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.g === gender)) }
document.querySelectorAll('#genderSeg button').forEach(b => b.onclick = () => { gender = b.dataset.g; const vp = VP(); if (vp === st.profile) st.gender = gender; else vp.g = gender; save(); syncGender() });
function openPrem() { $('prem').hidden = false; const vp = VP(); gender = vp === st.profile ? (st.gender || '') : (vp.g || ''); syncGender(); if (gender) buildPrem(); else { $('premAsk').hidden = false; $('premOut').hidden = true; $('bPremSave').hidden = true } }
$('bPremium').onclick = () => {
  if (!premium) { if (WEB) { launchSheet(); return } if (!bridge.buyPremium) { toast('앱에서 결제할 수 있어요'); return } toast('구글 플레이 결제 여는 중…'); bridge.buyPremium(); return }
  openPrem();
};
$('bPremGo').onclick = () => { if (!gender) { toast('성별을 골라 주세요'); return } buildPrem() };
$('bPremClose').onclick = () => $('prem').hidden = true;
function buildPrem() {
  const r = Premium.report(VP(), gender), p = r.ch.p; premRep = r;
  $('premAsk').hidden = true; $('premOut').hidden = false; $('bPremSave').hidden = false;
  $('premH').textContent = `${VP().name}님의 전문 사주 리포트`;
  const hj = g => S.hanja(g) + ' ' + S.label(g);
  const sec = [];
  sec.push(`<h3>1. 사주 한눈에</h3><p><b>${p.list.map(S.hanja).join(' · ')}</b> (${p.animal}띠)</p><p>일간 <b>${r.ch.day.n}</b> — ${r.ch.day.key}. ${r.ch.day.nature}</p><p>${C.STRENGTH[r.ch.hp.strength.label]} 나를 돕는 기운은 <b>${C.EL[r.ch.hp.good].img}(${C.EL[r.ch.hp.good].color})</b>, 조심할 기운은 <b>${C.EL[r.ch.hp.bad].img}(${C.EL[r.ch.hp.bad].color})</b>이에요.</p>`);
  sec.push(`<h3>2. 결혼운과 인연 시기</h3><p>${gender === 'M' ? '남자 사주에서는 재성(내가 다스리는 기운)을 배우자 별로 봐요.' : '여자 사주에서는 관성(나를 다스리는 기운)을 배우자 별로 봐요.'} 앞으로 10년 중 인연 기운이 강한 해는:</p>${r.marry.length ? r.marry.map(m => `<div class="yr"><b>${m.y}년</b><span>${hj(m.g)} · ${m.why.join(', ')}</span></div>`).join('') : '<p>뚜렷하게 튀는 해는 없어요. 대신 꾸준히 만남을 넓히는 게 좋아요.</p>'}`);
  sec.push(`<h3>3. 배우자상</h3><p><b>배우자 자리(${S.BRANCH_H[p.day.b]}):</b> ${r.spouse.seat}</p><p><b>배우자 기운:</b> ${r.spouse.el.img}(${r.spouse.el.h}) 기운의 사람. ${r.spouse.el.color} 계열이 잘 어울리고 ${r.spouse.el.dir}과 인연이 있어요.</p><p><b>잘 맞는 띠:</b> ${r.spouse.animal}띠(가장 끌림), ${r.spouse.animal2}띠·${r.spouse.animal3}띠(편안함)</p><p><b>연애 패턴:</b> ${r.love}</p>`);
  sec.push(`<h3>4. 10년 대운</h3><p>${r.dw.startAge}세부터 10년마다 큰 흐름이 바뀌어요. 지금 ${r.age}세는 <b>${r.cur.age}세 대운(${hj(r.cur.g)})</b>이에요.</p>${r.dw.list.map(d => `<div class="yr"><b>${d.age}~${d.age + 9}세</b><span>${hj(d.g)} · ${d.ts}<br><span class="muted">${d.text}</span></span></div>`).join('')}`);
  sec.push(`<h3>5. ${r.year.y}년 운세</h3><p><b>${hj(r.year.g)}년 · ${r.year.ten} — ${r.year.txt[0]}.</b> ${r.year.txt[1]}.</p>${r.months.map(m => `<div class="yr"><b>${m.name}</b><span>${m.t} · ${m.line}${m.rel === '충' ? ' <span class="muted">(변동 주의)</span>' : m.rel ? ' <span class="muted">(사람 운 좋음)</span>' : ''}</span></div>`).join('')}`);
  sec.push(`<h3>6. 재물운</h3><p>${r.ch.day.money}</p><p>돈이 크게 도는 대운: <b>${r.moneyDecades.length ? r.moneyDecades.map(a => a + '대').join(', ') : '꾸준히 모으는 형'}</b></p>`);
  sec.push(`<h3>7. 직업 적성</h3><p>${r.ch.day.work}</p><p>${C.TEN_LIFE[r.ch.topGroup]}</p>`);
  sec.push(`<h3>8. 건강 주의 포인트</h3><p>${r.health.weakEl.img} 기운이 약해 <b>${r.health.weak}</b> 쪽을 챙기면 좋아요. ${r.health.strongEl.img} 기운이 많아 <b>${r.health.strong}</b>에 무리가 가지 않게 하세요.</p><p class="muted">운세 참고용이에요. 몸이 불편하면 꼭 병원에 가 보세요.</p>`);
  if (r.ch.sh.length) sec.push(`<h3>9. 타고난 신살</h3>${r.ch.sh.map(s => `<p><span class="chip">${s}</span>${C.SHINSAL[s]}</p>`).join('')}`);
  $('premOut').innerHTML = `<div class="box rep">${sec.join('')}</div>`;
}
async function premImage() {
  const r = premRep, W = 1080, cv = document.createElement('canvas'), x0 = cv.getContext('2d');
  const blocks = [...$('premOut').querySelectorAll('h3,p,.yr')].map(e => ({ h: e.tagName === 'H3', t: e.innerText.replace(/\n/g, ' ') }));
  const measure = document.createElement('canvas').getContext('2d'); let H = 260;
  blocks.forEach(b => { measure.font = b.h ? `800 40px ${FONT}` : `400 30px ${FONT}`; const lines = Math.ceil(measure.measureText(b.t).width / (W - 160)) + 0.2; H += b.h ? 90 : lines * 44 + 10 });
  cv.width = W; cv.height = Math.min(16000, H + 120); const x = cv.getContext('2d');
  x.fillStyle = '#f3ecdf'; x.fillRect(0, 0, W, cv.height);
  x.fillStyle = '#b08a3a'; x.font = `500 30px Osw,${FONT}`; x.fillText('SANGPALJA · PREMIUM REPORT', 80, 100);
  x.fillStyle = '#2a211b'; x.font = `800 54px ${FONT}`; x.fillText(`${VP().name}님의 전문 사주 리포트`, 80, 180);
  let y = 270;
  for (const b of blocks) { if (b.h) { y += 30; x.fillStyle = '#9c3f2c'; x.font = `800 40px ${FONT}`; x.fillText(b.t, 80, y); y += 60 } else { x.fillStyle = '#2a211b'; x.font = `400 30px ${FONT}`; y = wrap(x, b.t, 80, y, W - 160, 44) + 10 } }
  grainOver(x, W, cv.height, .05); return cv;
}
$('bPremSave').onclick = async () => { toast('리포트 이미지 만드는 중…'); saveCanvas(await premImage(), 'REPORT') };

/* ---------- 설정 ---------- */
function syncVoice() { document.querySelectorAll('#voiceSeg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === st.voice)) }
document.querySelectorAll('#voiceSeg button').forEach(b => b.onclick = () => { if (b.dataset.v !== 'friend' && !pro) { paywall('할머니·팩폭 말투는 평생 이용권 기능이에요.'); return } st.voice = b.dataset.v; save(); syncVoice(); if (today) showResult(today.card.id, false) });
$('bSet').onclick = () => { syncVoice(); $('set').hidden = false };
$('bSetClose').onclick = () => $('set').hidden = true;
$('bEdit').onclick = () => { $('set').hidden = true; openOnb() };

/* ---------- 뒤로가기 / 시작 ---------- */
window.__back = () => {
  for (const id of ['ex', 'pp', 'pw', 'face', 'prem', 'set']) if (!$(id).hidden) { if (id === 'face') closeFace(); else $(id).hidden = true; return true }
  if (!$('onb').hidden && st.profile) { $('onb').hidden = true; return true }
  if (tab !== 'tToday') { showTab('tToday'); return true }
  return false;
};
window.__pause = () => { if (picking) { if (fStream) { fStream.getTracks().forEach(t => t.stop()); fStream = null } return } if (fStream) closeFace() };
window.__picked = url => { picking = false; const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; c.getContext('2d').drawImage(im, 0, 0); $('face').hidden = false; analyzeShot(c) }; im.onerror = () => toast('이 사진은 열 수 없어요'); im.src = url };
window.__pickFail = () => { picking = false; toast('이 사진은 열 수 없어요. 다른 사진을 골라 주세요') };
window.__pickCancel = () => { picking = false };
window.__resume = () => { if (st.profile && today && today.date !== todayKey()) boot() };
function boot() {
  applyLocks(); if (premPrice) $('premPrice').textContent = premPrice;
  if (!st.profile) { openOnb(); return }
  $('hello').textContent = `${st.profile.name}님, 반가워요`;
  renderToday();
}
function renderToday() {
  renderWho(); today = null;
  const id = st.draws[drawKey()], vp = VP();
  if (id) showResult(id, false); else { $('pickArea').hidden = false; $('resultArea').hidden = true; $('todayH').textContent = vp === st.profile ? '오늘의 카드를 한 장 뽑아 보세요' : `${vp.name}님의 카드를 한 장 뽑아 주세요`; renderFan() }
  $('todayK').textContent = 'TODAY · ' + todayKey().replace(/-/g, '.');
}
boot();
