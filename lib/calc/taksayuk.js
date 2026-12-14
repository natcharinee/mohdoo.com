// ===== ทักษามหายุค (จันทรคติไทย) · ตัวตั้งดวง + ผังที่ 1 ปีทักษา =====
// ตามเอกสารสอนของครูโนรี มีศิริ (Mohdoo-Taksa-Mahayuk-and-Burmese-Astrology.md ข้อ 1 · แหล่ง T1 T3 T4)
//   ภูมิปี: ชวด/วอก 1 · ฉลู/ระกา 2 · ขาล/จอ 3 · เถาะ/กุน 4 · มะโรง 5 · มะเส็ง 6 · มะเมีย 7 · มะแม 8
//   ภูมิเดือน: เดือน 1–8 = 1–8 · เดือน 9–12 = 1–4 · ภูมิวาร: อาทิตย์กลางวัน 1 … เสาร์ 7 · อาทิตย์กลางคืน 8 (ราหู)
//   วาสนา = wrap8(ปี + เดือน + วาร) · ดิถี: ขึ้น n = n, แรม n = 15 + n เดินในวง 1,2,3,4,7,5,8,6 จากภูมิเดือน
//   ดาวลึกลับ = wrap8(วาสนา + ภูมิปี/เดือน/วาร/ดิถี) · ดาวทิพย์ = wrap8(2 × วาสนา + ภูมิดิถี)
//   ผังที่ 1 ปีทักษา: ตั้ง "บริวาร" ที่ภูมิปี แล้วเดินวงเดียวกัน (อายุ เดช ศรี มูละ อุตสาหะ มนตรี กาลกิณี)
// ✘ ยังไม่คำนวณ: ผังที่ 2–6 · ดวงจร (ชำระอายุ) · ฤกษ์/จับยาม · ไพ่ — เอกสารยังให้กฎไม่ครบ ห้ามเติมด้วยวิชาอื่น
// ข้อสมมติของระบบ (บอกผ่านหมายเหตุ รอผู้รู้ยืนยัน): วันเปลี่ยน 06:00 น. ทั้งวารและวันจันทรคติ · อาทิตย์กลางคืนเริ่ม 18:00 น.
//   ปีนักษัตรเปลี่ยนที่ขึ้น 1 ค่ำ เดือนอ้าย (ปีจันทรคติ) ไม่ใช่ ม.ค. ตรุษจีน หรือสงกรานต์
import { thaiLunar } from './lunar.js';
import { kbRows, kbReviewed } from './kb.js';
import { taksaOrder, taksaRoles } from './thai.js';

export const YEAR_BHUMI = [1, 2, 3, 4, 5, 6, 7, 8, 1, 2, 3, 4]; // ชวด ฉลู ขาล เถาะ มะโรง มะเส็ง มะเมีย มะแม วอก ระกา จอ กุน
export const MONTH_BHUMI = [1, 2, 3, 4, 5, 6, 7, 8, 1, 2, 3, 4]; // เดือนจันทรคติ 1–12
const ANIMALS = ['ชวด', 'ฉลู', 'ขาล', 'เถาะ', 'มะโรง', 'มะเส็ง', 'มะเมีย', 'มะแม', 'วอก', 'ระกา', 'จอ', 'กุน'];
const PLANETS = ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์', 'ราหู'];
const DAY_TH = ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์'];

export const wrap8 = (n) => 1 + ((((n - 1) % 8) + 8) % 8);
const planetOf = (b) => PLANETS[b - 1];

// y m d = วันเกิดตามปฏิทินสากล · hour/minute = เวลาเกิด (ไม่มีก็ได้) · ข้อมูลจันทรคติหมดช่วง → null
export function taksaYuk(y, m, d, hour, minute = 0) {
  const known = Number.isFinite(hour);
  const mins = known ? hour * 60 + (minute || 0) : null;
  const early = known && mins < 360; // ก่อน 06:00 → นับเป็นวันก่อนหน้า (ทั้งวารและวันจันทรคติ)
  const base = new Date(Date.UTC(y, m - 1, d - (early ? 1 : 0)));
  const [by, bm, bd] = [base.getUTCFullYear(), base.getUTCMonth() + 1, base.getUTCDate()];
  const lunar = thaiLunar(by, bm, bd);
  if (!lunar) return null;
  const notes = [];
  if (early) notes.push('เกิดก่อน 06:00 น. ระบบนับเป็นวันก่อนหน้า ทั้งวารและวันจันทรคติ');
  if (!known) notes.push('ไม่ทราบเวลาเกิด ใช้วันตามปฏิทิน (ถ้าเกิดก่อน 06:00 น. วารและดิถีอาจต่างไป 1 วัน)');
  if (known && Math.abs(mins - 360) <= 60) notes.push('เกิดใกล้ 06:00 น. เอกสารสอนมีเวลาเปลี่ยนวารไม่ตรงกัน (05:00 หรือ 06:00) ควรให้ผู้รู้ยืนยัน');
  if (lunar.second) notes.push('เกิดในเดือน 8 หลัง (ปีอธิกมาส) นับเป็นเดือน 8 · ควรตรวจกับปฏิทินของสำนัก');

  const jsDay = base.getUTCDay(); // 0 = อาทิตย์
  const sundayNight = jsDay === 0 && known && (early || mins >= 1080);
  const ambiguous = jsDay === 0 && !known;
  const animalIdx = (((lunar.lunarYear - 4) % 12) + 12) % 12;

  const build = (weekdayBhumi) => {
    const yearB = YEAR_BHUMI[animalIdx], monthB = MONTH_BHUMI[lunar.month - 1];
    const wasana = wrap8(yearB + monthB + weekdayBhumi);
    const ordinal = lunar.waxing ? lunar.n : 15 + lunar.n;
    const tithiB = taksaOrder[(taksaOrder.indexOf(monthB) + ordinal - 1) % 8];
    const roles = kbRows('taksayuk');
    const start = taksaOrder.indexOf(yearB);
    return {
      weekday: { name: weekdayBhumi === 8 ? 'อาทิตย์กลางคืน' : DAY_TH[jsDay], bhumi: weekdayBhumi, night: weekdayBhumi === 8, ambiguous },
      wasana,
      tithi: { ordinal, bhumi: tithiB },
      mystery: [['ปี', yearB], ['เดือน', monthB], ['วัน', weekdayBhumi], ['ดิถี', tithiB]].map(([of, b]) => ({ of, bhumi: wrap8(wasana + b) })),
      divine: { bhumi: wrap8(2 * wasana + tithiB) },
      chart1: taksaRoles.map((role, i) => {
        const bhumi = taksaOrder[(start + i) % 8];
        return { role, bhumi, planet: planetOf(bhumi), mean: roles.find((r) => r.role === role)?.mean || '' };
      }),
    };
  };
  const main = build(sundayNight ? 8 : jsDay === 0 ? 1 : jsDay + 1);
  const res = {
    computed: true,
    lunar: { text: lunar.text, month: lunar.month, second: lunar.second, waxing: lunar.waxing, n: lunar.n, lunarYear: lunar.lunarYear },
    year: { animal: ANIMALS[animalIdx], bhumi: YEAR_BHUMI[animalIdx] },
    month: { n: lunar.month, bhumi: MONTH_BHUMI[lunar.month - 1] },
    ...main, notes,
  };
  if (ambiguous) {
    res.notes.push('เกิดวันอาทิตย์แต่ไม่ทราบเวลา: ก่อน 18:00 น. เป็นภูมิ 1 (อาทิตย์กลางวัน) ตั้งแต่ 18:00 น. เป็นภูมิ 8 (อาทิตย์กลางคืน ราหู) ผลด้านล่างใช้ภูมิ 1 ส่วนอีกทางดูใน alt');
    res.alt = build(8);
  }
  return res;
}

// ข้อความสำหรับแม่หมอ AI (ระบบคำนวณแล้ว ห้าม AI คำนวณใหม่หรือเติมผังที่ยังไม่มีกฎ)
export function taksaYukText(r) {
  if (!r || !r.computed) return '';
  const line = (x) => `ภูมิปี ${x.year.bhumi} (ปี${x.year.animal}) · ภูมิเดือน ${x.month.bhumi} (${x.lunar.text.replace(/^.*ค่ำ /, '')}) · ภูมิวาร ${x.weekday.bhumi} (${x.weekday.name}) · วาสนา ${x.wasana} · ดิถี ${x.tithi.ordinal} → ภูมิ ${x.tithi.bhumi} · ดาวลึกลับ ${x.mystery.map((s) => `${s.of} ${s.bhumi}`).join(' ')} · ดาวทิพย์ ${x.divine.bhumi}`;
  const alt = r.alt ? `\n  ถ้าเกิดตั้งแต่ 18:00 น. (อาทิตย์กลางคืน): ${line({ ...r, ...r.alt })}` : '';
  return [
    `ทักษามหายุค (จันทรคติไทย · สายเอกสารสอนครูโนรี มีศิริ · ระบบคำนวณแล้ว ห้ามคำนวณใหม่): เกิด${r.lunar.text} · ${line(r)}${alt}`,
    `  ผังที่ 1 ปีทักษา (ตั้งบริวารที่ภูมิปี): ${r.chart1.map((x) => `${x.role}=ภูมิ${x.bhumi}${x.planet} (${x.mean})`).join(' · ')}${kbReviewed('taksayuk') ? '' : ' [ความหมายตำแหน่งเป็นร่าง]'}`,
    `  ⚠ ผังที่ 2–6 ยังไม่คำนวณ · ดวงจร (ชำระอายุ ปีจร เดือนจร วันจร) ยังไม่คำนวณ · ฤกษ์ จับยาม และไพ่ทักษามหายุคยังไม่เปิด เพราะเอกสารอ้างอิงยังให้กฎไม่ครบ อย่าเดา อย่าเติมด้วยทักษาไทยหรือวิชาอื่น และอย่าบอกว่าอ่านผังเหล่านี้แล้ว · ภูมิราหูของวิชานี้คืออาทิตย์กลางคืน (ต่างจากทักษาไทยทั่วไปที่ใช้พุธกลางคืน) · พูดเป็นแนวโน้ม ไม่ฟันธง ไม่ทำนายความตายหรือโรค${r.notes.length ? ` · ${r.notes.join(' · ')}` : ''}`,
  ].join('\n');
}
