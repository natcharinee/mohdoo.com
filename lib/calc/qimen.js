// ===== ฉีเหมินตุนเจี่ย (奇門遁甲 · 時家) — เฉพาะชั้นที่ตำราตรงกัน =====
// ผังของ "เวลาหนึ่ง" (ไม่ใช่ดวงกำเนิด) ใช้ดูจังหวะเวลา เช่น ตอนถามคำถาม · ใช้เวลาตามนาฬิกาไทย
// ✔ ทำแล้ว: เสาวัน/ยาม · 節氣ที่อยู่ ณ ขณะนั้น (ตามเวลาดวงอาทิตย์จริง) · 陰陽遁 · 三元 (ตาม 符頭 = วัน 甲/己 ที่ใกล้ที่สุดก่อนหน้า) · 局數 (ตาราง 24 節)
//   · 地盤 (三奇六儀) · 旬首 + 六儀 · 值符 (ดาว) · 值使 (ประตู) · วังปลายทางของ 值符 (วังของก้านยามบนดินจร)
//   · วิธีกำหนดกำหนดบทบาทของ 節氣: 拆補 = ใช้ 節氣 ที่อยู่ ณ เวลานั้นโดยตรง ไม่ใช้ 超神接氣
// ✘ ยังไม่คำนวณ (ไม่เดา): 置閏 · ดาว/ประตู/เทพจรครบทุกวัง (ลำดับของ 陰遁 และชุดเทพต่างกันตามสำนัก) · 格局 · 刻家 · ดาวเหิน
// ข้อกำหนดที่สำนักอาจถือต่างกัน (ระบุในหมายเหตุ): 拆補 กับ 置閏 ต่างกันได้ถึงราวหนึ่งสัปดาห์รอบวันเปลี่ยน節氣 · เวลาเปลี่ยน節氣 ใช้เวลาจริง ไม่ใช่เที่ยงคืน · ชวดดึก 23:00–23:59 ต้องเลือกสำนัก
// ตารางตรวจกับ kentang2017/kinqimen (config.py) · ผังดินและ值符/值使 ตรงกับตำราคลาสสิก (tests/qimen.test.mjs)
import { dayPillar, hourPillar, STEMS, BRANCHES } from './chinese.js';
import { sunLongitude } from './astro.js';
import { kbRows, kbReviewed } from './kb.js';

export const STAR_ZH = ['天蓬', '天芮', '天衝', '天輔', '天禽', '天心', '天柱', '天任', '天英']; // วัง 1–9
export const DOOR_ZH = ['休門', '死門', '傷門', '杜門', '死門', '開門', '驚門', '生門', '景門']; // วังกลางยืม 死門 (寄坤)
const PALACE_NAME = ['坎', '坤', '震', '巽', '中', '乾', '兌', '艮', '離'];
const TERM_BY_LON = ['春分', '清明', '穀雨', '立夏', '小滿', '芒種', '夏至', '小暑', '大暑', '立秋', '處暑', '白露', '秋分', '寒露', '霜降', '立冬', '小雪', '大雪', '冬至', '小寒', '大寒', '立春', '雨水', '驚蟄']; // เรียงตามองศา 0°,15°,…

// ตั้งค่าที่เจ้าของเลือกสำนักได้: method 'chaibu' (拆補) · lateZi null = ยังไม่เลือก ('next' = นับ 23:00–23:59 เป็นวันถัดไป)
export const QIMEN_DEFAULTS = { method: 'chaibu', lateZi: null };

export const QIMEN_JU = {};
[
  ['yang', [['冬至', 1, 7, 4], ['小寒', 2, 8, 5], ['大寒', 3, 9, 6], ['立春', 8, 5, 2], ['雨水', 9, 6, 3], ['驚蟄', 1, 7, 4], ['春分', 3, 9, 6], ['清明', 4, 1, 7], ['穀雨', 5, 2, 8], ['立夏', 4, 1, 7], ['小滿', 5, 2, 8], ['芒種', 6, 3, 9]]],
  ['yin', [['夏至', 9, 3, 6], ['小暑', 8, 2, 5], ['大暑', 7, 1, 4], ['立秋', 2, 5, 8], ['處暑', 1, 4, 7], ['白露', 9, 3, 6], ['秋分', 7, 1, 4], ['寒露', 6, 9, 3], ['霜降', 5, 8, 2], ['立冬', 6, 9, 3], ['小雪', 5, 8, 2], ['大雪', 4, 7, 1]]],
].forEach(([dun, rows]) => rows.forEach(([name, ...ju]) => { QIMEN_JU[name] = { dun, ju }; }));

const jiazi = (stem, branch) => { for (let k = 0; k < 60; k++) if (k % 10 === stem && k % 12 === branch) return k; return -1; };
const jiaziText = (k) => `${STEMS[k % 10]}${BRANCHES[k % 12]}`;
const YUAN_BY_BRANCH = { 0: '上', 3: '上', 6: '上', 9: '上', 2: '中', 5: '中', 8: '中', 11: '中', 4: '下', 7: '下', 10: '下', 1: '下' };

// 三元ของวัน (ดัชนี 0–59): 符頭 = วัน 甲 หรือ 己 ที่ใกล้ที่สุดก่อนหน้า (ทุก 5 วัน) · กิ่งของ 符頭 กำหนดบน/กลาง/ล่าง
export function yuanOfDay(dayIdx) {
  const headIdx = dayIdx - (dayIdx % 5);
  return { head: jiaziText(headIdx), yuan: YUAN_BY_BRANCH[headIdx % 12] };
}

const EARTH_STEMS = { yang: [...'戊己庚辛壬癸丁丙乙'], yin: [...'戊乙丙丁癸壬辛庚己'] }; // วางตามเลขวังเรียงขึ้นเริ่มที่วังของเลขจู
export function earthPlate(dun, ju) {
  const out = EARTH_STEMS[dun].map((stem, k) => { const palace = ((ju - 1 + k) % 9) + 1; return { palace, name: PALACE_NAME[palace - 1], stem }; });
  return out.sort((a, b) => a.palace - b.palace);
}

const YI = ['戊', '己', '庚', '辛', '壬', '癸']; // 六儀ที่ซ่อนใต้ 甲子 甲戌 甲申 甲午 甲辰 甲寅
// 值符/值使 ของยาม: 旬首 → 六儀 → วังของ 六儀 บนดินจร → ดาว/ประตูเดิมของวังนั้น
export function zhifuOf(dun, ju, hourStem, hourBranch) {
  const i = jiazi(hourStem, hourBranch);
  const xunIdx = Math.floor(i / 10);
  const yi = YI[xunIdx];
  const palace = earthPlate(dun, ju).find((p) => p.stem === yi).palace;
  return { xun: jiaziText(xunIdx * 10), yi, palace, star: STAR_ZH[palace - 1], door: DOOR_ZH[palace - 1] };
}

export function qimen(y, m, d, hour, minute = 0, opts = {}) {
  const o = { ...QIMEN_DEFAULTS, ...opts };
  const pending = [], notes = [];
  const base = { computed: false, method: o.method, pending, notes };
  if (!Number.isFinite(hour)) { pending.push('ไม่ทราบเวลา จึงยังไม่คำนวณผังฉีเหมิน (ต้องใช้ชั่วยาม)'); return base; }
  if (o.method !== 'chaibu') { pending.push('วิธี 置閏 (超神接氣) ยังไม่คำนวณ เพราะสูตรต่างกันตามสำนัก · ตอนนี้ใช้ได้เฉพาะ 拆補'); return base; }
  let dd = new Date(Date.UTC(y, m - 1, d));
  if (hour === 23) {
    if (o.lateZi === 'next') { dd = new Date(Date.UTC(y, m - 1, d + 1)); notes.push('เกิดช่วง 23:00–23:59 (ชวดดึก) ระบบนับเป็นยามชวดของวันถัดไป · บางสำนักนับเป็นวันเดิม'); }
    else { pending.push('ช่วง 23:00–23:59 (ชวดดึก): สำนักต่างกันว่านับเป็นวันเดิมหรือวันถัดไป จึงยังไม่คำนวณ รอเจ้าของระบบเลือกสำนัก'); return base; }
  }
  const dp = dayPillar(dd.getUTCFullYear(), dd.getUTCMonth() + 1, dd.getUTCDate());
  const hp = hourPillar(hour, dp.stem);
  const jd = (Date.UTC(y, m - 1, d, hour, minute) - 7 * 3600e3) / 86400000 + 2440587.5; // เวลาไทย UTC+7
  const lon = sunLongitude(jd);
  const k = Math.floor(lon / 15), into = lon - 15 * k;
  const term = TERM_BY_LON[k];
  if (into < 0.05 || 15 - into < 0.05) notes.push('ใกล้รอยต่อ節氣 (ภายในราว 1 ชั่วโมง) ค่าดวงอาทิตย์คลาดได้เล็กน้อย 局อาจเปลี่ยนเป็นของ節氣ข้างเคียง ควรให้ผู้รู้ตรวจ');
  const { dun, ju: cycle } = QIMEN_JU[term];
  const dayIdx = jiazi(dp.stem, dp.branch);
  const { head, yuan } = yuanOfDay(dayIdx);
  const ju = cycle['上中下'.indexOf(yuan)];
  const earth = earthPlate(dun, ju);
  const zhifu = zhifuOf(dun, ju, hp.stem, hp.branch);
  // วังปลายทางของ 值符 = วังของก้านยามบนดินจร (ก้านยาม 甲 ใช้ 六儀ของรอบ) · วังกลางใช้ 坤 (寄坤)
  const hourStemCh = STEMS[hp.stem] === '甲' ? zhifu.yi : STEMS[hp.stem];
  let to = earth.find((p) => p.stem === hourStemCh).palace;
  const lent = to === 5;
  if (lent) to = 2;
  notes.push('ใช้วิธี 拆補 (ใช้ 節氣 ณ เวลานั้นโดยตรง) · วิธี 置閏 ให้ผลต่างได้ราวหนึ่งสัปดาห์รอบวันเปลี่ยน節氣 · เวลาเปลี่ยน節氣 ใช้เวลาดวงอาทิตย์จริง');
  return {
    computed: true, method: 'chaibu', when: { date: dd.toISOString().slice(0, 10), clock: `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}` },
    day: dp, hour: hp, term, dun, yuan, head, ju, earth, zhifu, zhifuTo: { palace: to, name: PALACE_NAME[to - 1], lent },
    pending, notes,
  };
}

// ---------- ข้อความสำหรับแม่หมอ AI ----------
// ตารางดาวมี 9 แถวเรียงตามวัง 1–9 · ตารางประตูมี 8 แถว (ไม่มีวังกลาง จึงเลื่อนแถว · วัง 5 ยืมประตูของวัง 2)
export const starRow = (rows, palace) => rows[palace - 1];
export const doorRow = (rows, palace) => rows[palace < 5 ? palace - 1 : palace === 5 ? 1 : palace - 2];
export function qimenText(r) {
  if (!r) return '';
  const guard = 'ข้อกำหนด: ตีความเป็นแนวโน้ม ไม่ฟันธง · ไม่ทำนายความตาย โรคร้าย หรือเลขเสี่ยงโชค · พูดถึงเฉพาะสิ่งที่ระบบคำนวณให้ไว้';
  const stdNo = 'ยังไม่คำนวณ (ห้ามเดาหรือต่อเอง เพราะแต่ละสำนักใช้สูตรต่างกัน): ดาว/ประตู/เทพจรครบทุกวัง · 格局 · วิธี 置閏 · 刻家 · ดาวเหิน';
  if (!r.computed) return ['ฉีเหมินตุนเจี่ย (奇門遁甲): ยังไม่คำนวณผัง', ...r.pending.map((p) => `  ⚠ ${p}`), `  ${stdNo}`].join('\n');
  const stars = kbRows('qimenStars'), doors = kbRows('qimenDoors');
  const draft = kbReviewed('qimenStars') && kbReviewed('qimenDoors') ? '' : ' [ความหมายเป็นร่าง]';
  const star = starRow(stars, r.zhifu.palace), door = doorRow(doors, r.zhifu.palace);
  return [
    `ฉีเหมินตุนเจี่ย (奇門遁甲 時家 · ผังของเวลา ${r.when.date} ${r.when.clock} น. · ระบบคำนวณแล้ว ห้ามคำนวณใหม่หรือเดาเอง · เฉพาะชั้นที่ตำราตรงกัน · วิธี 拆補): เสาวัน ${r.day.text} · เสายาม ${r.hour.text} · 節氣 ${r.term} · ${r.dun === 'yang' ? '陽遁' : '陰遁'} · ${r.yuan}元 (符頭 ${r.head}) · 局ที่ ${r.ju}`,
    `  地盤 (วัง: ก้านบนดินจร): ${r.earth.map((p) => `${p.name}${p.palace} ${p.stem}`).join(' · ')}`,
    `  旬首 ${r.zhifu.xun} ซ่อน 六儀 ${r.zhifu.yi} · 值符 ${r.zhifu.star} (ดาว${star.th} — ${star.mean}) · 值使 ${r.zhifu.door} (${door.th} — ${door.mean}) · ทั้งคู่เริ่มที่วัง${PALACE_NAME[r.zhifu.palace - 1]}${r.zhifu.palace}${r.zhifu.palace === 5 ? ' (วังกลางยืมวังกุน 坤)' : ''} · 值符ไปที่วัง${r.zhifuTo.name}${r.zhifuTo.palace}${r.zhifuTo.lent ? ' (ก้านยามตกวังกลาง ใช้วังกุน 坤)' : ''} ตามก้านยาม${draft}`,
    ...r.notes.map((n) => `  หมายเหตุ: ${n}`),
    `  ${stdNo}`,
    `  ${guard}`,
  ].join('\n');
}
