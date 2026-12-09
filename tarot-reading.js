// ===== อ่านไพ่ตามหลักทาโรต์ (ตำแหน่งไพ่ · ไพ่ตั้ง/กลับหัว · ชุดใหญ่ · ธาตุ · เลข · ไพ่บุคคล · ไพ่แก่นเรื่อง) =====
// ข้อมูลอย่างเดียว ไม่แตะหน้าเว็บ · ต้องโหลดหลัง tarot-data.js · ทดสอบใน tests/tarot-reading.test.mjs
// readTarot(spread, drawn, question) → { cards: [{ pos, lead, text }], summary: [{ title, text }], tone }
//   drawn = [{ card, reversed }] เรียงตามตำแหน่งใน spread.positions

// ธาตุของไพ่ชุดเล็กตามชุด · ไพ่ชุดใหญ่ตามระบบ Golden Dawn (ราศี/ดาวเคราะห์ → ธาตุ)
const SUIT_ELEMENT = { Wands: 'ไฟ', Cups: 'น้ำ', Swords: 'ลม', Pentacles: 'ดิน' };
const MAJOR_ELEMENT = ['ลม', 'ลม', 'น้ำ', 'ดิน', 'ไฟ', 'ดิน', 'ลม', 'น้ำ', 'ไฟ', 'ดิน', 'ไฟ',
  'ลม', 'น้ำ', 'น้ำ', 'ไฟ', 'ดิน', 'ไฟ', 'ลม', 'น้ำ', 'ไฟ', 'ไฟ', 'ดิน'];
const elementOf = (card) => (card.suit === 'Major' ? MAJOR_ELEMENT[MAJOR_ARCANA.indexOf(card)] : SUIT_ELEMENT[card.suit]);

// ความสัมพันธ์ของธาตุ (Elemental Dignities): ไฟ–ลม และ น้ำ–ดิน ส่งเสริมกัน · ไฟ–น้ำ และ ลม–ดิน ขัดกัน · ที่เหลือเป็นกลาง
const FRIEND = { 'ไฟ': 'ลม', 'ลม': 'ไฟ', 'น้ำ': 'ดิน', 'ดิน': 'น้ำ' };
const ENEMY = { 'ไฟ': 'น้ำ', 'น้ำ': 'ไฟ', 'ลม': 'ดิน', 'ดิน': 'ลม' };
function dignity(a, b) {
  if (a === b) return 'same';
  if (FRIEND[a] === b) return 'friend';
  if (ENEMY[a] === b) return 'enemy';
  return 'neutral';
}

// ค่าตัวเลขของไพ่: ชุดใหญ่ = เลขไพ่ 0–21 · ชุดเล็ก เอซ–10 = 1–10 · ไพ่บุคคลไม่มีเลข (null)
function cardNumber(card) {
  if (card.suit === 'Major') return MAJOR_ARCANA.indexOf(card);
  const i = RANKS.findIndex((r) => r.num === card.num);
  return i < 10 ? i + 1 : null;
}
const courtOf = (card) => (card.suit === 'Major' ? null : RANKS.find((r) => r.num === card.num && r.court) || null);

// ไพ่แก่นของเรื่อง (Quintessence): รวมเลขไพ่ทุกใบ ลดหลักจนไม่เกิน 21 แล้วเทียบกับไพ่ชุดใหญ่ (22 → 0 The Fool)
function quintessence(drawn) {
  const nums = drawn.map((d) => cardNumber(d.card)).filter((n) => n != null);
  if (!nums.length) return null;
  let n = nums.reduce((a, b) => a + b, 0);
  while (n > 22) n = String(n).split('').reduce((a, b) => a + Number(b), 0);
  return MAJOR_ARCANA[n === 22 ? 0 : n];
}

const NUMBER_MEANING = {
  1: 'การเริ่มต้นใหม่และโอกาสที่เพิ่งเปิด', 2: 'การตัดสินใจเลือกและความร่วมมือของสองฝ่าย', 3: 'การเติบโตและผลงานที่เริ่มงอกงาม',
  4: 'ความมั่นคงและการวางรากฐาน', 5: 'ความเปลี่ยนแปลงและแรงเสียดทานที่ต้องผ่าน', 6: 'การปรับสมดุลและการเยียวยา',
  7: 'การทบทวนและบททดสอบของใจ', 8: 'การเคลื่อนไหวและพลังที่กำลังเร่งขึ้น', 9: 'ช่วงใกล้สำเร็จ ต้องอดทนอีกนิด', 10: 'การจบวงจรหนึ่งเพื่อเริ่มวงจรใหม่',
};
const COURT_MEANING = {
  Page: 'คนอายุน้อยกว่า ข่าวสาร หรือมุมที่ยังต้องเรียนรู้', Knight: 'คนที่กำลังลงมือ เคลื่อนไหวเร็ว หรือการเดินทาง',
  Queen: 'ผู้หญิงหรือคนที่คอยดูแล ใช้ความเข้าใจนำ', King: 'ผู้ใหญ่ ผู้นำ หรือคนที่มีอำนาจตัดสินใจ',
};
const ELEMENT_ADVICE = {
  'ไฟ': 'ลงมือตอนที่ใจยังร้อน อย่ารอให้ทุกอย่างพร้อมร้อยเปอร์เซ็นต์',
  'น้ำ': 'ฟังเสียงหัวใจตัวเองให้มาก และเปิดใจคุยกับคนที่เกี่ยวข้องอย่างอ่อนโยน',
  'ลม': 'คิดให้ชัด หาข้อมูลให้ครบ แล้วสื่อสารตรงไปตรงมา',
  'ดิน': 'ค่อยเป็นค่อยไป วางแผนให้รอบคอบโดยเฉพาะเรื่องเงินและเวลา',
};

// มุมมองของแต่ละตำแหน่ง: คำนำก่อนความหมายไพ่ (ไพ่ตั้ง / ไพ่กลับหัว)
const POSITION_LENS = {
  'คำตอบของจักรวาล': ['คำตอบที่จักรวาลส่งมาให้คุณคือ', 'จักรวาลส่งคำเตือนมาให้คุณ'],
  'สถานการณ์ตอนนี้': ['ตอนนี้เรื่องของคุณอยู่ในพลังที่ดี', 'ตอนนี้มีบางอย่างติดขัดอยู่'],
  'สิ่งที่กำลังจะเกิด': ['สิ่งที่กำลังเข้ามาในช่วงถัดไปเป็นพลังบวก', 'ช่วงถัดไปมีเรื่องที่ต้องระวัง'],
  'ผลลัพธ์': ['ถ้าทุกอย่างดำเนินไปแบบนี้ ผลลัพธ์มีแนวโน้มดี', 'ถ้ายังเป็นแบบเดิม ผลลัพธ์อาจยังไม่เป็นอย่างที่หวัง'],
  'ตัวคุณ': ['ในเรื่องนี้ ตัวคุณกำลังอยู่ในพลังที่ดี', 'ในเรื่องนี้ ตัวคุณเองมีบางอย่างที่ต้องดูแล'],
  'คนที่คุณคิดถึง': ['ฝั่งคนที่คุณคิดถึง เขามีพลังที่ดีต่อเรื่องนี้', 'ฝั่งคนที่คุณคิดถึง เขากำลังมีเรื่องค้างในใจ'],
  'อนาคตของความสัมพันธ์': ['อนาคตของความสัมพันธ์นี้มีแนวโน้มสดใส', 'อนาคตของความสัมพันธ์นี้ยังต้องอาศัยการปรับตัว'],
  'สถานการณ์งานตอนนี้': ['เรื่องงานของคุณตอนนี้อยู่ในพลังที่ดี', 'เรื่องงานของคุณตอนนี้มีบางอย่างติดขัด'],
  'อุปสรรคและโอกาส': ['ในเรื่องอุปสรรคและโอกาส ไพ่ชี้ว่ามีโอกาสดี ๆ รออยู่', 'ในเรื่องอุปสรรคและโอกาส ไพ่เตือนให้ระวังบางเรื่อง'],
  'แนวทางข้างหน้า': ['แนวทางข้างหน้าของเรื่องงานเป็นไปในทางที่ดี', 'แนวทางข้างหน้าของเรื่องงานต้องปรับตัวสักหน่อย'],
};

function cardReading(pos, d, isLast, total) {
  const lens = POSITION_LENS[pos] || ['ไพ่ใบนี้บอกว่า', 'ไพ่ใบนี้เตือนว่า'];
  const lead = lens[d.reversed ? 1 : 0];
  let text = `${lead} ${d.reversed ? d.card.rev : d.card.up}`;
  if (d.card.suit === 'Major') text += isLast && total > 1 ? ' ไพ่ชุดใหญ่ในตำแหน่งสุดท้ายบอกว่าผลของเรื่องนี้มีน้ำหนักและส่งผลต่อชีวิตคุณจริงจัง' : ' ไพ่ชุดใหญ่ใบนี้บอกว่าเป็นจังหวะสำคัญ ไม่ใช่เรื่องเล็ก';
  const court = courtOf(d.card);
  if (court) text += ` ไพ่บุคคลใบนี้อาจหมายถึง${COURT_MEANING[court.en]}`;
  return { pos, lead, text };
}

// เรื่องที่ถาม: เดาจากคำถามที่พิมพ์ (ลูกค้าเลือกเองได้บนหน้าไพ่) · ไม่เข้าเรื่องไหน = ภาพรวม
const TAROT_TOPICS = ['ภาพรวม', 'ความรัก', 'การงาน', 'การเงิน', 'สุขภาพ'];
const TOPIC_WORDS = [
  ['ความรัก', /รัก|แฟน|คู่|โสด|แต่งงาน|คนคุย|ความสัมพันธ์|คิดถึง|เขา(?:จะ|คิด|รู้สึก|ชอบ)|ชอบ(?:เรา|ฉัน)|คืนดี|เลิก/],
  ['การงาน', /งาน|อาชีพ|เลื่อน(?:ขั้น|ตำแหน่ง)|สัมภาษณ์|ธุรกิจ|ลาออก|เจ้านาย|หัวหน้า|ออฟฟิศ|บริษัท|ร้าน|สอบ|เรียน/],
  ['การเงิน', /เงิน|หนี้|ลงทุน|รวย|โชคลาภ|หวย|ลอตเตอรี่|รายได้|ขายของ|ค้าขาย|กู้|ผ่อน/],
  ['สุขภาพ', /สุขภาพ|ป่วย|โรค|ผ่าตัด|หาย(?:ป่วย|ดี)|ร่างกาย|นอนไม่หลับ|ลดน้ำหนัก/],
];
function topicOf(question = '') {
  const hit = TOPIC_WORDS.find(([, re]) => re.test(String(question)));
  return hit ? hit[0] : 'ภาพรวม';
}

// ===== คำตอบที่ชัดเจนต่อคำถามของลูกค้า: ใช่/ไม่ใช่ · แล้วต่อไปเป็นอย่างไร · ช่วงเวลา =====
// ทิศทางของไพ่ตั้งตามหลักตอบ "ใช่/ไม่ใช่" ของทาโรต์: +2 ใช่ชัด · +1 ค่อนข้างใช่ · 0 กลาง/ต้องรอ · -1 ค่อนข้างไม่ · -2 ไม่ชัด
// ไพ่กลับหัว = ทิศตรงข้ามแบบอ่อนลง · ไพ่ผลลัพธ์ (ใบสุดท้าย) มีน้ำหนักมากที่สุด · ต้องตัดสินให้ได้คำตอบเสมอ ไม่ตอบก้ำกึ่ง
const MAJOR_SCORE = [1, 2, 0, 2, 1, 1, 2, 2, 2, 0, 1, 1, -1, -1, 1, -2, -2, 2, -1, 2, 1, 2];
const MINOR_SCORE = { // เอซ · 2–10 · เพจ · อัศวิน · ราชินี · ราชา
  Wands: [2, 1, 1, 2, -1, 2, 0, 1, 0, -1, 1, 1, 1, 1],
  Cups: [2, 2, 2, -1, -2, 1, -1, -1, 2, 2, 1, 1, 1, 1],
  Swords: [1, -1, -2, 0, -2, 1, -1, -1, -2, -2, 0, 0, 0, 0],
  Pentacles: [2, 0, 1, -1, -2, 1, 0, 1, 2, 2, 1, 0, 1, 2],
};
const cardUpScore = (card) => (card.suit === 'Major' ? MAJOR_SCORE[MAJOR_ARCANA.indexOf(card)] : MINOR_SCORE[card.suit][RANKS.findIndex((r) => r.num === card.num)]);
const valenceOf = (d) => { const u = cardUpScore(d.card); return d.reversed ? (u === 0 ? -0.3 : -0.5 * u) : u; };
function spreadWeights(spread, n) {
  if (n === 1) return [1];
  if (spread && spread.id === 'love') return [0.7, 1.1, 1.5].slice(0, n);
  const w = Array(n).fill(1);
  w[0] = 0.8;
  w[n - 1] = 1.6; // ไพ่ผลลัพธ์
  return w;
}
function verdictOf(spread, drawn) {
  const w = spreadWeights(spread, drawn.length);
  const v = drawn.map(valenceOf);
  const S = v.reduce((a, x, i) => a + x * w[i], 0) / w.reduce((a, b) => a + b, 0);
  let level = S >= 0.9 ? 'yes' : S >= 0.25 ? 'yesIf' : S > -0.25 ? null : S > -0.9 ? 'noNow' : 'no';
  if (!level) { // กลาง ๆ → ตัดสินจากไพ่ผลลัพธ์ แล้วตามด้วยจำนวนไพ่ตั้ง
    const last = v[v.length - 1];
    level = last > 0 ? 'yesIf' : last < 0 ? 'noNow' : drawn.filter((d) => !d.reversed).length * 2 >= drawn.length ? 'yesIf' : 'noNow';
  }
  return { S, v, w, level };
}
const YESNO_RE = /ไหม|มั้ย|มั๊ย|หรือ(?:เปล่า|ไม่)|รึ(?:เปล่า)|ป่าว/; // คำลงท้ายของคำถามแบบ ใช่/ไม่ใช่
const WHEN_RE = /เมื่อ(?:ไหร่|ไร|ใด)|ตอนไหน|ช่วง(?:ไหน)|กี่(?:เดือน|ปี|วัน)/; // คำถามเรื่องเวลา
const WHY_RE = /ทำไม|เพราะ(?:อะไร)/;
const questionKind = (q) => (WHEN_RE.test(q) ? 'when' : WHY_RE.test(q) ? 'why' : YESNO_RE.test(q) ? 'yesno' : 'how');
const ANSWER_WORDS = [ // [รูปแบบในคำถาม, คำตอบฝั่งใช่, คำตอบฝั่งไม่]
  [/ควร/, 'ควร', 'ไม่ควร'], [/โอกาส/, 'มีโอกาส', 'โอกาสน้อย'], [/อยู่(?:ยาว)|ยั่ง(?:ยืน)/, 'อยู่ยาว', 'อยู่ไม่ยาว'], [/ได้/, 'ได้', 'ไม่ได้'], [/ดีไหม|ดีมั้ย|ดีหรือ/, 'ควร', 'ไม่ควร'], [/สำเร็จ/, 'สำเร็จ', 'ไม่สำเร็จ'],
  [/ผ่าน/, 'ผ่าน', 'ไม่ผ่าน'], [/กลับมา|คืนดี/, 'กลับมา', 'ไม่กลับมา'], [/ใช่/, 'ใช่', 'ไม่ใช่'], [/ดี/, 'ดี', 'ไม่ดี'],
];
// แยกคำถามที่ถามหลายข้อในประโยคเดียว เช่น “จะอยู่ยาวไหม มีโอกาสแต่งงานไหม” → 2 ข้อ (ตัดหลังคำลงท้ายแบบ ใช่/ไม่ใช่)
const splitQuestions = (q) => String(q || '').replace(/\s+/g, ' ').trim().split(/(?<=ไหม|มั้ย|มั๊ย|หรือ(?:เปล่า|ไม่)|รึ(?:เปล่า)|ป่าว|\?)\s+/).map((x) => x.trim()).filter((x) => x.length >= 3);
const answerWords = (q) => { const m = ANSWER_WORDS.find(([re]) => re.test(q)); return m ? [m[1], m[2]] : ['ใช่', 'ไม่ใช่']; };
const SENSITIVE_RE = /ป่วย|โรค|มะเร็ง|ตาย|เสีย(?:ชีวิต)|ผ่าตัด|ตั้ง(?:ครรภ์)|ท้อง|แท้ง|รักษา/; // เรื่องสุขภาพ/ชีวิต: ไม่ฟันธง
const SUIT_TIME = { Wands: 'ราว 1–4 สัปดาห์', Swords: 'ภายในไม่กี่วันถึง 2 สัปดาห์', Cups: 'ราว 1–3 เดือน', Pentacles: 'ราว 3–12 เดือน', Major: 'ราว 3–6 เดือน หรือเมื่อเรื่องสำคัญคลี่คลาย' };
const keysOf = (card, n = 2) => card.key.split(' · ').slice(0, n).join(' · ');
const nameOf = (d) => `“${d.card.th}”${d.reversed ? ' (กลับหัว)' : ''}`;
const timingOf = (d) => `${SUIT_TIME[d.card.suit] || SUIT_TIME.Major}${d.reversed ? ' (อาจช้ากว่านี้เล็กน้อย)' : ''}`;

// answerTarot → { level: yes|yesIf|noNow|no, score 5–2, kind, headline, verdict, note, parts: [{ q, verdict, note }] (ถามหลายข้อ), lines: [{ label, text }], short, sensitive }
function answerTarot(spread, drawn, question = '', topic = 'ภาพรวม') {
  const q = String(question || '');
  const n = drawn.length;
  const { level, v, w } = verdictOf(spread, drawn);
  const kind = q ? questionKind(q) : 'how';
  const out = drawn[n - 1];
  const weakIdx = v.indexOf(Math.min(...v));
  const weak = drawn[weakIdx];
  const strong = drawn[v.reduce((b, x, i) => (Math.abs(x * w[i]) > Math.abs(v[b] * w[b]) ? i : b), 0)];
  const [yes, no] = answerWords(q);
  const sensitive = SENSITIVE_RE.test(q) || topic === 'สุขภาพ';
  const timing = timingOf(out);
  const hasWeak = v[weakIdx] < 0;
  const cond = hasWeak ? `ต้องระวังเรื่อง ${keysOf(weak.card)}` : 'อย่าชะล่าใจ ทำต่อเนื่อง';
  const why = `ไพ่ ${nameOf(hasWeak ? weak : out)} ชี้ถึง ${keysOf((hasWeak ? weak : out).card)}`;
  let headline;
  if (sensitive) {
    headline = { yes: 'ไพ่ชี้แนวโน้มที่ดีมาก', yesIf: 'ไพ่ชี้แนวโน้มค่อนข้างดี แต่ยังต้องดูแลตัวเองอย่างต่อเนื่อง', noNow: 'ไพ่ชี้ว่าช่วงนี้ยังติดขัด ควรให้ความสำคัญกับการดูแลตัวเอง', no: 'ไพ่ชี้ว่าช่วงนี้ยังไม่เอื้อ ควรพักและดูแลตัวเองให้มาก' }[level];
  } else if (kind === 'yesno') {
    headline = {
      yes: `ตอบว่า “${yes}” · ไพ่ส่วนใหญ่ชี้ไปทางเดียวกันชัดเจน`, yesIf: `ตอบว่า “${yes}” แต่มีเงื่อนไข · ${cond}`,
      noNow: `ตอบว่า “ตอนนี้ยัง${no}” · ${why}`, no: `ตอบว่า “${no}” ตามที่ถาม · ${why}`,
    }[level];
  } else if (kind === 'when') {
    headline = {
      yes: `เรื่องนี้มีแนวโน้มเกิดขึ้น ${timing}`, yesIf: `เรื่องนี้เกิดขึ้นได้ ${timing} ถ้าปรับตามคำแนะนำ`,
      noNow: `ยังไม่ใช่ช่วงนี้ · ให้รอไปอีก ${timing} แล้วค่อยดูใหม่`, no: `ยังไม่มีสัญญาณในระยะใกล้ · ลองถามใหม่อีก ${timing}`,
    }[level];
  } else if (kind === 'why') {
    headline = `สาเหตุหลักมาจากไพ่ ${nameOf(strong)} ที่ชี้ถึง ${keysOf(strong.card)}`;
  } else {
    headline = {
      yes: 'ภาพรวมของเรื่องนี้ไปในทางดีชัดเจน', yesIf: `ภาพรวมค่อนข้างดี แต่ยังมีจุดที่ต้องระวัง · ${cond}`,
      noNow: `ตอนนี้ยังติดขัด ยังไม่เป็นไปตามที่หวัง · ${why}`, no: `ตอนนี้ยังไม่เอื้อ ควรชะลอและตั้งหลักก่อน · ${why}`,
    }[level];
  }
  // คำตอบสั้นของคำถามข้อหนึ่ง: verdict (คำตอบ) + note (เหตุผลสั้น ๆ)
  const describe = (qq) => {
    const k = qq ? questionKind(qq) : 'how';
    const [yw, nw] = answerWords(qq);
    if (sensitive) {
      return { verdict: { yes: 'แนวโน้มที่ดีมาก', yesIf: 'แนวโน้มค่อนข้างดี แต่ต้องดูแลตัวเองอย่างต่อเนื่อง', noNow: 'ช่วงนี้ยังติดขัด ควรให้ความสำคัญกับการดูแลตัวเอง', no: 'ช่วงนี้ยังไม่เอื้อ ควรพักและดูแลตัวเองให้มาก' }[level], note: '' };
    }
    if (k === 'yesno') {
      return { verdict: { yes: yw, yesIf: `${yw} แต่มีเงื่อนไข`, noNow: `ตอนนี้ยัง${nw}`, no: nw }[level], note: { yes: 'ไพ่ส่วนใหญ่ชี้ไปทางเดียวกันชัดเจน', yesIf: cond, noNow: why, no: why }[level] };
    }
    if (k === 'when') {
      return { verdict: { yes: `มีแนวโน้มเกิดขึ้น ${timing}`, yesIf: `เกิดขึ้นได้ ${timing} ถ้าปรับตามคำแนะนำ`, noNow: `ยังไม่ใช่ช่วงนี้ ให้รอไปอีก ${timing}`, no: `ยังไม่มีสัญญาณในระยะใกล้ ลองถามใหม่อีก ${timing}` }[level], note: '' };
    }
    if (k === 'why') return { verdict: `สาเหตุหลักมาจากไพ่ ${nameOf(strong)}`, note: `ชี้ถึง ${keysOf(strong.card)}` };
    return { verdict: { yes: 'ภาพรวมไปในทางดีชัดเจน', yesIf: 'ภาพรวมค่อนข้างดี แต่ยังมีจุดที่ต้องระวัง', noNow: 'ตอนนี้ยังติดขัด ยังไม่เป็นไปตามที่หวัง', no: 'ตอนนี้ยังไม่เอื้อ ควรชะลอและตั้งหลักก่อน' }[level], note: { yes: '', yesIf: cond, noNow: why, no: why }[level] };
  };
  const subs = sensitive ? [] : splitQuestions(q);
  const parts = subs.length > 1 ? subs.map((sq) => ({ q: sq, ...describe(sq) })) : [];
  const main = describe(q);
  const weakText = hasWeak ? (weak.reversed ? weak.card.rev : weak.card.up) : '';
  const doText = {
    yes: 'ลงมือต่อเนื่องตามที่ตั้งใจ ไพ่เปิดทางให้แล้ว',
    yesIf: hasWeak ? `ทำต่อได้ แต่แก้จุดอ่อนก่อน: ${weakText}` : 'ทำต่อได้ และอย่าชะล่าใจ',
    noNow: hasWeak ? `ยังไม่ต้องฝืน ตั้งหลักแล้วปรับก่อน: ${weakText}` : 'ยังไม่ต้องฝืน ตั้งหลักแล้วค่อยถามใหม่',
    no: 'อย่าเพิ่งยึดติดกับทางนี้ ใช้เวลาไปกับทางเลือกอื่น หรือรอให้สถานการณ์เปลี่ยนแล้วค่อยถามใหม่',
  }[level];
  const lines = [{ label: 'เพราะ', text: `ไพ่${n > 1 ? 'ผลลัพธ์' : ''} ${nameOf(out)} บอกว่า ${out.reversed ? out.card.rev : out.card.up}` }];
  if (n > 2) lines.push({ label: spread.positions[1], text: `ไพ่ ${nameOf(drawn[1])} ชี้ถึง ${keysOf(drawn[1].card)}` });
  lines.push({ label: 'สิ่งที่ควรทำ', text: doText });
  if (sensitive) lines.push({ label: 'ข้อควรทราบ', text: 'ไพ่ให้แนวโน้มและกำลังใจ ไม่ใช่การวินิจฉัยโรค หากกังวลหรือมีอาการ ควรปรึกษาแพทย์' });
  else if (kind !== 'when') lines.push({ label: level === 'yes' || level === 'yesIf' ? 'ช่วงเวลาโดยประมาณ' : 'ลองถามใหม่อีก', text: `${timing} (ตามตำรา ไม่ใช่วันที่แน่นอน)` });
  if (parts.length) headline = parts.map((x) => `“${x.q}” ${x.verdict}`).join(' · '); // ถามหลายข้อ: ตอบทีละข้อ
  return { level, score: { yes: 5, yesIf: 4, noNow: 3, no: 2 }[level], kind, headline, verdict: main.verdict, note: main.note, parts, lines, short: `${headline} · ${doText}`, sensitive };
}

function readTarot(spread, drawn, question = '', topic = 'ภาพรวม') {
  const n = drawn.length;
  const cards = drawn.map((d, i) => cardReading(spread.positions[i], d, i === n - 1, n));
  const summary = [];

  // 1) ภาพรวมพลังงาน: ใช้ระดับเดียวกับคำตอบ (ไม่ให้ข้อความขัดกัน)
  const answer = answerTarot(spread, drawn, question, topic);
  const tone = {
    yes: 'พลังงานของไพ่โดยรวมสดใสมาก จักรวาลกำลังสนับสนุนเส้นทางที่คุณเลือก เดินหน้าอย่างมั่นใจได้เลย',
    yesIf: 'พลังงานโดยรวมค่อนข้างดี แต่มีบางจุดที่ต้องใส่ใจ ใช้ไพ่กลับหัวเป็นคำเตือนเพื่อปรับตัว',
    noNow: 'ไพ่กำลังชวนให้ทบทวน ยังมีอุปสรรคบางอย่าง แต่ไพ่ตั้งที่ปรากฏคือแสงนำทางของคุณ',
    no: 'ช่วงนี้ไพ่ขอให้ช้าลงและฟังใจตัวเอง สิ่งที่ติดขัดเป็นเพียงช่วงหนึ่ง ทุกอย่างจะคลี่คลายเมื่อถึงเวลา',
  }[answer.level];
  const about = question ? `สำหรับคำถาม “${question}” ` : topic && topic !== 'ภาพรวม' ? `สำหรับเรื่อง${topic} ` : '';
  summary.push({ title: 'ภาพรวมพลังงาน', text: about + tone });

  // 2) น้ำหนักของเรื่อง: จำนวนไพ่ชุดใหญ่ · ธาตุที่เด่น
  const majors = drawn.filter((d) => d.card.suit === 'Major').length;
  if (n > 1 && majors === n) summary.push({ title: 'น้ำหนักของเรื่อง', text: 'ไพ่ทุกใบเป็นไพ่ชุดใหญ่ เรื่องนี้เป็นบทเรียนสำคัญหรือจุดเปลี่ยนของชีวิต ไม่ได้อยู่ในมือคุณทั้งหมด ให้ปล่อยให้จังหวะชีวิตพาไปบ้าง' });
  else if (n > 1 && majors >= 2) summary.push({ title: 'น้ำหนักของเรื่อง', text: 'มีไพ่ชุดใหญ่หลายใบ เรื่องนี้มีน้ำหนักมากกว่าเรื่องในชีวิตประจำวันทั่วไป' });
  const minors = drawn.filter((d) => d.card.suit !== 'Major');
  const counts = {};
  minors.forEach((d) => (counts[d.card.suit] = (counts[d.card.suit] || 0) + 1));
  const [topSuit, topN] = Object.entries(counts).sort((a, b) => b[1] - a[1])[0] || [];
  if (topSuit && (n === 1 || topN >= 2)) {
    const s = MINOR_SUITS.find((x) => x.en === topSuit);
    summary.push({ title: 'ธาตุที่โดดเด่น', text: `พลังของชุด${s.th} (ธาตุ${s.element}) เด่นที่สุด เรื่องนี้เกี่ยวข้องกับ${s.theme}` });
  }

  // 3) การไหลของธาตุระหว่างไพ่ที่อยู่ติดกัน
  if (n > 1) {
    const els = drawn.map((d) => elementOf(d.card));
    const pairs = els.slice(1).map((e, i) => dignity(els[i], e));
    const friend = pairs.filter((p) => p === 'friend' || p === 'same').length;
    const enemy = pairs.filter((p) => p === 'enemy').length;
    const flow = els.map((e) => `ธาตุ${e}`).join(' → ');
    summary.push({ title: 'การไหลของธาตุ', text: `${flow} · ${enemy && !friend ? 'ธาตุของไพ่ขัดกัน เรื่องนี้มีแรงต้านจากหลายทาง ต้องประนีประนอมและใจเย็น'
      : enemy ? 'มีทั้งธาตุที่ส่งเสริมและขัดกัน จะมีช่วงสะดุดบ้าง แต่ผ่านไปได้ถ้าไม่ฝืน'
      : friend ? 'ธาตุของไพ่ส่งเสริมกัน เรื่องราวมีแนวโน้มไหลลื่นไปในทางเดียวกัน'
      : 'ธาตุของไพ่ไม่ได้ขัดกัน เรื่องจะเป็นไปตามที่คุณลงมือทำ'}` });
  }

  // 4) เลขซ้ำ · ไพ่บุคคลหลายใบ
  const pipCount = {};
  minors.forEach((d) => { const v = cardNumber(d.card); if (v) pipCount[v] = (pipCount[v] || 0) + 1; });
  const repeat = Object.entries(pipCount).filter(([, c]) => c >= 2).map(([v]) => Number(v));
  if (repeat.length) summary.push({ title: 'เลขที่ซ้ำกัน', text: repeat.map((v) => `เลข ${v} ออกซ้ำ หมายถึง${NUMBER_MEANING[v]}`).join(' · ') });
  const courts = drawn.filter((d) => courtOf(d.card)).length;
  if (courts >= 2) summary.push({ title: 'คนที่เกี่ยวข้อง', text: 'มีไพ่บุคคลหลายใบ เรื่องนี้มีคนอื่นเข้ามาเกี่ยวข้องหลายคน ความเห็นของคนรอบตัวมีผลต่อผลลัพธ์' });

  // 5) ไพ่แก่นของเรื่อง (เฉพาะ 2 ใบขึ้นไป)
  const q = n > 1 ? quintessence(drawn) : null;
  if (q) summary.push({ title: 'ไพ่แก่นของเรื่อง', text: `รวมเลขไพ่ทุกใบได้ไพ่ “${q.th}” (${q.en}) แก่นของเรื่องนี้คือ ${q.key}` });

  // 6) คำแนะนำจากแม่หมอ: ตามไพ่ใบสุดท้าย + ธาตุที่มีมากที่สุด
  const elCount = {};
  drawn.forEach((d) => { const e = elementOf(d.card); elCount[e] = (elCount[e] || 0) + 1; });
  const topEl = Object.entries(elCount).sort((a, b) => b[1] - a[1])[0][0];
  const last = drawn[n - 1];
  summary.push({ title: 'คำแนะนำจากแม่หมอ', text: `${last.reversed ? `ไพ่ใบสุดท้ายกลับหัว ยังมีเวลาปรับเปลี่ยน อย่าเพิ่งยอมแพ้` : `ไพ่ใบสุดท้ายเป็นไพ่ตั้ง ทางข้างหน้าเปิดรอคุณอยู่`} · ${ELEMENT_ADVICE[topEl]}` });

  // ข้อสังเกตจากไพ่ที่แสดงใต้คำตอบ (ตัดข้อที่ซ้ำกับคำตอบออก: ภาพรวมพลังงาน และคำแนะนำ)
  const notes = summary.filter((x) => x.title !== 'ภาพรวมพลังงาน' && x.title !== 'คำแนะนำจากแม่หมอ');
  return { cards, summary, notes, tone, answer };
}
