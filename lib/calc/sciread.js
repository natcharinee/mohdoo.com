// ===== ใบผลดวงเฉพาะศาสตร์: ปาจื้อ · จื่อเวยโต่วซู่ · อี้จิง · มหาโบตะ · ฉีเหมินตุนเจี่ย · เหมยฮวาอี้ซู่ · ทักษามหายุค =====
// ทุกข้อความมาจากผลคำนวณของตัวคำนวณศาสตร์นั้น (chart.js / iching.js) + ตารางความหมายในคลังตำรา (kb.js)
// ไม่แต่งความหมายเอง · ความหมายในตำราส่วนใหญ่ยังเป็นร่างที่รอหมอดูของทีมตรวจ
// ระดับดวง (ดาว 2–5) เป็นกฎอย่างง่ายที่อ่านจากผลคำนวณ ระบุเกณฑ์ไว้ใน basis ของแต่ละศาสตร์
import { kbRows } from './kb.js';
import { computeChart } from './chart.js';
import { castCoins, ichingText, ichingScore } from './iching.js';
import { baziDeepText } from './bazi.js';
import { ziweiText, ziweiYearText } from './ziwei.js';
import { mahaboteText } from './mahabote.js';
import { qimenText } from './qimen.js';
import { meihuaText } from './meihua.js';
import { taksaYukText } from './taksayuk.js';
import { STEMS } from './chinese.js';
import { starRow, doorRow } from './qimen.js';

const clamp = (n) => Math.max(2, Math.min(5, Math.round(n)));
const ELEM = ['ไม้', 'ไม้', 'ไฟ', 'ไฟ', 'ดิน', 'ดิน', 'ทอง', 'ทอง', 'น้ำ', 'น้ำ'];
const TOPICS = ['การงาน', 'การเงิน', 'ความรัก', 'ครอบครัว', 'สุขภาพ', 'การเรียน'];
const topicOf = (t) => TOPICS.find((k) => String(t || '').includes(k)) || '';
const band = (lv) => (lv >= 4 ? 'good' : lv === 3 ? 'mid' : 'low');
const SCI_NAME = { bazi: 'ปาจื้อ', ziwei: 'จื่อเวยโต่วซู่', iching: 'อี้จิง', mahabote: 'มหาโบตะ', qimen: 'ฉีเหมินตุนเจี่ย', meihua: 'เหมยฮวาอี้ซู่', taksayuk: 'ทักษามหายุค' };

export function scienceOf(entry = {}) {
  const t = `${entry.title || ''} ${entry.svc || ''}`;
  if (entry.svc === 'iching' || /อี้จิง/.test(t)) return 'iching';
  if (/ปาจื้อ/.test(t)) return 'bazi';
  if (/จื่อเวย/.test(t)) return 'ziwei';
  if (/มหาโบตะ/.test(t)) return 'mahabote';
  if (/ฉีเหมิน/.test(t)) return 'qimen';
  if (/เหมยฮวา/.test(t)) return 'meihua';
  if (/ทักษามหายุค/.test(t) && !/ไพ่/.test(t)) return 'taksayuk';
  return null;
}

const pack = (sci, lv, basis, reasons, detail, content) => ({ score: lv, basis, reasons, detail, sci: { id: sci, name: SCI_NAME[sci], ...content } });

// ---------- ปาจื้อ ----------
// ระดับ: เริ่ม 3 · ปีจรประสาน (六合/三合/三會/ห้าประสานก้าน) +1 ต่อรายการ · ปะทะ/เบียดเบียน/ลงโทษ −1 ต่อรายการ
const BAZI_GOOD = /combine|meet/, BAZI_BAD = /clash|harm|punish/;
const REL_TH = { combine6: 'หกประสาน', combine3: 'สามประสาน', meet3: 'สามชุมนุม', clash: 'ปะทะ', harm: 'เบียดเบียน', punish: 'ลงโทษ', punish3: 'สามลงโทษ', selfpunish: 'ลงโทษตัวเอง' };
function readBazi(c, topic) {
  const b = c.baziDeep;
  if (!b || !b.flow || !b.flow.year) return null;
  const gods = kbRows('baziGods');
  const dm = STEMS[b.dayMasterIndex], el = ELEM[b.dayMasterIndex];
  const fy = b.flow.year, lk = b.flow.luck;
  const fyGod = gods[fy.stemGod];
  const rel = fy.relations || [];
  const pos = rel.filter((r) => BAZI_GOOD.test(r.kind)).length, neg = rel.filter((r) => BAZI_BAD.test(r.kind)).length;
  const lv = clamp(3 + pos - neg);
  const want = { การงาน: [6, 7], การเงิน: [4, 5], การเรียน: [8, 9], ครอบครัว: [8, 9], ความรัก: c.male ? [4, 5] : [6, 7] }[topic] || [];
  const hits = [];
  b.pillars.forEach((p) => {
    if (p.stemGod != null && want.includes(p.stemGod)) hits.push({ at: `ก้านเสา${p.label}`, g: gods[p.stemGod] });
    p.hidden.forEach((h) => { if (want.includes(h.god)) hits.push({ at: `ก้านซ่อนเสา${p.label}`, g: gods[h.god] }); });
  });
  const relText = rel.map((r) => `${r.names} ${REL_TH[r.kind] || r.kind}${r.with ? `กับเสา${(b.pillars.find((p) => p.key === r.with) || {}).label || ''}` : ''}`).join(' · ');
  const answer = [
    `ธาตุประจำตัวตามผังปาจื้อคือ ${dm} (${el}) ปีนี้เป็นปี ${fy.text} ก้านปีจรเป็น ${fyGod.zh} ต่อดวงของคุณ คือ${fyGod.mean}`,
    topic ? (hits.length
      ? `เรื่อง${topic} ผังมี ${[...new Map(hits.map((h) => [`${h.at}${h.g.zh}`, h])).values()].slice(0, 2).map((h) => `${h.g.zh} ที่${h.at}`).join(' และ ')}: ${hits[0].g.mean}`
      : `เรื่อง${topic} ไม่พบดาวที่เกี่ยวข้องชัดที่ก้านหรือก้านซ่อนในผัง ให้ดูจังหวะจากวัยจร ${lk ? lk.text : ''} แทน`) : '',
  ].filter(Boolean).join(' · ');
  const verse = {
    good: [`ธาตุ${el}ตั้งมั่นอยู่กลางดวง`, `ปี${fy.text}เปิดช่วงเกื้อหนุน`, `ก้าน${fyGod.zh}ชี้ทางที่ควรไป`, 'ลงมือเรื่อย ๆ ผลสุกในไม่ช้า'],
    mid: [`ธาตุ${el}ประจำตัวเป็นหลักใจ`, `ปี${fy.text}ผ่านมาทั้งดีทั้งทดสอบ`, `ก้าน${fyGod.zh}บอกให้รู้จังหวะ`, 'ค่อย ๆ ก้าวไปอย่าใจร้อน'],
    low: [`ธาตุ${el}ประจำตัวต้องตั้งหลัก`, `ปี${fy.text}มีแรงปะทะให้ระวัง`, `ก้าน${fyGod.zh}เตือนให้รู้เท่าทัน`, 'พักตั้งหลักก่อน แล้วค่อยเดินต่อ'],
  }[band(lv)];
  const overall = `ปีจร ${fy.text} ${rel.length ? `มีความสัมพันธ์กับผังเดิม: ${relText}` : 'ไม่ได้ปะทะหรือประสานกับกิ่งในผังเดิมโดยตรง'} ${lk ? `· วัยจรปัจจุบัน ${lk.text} (${gods[lk.stemGod].zh})` : ''}`.trim();
  const advice = [
    neg ? 'ปีนี้มีแรงปะทะกับผังเดิม เรื่องใหญ่ให้ชะลอและตรวจสอบสองรอบก่อนตัดสินใจ' : 'ปีนี้ไม่มีแรงปะทะกับผังเดิมโดยตรง เป็นจังหวะวางแผนต่อเนื่อง',
    pos ? 'มีกิ่งประสานกับผังเดิม ผู้ร่วมงานหรือผู้ใหญ่ช่วยได้ ลองขอคำแนะนำ' : `ใช้ลักษณะของ ${fyGod.zh} ให้เป็นประโยชน์: ${fyGod.mean.split(' ').slice(0, 3).join(' ')}`,
    hits.length ? `เรื่อง${topic} ผังมีดาวหนุน ใช้จุดเด่นนี้เป็นแนวทาง` : 'ผลปาจื้อเป็นแนวโน้ม ใช้ประกอบการตัดสินใจร่วมกับข้อมูลจริง',
  ];
  return pack('bazi', lv, 'ปาจื้อ: ปีจรเทียบผังเดิม', [`ธาตุประจำตัว ${dm} (${el})`, `ปีจร ${fy.text}`, rel.length ? relText : 'ไม่มีกิ่งปะทะ/ประสาน'], baziDeepText(b), { verse, answer, overall, advice });
}

// ---------- จื่อเวยโต่วซู่ ----------
// ระดับ: เริ่ม 3 · สี่ฮั่วของปีจร 化祿/權/科 +0.5 ต่อรายการ · 化忌 −1 · ถ้าสี่ฮั่วตกวังที่ถามให้ถ่วงน้ำหนักเป็น 2 เท่า
const ZW_PALACE = { การงาน: 8, การเงิน: 4, ความรัก: 2, ครอบครัว: 9, สุขภาพ: 5, การเรียน: 11 };
function readZiwei(c, topic) {
  const z = c.ziwei, y = c.ziweiYear;
  if (!z || !z.computed || !y) return null;
  const pal = kbRows('ziweiPalaces'), stars = kbRows('ziweiStars'), sh = kbRows('ziweiSihua');
  const pi = ZW_PALACE[topic] ?? 0;
  const mainOf = (i) => z.palaces[i].stars.map((k) => stars.find((s) => s.id === k)).filter(Boolean);
  let list = mainOf(pi), borrowed = false;
  if (!list.length) { list = mainOf((pi + 6) % 12); borrowed = true; }
  const starName = (k) => (stars.find((s) => s.id === k) || {}).zh || k;
  const natalIdx = (zh) => z.palaces.findIndex((p) => p.name === zh);
  const yearPal = natalIdx(y.palace.natal);
  const onTopic = (y.sihua || []).filter((x) => natalIdx(x.natal) === pi);
  let lv = 3;
  (y.sihua || []).forEach((x) => { const w = natalIdx(x.natal) === pi ? 2 : 1; lv += x.kind === '忌' ? -1 * w : 0.5 * w; });
  lv = clamp(lv);
  const shName = (k) => (sh.find((s) => s.zh === `化${k}`) || {}).th || k;
  const answer = [
    `ตามผังจื่อเวย ${pal[pi].zh} (${pal[pi].th}) ${list.length ? `${borrowed ? 'ไม่มีดาวหลักในวัง จึงยืมดาวจากวังตรงข้าม ' : 'มีดาว '}${list.slice(0, 2).map((s) => `${s.zh} (${s.th})`).join(' ')}: ${list[0].mean}` : 'ยังไม่มีดาวหลักทั้งวังนี้และวังตรงข้าม'}`,
    `ปีนี้วังชะตาจรซ้อนอยู่ที่ ${pal[yearPal].zh} (${pal[yearPal].th}) ของดวงเดิม: ${pal[yearPal].mean}`,
    onTopic.length ? `สี่ฮั่วของปีตกวังเรื่องนี้: ${onTopic.map((x) => `化${x.kind} (${shName(x.kind)}) ที่ดาว${starName(x.star)}`).join(' ')}` : '',
  ].filter(Boolean).join(' · ');
  const verse = {
    good: [`${pal[pi].th}มีดาวนำทาง`, `จรปีนี้ซ้อน${pal[yearPal].th}`, 'สี่ฮั่วเกื้อให้เรื่องราบรื่น', 'ลงมือตามจังหวะแล้วโอกาสจะมา'],
    mid: [`${pal[pi].th}มีดาวนำทาง`, `จรปีนี้ซ้อน${pal[yearPal].th}`, 'สี่ฮั่วมีทั้งหนุนทั้งเตือน', 'ค่อยเป็นค่อยไปอย่ารีบร้อน'],
    low: [`${pal[pi].th}ต้องดูแลใกล้ชิด`, `จรปีนี้ซ้อน${pal[yearPal].th}`, 'สี่ฮั่วชี้จุดติดค้างที่ต้องใส่ใจ', 'ชะลอแล้วสะสางทีละเรื่อง'],
  }[band(lv)];
  const dec = y.decade;
  const overall = `ปีจันทรคติจีน ${y.year} วังชะตาจรอยู่ที่ ${pal[yearPal].zh} ${dec ? `· 大限ปัจจุบัน อายุ ${dec.from}–${dec.to} ปี อยู่ที่วัง${dec.natal}` : ''}`.trim();
  const bad = (y.sihua || []).find((x) => x.kind === '忌');
  const advice = [
    bad ? `ปีนี้ 化忌 ตก${(z.palaces[natalIdx(bad.natal)] ? pal[natalIdx(bad.natal)].th : bad.natal)} ให้ใส่ใจเรื่องนั้นเป็นพิเศษ ไม่ปล่อยค้าง` : 'ปีนี้ไม่มี 化忌 ตกวังสำคัญ เป็นจังหวะสะสางเรื่องค้าง',
    `ใช้ความหมายของ ${pal[yearPal].th} เป็นโจทย์ประจำปี: ${pal[yearPal].mean.split(' ').slice(0, 4).join(' ')}`,
    'ผลจื่อเวยเป็นแนวโน้ม ใช้ประกอบการตัดสินใจร่วมกับข้อมูลจริง',
  ];
  return pack('ziwei', lv, 'จื่อเวย: สี่ฮั่วของปีจร', [`${pal[pi].zh}`, `วังจร ${pal[yearPal].zh}`], `${ziweiText(z)}\n${ziweiYearText(y)}`, { verse, answer, overall, advice });
}

// ---------- อี้จิง ----------
function readIching(entry, at) {
  const q = (entry.data && entry.data.question) || entry.question || '';
  const r = castCoins(`${at}|${q}`);
  const lv = ichingScore(r);
  const p = r.primary, rel = r.relating;
  const answer = `โยนเหรียญได้ฉบับที่ ${p.n} ${p.zh} ${p.th}: ${p.mean}${r.changing.length ? ` · เส้นเปลี่ยน ${r.changing.length} เส้น (เส้นที่ ${r.changing.join(', ')}) เรื่องกำลังขยับไปสู่ฉบับที่ ${rel.n} ${rel.zh} ${rel.th}: ${rel.mean}` : ' · ไม่มีเส้นเปลี่ยน ทิศทางของเรื่องคงที่ตามฉบับนี้'}`;
  const verse = {
    good: [`ได้ฉบับ ${p.zh} ${p.th.split(' ')[0]}`, 'ลมฟ้าเปิดทางให้เดินหน้า', r.changing.length ? `เส้นเปลี่ยนชี้ไปสู่ ${rel.th.split(' ')[0]}` : 'ทิศทางมั่นคงไม่แปรเปลี่ยน', 'ตั้งใจแน่วแน่แล้วผลจะตามมา'],
    mid: [`ได้ฉบับ ${p.zh} ${p.th.split(' ')[0]}`, 'จังหวะมีทั้งเปิดและปิด', r.changing.length ? `เส้นเปลี่ยนชี้ไปสู่ ${rel.th.split(' ')[0]}` : 'ทิศทางยังคงเดิม', 'ใจเย็นแล้วดูจังหวะต่อไป'],
    low: [`ได้ฉบับ ${p.zh} ${p.th.split(' ')[0]}`, 'จังหวะนี้ยังติดขัดเล็กน้อย', r.changing.length ? `เส้นเปลี่ยนชี้ไปสู่ ${rel.th.split(' ')[0]}` : 'ต้องรอให้สถานการณ์คลี่คลาย', 'ถอยตั้งหลักแล้วค่อยเริ่มใหม่'],
  }[band(lv)];
  const overall = `ฉบับตั้งต้น ${p.n} ${p.zh} ${p.th}${rel ? ` → ฉบับผล ${rel.n} ${rel.zh} ${rel.th}` : ''} (โยน 6 ครั้ง · เปิดใบซ้ำได้ฉบับเดิม)`;
  const advice = [
    `อ่านฉบับ ${p.th.split(' ')[0]} เป็นคำเตือนหลัก: ${p.mean.split(' ').slice(0, 5).join(' ')}`,
    rel ? `เส้นเปลี่ยนบอกทิศทางต่อไป: ${rel.mean.split(' ').slice(0, 5).join(' ')}` : 'ไม่มีเส้นเปลี่ยน ให้ยึดตามฉบับตั้งต้นต่อไป',
    'อี้จิงให้แนวทาง ไม่ใช่คำตัดสิน ผลสุดท้ายอยู่ที่การกระทำของเรา',
  ];
  return pack('iching', lv, 'อี้จิง', [`ได้ฉบับที่ ${p.n} ${p.zh}${rel ? ` → ${rel.n} ${rel.zh}` : ''}`], ichingText(r), { verse, answer, overall, advice });
}

// ---------- มหาโบตะ ----------
// ระดับ (อ่านจากน้ำเสียงของความหมายเรือน): อธิปติ ยาซา ไตก์ = 5 · อะตุน ปุติ = 4 · บินกะ มรณะ = 3
const MB_LV = { Adipati: 5, Yaza: 5, Thike: 5, Atun: 4, Puti: 4, Binga: 3, Marana: 3 };
function readMahabote(c) {
  const m = c.mahabote;
  if (!m || !m.house) return null;
  const lv = MB_LV[m.house.id] || 3;
  const h = m.house;
  const answer = `ตามมหาโบตะ คุณเกิดวัน${m.planet} (สัตว์ประจำวัน ${m.animal}) ปีพม่า ${m.myanmarYear} ตกเรือน${h.th}: ${h.mean}`;
  const verse = {
    good: [`วัน${m.planet}มี${m.animal}เป็นสัญลักษณ์`, `เรือน${h.th}เปิดทางอยู่ข้างหน้า`, 'บารมีเก่าช่วยหนุนนำ', 'ก้าวต่อไปด้วยใจมั่นคง'],
    mid: [`วัน${m.planet}มี${m.animal}เป็นสัญลักษณ์`, `เรือน${h.th}มีทั้งเปิดทั้งเตือน`, 'รู้จักจังหวะแล้วใจจะนิ่ง', 'ก้าวต่อไปทีละก้าวอย่างตั้งใจ'],
    low: [`วัน${m.planet}มี${m.animal}เป็นสัญลักษณ์`, `เรือน${h.th}ให้บทเรียนไม่น้อย`, 'ความยากคือสิ่งที่หล่อหลอมเรา', 'ตั้งหลักแล้วเดินต่ออย่างอดทน'],
  }[band(lv)];
  const overall = `เรือน${h.th} · ดาววันเกิด ${m.planet} · สัตว์ประจำวัน ${m.animal} · ปีพม่า ${m.myanmarYear}${m.notes && m.notes.length ? ` (${m.notes[0]})` : ''}`;
  const advice = [
    `ใช้ลักษณะของเรือน${h.th}ให้เป็นประโยชน์: ${h.mean.split(' ').slice(0, 4).join(' ')}`,
    `นึกถึง${m.animal}สัตว์ประจำวันเกิดเป็นเครื่องเตือนใจให้มั่นคง`,
    'ผลมหาโบตะเป็นแนวโน้มตามตำรา ใช้ประกอบการตัดสินใจร่วมกับข้อมูลจริง',
  ];
  return pack('mahabote', lv, 'มหาโบตะ: เรือนเกิด', [`เรือน${h.th}`, `ดาว${m.planet}`], mahaboteText(m), { verse, answer, overall, advice });
}


// ---------- ฉีเหมินตุนเจี่ย ----------
// ระดับ: กฎอย่างง่ายของระบบ อ่านจากชนิดของประตูผู้นำ (值使) · 開門 生門 = 5 · 休門 = 4 · 景門 杜門 = 3 · 傷門 驚門 死門 = 2
// ผังเป็นของ "เวลาที่ถาม" (ไม่ใช่ดวงกำเนิด) · ระบบยังไม่แยกวังตามเรื่อง จึงไม่ใช้หัวข้อเรื่องในการเลือกวัง
export const QIMEN_DOOR_LV = { 開門: 5, 生門: 5, 休門: 4, 景門: 3, 杜門: 3, 傷門: 2, 驚門: 2, 死門: 2 };
export function readQimen(c, topic) {
  const q = c && c.qimen;
  if (!q || !q.computed || !q.zhifu || !(q.zhifu.door in QIMEN_DOOR_LV)) return null;
  const star = starRow(kbRows('qimenStars'), q.zhifu.palace), door = doorRow(kbRows('qimenDoors'), q.zhifu.palace);
  if (!star || !door) return null;
  const lv = QIMEN_DOOR_LV[q.zhifu.door];
  const zf = q.zhifu;
  const answer = `ตามผังฉีเหมินของเวลาที่ถาม (${q.when.date} ${q.when.clock} น.) ประตูผู้นำคือ ${zf.door} (${door.th}): ${door.mean} · ดาวผู้นำคือ ${zf.star} (${star.th}): ${star.mean}${topic ? ` · ผังนี้ดูจังหวะรวมของช่วงเวลา ระบบยังไม่แยกวังตามเรื่อง${topic}` : ''}`;
  const verse = {
    good: [`${door.th}อยู่ตรงหน้า`, `ดาว${star.th.split(' ')[0]}นำทางจังหวะนี้`, 'เวลานี้เอื้อให้ลงมือด้วยความรอบคอบ', 'ก้าวไปตามจังหวะแล้วดูผลทีละขั้น'],
    mid: [`${door.th}บอกให้ดูจังหวะ`, `ดาว${star.th.split(' ')[0]}นำทางจังหวะนี้`, 'มีทั้งช่องให้เดินและเรื่องให้ชั่งใจ', 'ค่อยเป็นค่อยไปแล้วจะเห็นทางชัดขึ้น'],
    low: [`${door.th}เตือนให้ระวังจังหวะ`, `ดาว${star.th.split(' ')[0]}นำทางจังหวะนี้`, 'ช่วงเวลานี้เหมาะกับการรอและเตรียมตัว', 'ชะลอเรื่องใหญ่ไว้ก่อนแล้วค่อยเลือกเวลาใหม่'],
  }[band(lv)];
  const overall = `ผังเวลา ${q.when.date} ${q.when.clock} น. · 節氣 ${q.term} · ${q.dun === 'yang' ? '陽遁' : '陰遁'} ${q.yuan}元 局${q.ju} · 旬首 ${zf.xun} (ซ่อน六儀 ${zf.yi})`;
  const advice = [
    `ใช้ความหมายของ${door.th}เป็นแนวทางของเวลานี้: ${door.mean.split(' ').slice(0, 4).join(' ')}`,
    'ผังฉีเหมินเป็นของช่วงเวลาที่ถาม ถ้าอยากเปรียบเทียบให้ถามใหม่ในเวลาอื่นและดูว่าประตูเปลี่ยนไปอย่างไร',
    'ผลฉีเหมินเป็นแนวโน้ม ไม่ฟันธง ใช้ประกอบการตัดสินใจร่วมกับข้อมูลจริง · แต่ละสำนักใช้สูตรต่างกัน',
  ];
  return pack('qimen', lv, 'ฉีเหมิน: ระดับจากชนิดของประตูผู้นำ (開生=5 · 休=4 · 景杜=3 · 傷驚死=2 · เป็นกฎอย่างง่ายของระบบ)', [`ประตูผู้นำ ${zf.door}`, `ดาวผู้นำ ${zf.star}`], qimenText(q), { verse, answer, overall, advice });
}

// ---------- เหมยฮวาอี้ซู่ ----------
// ระดับ: เฉลี่ยระดับกว้าเดิมกับกว้าเปลี่ยนในตำรา แล้วปรับตามความสัมพันธ์ 體用 (用生體 +1 · 比和 +0.5 · 體克用 0 · 體生用 −0.5 · 用克體 −1) ปัดและจำกัด 2–5
const MH_ADJ = { yong_gen_ti: 1, same: 0.5, ti_ke_yong: 0, ti_gen_yong: -0.5, yong_ke_ti: -1 };
const MH_REL_KEYS = ['yong_gen_ti', 'ti_gen_yong', 'same', 'yong_ke_ti', 'ti_ke_yong'];
export const meihuaLevel = (m) => clamp((m.ben.lv + m.bian.lv) / 2 + (MH_ADJ[m.tiyong] ?? 0));
export function readMeihua(c, topic) {
  const m = c && c.meihua;
  if (!m || !m.computed || !m.ben || !m.bian) return null;
  const rel = kbRows('meihuaRelations')[MH_REL_KEYS.indexOf(m.tiyong)];
  if (!rel) return null;
  const lv = meihuaLevel(m);
  const answer = `ตามเหมยฮวาอี้ซู่ ตั้งกว้าจากเวลาที่ถาม ได้กว้าเดิม ${m.ben.zh} ${m.ben.th}: ${m.ben.mean} · กว้าเปลี่ยน ${m.bian.zh} ${m.bian.th}: ${m.bian.mean} · ความสัมพันธ์ห้าธาตุของฝ่ายเรากับเรื่อง: ${rel.zh} (${rel.th}) — ${rel.mean}${topic ? ` · ผังนี้ตั้งจากเวลาที่ถาม ดูแนวโน้มของเรื่อง${topic}โดยรวม` : ''}`;
  const verse = {
    good: [`กว้าเดิม ${m.ben.zh} ${m.ben.th.split(' ')[0]}`, `เปลี่ยนสู่ ${m.bian.zh} ${m.bian.th.split(' ')[0]}`, `${rel.th}เกื้อให้เรื่องราบรื่น`, 'ตั้งใจลงมือแล้วดูผลต่อเนื่อง'],
    mid: [`กว้าเดิม ${m.ben.zh} ${m.ben.th.split(' ')[0]}`, `เปลี่ยนสู่ ${m.bian.zh} ${m.bian.th.split(' ')[0]}`, `${rel.th}บอกให้ชั่งน้ำหนัก`, 'ค่อยเป็นค่อยไปแล้วทางจะชัด'],
    low: [`กว้าเดิม ${m.ben.zh} ${m.ben.th.split(' ')[0]}`, `เปลี่ยนสู่ ${m.bian.zh} ${m.bian.th.split(' ')[0]}`, `${rel.th}เตือนให้ระวังแรงต้าน`, 'ชะลอแล้วเตรียมตัวให้พร้อมก่อน'],
  }[band(lv)];
  const overall = `ตั้งกว้าจากเวลาที่ถาม · เดิม ${m.ben.zh} (ฉบับที่ ${m.ben.n}) → เปลี่ยน ${m.bian.zh} (ฉบับที่ ${m.bian.n}) · เส้นเปลี่ยน ${m.moving} · 體 ${m.ti.trigram} ธาตุ${m.ti.element} · 用 ${m.yong.trigram} ธาตุ${m.yong.element}`;
  const advice = [
    `อ่านกว้าเดิมเป็นสภาพตอนนี้: ${m.ben.mean.split(' ').slice(0, 5).join(' ')}`,
    `กว้าเปลี่ยนชี้ผลปลายทาง: ${m.bian.mean.split(' ').slice(0, 5).join(' ')}`,
    'ผลเหมยฮวาเป็นแนวโน้มของเรื่องที่ถามในเวลานั้น ไม่ฟันธง ใช้ประกอบการตัดสินใจร่วมกับข้อมูลจริง',
  ];
  return pack('meihua', lv, 'เหมยฮวา: เฉลี่ยกว้าเดิมกับกว้าเปลี่ยน ปรับตามความสัมพันธ์ 體用', [`กว้าเดิม ${m.ben.zh}`, `กว้าเปลี่ยน ${m.bian.zh}`, `${rel.zh}`], meihuaText(m), { verse, answer, overall, advice });
}

// ---------- ทักษามหายุค (ผังที่ 1) ----------
// เอกสารสอนไม่มีเกณฑ์ตัดสินดีร้ายของแต่ละภูมิ จึงให้ระดับกลาง (3) เสมอ · เลือกตำแหน่งทักษาที่ตรงเรื่องจากชื่อบทบาทและความหมายในตำรา
export const TAKSAYUK_TOPIC_ROLE = { การงาน: ['เดช', 'อุตสาหะ'], การเงิน: ['ศรี', 'มูละ'], ความรัก: ['ศรี', 'บริวาร'], ครอบครัว: ['บริวาร', 'มนตรี'], สุขภาพ: ['อายุ'], การเรียน: ['มนตรี', 'อุตสาหะ'] };
export function readTaksaYuk(c, topic) {
  const t = c && c.taksaYuk;
  if (!t || !t.computed || !t.chart1 || !t.chart1.length) return null;
  const want = TAKSAYUK_TOPIC_ROLE[topic];
  const rows = want ? t.chart1.filter((x) => want.includes(x.role)) : t.chart1;
  const show = (x) => `${x.role} ภูมิ${x.bhumi} ดาว${x.planet}: ${x.mean}`;
  const answer = `ตามทักษามหายุคผังที่ 1 (ตั้งบริวารที่ภูมิปี ${t.year.bhumi} · ปี${t.year.animal}) ${want ? `เรื่อง${topic}ดูที่ ` : 'ตำแหน่งทักษาทั้งแปดคือ '}${rows.map(show).join(' · ')}`;
  const amb = t.weekday.ambiguous ? ' · วันอาทิตย์แต่ไม่ทราบเวลาเกิด แยกกลางวัน/กลางคืนไม่ได้ (ผังที่ 1 ไม่เปลี่ยน แต่ค่าวาสนาอาจต่าง)' : '';
  const overall = `${t.lunar.text} · ปี${t.year.animal} · วาร${t.weekday.name} · วาสนา ${t.wasana}${amb}`;
  const verse = [`ปี${t.year.animal}ตั้งต้นที่ภูมิ ${t.year.bhumi}`, want ? `เรื่อง${topic}ดูที่${want.join('กับ')}` : 'ทักษาแปดตำแหน่งเรียงรายตามภูมิ', 'ตำราบอกลักษณะ ไม่ได้ตัดสินดีร้าย', 'รู้จุดแข็งจุดอ่อนแล้วเลือกใช้ให้เหมาะ'];
  const advice = [
    want ? `ใช้ตำแหน่ง${want[0]}เป็นโจทย์หลักของเรื่อง${topic}: ${(rows[0] || {}).mean ? rows[0].mean.split(' ').slice(0, 4).join(' ') : ''}` : 'ดูตำแหน่งทักษาที่ตรงกับเรื่องที่ถามก่อน แล้วเทียบกับตำแหน่งอื่นเป็นภาพรวม',
    'ระบบคำนวณเฉพาะผังที่ 1 · ผังที่ 2–6 ดวงจร ฤกษ์ และการจับยามยังไม่คำนวณ จึงยังไม่บอกช่วงเวลาดีร้าย',
    'ผลทักษามหายุคเป็นแนวโน้มตามเอกสารสอนสายเดียว ใช้ประกอบการตัดสินใจร่วมกับข้อมูลจริง',
  ];
  return pack('taksayuk', 3, 'ทักษามหายุค: เอกสารไม่มีเกณฑ์ตัดสินดีร้าย จึงให้ระดับกลาง', [`ภูมิปี ${t.year.bhumi}`, `วาสนา ${t.wasana}`], taksaYukText(t), { verse, answer, overall, advice });
}

// entry = รายการถามดวง · profile = ข้อมูลลูกค้า · คืน null ถ้าไม่ใช่ 7 ศาสตร์นี้หรือข้อมูลยังไม่พอ (ให้ผู้เรียกใช้วิธีเดิม)
export function scienceReading(entry = {}, profile = {}) {
  const sci = scienceOf(entry);
  if (!sci) return null;
  const at = Number(entry.at) || Date.now();
  if (sci === 'iching') return readIching(entry, at);
  const c = computeChart(profile, at);
  if (!c) return null;
  const topic = topicOf(entry.topic);
  if (sci === 'bazi') return readBazi(c, topic);
  if (sci === 'ziwei') return readZiwei(c, topic);
  if (sci === 'qimen') return readQimen(c, topic);
  if (sci === 'meihua') return readMeihua(c, topic);
  if (sci === 'taksayuk') return readTaksaYuk(c, topic);
  return readMahabote(c);
}
