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

function readTarot(spread, drawn, question = '', topic = 'ภาพรวม') {
  const n = drawn.length;
  const cards = drawn.map((d, i) => cardReading(spread.positions[i], d, i === n - 1, n));
  const summary = [];

  // 1) ภาพรวมพลังงาน: สัดส่วนไพ่ตั้ง/กลับหัว
  const ratio = drawn.filter((d) => !d.reversed).length / n;
  const tone = ratio === 1 ? 'พลังงานของไพ่โดยรวมสดใสมาก จักรวาลกำลังสนับสนุนเส้นทางที่คุณเลือก เดินหน้าอย่างมั่นใจได้เลย'
    : ratio >= 0.5 ? 'พลังงานโดยรวมค่อนข้างดี แต่มีบางจุดที่ต้องใส่ใจ ใช้ไพ่กลับหัวเป็นคำเตือนเพื่อปรับตัว'
    : ratio > 0 ? 'ไพ่กำลังชวนให้ทบทวน ยังมีอุปสรรคบางอย่าง แต่ไพ่ตั้งที่ปรากฏคือแสงนำทางของคุณ'
    : 'ช่วงนี้ไพ่ขอให้ช้าลงและฟังใจตัวเอง สิ่งที่ติดขัดเป็นเพียงช่วงหนึ่ง ทุกอย่างจะคลี่คลายเมื่อถึงเวลา';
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

  return { cards, summary, tone };
}
