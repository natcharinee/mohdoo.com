// ฉีเหมินตุนเจี่ย (奇門遁甲 · 時家) — เฉพาะชั้นที่ตำราตรงกัน · lib/calc/qimen.js
// ทำ: เสาวัน/ยาม · 陰陽遁 · 局數 (วิธี 拆補) · 地盤 · 旬首/六儀 · 值符 (ดาว) · 值使 (ประตู) · ปลายทาง值符 (วังของก้านยามบนดินจร)
// ยังไม่ทำ: 置閏 · ฟ้า/ประตู/เทพจรครบทุกวัง (ลำดับ 陰遁 ต่างกันตามสำนัก) · 格局 · 刻家 — ห้ามเดา
// ตารางอ้างอิง: 局數 24 節 ตรงกับ kentang2017/kinqimen (config.py) และตำราทั่วไป · 地盤 陽一局/陰九局 ตรงกับตำราคลาสสิก · 值符値使 陽一局 甲子 = 天蓬/休門 (ตำราคลาสสิก)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { qimen, qimenText, QIMEN_JU, yuanOfDay, earthPlate, zhifuOf, STAR_ZH, DOOR_ZH, QIMEN_DEFAULTS } from '../lib/calc/qimen.js';
import { STEMS, BRANCHES } from '../lib/calc/chinese.js';
import { sunReaches } from '../lib/calc/astro.js';
import { setKB, DEFAULT_KB, validateTable, kbRows } from '../lib/calc/kb.js';
import { computeChart, chartText } from '../lib/calc/chart.js';

const s = (ch) => STEMS.indexOf(ch);
const b = (ch) => BRANCHES.indexOf(ch);

test('ju table: 24 solar terms × upper/middle/lower cycle, yang from 冬至 to 芒種, yin from 夏至 to 大雪', () => {
  const t = {
    冬至: [1, 7, 4], 小寒: [2, 8, 5], 大寒: [3, 9, 6], 立春: [8, 5, 2], 雨水: [9, 6, 3], 驚蟄: [1, 7, 4], 春分: [3, 9, 6], 清明: [4, 1, 7], 穀雨: [5, 2, 8], 立夏: [4, 1, 7], 小滿: [5, 2, 8], 芒種: [6, 3, 9],
    夏至: [9, 3, 6], 小暑: [8, 2, 5], 大暑: [7, 1, 4], 立秋: [2, 5, 8], 處暑: [1, 4, 7], 白露: [9, 3, 6], 秋分: [7, 1, 4], 寒露: [6, 9, 3], 霜降: [5, 8, 2], 立冬: [6, 9, 3], 小雪: [5, 8, 2], 大雪: [4, 7, 1],
  };
  assert.equal(Object.keys(QIMEN_JU).length, 24);
  for (const [name, ju] of Object.entries(t)) assert.deepEqual(QIMEN_JU[name].ju, ju, name);
  for (const n of ['冬至', '小寒', '大寒', '立春', '雨水', '驚蟄', '春分', '清明', '穀雨', '立夏', '小滿', '芒種']) assert.equal(QIMEN_JU[n].dun, 'yang', n);
  for (const n of ['夏至', '小暑', '大暑', '立秋', '處暑', '白露', '秋分', '寒露', '霜降', '立冬', '小雪', '大雪']) assert.equal(QIMEN_JU[n].dun, 'yin', n);
});

test('three cycles (三元) by the head-of-talisman day: 符頭 branch 子午卯酉 upper · 寅申巳亥 middle · 辰戌丑未 lower; days in between follow their 符頭', () => {
  const heads = { 甲子: '上', 己巳: '中', 甲戌: '下', 己卯: '上', 甲申: '中', 己丑: '下', 甲午: '上', 己亥: '中', 甲辰: '下', 己酉: '上', 甲寅: '中', 己未: '下' };
  const idx = (txt) => { for (let k = 0; k < 60; k++) if (k % 10 === s(txt[0]) && k % 12 === b(txt[1])) return k; return -1; };
  for (const [h, y] of Object.entries(heads)) {
    for (let off = 0; off < 5; off++) assert.equal(yuanOfDay((idx(h) + off) % 60).yuan, y, `${h}+${off}`);
    assert.equal(yuanOfDay(idx(h)).head, h);
  }
});

test('earth plate: yang 1 → 戊坎1 己坤2 庚震3 辛巽4 壬中5 癸乾6 丁兌7 丙艮8 乙離9 · yin 9 → 戊9 己8 庚7 辛6 壬5 癸4 丁3 丙2 乙1', () => {
  const stems = (dun, ju) => Object.fromEntries(earthPlate(dun, ju).map((p) => [p.palace, p.stem]));
  assert.deepEqual(stems('yang', 1), { 1: '戊', 2: '己', 3: '庚', 4: '辛', 5: '壬', 6: '癸', 7: '丁', 8: '丙', 9: '乙' });
  assert.deepEqual(stems('yin', 9), { 9: '戊', 8: '己', 7: '庚', 6: '辛', 5: '壬', 4: '癸', 3: '丁', 2: '丙', 1: '乙' });
  assert.deepEqual(stems('yang', 7), { 7: '戊', 8: '己', 9: '庚', 1: '辛', 2: '壬', 3: '癸', 4: '丁', 5: '丙', 6: '乙' });
  assert.deepEqual(stems('yin', 4), { 4: '戊', 3: '己', 2: '庚', 1: '辛', 9: '壬', 8: '癸', 7: '丁', 6: '丙', 5: '乙' });
  assert.equal(earthPlate('yang', 1).find((p) => p.palace === 1).name, '坎');
});

test('duty star and duty door: 陽一局 甲子 hour → 天蓬/休門 · 甲戌 hour → 己 at 坤 → 天芮/死門 · 陰九局 甲子 → 天英/景門', () => {
  const z1 = zhifuOf('yang', 1, s('甲'), b('子'));
  assert.deepEqual([z1.xun, z1.yi, z1.star, z1.door, z1.palace], ['甲子', '戊', '天蓬', '休門', 1]);
  const z2 = zhifuOf('yang', 1, s('甲'), b('戌'));
  assert.deepEqual([z2.xun, z2.yi, z2.star, z2.door, z2.palace], ['甲戌', '己', '天芮', '死門', 2]);
  const z3 = zhifuOf('yin', 9, s('甲'), b('子'));
  assert.deepEqual([z3.star, z3.door, z3.palace], ['天英', '景門', 9]);
  // ยามอื่นในรอบเดียวกัน (乙丑 ในรอบ 甲子) ได้ค่าเดียวกัน
  assert.equal(zhifuOf('yang', 1, s('乙'), b('丑')).star, '天蓬');
});

test('六儀 landing in the centre palace: star is 天禽 and the door is the lent 死門 (centre lends to 坤)', () => {
  const z = zhifuOf('yang', 1, s('甲'), b('辰')); // 甲辰旬 → 壬 อยู่วัง 5
  assert.deepEqual([z.yi, z.palace, z.star, z.door], ['壬', 5, '天禽', '死門']);
  assert.equal(STAR_ZH.length, 9);
  assert.equal(DOOR_ZH[4], '死門');
});

// ตัวอย่างประกอบ: 2000-01-01 12:00 (วัน 戊午 · ยาม 戊午: วัน 戊 ยามชวด = 壬 → ยามเที่ยง = 戊) — คำนวณมือตามกฎด้านบน
// ดวงอาทิตย์ 280.7° → 冬至 (270°–285°) → 陽遁 · 符頭 = 甲寅 (วันที่ 50 ของรอบ) → 中元 → 局 7 · ยาม 戊午 อยู่รอบ 甲寅 → 六儀 癸
// ผังดิน 陽7: 戊7 己8 庚9 辛1 壬2 癸3 丁4 丙5 乙6 → 癸 ที่ 3 → 值符 天衝 · 值使 傷門 · ก้านยาม 戊 อยู่วัง 7 → 值符ลงวัง 7 (兌)
test('integrated: 2000-01-01 12:00 → 冬至 · yang · middle cycle · ju 7 · duty star 天衝 · duty door 傷門 · 值符 goes to palace 7', () => {
  const r = qimen(2000, 1, 1, 12, 0);
  assert.equal(r.computed, true);
  assert.equal(r.method, 'chaibu');
  assert.equal(r.day.text, '戊午');
  assert.equal(r.hour.text, '戊午');
  assert.equal(r.term, '冬至');
  assert.deepEqual([r.dun, r.yuan, r.ju], ['yang', '中', 7]);
  assert.equal(r.head, '甲寅');
  assert.deepEqual([r.zhifu.xun, r.zhifu.yi, r.zhifu.star, r.zhifu.door, r.zhifu.palace], ['甲寅', '癸', '天衝', '傷門', 3]);
  assert.equal(r.zhifuTo.palace, 7);
  assert.equal(r.earth.length, 9);
  assert.ok(r.notes.some((n) => /置閏/.test(n)));
});

test('yin season: 2000-07-01 → 夏至 term, yin dun, ju from the 夏至 row', () => {
  const r = qimen(2000, 7, 1, 12, 0);
  assert.equal(r.term, '夏至');
  assert.equal(r.dun, 'yin');
  assert.ok(QIMEN_JU['夏至'].ju.includes(r.ju));
  assert.equal(QIMEN_JU['夏至'].ju['上中下'.indexOf(r.yuan)], r.ju);
});

test('term changes at the exact solar-term moment, and near-boundary times carry a warning', () => {
  const jd285 = sunReaches(285, Date.UTC(2000, 0, 6) / 864e5 + 2440587.5); // 小寒
  const ms = (jd285 - 2440587.5) * 864e5 + 7 * 3600e3; // เวลาไทย
  const t0 = new Date(ms - 3 * 3600e3), t1 = new Date(ms + 3 * 3600e3);
  const at = (t) => qimen(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate(), t.getUTCHours(), t.getUTCMinutes());
  assert.equal(at(t0).term, '冬至');
  assert.equal(at(t1).term, '小寒');
  const near = at(new Date(ms - 20 * 60e3));
  assert.ok(near.notes.some((n) => /ใกล้รอยต่อ節氣/.test(n)));
  assert.ok(!qimen(2000, 1, 1, 12, 0).notes.some((n) => /ใกล้รอยต่อ節氣/.test(n)));
});

test('not computed without the birth time, in the late-zi hour (school choice), or for the 置閏 method', () => {
  const u = qimen(2000, 1, 1, NaN, 0);
  assert.equal(u.computed, false);
  assert.ok(u.pending.some((p) => /ไม่ทราบเวลา/.test(p)));
  const late = qimen(2000, 1, 1, 23, 30);
  assert.equal(late.computed, false);
  assert.ok(late.pending.some((p) => /23:00/.test(p)));
  const next = qimen(2000, 1, 1, 23, 30, { lateZi: 'next' });
  assert.equal(next.computed, true);
  assert.equal(next.day.text, qimen(2000, 1, 2, 0, 30).day.text);
  assert.equal(next.hour.text, qimen(2000, 1, 2, 0, 30).hour.text);
  const zr = qimen(2000, 1, 1, 12, 0, { method: 'zhirun' });
  assert.equal(zr.computed, false);
  assert.ok(zr.pending.some((p) => /置閏/.test(p)));
  assert.equal(QIMEN_DEFAULTS.method, 'chaibu');
});

test('KB tables for qimen: defaults valid, names locked, meanings editable, no fatalistic wording', () => {
  assert.deepEqual(['qimenStars', 'qimenDoors'].map((k) => DEFAULT_KB[k].length), [9, 8]);
  for (const id of ['qimenStars', 'qimenDoors']) assert.ok(validateTable(id, DEFAULT_KB[id]).ok, id);
  const rows = DEFAULT_KB.qimenStars.map((x) => ({ ...x }));
  rows[0].mean = 'ความหมายใหม่ที่ทีมแก้'; rows[0].zh = 'ห้ามแก้';
  const v = validateTable('qimenStars', rows);
  assert.equal(v.data[0].mean, 'ความหมายใหม่ที่ทีมแก้');
  assert.equal(v.data[0].zh, '天蓬');
  assert.equal(validateTable('qimenStars', rows.slice(1)).ok, false);
  const all = ['qimenStars', 'qimenDoors'].flatMap((id) => DEFAULT_KB[id].map((r) => r.mean)).join(' ');
  assert.ok(!/ตาย|มรณะ|มะเร็ง|เลขเด็ด|หวย|อายุสั้น|ฆ่า|บาดเจ็บ/.test(all));
});

test('qimenText: states method + what is not computed, bans recomputation, uses edited KB, marks draft', () => {
  const r = qimen(2000, 1, 1, 12, 0);
  const t = qimenText(r);
  for (const w of ['ฉีเหมินตุนเจี่ย', 'ห้ามคำนวณ', 'ยังไม่คำนวณ', 'ชั้นที่ตำราตรงกัน', '拆補', 'ร่าง', 'แนวโน้ม', '天衝', '傷門']) assert.ok(t.includes(w), w);
  const rows = DEFAULT_KB.qimenStars.map((x) => ({ ...x, mean: x.zh === '天衝' ? 'ความหมายทดสอบจากทีม' : x.mean }));
  setKB({ qimenStars: { data: rows, reviewed: true }, qimenDoors: { data: DEFAULT_KB.qimenDoors, reviewed: true } });
  try { const t2 = qimenText(qimen(2000, 1, 1, 12, 0)); assert.match(t2, /ความหมายทดสอบจากทีม/); assert.ok(!/ร่าง/.test(t2.split('\n')[2] || '')); } finally { setKB({}); }
  assert.match(qimenText(qimen(2000, 1, 1, NaN, 0)), /ไม่ทราบเวลา/);
  assert.equal(qimenText(null), '');
});

test('computeChart/chartText include the qimen chart of the current moment (Thai time)', () => {
  const NOW = Date.UTC(2000, 0, 1, 5, 0); // 12:00 น. เวลาไทย
  const c = computeChart({ birthdate: '1990-08-15' }, NOW);
  assert.equal(c.qimen.computed, true);
  assert.equal(c.qimen.hour.text, '戊午');
  assert.match(chartText({ birthdate: '1990-08-15' }, NOW), /ฉีเหมินตุนเจี่ย/);
});

test('qimenText: ดาวผู้นำ (值符) ใช้ความหมายของดาวตัวเอง ทุกวัง 1–9 (ตารางดาวมี 9 แถวเรียงตามวัง ไม่ต้องเลื่อนแถวเหมือนประตู)', () => {
  const stars = kbRows('qimenStars');
  for (let p = 1; p <= 9; p++) {
    const star = STAR_ZH[p - 1];
    const fake = { ...qimen(2026, 12, 14, 12, 0), zhifu: { xun: '甲子', yi: '戊', palace: p, star, door: DOOR_ZH[p - 1] } };
    const line = qimenText(fake).split('\n').find((l) => l.includes('值符'));
    assert.ok(line.includes(`ดาว${stars[p - 1].th}`), `วัง ${p}: ${star} ต้องใช้ ${stars[p - 1].th}`);
  }
});
