// ===== หน้าไพ่ทาโรต์: เลือกรูปแบบ → ตั้งคำถาม + เลือกสำรับ → โต๊ะแม่หมอ (สับ · แผ่ · เลือก · เปิด) → คำทำนาย =====
const $ = (id) => document.getElementById(id);
const state = { spread: null, order: [], drawn: [], deck: null, locked: false };
const params = new URLSearchParams(location.search);
const preset = SPREADS.find((sp) => sp.id === params.get('spread')); // ลิงก์จากแพ็กเกจ เช่น ?spread=three → ข้ามขั้นเลือกรูปแบบ

// ---------- สำรับไพ่ (tarot-decks.js) · ไม่มีสำรับที่ภาพครบ = หน้าไพ่แบบเดิม (อีโมจิ) ----------
const deckMode = () => (document.querySelector('input[name="deck"]:checked')?.value === 'major' ? 'major' : 'full');
const cardRatio = () => (state.deck ? deckRatio(state.deck.id) : 1.62);
function applyDeck(deck) {
  state.deck = deck;
  document.body.dataset.deck = deck ? deck.id : '';
  document.querySelector('main.tarot').style.setProperty('--ratio', cardRatio());
}
const SAMPLE = [MAJOR_ARCANA[17], MAJOR_ARCANA[19], MAJOR_ARCANA[18]]; // ดวงดาว · ดวงอาทิตย์ · ดวงจันทร์ เป็นตัวอย่างหน้าไพ่

// ตัวเลือกสำรับแบบแกลเลอรี: หลังไพ่ + ตัวอย่างหน้าไพ่ 3 ใบ + ชื่อ + คำอธิบาย
function renderGallery() {
  const decks = availableDecks(deckMode());
  const box = $('deckGallery');
  box.hidden = !decks.length;
  const ids = decks.map((d) => d.id).join(',');
  if (box.dataset.ids !== ids) {
    box.dataset.ids = ids;
    box.innerHTML = decks.map((d) => `
      <button type="button" class="dg-item" role="radio" data-pick="${d.id}">
        <span class="dg-fan" aria-hidden="true">
          <span class="dg-card card-face back-${d.id}"></span>
          ${SAMPLE.map((c, i) => `<img class="dg-card dg-face" style="--k:${i}" src="${cardImageUrl(d.id, c)}" alt="" loading="lazy" decoding="async">`).join('')}
        </span>
        <span class="dg-name">${d.name}</span>
        <span class="dg-desc">${d.desc || ''}</span>
      </button>`).join('');
  }
  const current = state.deck && decks.some((d) => d.id === state.deck.id) ? state.deck.id : decks[0] && decks[0].id;
  box.querySelectorAll('button[data-pick]').forEach((b) => {
    const on = b.dataset.pick === current;
    b.setAttribute('aria-checked', String(on));
    b.setAttribute('tabindex', on ? '0' : '-1'); // roving tabindex: Tab เข้ามาที่สำรับที่เลือก แล้วใช้ลูกศรเลื่อน
  });
}
function pickDeck(id) {
  const deck = TAROT_DECKS.find((d) => d.id === id);
  if (!deck || state.locked) return;
  applyDeck(deck);
  saveDeck(deck.id);
  renderGallery();
}
$('deckGallery').addEventListener('click', (e) => {
  const b = e.target.closest('button[data-pick]');
  if (b) pickDeck(b.dataset.pick);
});
$('deckGallery').addEventListener('keydown', (e) => {
  const b = e.target.closest('button[data-pick]');
  const ids = [...$('deckGallery').querySelectorAll('button[data-pick]')].map((x) => x.dataset.pick);
  const next = b && nextDeckId(ids, b.dataset.pick, e.key);
  if (!next) return;
  e.preventDefault();
  pickDeck(next);
  $('deckGallery').querySelector(`button[data-pick="${next}"]`).focus();
});

const emojiFront = (card) => `<span class="num">${card.num}</span><span class="sym">${card.sym}</span><span class="name">${card.en.toUpperCase()}</span>`;

function cardEl({ card, reversed } = {}, extra = '') {
  const deck = state.deck;
  const art = card && deck;
  const el = document.createElement('div');
  el.className = `tcard ${reversed ? 'reversed' : ''} ${extra}`;
  el.innerHTML = `
    <div class="tcard-inner">
      <div class="face front${art ? ' has-art' : ''}">
        ${!card ? '' : art ? `<img class="art" src="${cardImageUrl(deck.id, card)}" alt="${card.en}" loading="lazy" decoding="async">${deck.label
          ? `<span class="lbl-num">${card.num}</span><span class="lbl-name">${card.th}</span>` : ''}` : emojiFront(card)}
      </div>
      <div class="face back${deck ? ` back-${deck.id}` : ''}"></div>
    </div>`;
  // ภาพโหลดไม่ได้ (ไฟล์หาย / ออฟไลน์) → กลับไปแสดงหน้าไพ่แบบเดิม ไม่ให้เห็นภาพแตก
  const img = el.querySelector('img.art');
  if (img) img.addEventListener('error', () => { const f = img.parentElement; f.classList.remove('has-art'); f.innerHTML = emojiFront(card); }, { once: true });
  return el;
}

function showStep(id, hint, keep = []) {
  ['stepSpread', 'stepQuestion', 'stepDeck', 'stepDraw', 'stepResult'].forEach((s) => ($(s).hidden = s !== id && !keep.includes(s)));
  if (hint) $('stepHint').textContent = hint;
  scrollTo({ top: 0, behavior: 'smooth' });
}
const say = (text) => { $('seerSay').textContent = text; $('seerSay').classList.remove('pop'); void $('seerSay').offsetWidth; $('seerSay').classList.add('pop'); };

function shuffled(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ---------- ขั้น 1: เลือกรูปแบบ ----------
SPREADS.forEach((sp) => {
  const b = document.createElement('button');
  b.className = 'spread';
  b.innerHTML = `<span class="ico">${sp.icon}</span><span class="nm">${sp.name}</span>
    <span class="ds">${sp.desc}</span><span class="cnt">${sp.positions.length} ใบ</span>`;
  b.addEventListener('click', (e) => {
    burst(e.clientX, e.clientY, 30, 160);
    goQuestion(sp);
  });
  $('spreads').appendChild(b);
});

// ---------- ขั้น 2: บอกแม่หมอก่อนว่าอยากถามเรื่องอะไร (ต้องกรอก) ----------
// ไพ่ประจำวัน 1 ใบ ไม่มีคำถาม ข้ามขั้นนี้ไป
const MIN_Q = 4;
const needsQuestion = (sp) => sp.id !== 'one';
const questionText = () => $('question').value.trim();
const validQuestion = () => questionText().length >= MIN_Q;
const Q_PLACEHOLDER = { // ตัวอย่างในช่องพิมพ์ ตามรูปแบบที่ล็อกเรื่องไว้ · นอกนั้นใช้ตัวอย่างภาพรวม
  'ภาพรวม': 'เช่น ปีนี้ดวงโดยรวมของฉันเป็นอย่างไร?', 'ความรัก': 'เช่น เขาคิดกับฉันอย่างไร เราจะกลับมาคบกันไหม?',
  'การงาน': 'เช่น งานใหม่ที่กำลังจะเริ่มจะเป็นอย่างไร?',
};
function updateQuestionUI() {
  const n = questionText().length;
  $('qHint').textContent = n === 0 ? 'ถามให้ชัด 1 เรื่อง แม่หมอจะอ่านไพ่ตอบเรื่องนี้ให้' : n < MIN_Q ? `พิมพ์เพิ่มอีกนิด (อย่างน้อย ${MIN_Q} ตัวอักษร)` : `${n}/120`;
  $('toDeckBtn').disabled = !validQuestion();
}
// เรื่องที่ถาม: ดวงความรัก/ดวงการงานล็อกตามรูปแบบ · แบบอื่นระบบเดาจากคำถามที่พิมพ์ (ไม่มีตัวเลือกให้กด) · ไม่เข้าเรื่องไหน = ภาพรวม
const currentTopic = () => state.spread?.topic || topicOf(questionText());
$('question').addEventListener('input', updateQuestionUI);

function goQuestion(sp) {
  if (sp) state.spread = sp;
  state.locked = false;
  if (!needsQuestion(state.spread)) { $('question').value = ''; goDeck(); return; }
  $('question').placeholder = Q_PLACEHOLDER[state.spread.topic || 'ภาพรวม'];
  updateQuestionUI();
  showStep('stepQuestion', `${state.spread.name} · บอกแม่หมอก่อนว่าอยากถามเรื่องอะไร`);
  setTimeout(() => $('question').focus({ preventScroll: true }), 50);
}
$('questionForm').addEventListener('submit', (e) => {
  e.preventDefault();
  if (validQuestion()) goDeck();
});

// ---------- ขั้น 3: เลือกสำรับ ----------
function goDeck() {
  state.locked = false;
  const q = needsQuestion(state.spread) ? questionText() : '';
  $('qRecap').hidden = !q;
  $('qRecapText').textContent = q ? `“${q}”` : '';
  renderGallery();
  showStep('stepDeck', `${state.spread.name} · เลือกสำรับไพ่ที่ถูกใจ`);
}
$('editQuestionBtn').addEventListener('click', () => goQuestion());
$('toTableBtn').addEventListener('click', (e) => {
  if (needsQuestion(state.spread) && !validQuestion()) { goQuestion(); return; } // กันข้ามขั้นตั้งคำถาม
  burst(e.clientX, e.clientY, 30, 160);
  startDraw(state.spread);
});
$('changeDeckBtn').addEventListener('click', () => goDeck());

// ---------- ขั้น 4: โต๊ะแม่หมอ ----------
function startDraw(sp) {
  state.spread = sp;
  state.drawn = [];
  state.order = [];

  $('slots').innerHTML = '';
  sp.positions.forEach((p) => {
    const s = document.createElement('div');
    s.className = 'slot';
    s.innerHTML = `<div class="slot-box">✦</div><span class="slot-label">${p}</span>`;
    $('slots').appendChild(s);
  });

  const deck = $('deck');
  deck.className = 'deck';
  deck.innerHTML = '';
  for (let i = 0; i < 7; i++) {
    const c = cardEl();
    c.style.setProperty('--i', i);
    deck.appendChild(c);
  }
  $('fan').innerHTML = '';
  $('fan').className = 'fan';
  $('fan').parentElement.style.height = '';
  $('shuffleBtn').hidden = false;
  $('shuffleBtn').disabled = false;
  $('changeDeckBtn').hidden = !availableDecks(deckMode()).length;
  state.locked = false;
  $('revealBtn').hidden = true;

  showStep('stepDraw', 'โต๊ะของแม่หมอ');
  const q = $('question').value.trim();
  say(q ? `แม่หมอรับคำถาม “${q}” ไว้แล้ว ตั้งจิตให้สงบ แล้วให้แม่หมอสับไพ่ได้เลย` : 'ยินดีต้อนรับสู่โต๊ะของแม่หมอ ตั้งจิตนึกถึงเรื่องที่อยากรู้ แล้วให้แม่หมอสับไพ่ได้เลย');
}

$('shuffleBtn').addEventListener('click', () => {
  $('shuffleBtn').disabled = true;
  $('changeDeckBtn').hidden = true;
  state.locked = true;
  say(`แม่หมอกำลังสับไพ่${state.deck ? ` ${state.deck.name}` : ''} ให้… ตั้งจิตไว้นะ`);
  const deck = $('deck');
  deck.classList.add('shuffling');
  setTimeout(() => {
    deck.classList.add('gone');
    $('shuffleBtn').hidden = true;
    state.order = shuffled(deckMode() === 'major' ? MAJOR_ARCANA : FULL_DECK).map((card) => ({ card, reversed: Math.random() < 0.3 }));
    dealFan();
    const n = state.spread.positions.length;
    say(`แม่หมอแผ่ไพ่ไว้บนโต๊ะแล้ว เลือกมา ${n} ใบตามที่ใจรู้สึกนะ`);
  }, 1400);
});

function dealFan() {
  const fan = $('fan');
  fan.innerHTML = '';
  const total = state.order.length;
  const w = Math.max(44, Math.min(72, fan.clientWidth * 0.11));
  const h = w * cardRatio();
  const radius = h * 7; // วงโค้งกว้าง ไพ่ไม่ห้อยหลุดผ้าปูโต๊ะ
  const avail = fan.clientWidth / 2 - w;
  const maxAng = Math.min(40, (Math.asin(Math.min(1, avail / (radius - h / 2))) * 180) / Math.PI);
  const drop = radius * (1 - Math.cos((maxAng * Math.PI) / 180));
  fan.style.setProperty('--lift', `${drop + 10}px`);
  fan.parentElement.style.height = `${h + drop + 50}px`;

  state.order.forEach((_, i) => {
    const c = cardEl({}, 'fan-card');
    const rot = -maxAng + (2 * maxAng * i) / (total - 1);
    c.style.setProperty('--w', `${w}px`);
    c.style.setProperty('--rot', `${rot}deg`);
    c.style.setProperty('--origin', `${radius}px`);
    c.style.setProperty('--delay', `${(i * 1.1) / total}s`);
    c.style.zIndex = i;
    c.tabIndex = 0;
    c.setAttribute('role', 'button');
    c.setAttribute('aria-label', `ไพ่ใบที่ ${i + 1}`);
    c.addEventListener('click', (e) => pick(i, c, e));
    c.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(i, c, e); } });
    fan.appendChild(c);
  });
}

function pick(i, el, e) {
  const need = state.spread.positions.length;
  if (state.drawn.length >= need || el.classList.contains('taken')) return;
  el.classList.add('taken');
  const r = el.getBoundingClientRect();
  burst(e.clientX || r.left + r.width / 2, e.clientY || r.top, 24, 140);

  const draw = state.order[i];
  state.drawn.push(draw);
  const idx = state.drawn.length - 1;
  const box = $('slots').children[idx].querySelector('.slot-box');
  box.textContent = '';
  box.classList.add('filled');
  box.appendChild(cardEl(draw)); // วางคว่ำไว้ก่อน เปิดตอนกด “เปิดไพ่”

  const left = need - state.drawn.length;
  if (left > 0) {
    say(`ใบนี้แม่หมอวางไว้ที่ “${state.spread.positions[idx]}” · เลือกอีก ${left} ใบ`);
  } else {
    $('fan').classList.add('done');
    setTimeout(() => ($('fan').parentElement.style.height = '0px'), 500);
    say(need > 1 ? 'ครบแล้ว แม่หมอจะเปิดไพ่ให้ทีละใบนะ' : 'ได้ไพ่ของคุณแล้ว แม่หมอจะเปิดให้ดูนะ');
    setTimeout(() => ($('revealBtn').hidden = false), 500);
  }
}

// ---------- ขั้น 4: แม่หมอเปิดไพ่บนโต๊ะทีละใบ แล้วอ่านคำทำนาย ----------
$('revealBtn').addEventListener('click', () => {
  $('revealBtn').hidden = true;
  const { spread, drawn } = state;
  const slots = [...$('slots').children];
  drawn.forEach((d, idx) => setTimeout(() => {
    const card = slots[idx].querySelector('.tcard');
    card.classList.add('flipped');
    const r = card.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + r.height / 2, 30, 180);
    say(`“${spread.positions[idx]}” · ${d.card.th}${d.reversed ? ' (กลับหัว)' : ''}`);
  }, idx * 1100));
  setTimeout(showReading, drawn.length * 1100 + 500);
});

// คำตอบของแม่หมอ (จุดเดียวรวมทุกอย่าง): ตอบคำถามของลูกค้าให้ชัดก่อน (ใช่/ไม่ใช่ · เพราะอะไร · ต่อไปเป็นอย่างไร · ควรทำอะไร · ช่วงเวลา)
// แล้วตามด้วยข้อสังเกตจากไพ่ทั้งชุด · ไพ่แต่ละใบอยู่ถัดลงไป
function renderAnswer(result) {
  const a = result.answer;
  const box = $('answerCard');
  const el = (tag, cls, text) => { const x = document.createElement(tag); if (cls) x.className = cls; if (text) x.textContent = text; return x; };
  box.className = `answer ${a.level}`;
  box.textContent = '';
  box.appendChild(el('small', 'a-label', 'คำตอบของแม่หมอ'));
  box.lastChild.id = 'answerHead';
  if (a.parts.length) { // ถามหลายข้อ → ตอบทีละข้อ
    const list = el('ul', 'a-parts');
    a.parts.forEach((p) => {
      const li = el('li');
      li.append(el('span', 'a-q', `“${p.q}”`), el('b', 'a-v', p.verdict));
      if (p.note) li.appendChild(el('small', 'a-n', p.note));
      list.appendChild(li);
    });
    box.appendChild(list);
  } else {
    box.appendChild(el('h2', 'a-v', a.verdict));
    if (a.note) box.appendChild(el('p', 'a-n', a.note));
  }
  const ul = el('ul', 'a-lines');
  a.lines.forEach((l) => {
    const li = el('li');
    li.append(el('b', '', l.label), el('span', '', l.text));
    ul.appendChild(li);
  });
  box.appendChild(ul);
  if (result.notes.length) {
    box.appendChild(el('small', 'a-label a-sub', 'ข้อสังเกตจากไพ่ทั้งชุด'));
    const dl = el('ul', 'a-notes');
    result.notes.forEach((n) => {
      const li = el('li');
      li.append(el('b', '', n.title), el('span', '', n.text));
      dl.appendChild(li);
    });
    box.appendChild(dl);
  }
  box.hidden = false;
}

function showReading() {
  const { spread, drawn } = state;
  const q = $('question').value.trim();
  const result = readTarot(spread, drawn, q, currentTopic());
  $('yourQ').hidden = !q;
  $('yourQ').textContent = q ? `“${q}”` : '';
  renderAnswer(result);

  const wrap = $('readings');
  wrap.innerHTML = '';
  drawn.forEach((d, idx) => {
    const item = document.createElement('article');
    item.className = 'reading';
    item.style.setProperty('--delay', `${idx * 0.25}s`);
    const card = cardEl(d);
    card.classList.add('flipped');
    item.innerHTML = `<span class="pos">${spread.positions[idx]}</span>`;
    item.appendChild(card);
    item.insertAdjacentHTML('beforeend', `
      <h3>${d.card.th}</h3>
      <span class="en">${d.card.en}</span>
      <span class="badge ${d.reversed ? 'rev' : 'up'}">${d.reversed ? 'ไพ่กลับหัว' : 'ไพ่ตั้ง'}</span>
      <span class="suit">${suitLabel(d.card)}</span>
      <span class="kw">${d.card.key}</span>
      <p>${result.cards[idx].text}</p>`);
    wrap.appendChild(item);
  });

  const revs = drawn.filter((d) => d.reversed).length;
  $('revNote').hidden = !revs;
  say(revs ? 'นี่คือคำทำนายของคุณ ไพ่ที่ออกกลับหัวเป็นส่วนหนึ่งของคำทำนาย แม่หมออธิบายไว้ด้านล่างนะ' : 'นี่คือคำทำนายของคุณ อ่านด้านล่างได้เลยนะ');
  $('changeDeckBtn').hidden = true;
  $('stepResult').hidden = false;
  $('stepHint').textContent = 'คำทำนายของคุณ';
  setTimeout(() => $('stepResult').scrollIntoView({ behavior: 'smooth', block: 'start' }), 300);

  // เปิดอยู่ในโทรศัพท์ของหน้าแรก → ส่งผลไปบันทึกใน “ประวัติการดูดวง” ของโปรไฟล์
  if (window.parent !== window) {
    window.parent.postMessage({ type: 'mohdoo-reading', entry: {
      kind: 'tarot', icon: '🃏', title: `ไพ่ทาโรต์ · ${spread.name}`, question: q, topic: currentTopic(), deck: state.deck ? state.deck.id : null,
      deckName: state.deck ? state.deck.name : '', ratio: cardRatio(),
      // ภาพไพ่จริงจากสำรับที่ลูกค้าเลือก → ใบผลดวงแสดงไพ่ใบเดียวกับที่เปิดได้
      cards: drawn.map((d, i) => ({ pos: spread.positions[i], th: d.card.th, en: d.card.en, sym: d.card.sym, rev: d.reversed, text: result.cards[i].text,
        img: state.deck ? cardImageUrl(state.deck.id, d.card) : null })),
      summary: result.summary.map((s) => `${s.title}: ${s.text}`).join(' '),
      answer: { level: result.answer.level, score: result.answer.score, headline: result.answer.headline, short: result.answer.short, lines: result.answer.lines },
    } }, location.origin);
    $('slipBtn').hidden = false;
  }
}

function suitLabel(card) {
  if (card.suit === 'Major') return 'ไพ่ชุดใหญ่ · MAJOR ARCANA';
  const s = MINOR_SUITS.find((x) => x.en === card.suit);
  return `ชุด${s.th} · ธาตุ${s.element}`;
}

$('againBtn').addEventListener('click', () => {
  // ในโทรศัพท์: ดูอีกครั้ง = สั่งซื้อใหม่ (ชำระเงินก่อน)
  if (window.parent !== window) {
    const sp = params.get('spread');
    window.parent.postMessage({ type: 'mohdoo-checkout', href: `tarot.html${sp ? `?spread=${sp}` : ''}` }, location.origin);
    return;
  }
  $('question').value = '';
  if (preset) goQuestion(preset);
  else showStep('stepSpread', 'เลือกรูปแบบการเปิดไพ่');
});

// สำรับเริ่มต้น · เปลี่ยนโหมด 78/22 ใบแล้วสำรับเดิมไม่พร้อม → เลือกใหม่
applyDeck(chooseDeck(deckMode()));
document.querySelectorAll('input[name="deck"]').forEach((r) => r.addEventListener('change', () => {
  applyDeck(chooseDeck(deckMode())); // สำรับที่ลูกค้าเคยเลือก (ถ้าพร้อมในโหมดนี้) กลับมาเมื่อสลับโหมด
  renderGallery();
}));

if (preset) goQuestion(preset);
else showStep('stepSpread');

// ใบผลดวง (เปิดในหน้าแรก)
$('slipBtn').addEventListener('click', () => window.parent.postMessage({ type: 'mohdoo-slip', kind: 'tarot' }, location.origin));
