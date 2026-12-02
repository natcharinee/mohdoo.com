// ===== ปีใหม่และเทศกาล: ข้อมูลประจำปี · สิ่งที่ควรทำ (ตามความเชื่อ) · ข้อความแจ้งเตือนรายวัน · ปฏิทินสีเสื้อทั้งปี =====
// ใช้กับใบผลดวงรายวัน (หน้าเว็บผ่าน window.MohdooCalc) และการแจ้งเตือน 06:00 น. (api/v1.js runDaily)
// ข้อมูลที่คำนวณได้ (ปีนักษัตร ลี่ชุน ชง กาลโยค สีตามทักษา วันพระ วันมงคล) คำนวณทุกครั้ง ใช้ได้ทุกปี
// ข้อมูลที่ต้องรอประกาศทางการ (นางสงกรานต์ เวลามหาสงกรานต์) ไม่เดา บอกว่า "รอประกาศ"
// คำแนะนำในเทศกาลเรียบเรียงจากความเชื่อที่นิยม (สื่อและหมอดูไทย) ระบุว่าเป็นความเชื่อเสมอ
import { chineseYear, yearPillar, lichunJD, relations, ANIMAL_TH } from './chinese.js';
import { DAY_TH, kalayog, kalayogOfDay, dayColors } from './thai.js';
import { thaiLunar } from './lunar.js';
import { auspiciousDays, dayColorCodes } from './daily.js';
import { computeChart } from './chart.js';

const TZ = 7 * 3600e3;
// วันตรุษจีน (วันที่ 1 เดือน 1 ตามปฏิทินจีน) · ยืนยันกับหลายแหล่ง (เช่น Royal Museums Greenwich, Farmers' Almanac)
const CNY = { 2026: '2026-02-17', 2027: '2027-02-06', 2028: '2028-01-26', 2029: '2029-02-13', 2030: '2030-02-03' };
const MONTH_SHORT = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
const BELIEF = 'ตามความเชื่อ';

const utc = (s) => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d); };
const iso = (t) => new Date(t).toISOString().slice(0, 10);
const thDate = (s) => { const [, m, d] = s.split('-').map(Number); return `${d} ${MONTH_SHORT[m - 1]}`; };
const weekdayOf = (s) => new Date(utc(s)).getUTCDay();

// ---------- ข้อมูลประจำปี (พ.ศ.) ----------
export function yearInfo(be) {
  const ce = be - 543;
  const lc = lichunJD(ce);
  const yp = yearPillar(chineseYear(lc + 1, ce));
  const chong = ANIMAL_TH.map((animal, b) => ({ animal, b, rel: relations(b, yp.branch) }))
    .filter((x) => x.rel.length)
    .map((x) => ({ animal: x.animal, relations: x.rel, direct: x.rel.some((r) => r.startsWith('ชง')) }));
  const k = kalayog(ce - 638); // จ.ศ. ที่เริ่มหลังเถลิงศกของปีนี้
  const ny = `${ce}-01-01`;
  const songkranDay = DAY_TH[weekdayOf(`${ce}-04-14`)];
  return {
    be, ce, animal: ANIMAL_TH[yp.branch], pillar: yp.text, element: yp.element, branch: yp.branch,
    lichun: new Date((lc - 2440587.5) * 864e5 + TZ).toISOString().slice(0, 16).replace('T', ' '),
    cny: CNY[ce] || null,
    chong,
    kala: { cs: k.cs, thongchai: DAY_TH[k.thongchai], athibodi: DAY_TH[k.athibodi], ubat: DAY_TH[k.ubat], lokawinat: DAY_TH[k.lokawinat] },
    newYearDay: { date: ny, day: DAY_TH[weekdayOf(ny)], colors: dayColors(weekdayOf(ny)) },
    // นางสงกรานต์ขึ้นกับวันและเวลามหาสงกรานต์ที่สำนักพระราชวังประกาศ (บางปีตรง 13 เม.ย.) จึงไม่เดา
    songkran: { status: 'รอประกาศ', note: `ประกาศสงกรานต์ปี ${be} ออกราว ก.พ.–มี.ค. · 14 เม.ย. ${be} ตรงกับวัน${songkranDay}` },
  };
}

// ---------- ข้อมูลส่วนตัวที่ใช้ในคำแนะนำ ----------
function personOf(profile) {
  const c = profile && profile.birthdate ? computeChart(profile) : null;
  if (!c) return null;
  const [y, m, d] = c.input.date.split('-').map(Number);
  return { branch: c.chinese.year.branch, animal: c.chinese.animal, weekday: new Date(Date.UTC(y, m - 1, d)).getUTCDay() };
}
// วันมงคลช่วงต้นปีสำหรับเปลี่ยนกระเป๋าสตางค์ (วันดีทั่วไปตามปฏิทินจีนและกาลโยค · ใช้ได้กับงานซื้อของ/เริ่มต้นใหม่)
function walletDay(ce) {
  const days = auspiciousDays(utc(`${ce - 1}-12-31`), 15);
  const pick = days.find((x) => x.purposes.includes('open_shop') || x.purposes.includes('buy_car')) || days[0];
  return pick ? pick.date : null;
}

// ---------- ช่วงเทศกาล + สิ่งที่ควรทำในวันนั้น ----------
// ปีใหม่สากล 25 ธ.ค.–7 ม.ค. · ตรุษจีน 2 วันก่อน (วันจ่าย) ถึงวันที่ 15 (หยวนเซียว) · สงกรานต์ 10–17 เม.ย.
export function seasonFor(date, profile = null) {
  const [y, m, d] = date.split('-').map(Number);
  const me = personOf(profile);
  const today = dayColors(weekdayOf(date));

  if ((m === 12 && d >= 25) || (m === 1 && d <= 7)) {
    const ce = m === 12 ? y + 1 : y;
    const info = yearInfo(ce + 543);
    const tips = [];
    if (m === 12 && d < 31) tips.push('เตรียมรับปีใหม่: จัดบ้าน เคลียร์ของที่ไม่ใช้ และวางแผนทำบุญวันแรกของปี');
    if (m === 12 && d === 31) tips.push('คืนนี้สวดมนต์ข้ามปีหรือนั่งสมาธิก่อนเที่ยงคืน แล้วตั้งเป้าหมายสำหรับปีใหม่');
    if (m === 1 && d === 1) tips.push(`ตักบาตรตอนเช้า ขอพรผู้ใหญ่ และใส่เสื้อใหม่สี${today.work}เสริมงาน หรือสี${today.money}เสริมเงิน เลี่ยงสี${today.avoid}`);
    if (m === 1 && d <= 5) tips.push('ไหว้พระ 3 หรือ 9 วันช่วง 1–5 ม.ค. ถ้าไปไม่ได้ สวดมนต์ที่บ้านแทนได้');
    if (m === 12 && d === 25) tips.push(`ปีหน้า ${info.be} เป็นปี${info.animal.split(' ')[0]} ธาตุ${info.element} · วันขึ้นปีใหม่ตรงกับวัน${info.newYearDay.day}`);
    const wd = walletDay(ce);
    if (me && (m === 12 || d >= 2)) {
      const upcoming = wd && wd >= date; // วันที่แนะนำผ่านไปแล้ว → ไม่บอก
      tips.push(`เปลี่ยนกระเป๋าสตางค์ใบใหม่สี${dayColors(me.weekday).money} (สีเสริมการเงินของคนเกิดวัน${DAY_TH[me.weekday]})${upcoming ? ` · วันที่แนะนำ ${thDate(wd)}` : ''}`);
    }
    const c = me && info.chong.find((x) => x.animal === me.animal);
    if (c) tips.push(`ปีเกิด${me.animal.split(' ')[0]}ของคุณ${c.direct ? 'ชงตรง' : 'ชงร่วม'}กับปี${info.animal.split(' ')[0]} นิยมไหว้แก้ชงช่วงตรุษจีน`);
    // ข้อความสั้นสำหรับแจ้งเตือน (สีของวันมีในข้อความแจ้งเตือนอยู่แล้ว)
    const push = m === 1 && d === 1 ? 'ตักบาตรตอนเช้า ขอพรผู้ใหญ่ และใส่เสื้อใหม่รับปีใหม่' : tips[0];
    return { key: 'newyear', title: `ต้อนรับปีใหม่ ${info.be}`, tips, push, belief: BELIEF };
  }

  const cny = CNY[y];
  if (cny) {
    const off = (utc(date) - utc(cny)) / 864e5;
    if (off >= -2 && off <= 14) {
      const info = yearInfo(y + 543);
      const tips = [];
      if (off === -2) tips.push('วันจ่าย: เตรียมของไหว้ตรุษจีน ผลไม้มงคล และอั่งเปา');
      if (off === -1) tips.push('วันไหว้: ไหว้เจ้าที่ ไหว้บรรพบุรุษ และไหว้ผีไม่มีญาติ');
      if (off === 0) tips.push(`วันเที่ยว (ตรุษจีน) เริ่มปี${info.animal.split(' ')[0]}: ใส่สีแดงหรือสีมงคล ให้อั่งเปา เลี่ยงการทะเลาะและการกวาดบ้าน`);
      if (off === 14) tips.push('วันหยวนเซียว (15 ค่ำ เดือน 1): ไหว้เทพเจ้า ขอพรให้ปีนี้ราบรื่น');
      const c = me && info.chong.find((x) => x.animal === me.animal);
      if (c && off >= 0) tips.push(`ปีเกิด${me.animal.split(' ')[0]}ของคุณ${c.direct ? 'ชงตรง' : 'ชงร่วม'}กับปีนี้ (${c.relations.join(', ')}) นิยมไหว้ไท่ส่วยเอี๊ยแก้ชงช่วงต้นปีจีน`);
      if (!tips.length) tips.push(`ช่วงเทศกาลตรุษจีน ปี${info.animal.split(' ')[0]}: ทำบุญ ไหว้พระ และพูดแต่สิ่งดี ๆ`);
      return { key: 'cny', title: `ตรุษจีน ปี${info.animal.split(' ')[0]}`, tips, push: tips[0], belief: BELIEF };
    }
  }

  if (m === 4 && d >= 10 && d <= 17) {
    const info = yearInfo(y + 543);
    const tips = [];
    if (d <= 12) tips.push('เตรียมรับสงกรานต์: วางแผนกลับบ้าน ทำบุญ และรดน้ำดำหัวผู้ใหญ่');
    if (d >= 13 && d <= 15) tips.push('รดน้ำดำหัวขอพรผู้ใหญ่ ทำบุญตักบาตร และก่อเจดีย์ทรายเข้าวัด');
    if (d >= 16) tips.push(`ปีใหม่ไทย จ.ศ. ${info.kala.cs}: วันธงชัยคือวัน${info.kala.thongchai} (เรื่องสิ่งของ สถานที่) · วันอธิบดีคือวัน${info.kala.athibodi} (เรื่องคน อำนาจ) · เลี่ยงงานมงคลวัน${info.kala.ubat}และวัน${info.kala.lokawinat}`);
    return { key: 'songkran', title: `สงกรานต์ ${info.be}`, tips, push: tips[0], belief: BELIEF };
  }
  return null;
}

// ---------- ข้อความแจ้งเตือนรายวัน (06:00 น.) ----------
export function dailyPush(profile = {}, nowMs = Date.now()) {
  const date = new Date(nowMs + TZ).toISOString().slice(0, 10);
  const c = dayColors(weekdayOf(date));
  const colors = `วัน${c.day}ใส่สี${c.work}เสริมงาน สี${c.money}เสริมเงิน เลี่ยงสี${c.avoid}`;
  const s = seasonFor(date, profile);
  const tip = s && s.push ? ` · ${s.push}` : '';
  let body = `${colors}${tip}`;
  if (body.length > 140) body = `${body.slice(0, 139)}…`;
  return { title: s ? `ดวงวันนี้ · ${s.title} ☀️` : 'ดวงวันนี้มาแล้ว ☀️', body };
}

// ---------- ปฏิทินสีเสื้อมงคลทั้งปี (พ.ศ.) ----------
export function yearCalendar(be) {
  const ce = be - 543;
  const out = [];
  for (let t = Date.UTC(ce, 0, 1); t < Date.UTC(ce + 1, 0, 1); t += 864e5) {
    const date = iso(t);
    const [y, m, d] = date.split('-').map(Number);
    const wd = new Date(t).getUTCDay();
    const lu = thaiLunar(y, m, d);
    out.push({
      date, day: DAY_TH[wd], colors: dayColorCodes(wd), ...(wd === 3 ? { colorsNight: dayColorCodes(3, true) } : {}),
      wanPhra: !!(lu && lu.wanPhra), lunar: lu ? lu.text : null,
      kala: kalayogOfDay(y, m, d).tags.map((x) => x.name),
      ...(CNY[ce] === date ? { cny: true } : {}),
      ...(m === 4 && d >= 13 && d <= 15 ? { songkran: true } : {}),
    });
  }
  return out;
}

