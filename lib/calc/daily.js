// ===== ดวงรายวันสาธารณะ: 12 ราศี · 7 วันเกิด · สีประจำวัน · วันมงคล 30 วัน =====
// ใช้กับหน้า /daily ของเราเอง และ API พาร์ทเนอร์ (/api/v1/partner/daily)
// คำนวณจริง ไม่สุ่ม · วันเดียวกันได้ผลเดิมเสมอ (ไม่มีข้อมูลส่วนตัว)
//   · ราศี (สายนะ ตามวันเกิดสากล): ดวงจันทร์วันนั้นโคจรอยู่ภพที่เท่าไรนับจากราศีเกิด + ดวงอาทิตย์ (โทนของเดือน)
//   · วันเกิด 7 วัน: ดาวประจำวันนั้นตกทักษาอะไรของคนเกิดวันนั้น (ทักษาปกรณ์)
//   · สีประจำวัน: ตำราสีมงคลตามวันในสัปดาห์ (ชุดเดียวกับหน้า "สีมงคล" ของเว็บ)
//   · วันมงคล: 建除十二值 + วันเทพมงคล (黄道) + กาลโยคไทย + ข้างขึ้นข้างแรม (auspicious.js) แบบไม่เจาะจงดวงบุคคล
import { julianDay, sunLongitude, moonLongitude } from './astro.js';
import { dayInfo } from './auspicious.js';
import { taksaOrder, taksaRoles } from './thai.js';

export const LANGS = ['th', 'en', 'zh'];
const TZ = 7 * 3600e3;

// ---------- สี ----------
export const COLORS = {
  red: { th: 'แดง', en: 'Red', zh: '红色', hex: '#e04848' },
  yellow: { th: 'เหลือง', en: 'Yellow', zh: '黄色', hex: '#f4c542' },
  pink: { th: 'ชมพู', en: 'Pink', zh: '粉色', hex: '#f28cc0' },
  green: { th: 'เขียว', en: 'Green', zh: '绿色', hex: '#3fae6a' },
  orange: { th: 'ส้ม', en: 'Orange', zh: '橙色', hex: '#f28c38' },
  light_blue: { th: 'ฟ้า', en: 'Light blue', zh: '浅蓝色', hex: '#5bb6f0' },
  purple: { th: 'ม่วง', en: 'Purple', zh: '紫色', hex: '#9b59d0' },
  black: { th: 'ดำ', en: 'Black', zh: '黑色', hex: '#2b2b2b' },
  gold: { th: 'ทอง', en: 'Gold', zh: '金色', hex: '#d4a64a' },
};
// สีมงคลตามวันในสัปดาห์ (0 = อาทิตย์) · ตรงกับ DAY_COLORS ใน welcome-gift.js
export const DAY_COLORS = [
  { work: 'purple', money: 'green', love: 'pink', avoid: 'light_blue' },
  { work: 'orange', money: 'purple', love: 'green', avoid: 'red' },
  { work: 'purple', money: 'orange', love: 'light_blue', avoid: 'yellow' },
  { work: 'orange', money: 'light_blue', love: 'yellow', avoid: 'pink' },
  { work: 'green', money: 'red', love: 'light_blue', avoid: 'black' },
  { work: 'green', money: 'gold', love: 'pink', avoid: 'purple' },
  { work: 'red', money: 'light_blue', love: 'pink', avoid: 'green' },
];
// สีประจำดาว (ดาว 1–8 ตามเลขไทย: อาทิตย์ จันทร์ อังคาร พุธ เสาร์=7 พฤหัส=5 ราหู=8 ศุกร์=6)
const PLANET_COLOR = { 1: 'red', 2: 'yellow', 3: 'pink', 4: 'green', 5: 'orange', 6: 'light_blue', 7: 'purple', 8: 'black' };

// ---------- ราศี ----------
export const SIGNS = [
  { sign: 'aries', th: 'เมษ', en: 'Aries', zh: '白羊座', el: 'fire', from: [3, 21] },
  { sign: 'taurus', th: 'พฤษภ', en: 'Taurus', zh: '金牛座', el: 'earth', from: [4, 20] },
  { sign: 'gemini', th: 'เมถุน', en: 'Gemini', zh: '双子座', el: 'air', from: [5, 21] },
  { sign: 'cancer', th: 'กรกฎ', en: 'Cancer', zh: '巨蟹座', el: 'water', from: [6, 21] },
  { sign: 'leo', th: 'สิงห์', en: 'Leo', zh: '狮子座', el: 'fire', from: [7, 23] },
  { sign: 'virgo', th: 'กันย์', en: 'Virgo', zh: '处女座', el: 'earth', from: [8, 23] },
  { sign: 'libra', th: 'ตุลย์', en: 'Libra', zh: '天秤座', el: 'air', from: [9, 23] },
  { sign: 'scorpio', th: 'พิจิก', en: 'Scorpio', zh: '天蝎座', el: 'water', from: [10, 23] },
  { sign: 'sagittarius', th: 'ธนู', en: 'Sagittarius', zh: '射手座', el: 'fire', from: [11, 22] },
  { sign: 'capricorn', th: 'มังกร', en: 'Capricorn', zh: '摩羯座', el: 'earth', from: [12, 22] },
  { sign: 'aquarius', th: 'กุมภ์', en: 'Aquarius', zh: '水瓶座', el: 'air', from: [1, 20] },
  { sign: 'pisces', th: 'มีน', en: 'Pisces', zh: '双鱼座', el: 'water', from: [2, 19] },
];
const ELEMENT_COLOR = { fire: 'red', earth: 'green', air: 'yellow', water: 'light_blue' };

// ดวงจันทร์โคจรภพที่ n นับจากราศีเกิด: q = โทนรวม · adj = ด้านที่เด่น/ต้องระวัง
const MOON_HOUSE = [
  null,
  { q: 1, adj: { health: 1 }, th: 'ดวงจันทร์โคจรเข้าราศีคุณ อารมณ์และพลังเด่น คนรอบตัวสังเกตเห็นคุณ', en: 'The Moon is in your sign: energy and feelings run high and people notice you.', zh: '月亮进入你的星座，精力充沛，存在感强。' },
  { q: 0.5, adj: { money: 1 }, th: 'ดวงจันทร์อยู่ภพการเงิน เรื่องรายรับและของมีค่าเด่น', en: 'The Moon lights up your money house: income and possessions are in focus.', zh: '月亮位于财帛宫，收入与财物受关注。' },
  { q: 0.5, adj: { work: 1 }, th: 'ดวงจันทร์อยู่ภพการสื่อสาร การติดต่อ เจรจา และเดินทางใกล้ ๆ ราบรื่น', en: 'The Moon is in your house of communication: calls, talks and short trips go smoothly.', zh: '月亮位于沟通宫，联络、洽谈与短途出行顺利。' },
  { q: -0.5, adj: { work: -1 }, th: 'ดวงจันทร์อยู่ภพบ้าน เรื่องในบ้านและครอบครัวต้องการเวลาของคุณ', en: 'The Moon is in your home house: family matters need your time.', zh: '月亮位于家庭宫，家中事务需要你花时间。' },
  { q: 1, adj: { love: 1 }, th: 'ดวงจันทร์อยู่ภพความรัก เรื่องหัวใจ ความบันเทิง และไอเดียสร้างสรรค์เด่น', en: 'The Moon is in your house of romance: love, fun and creativity shine.', zh: '月亮位于恋爱宫，爱情、娱乐与创意运旺。' },
  { q: -0.5, adj: { work: 1, health: -1 }, th: 'ดวงจันทร์อยู่ภพงานประจำ งานเยอะ อย่าลืมดูแลสุขภาพ', en: 'The Moon is in your house of daily work: lots to do, so look after your health.', zh: '月亮位于工作宫，事务繁多，注意身体。' },
  { q: -0.5, adj: { love: 1 }, th: 'ดวงจันทร์อยู่ภพคู่ครอง คู่รักและหุ้นส่วนเป็นจุดสนใจ ฟังอีกฝ่ายให้มาก', en: 'The Moon is in your partnership house: partners take centre stage, so listen well.', zh: '月亮位于夫妻宫，伴侣与合作对象是焦点，多倾听。' },
  { q: -1, adj: { money: -1 }, th: 'ดวงจันทร์อยู่ภพเงินร่วม ระวังเรื่องหนี้สินและเงินที่ใช้ร่วมกับคนอื่น', en: 'The Moon is in your house of shared money: be careful with debts and joint funds.', zh: '月亮位于共财宫，注意债务与共同财务。' },
  { q: 1, adj: { work: 0.5, money: 0.5 }, th: 'ดวงจันทร์อยู่ภพโชคลาภ โชคมาจากการเรียนรู้ การเดินทาง และผู้ใหญ่', en: 'The Moon is in your house of luck: fortune comes through learning, travel and mentors.', zh: '月亮位于福德宫，好运来自学习、旅行与贵人。' },
  { q: 0, adj: { work: 1, love: -0.5 }, th: 'ดวงจันทร์อยู่ภพการงาน งานและชื่อเสียงเด่น ผู้ใหญ่จับตามอง', en: 'The Moon is at the top of your chart: career and reputation are in the spotlight.', zh: '月亮位于事业宫，事业与名声受瞩目。' },
  { q: 0.5, adj: { money: 1, love: 0.5 }, th: 'ดวงจันทร์อยู่ภพลาภ เพื่อนและเครือข่ายช่วยหนุน', en: 'The Moon is in your house of gains: friends and networks lend support.', zh: '月亮位于福禄宫，朋友与人脉助力。' },
  { q: -1, adj: { health: -1, work: -0.5 }, th: 'ดวงจันทร์อยู่ภพวินาศ เหมาะพักผ่อนและทบทวนตัวเอง ไม่เหมาะเริ่มเรื่องใหญ่', en: 'The Moon is in your twelfth house: rest and reflect; not a day to start big things.', zh: '月亮位于玄秘宫，宜休息反省，不宜开展大事。' },
];
// ดวงอาทิตย์ (โทนของช่วงเดือน): ภพตรีโกณ/ภพเกิด หนุน · ภพ 6 8 12 ถ่วง
const SUN_Q = { 1: 0.5, 5: 0.5, 9: 0.5, 6: -0.5, 8: -0.5, 12: -0.5 };

// ---------- วันเกิด 7 วัน ----------
export const WEEKDAYS = [
  { weekday: 'sun', th: 'อาทิตย์', en: 'Sunday', zh: '星期日' },
  { weekday: 'mon', th: 'จันทร์', en: 'Monday', zh: '星期一' },
  { weekday: 'tue', th: 'อังคาร', en: 'Tuesday', zh: '星期二' },
  { weekday: 'wed', th: 'พุธ', en: 'Wednesday', zh: '星期三' },
  { weekday: 'thu', th: 'พฤหัสบดี', en: 'Thursday', zh: '星期四' },
  { weekday: 'fri', th: 'ศุกร์', en: 'Friday', zh: '星期五' },
  { weekday: 'sat', th: 'เสาร์', en: 'Saturday', zh: '星期六' },
];
const DAY_PLANET = [1, 2, 3, 4, 5, 6, 7]; // ดาวประจำวัน (อาทิตย์ = 1 … เสาร์ = 7)
const ROLE = {
  บริวาร: { q: 0.5, adj: { love: 1 }, en: 'Boriwan (companions)', zh: '眷属', tip: { th: 'คนรอบตัวช่วยหนุน งานที่ต้องพึ่งทีมไปได้ดี', en: 'People around you lend a hand; teamwork goes well.', zh: '身边的人愿意帮忙，团队合作顺利。' } },
  อายุ: { q: 0, adj: { health: 1 }, en: 'Ayu (vitality)', zh: '寿命', tip: { th: 'ดูแลสุขภาพ พักผ่อนให้พอ แล้วทุกอย่างจะไหลลื่น', en: 'Look after your body and rest well, and the rest will follow.', zh: '照顾好身体、休息充足，诸事自然顺畅。' } },
  เดช: { q: 1, adj: { work: 1 }, en: 'Det (power)', zh: '威权', tip: { th: 'มีอำนาจและความน่าเชื่อถือ เจรจาได้ผล', en: 'You carry authority today; negotiations go your way.', zh: '今天有威信，谈判容易成功。' } },
  ศรี: { q: 1, adj: { money: 1, love: 1 }, en: 'Si (fortune)', zh: '吉祥', tip: { th: 'โชคลาภและเสน่ห์เด่น เหมาะเรื่องเงินและความรัก', en: 'Luck and charm are strong: good for money and love.', zh: '财运与魅力俱佳，利于财务与感情。' } },
  มูละ: { q: 0, adj: { money: 0.5 }, en: 'Mula (foundation)', zh: '根基', tip: { th: 'เหมาะเก็บออม วางรากฐาน จัดการเรื่องบ้านหรือทรัพย์สิน', en: 'A day to save, build foundations and sort out home or property.', zh: '宜储蓄、打基础、处理房产事务。' } },
  อุตสาหะ: { q: 0.5, adj: { work: 1 }, en: 'Utsaha (diligence)', zh: '勤勉', tip: { th: 'ขยันแล้วได้ผล งานค้างให้รีบเคลียร์', en: 'Effort pays off; clear your backlog.', zh: '努力就有回报，抓紧处理积压工作。' } },
  มนตรี: { q: 1, adj: { work: 0.5 }, en: 'Montri (patrons)', zh: '贵人', tip: { th: 'มีผู้ใหญ่ให้คำปรึกษา ขอความช่วยเหลือได้', en: 'Mentors are on your side; ask for help.', zh: '有贵人指点，可以寻求帮助。' } },
  กาลกิณี: { q: -1.5, adj: {}, en: 'Kalakini (obstacles)', zh: '凶煞', tip: { th: 'ระวังคำพูดและการตัดสินใจเร่งด่วน', en: 'Mind your words and avoid rushed decisions.', zh: '注意言辞，避免仓促决定。' } },
};
const roleOf = (birthPlanet, dayPlanet) => taksaRoles[(taksaOrder.indexOf(dayPlanet) - taksaOrder.indexOf(birthPlanet) + 8) % 8];

// ---------- ข้อความ ----------
const AREAS = ['work', 'money', 'love', 'health'];
const AREA_NAME = {
  work: { th: 'การงาน', en: 'Work', zh: '事业' }, money: { th: 'การเงิน', en: 'Money', zh: '财运' },
  love: { th: 'ความรัก', en: 'Love', zh: '爱情' }, health: { th: 'สุขภาพ', en: 'Health', zh: '健康' },
};
const AREA_GOOD = {
  work: { th: 'เหมาะเสนอไอเดียหรือเริ่มงานใหม่', en: 'pitch ideas or start something new', zh: '适合提出想法或开展新工作' },
  money: { th: 'มีโอกาสได้โชคเล็ก ๆ', en: 'small windfalls are possible', zh: '有望小有进财' },
  love: { th: 'เสน่ห์แรง เหมาะบอกความรู้สึก', en: 'your charm is strong, so say how you feel', zh: '魅力十足，适合表白心意' },
  health: { th: 'ร่างกายสดชื่น เหมาะออกกำลังกาย', en: 'you feel fresh, good for exercise', zh: '精神饱满，适合运动' },
};
const AREA_CARE = {
  work: { th: 'ตรวจรายละเอียดก่อนส่งงาน', en: 'double-check before you submit', zh: '交付前仔细检查' },
  money: { th: 'เลี่ยงใช้จ่ายตามอารมณ์', en: 'avoid impulse spending', zh: '避免冲动消费' },
  love: { th: 'ใจเย็นและฟังอีกฝ่ายให้มาก', en: 'stay calm and listen more', zh: '保持冷静，多倾听' },
  health: { th: 'พักผ่อนให้พอ ระวังเหนื่อยสะสม', en: 'rest well and watch for fatigue', zh: '充分休息，注意疲劳' },
};
const MOOD = {
  th: ['วันนี้ดวงเด่นมาก', 'วันนี้ดวงดี', 'วันนี้ดวงกลาง ๆ', 'วันนี้ควรระวังตัว'],
  en: ['An outstanding day', 'A good day', 'A mixed day', 'A day to take care'],
  zh: ['今天运势极佳', '今天运势不错', '今天运势平平', '今天需多加小心'],
};
export const TEASER_MAX = 140;
const cut = (s, n = TEASER_MAX) => { const a = [...s]; return a.length <= n ? s : `${a.slice(0, n - 1).join('').trim()}…`; };
const clamp = (n) => Math.max(1, Math.min(5, Math.round(n)));
const uniq = (a) => [...new Set(a)];
const reduce = (n) => { while (n > 9) n = [...String(n)].reduce((s, c) => s + +c, 0); return n || 9; };

// คะแนน 4 ด้าน + ข้อความสั้น (teaser) และข้อความเต็มของแต่ละภาษา
function reading(q, adj, basis) {
  const scores = Object.fromEntries(AREAS.map((a) => [a, clamp(3 + q + (adj[a] || 0))]));
  const avg = AREAS.reduce((s, a) => s + scores[a], 0) / 4;
  const mood = avg >= 4.25 ? 0 : avg >= 3.5 ? 1 : avg >= 2.75 ? 2 : 3;
  const best = AREAS.reduce((x, a) => (scores[a] > scores[x] ? a : x), AREAS[0]);
  const worst = AREAS.reduce((x, a) => (scores[a] < scores[x] ? a : x), AREAS[0]);
  const shine = scores[best] >= 4; // มีด้านที่เด่นจริง (4–5 ดาว) จึงชม · ไม่งั้นบอกแค่เรื่องที่ควรระวัง
  const care = scores[worst] < scores[best] || !shine;
  const teaser = {
    th: cut(`${MOOD.th[mood]}${shine ? ` ${AREA_NAME[best].th}เด่นสุด ${AREA_GOOD[best].th}` : ''}${care ? ` ${shine ? 'ส่วน' : 'โดยเฉพาะ'}${AREA_NAME[worst].th} ${AREA_CARE[worst].th}` : ''}`),
    en: cut(`${MOOD.en[mood]}.${shine ? ` ${AREA_NAME[best].en} leads: ${AREA_GOOD[best].en}.` : ''}${care ? ` ${AREA_NAME[worst].en}: ${AREA_CARE[worst].en}.` : ''}`),
    zh: cut(`${MOOD.zh[mood]}。${shine ? `${AREA_NAME[best].zh}最旺，${AREA_GOOD[best].zh}。` : ''}${care ? `${AREA_NAME[worst].zh}方面，${AREA_CARE[worst].zh}。` : ''}`),
  };
  const sep = { th: ' ', en: ' ', zh: '' };
  const full = Object.fromEntries(LANGS.map((l) => [l, [
    basis[l],
    ...AREAS.map((a) => (l === 'th' ? `${AREA_NAME[a].th} ${scores[a]}/5: ${scores[a] >= 4 ? AREA_GOOD[a].th : scores[a] <= 2 ? AREA_CARE[a].th : 'ทรงตัว ทำตามแผนเดิม'}`
      : l === 'en' ? `${AREA_NAME[a].en} ${scores[a]}/5: ${scores[a] >= 4 ? AREA_GOOD[a].en : scores[a] <= 2 ? AREA_CARE[a].en : 'steady, stick to your plan'}.`
        : `${AREA_NAME[a].zh} ${scores[a]}/5：${scores[a] >= 4 ? AREA_GOOD[a].zh : scores[a] <= 2 ? AREA_CARE[a].zh : '平稳，按计划行事'}。`)),
  ].join(sep[l] === '' ? '' : '\n')]));
  return { scores, best, teaser, full, mood: { th: MOOD.th[mood], en: MOOD.en[mood], zh: MOOD.zh[mood] } };
}

// ---------- วันที่ ----------
export function parseDay(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || ''));
  if (!m) return null;
  const t = Date.UTC(+m[1], +m[2] - 1, +m[3]);
  const d = new Date(t);
  return d.getUTCFullYear() === +m[1] && d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3] ? t : null;
}
export const bkkToday = (now = Date.now()) => new Date(now + TZ).toISOString().slice(0, 10);
const iso = (t) => new Date(t).toISOString().slice(0, 10);
// เที่ยงคืนเวลาไทยของวันถัดไป (หมดอายุแคช)
export const cacheUntil = (date) => `${iso(parseDay(date) + 864e5)}T00:00:00+07:00`;

// ---------- 12 ราศี ----------
function signsOf(t, colors) {
  const jd = julianDay(t + 12 * 3600e3 - TZ); // เที่ยงวันเวลาไทย
  const moon = Math.floor(moonLongitude(jd) / 30);
  const sun = Math.floor(sunLongitude(jd) / 30);
  const dayNum = reduce([...iso(t).replace(/-/g, '')].reduce((s, c) => s + +c, 0));
  return SIGNS.map((s, i) => {
    const h = ((moon - i + 12) % 12) + 1;
    const sh = ((sun - i + 12) % 12) + 1;
    const mh = MOON_HOUSE[h];
    const ms = SIGNS[moon];
    const basis = {
      th: `${mh.th} (ดวงจันทร์วันนี้อยู่ราศี${ms.th} เป็นภพที่ ${h} ของราศี${s.th})`,
      en: `${mh.en} (Today the Moon is in ${ms.en}, house ${h} from ${s.en}.)`,
      zh: `${mh.zh}（今日月亮位于${ms.zh}，为${s.zh}的第${h}宫。）`,
    };
    const r = reading(mh.q + (SUN_Q[sh] || 0), mh.adj, basis);
    const areaColor = r.best === 'health' ? ELEMENT_COLOR[s.el] : colors[r.best];
    return {
      sign: s.sign, name: { th: s.th, en: s.en, zh: s.zh }, teaser: r.teaser, full: r.full, mood: r.mood, scores: r.scores,
      luckyColors: uniq([areaColor, ELEMENT_COLOR[s.el]]).filter((c) => c !== colors.avoid),
      luckyNumbers: uniq([reduce(dayNum + i + 1), reduce(h)]),
      basis: { moonSign: ms.sign, moonHouse: h, sunHouse: sh },
    };
  });
}

// ---------- 7 วันเกิด ----------
function weekdaysOf(t, colors) {
  const wd = new Date(t).getUTCDay();
  const today = DAY_PLANET[wd];
  const dayNum = reduce([...iso(t).replace(/-/g, '')].reduce((s, c) => s + +c, 0));
  return WEEKDAYS.map((w, i) => {
    const birth = DAY_PLANET[i];
    const role = roleOf(birth, today);
    const R = ROLE[role];
    const si = taksaOrder[(taksaOrder.indexOf(birth) + taksaRoles.indexOf('ศรี')) % 8];
    const kala = taksaOrder[(taksaOrder.indexOf(birth) + taksaRoles.indexOf('กาลกิณี')) % 8];
    const basis = {
      th: `วัน${WEEKDAYS[wd].th}ตกทักษา${role}ของคนเกิดวัน${w.th} ${R.tip.th}`,
      en: `${WEEKDAYS[wd].en} falls on ${R.en} for people born on ${w.en}. ${R.tip.en}`,
      zh: `${WEEKDAYS[wd].zh}对${w.zh}出生的人落在「${R.zh}」位。${R.tip.zh}`,
    };
    const r = reading(R.q, R.adj, basis);
    const areaColor = r.best === 'health' ? PLANET_COLOR[birth] : colors[r.best];
    return {
      weekday: w.weekday, name: { th: w.th, en: w.en, zh: w.zh }, teaser: r.teaser, full: r.full, mood: r.mood, scores: r.scores,
      luckyColors: uniq([areaColor, PLANET_COLOR[si]]).filter((c) => c !== colors.avoid && c !== PLANET_COLOR[kala]),
      luckyNumbers: uniq([R.q > 0 ? today : si, reduce(dayNum + birth)]),
      basis: { taksa: role, taksaName: { th: role, en: R.en, zh: R.zh } },
    };
  });
}

// ---------- วันมงคล 30 วัน ----------
export const PURPOSES = {
  wedding: { th: 'แต่งงาน', en: 'Wedding', zh: '结婚' },
  engagement: { th: 'หมั้น', en: 'Engagement', zh: '订婚' },
  move_house: { th: 'ขึ้นบ้านใหม่ / ย้ายบ้าน', en: 'Moving house', zh: '入宅 / 搬家' },
  open_shop: { th: 'เปิดร้าน / เปิดกิจการ', en: 'Opening a business', zh: '开业' },
  buy_car: { th: 'ออกรถ / ซื้อรถ', en: 'Buying a car', zh: '买车 / 提车' },
  ordination: { th: 'บวช', en: 'Ordination', zh: '剃度出家' },
};
const OFFICER = {
  建: { th: 'เจี้ยน', en: 'Establish' }, 除: { th: 'ฉู', en: 'Remove' }, 满: { th: 'หม่าน', en: 'Full' }, 平: { th: 'ผิง', en: 'Balance' },
  定: { th: 'ติ้ง', en: 'Stable' }, 执: { th: 'จื๋อ', en: 'Initiate' }, 破: { th: 'พั่ว', en: 'Destruction' }, 危: { th: 'เวย', en: 'Danger' },
  成: { th: 'เฉิง', en: 'Success' }, 收: { th: 'โซว', en: 'Receive' }, 开: { th: 'ไค', en: 'Open' }, 闭: { th: 'ปี้', en: 'Close' },
};
const GOOD_OFFICER = ['除', '危', '定', '执', '成', '开'];
// งานแต่ละประเภทเหมาะกับตำแหน่งวันอะไร · needWax = ต้องเป็นข้างขึ้น (งานมงคลบุคคล)
const PURPOSE_RULE = {
  wedding: { off: ['成', '开', '定'], wax: true },
  engagement: { off: ['成', '开', '定', '执'], wax: true },
  move_house: { off: ['成', '开', '除', '定'], wax: false },
  open_shop: { off: ['开', '成', '执', '定'], wax: false },
  buy_car: { off: ['成', '执', '开', '定'], wax: false },
  ordination: { off: ['成', '开', '定', '除'], wax: true },
};
const KALA_ADD = { thongchai: ['move_house', 'open_shop', 'buy_car'], athibodi: ['wedding', 'engagement', 'ordination'] };
const KALA_NAME = { thongchai: { th: 'วันธงชัย', en: 'Thongchai day', zh: '旗胜日' }, athibodi: { th: 'วันอธิบดี', en: 'Athibodi day', zh: '主宰日' } };

export function auspiciousDays(fromT, days = 30) {
  const out = [];
  for (let k = 1; k <= days; k++) {
    const info = dayInfo(fromT + k * 864e5);
    const kt = info.kala.tags;
    if (!info.yellow || !GOOD_OFFICER.includes(info.officer) || kt.some((x) => !x.good)) continue;
    const set = new Set(Object.entries(PURPOSE_RULE).filter(([, r]) => r.off.includes(info.officer) && (!r.wax || info.waxing)).map(([p]) => p));
    kt.forEach((x) => (KALA_ADD[x.id] || []).forEach((p) => { if (!PURPOSE_RULE[p].wax || info.waxing) set.add(p); }));
    if (!set.size) continue;
    const purposes = Object.keys(PURPOSES).filter((p) => set.has(p));
    const moonEn = info.waxing ? `waxing moon, day ${info.tithi}` : `waning moon, day ${info.tithi - 15}`;
    const moonZh = info.waxing ? `上弦月第${info.tithi}日` : `下弦月第${info.tithi - 15}日`;
    const kName = (l) => kt.filter((x) => KALA_NAME[x.id]).map((x) => KALA_NAME[x.id][l]);
    out.push({
      date: info.date, purposes,
      note: {
        th: [`${info.officer} ${OFFICER[info.officer].th} · ${info.god} วันเทพมงคล`, info.moon, ...kName('th')].join(' · '),
        en: [`${info.officer} (${OFFICER[info.officer].en}) day · ${info.god} Yellow-path day`, moonEn, ...kName('en')].join(' · '),
        zh: [`${info.officer}日 · ${info.god}黄道日`, moonZh, ...kName('zh')].join(' · '),
      },
    });
  }
  return out;
}

// ---------- รวมทั้งหมด ----------
export function buildDaily(date) {
  const t = parseDay(date);
  if (t == null) return null;
  const colors = DAY_COLORS[new Date(t).getUTCDay()];
  return {
    date,
    weekday: WEEKDAYS[new Date(t).getUTCDay()].weekday,
    bySign: signsOf(t, colors),
    byWeekday: weekdaysOf(t, colors),
    dayColors: { work: [colors.work], money: [colors.money], love: [colors.love], avoid: [colors.avoid] },
    auspicious: auspiciousDays(t, 30),
    cacheUntil: cacheUntil(date),
  };
}

// หาราศีจากเดือน/วันเกิด (ใช้กับหน้าเว็บ)
export function signOf(m, d) {
  const i = SIGNS.findIndex((s) => s.from[0] === m);
  return (d >= SIGNS[i].from[1] ? SIGNS[i] : SIGNS[(i + 11) % 12]).sign;
}
