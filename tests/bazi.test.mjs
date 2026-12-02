// ปาจื้อเชิงลึก (八字) · lib/calc/bazi.js: 藏干 · 十神ทุกก้าน · 十二長生 · 納音 · 旬空 · 刑沖合害 · 神煞ที่ตรงกัน · ปีจร/วัยจร
// ตารางอ้างอิง (藏干 · 十二長生 · 旬空 · 納音 · 十神) ตรวจกับเอกสารของไลบรารีโอเพนซอร์ส 6tail/lunar-javascript (6tail.cn/calendar/lunar.bazi / xun / nayin / shishen)
// ตัวอย่าง 1986-05-29 (子時) ตรงกับตัวอย่างใน README ของไลบรารีเดียวกัน: 丙寅 癸巳 癸酉 壬子 · 納音 爐中火 長流水 劍鋒金 桑柘木
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { STEMS, BRANCHES } from '../lib/calc/chinese.js';
import { hiddenStems, lifeStage, xunKong, nayinOf, godIndex, branchRelations, baziDeep, baziDeepText, GOD_ZH, STAGE_ZH } from '../lib/calc/bazi.js';
import { setKB, DEFAULT_KB, validateTable } from '../lib/calc/kb.js';
import { computeChart, chartText } from '../lib/calc/chart.js';

const s = (ch) => STEMS.indexOf(ch);
const b = (ch) => BRANCHES.indexOf(ch);
const sb = (txt) => ({ stem: s(txt[0]), branch: b(txt[1]), text: txt });

test('hidden stems (地支藏干): main · middle · residual, matches the published table for all 12 branches', () => {
  const table = { 子: '癸', 丑: '己癸辛', 寅: '甲丙戊', 卯: '乙', 辰: '戊乙癸', 巳: '丙庚戊', 午: '丁己', 未: '己丁乙', 申: '庚壬戊', 酉: '辛', 戌: '戊辛丁', 亥: '壬甲' };
  for (const [br, hs] of Object.entries(table)) {
    assert.equal(hiddenStems(b(br)).map((h) => STEMS[h.stem]).join(''), hs, br);
  }
  assert.deepEqual(hiddenStems(b('丑')).map((h) => h.role), ['main', 'mid', 'rest']);
});

test('ten gods: all 10 for every day-master/stem pair follow the published rule (same/opposite polarity × element relation)', () => {
  // 甲日: 比肩 甲 · 劫財 乙 · 食神 丙 · 傷官 丁 · 偏財 戊 · 正財 己 · 七殺 庚 · 正官 辛 · 偏印 壬 · 正印 癸
  const row = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'].map((x) => GOD_ZH[godIndex(s('甲'), s(x))]);
  assert.deepEqual(row, ['比肩', '劫財', '食神', '傷官', '偏財', '正財', '七殺', '正官', '偏印', '正印']);
  // 乙日 (หยิน): 比肩 乙 · 劫財 甲 · 食神 丁 · 傷官 丙 · 偏財 己 · 正財 戊 · 七殺 辛 · 正官 庚 · 偏印 癸 · 正印 壬
  const row2 = ['乙', '甲', '丁', '丙', '己', '戊', '辛', '庚', '癸', '壬'].map((x) => GOD_ZH[godIndex(s('乙'), s(x))]);
  assert.deepEqual(row2, ['比肩', '劫財', '食神', '傷官', '偏財', '正財', '七殺', '正官', '偏印', '正印']);
});

test('twelve life stages: matches the published table (yang stems forward · yin stems backward · 戊 follows 丙, 己 follows 丁)', () => {
  // ลำดับ 長生 沐浴 冠帶 臨官 帝旺 衰 病 死 墓 絕 胎 養 · ตำแหน่งกิ่งของแต่ละขั้นตามคอลัมน์ 甲 丙戊 庚 壬 | 乙 丁己 辛 癸
  const cols = {
    甲: '亥子丑寅卯辰巳午未申酉戌', 丙: '寅卯辰巳午未申酉戌亥子丑', 戊: '寅卯辰巳午未申酉戌亥子丑', 庚: '巳午未申酉戌亥子丑寅卯辰', 壬: '申酉戌亥子丑寅卯辰巳午未',
    乙: '午巳辰卯寅丑子亥戌酉申未', 丁: '酉申未午巳辰卯寅丑子亥戌', 己: '酉申未午巳辰卯寅丑子亥戌', 辛: '子亥戌酉申未午巳辰卯寅丑', 癸: '卯寅丑子亥戌酉申未午巳辰',
  };
  for (const [st, order] of Object.entries(cols)) {
    [...order].forEach((br, k) => assert.equal(STAGE_ZH[lifeStage(s(st), b(br)).i], STAGE_ZH[k], `${st} ${br}`));
  }
  assert.equal(STAGE_ZH[0], '長生');
  assert.equal(STAGE_ZH[4], '帝旺');
});

test('nayin: 1986 pillars 丙寅 癸巳 癸酉 壬子 → 爐中火 長流水 劍鋒金 桑柘木 (README example) and first/last of the 60', () => {
  assert.deepEqual(['丙寅', '癸巳', '癸酉', '壬子'].map((x) => nayinOf(s(x[0]), b(x[1])).zh), ['爐中火', '長流水', '劍鋒金', '桑柘木']);
  assert.equal(nayinOf(s('甲'), b('子')).zh, '海中金');
  assert.equal(nayinOf(s('癸'), b('亥')).zh, '大海水');
  assert.equal(nayinOf(s('甲'), b('子')).element, 'ทอง');
});

test('empty branches (旬空): six decades per the published table', () => {
  const t = { 甲子: '戌亥', 甲戌: '申酉', 甲申: '午未', 甲午: '辰巳', 甲辰: '寅卯', 甲寅: '子丑' };
  // ทุกคู่ในรอบสิบ ต้องได้ 旬空 เดียวกับหัวรอบ
  const lead = { 甲子: ['乙丑', '丙寅', '癸酉'], 甲戌: ['乙亥', '丙子', '癸未'], 甲申: ['乙酉', '丁亥', '癸巳'], 甲午: ['乙未', '丙申', '癸卯'], 甲辰: ['乙巳', '戊申', '癸丑'], 甲寅: ['乙卯', '己未', '癸亥'] };
  for (const [head, kong] of Object.entries(t)) {
    for (const p of [head, ...lead[head]]) assert.equal(xunKong(s(p[0]), b(p[1])).map((i) => BRANCHES[i]).join(''), kong, p);
  }
});

test('branch relations among the natal branches: six-combine · six-clash · six-harm · full three-combine/three-meeting/three-punishment', () => {
  const r = branchRelations([['year', b('子')], ['month', b('午')], ['day', b('卯')], ['hour', b('戌')]]);
  assert.ok(r.some((x) => x.kind === 'clash' && x.names === '子午'));
  assert.ok(r.some((x) => x.kind === 'combine6' && x.names === '卯戌'));
  assert.ok(r.some((x) => x.kind === 'punish' && x.names === '子卯')); // 無禮之刑
  const t = branchRelations([['year', b('申')], ['month', b('子')], ['day', b('辰')], ['hour', b('寅')]]);
  assert.ok(t.some((x) => x.kind === 'combine3' && x.names === '申子辰' && /ธาตุน้ำ/.test(x.element)));
  const m = branchRelations([['year', b('寅')], ['month', b('卯')], ['day', b('辰')], ['hour', b('午')]]);
  assert.ok(m.some((x) => x.kind === 'meet3' && x.names === '寅卯辰'));
  const p = branchRelations([['year', b('寅')], ['month', b('巳')], ['day', b('申')], ['hour', b('子')]]);
  assert.ok(p.some((x) => x.kind === 'punish3' && x.names === '寅巳申'));
  const h = branchRelations([['year', b('子')], ['month', b('未')], ['day', b('寅')], ['hour', b('申')]]);
  assert.ok(h.some((x) => x.kind === 'harm' && x.names === '子未'));
  assert.ok(h.some((x) => x.kind === 'clash' && x.names === '寅申'));
  // เดี่ยว ๆ ครึ่งสามประสาน (เช่น 申子) ไม่นับ เพราะสำนักต่างกัน
  assert.ok(!branchRelations([['a', b('申')], ['b', b('子')]]).some((x) => /combine3/.test(x.kind)));
  // เฮ้งตัวเอง (午午)
  assert.ok(branchRelations([['a', b('午')], ['b', b('午')]]).some((x) => x.kind === 'selfpunish'));
});

test('baziDeep on 1986-05-29 00:30: pillars, hidden stems with gods, stages for day master 癸, nayin, empty branches', () => {
  const pil = { year: sb('丙寅'), month: sb('癸巳'), day: sb('癸酉'), hour: sb('壬子') };
  const r = baziDeep(pil);
  assert.equal(r.dayMaster, '癸');
  const yr = r.pillars[0];
  assert.equal(yr.nayin.zh, '爐中火');
  assert.equal(GOD_ZH[yr.stemGod], '正財'); // 丙 vs 癸
  assert.deepEqual(yr.hidden.map((h) => `${STEMS[h.stem]}${GOD_ZH[h.god]}`), ['甲傷官', '丙正財', '戊正官']);
  assert.deepEqual(r.pillars.map((p) => STAGE_ZH[p.stage.i]), ['沐浴', '胎', '病', '臨官']); // 癸: 寅 巳 酉 子
  assert.equal(r.pillars[2].stemGod, null); // เสาวัน = ตัวเอง
  assert.deepEqual(r.xunKong.day.map((i) => BRANCHES[i]), ['戌', '亥']);
  assert.deepEqual(r.kongHits, []); // 寅巳酉子 ไม่ตก 戌亥
  // 寅巳 เป็น 六害 · ส่วน 巳酉 (ครึ่งสามประสาน) และ 寅巳 แบบครึ่งสามลงโทษ ไม่นับ
  assert.deepEqual(r.relations.map((x) => `${x.kind}:${x.names}`), ['harm:寅巳']);
});

test('baziDeep without hour pillar: three pillars only, says so', () => {
  const r = baziDeep({ year: sb('丙寅'), month: sb('癸巳'), day: sb('癸酉'), hour: null });
  assert.equal(r.pillars.length, 3);
  assert.ok(r.notes.some((n) => /ไม่ทราบเวลาเกิด/.test(n)));
});

test('empty-branch hits: a branch of another pillar falling into the day pillar empty branches is reported', () => {
  const r = baziDeep({ year: sb('甲戌'), month: sb('丙寅'), day: sb('癸酉'), hour: null }); // 癸酉 ว่าง 戌亥 · ปี 戌 ตก
  assert.deepEqual(r.kongHits.map((x) => x.pillar), ['year']);
});

test('auspicious-star bases (桃花 驛馬 華蓋) follow the three-combine groups, from year and day branch', () => {
  // ปี 寅 (寅午戌): 桃花 卯 · 驛馬 申 · 華蓋 戌
  const r = baziDeep({ year: sb('丙寅'), month: sb('癸卯'), day: sb('癸酉'), hour: sb('壬戌') });
  const hits = r.shensha.map((x) => `${x.name}:${x.base}:${x.pillar}`);
  assert.ok(hits.includes('桃花:year:month'));
  assert.ok(hits.includes('華蓋:year:hour'));
  // ฐานวัน 酉 (巳酉丑): 桃花 午 · 驛馬 亥 · 華蓋 丑 → ไม่มีในดวงนี้ · ปี 寅: 驛馬 申 ก็ไม่มี
  assert.deepEqual(hits.sort(), ['桃花:year:month', '華蓋:year:hour']);
});

test('flow year and current luck pillar: ten god, stage, clash/combine with the natal branches, completing three-combine', () => {
  const pil = { year: sb('丙寅'), month: sb('癸巳'), day: sb('癸酉'), hour: sb('壬子') };
  const r = baziDeep(pil, { flowYear: sb('丙午'), luck: sb('甲午') });
  assert.equal(GOD_ZH[r.flow.year.stemGod], '正財');
  assert.equal(STAGE_ZH[r.flow.year.stage.i], '絕'); // 癸 ที่ 午
  assert.ok(r.flow.year.relations.some((x) => x.kind === 'clash' && x.with === 'hour')); // 午 ชน 子
  assert.equal(GOD_ZH[r.flow.luck.stemGod], '傷官'); // 甲 vs 癸
  // ปีจร 戌 เติมสามประสาน 寅午戌 เมื่อมี 寅 และ 午
  const r2 = baziDeep({ year: sb('丙寅'), month: sb('丙午'), day: sb('癸酉'), hour: null }, { flowYear: sb('戊戌') });
  assert.ok(r2.flow.year.relations.some((x) => x.kind === 'combine3' && x.names === '寅午戌'));
});

test('not computed (school-dependent): day-master strength, useful element, pattern, partial combos, noble stars — stated, never guessed', () => {
  const r = baziDeep({ year: sb('丙寅'), month: sb('癸巳'), day: sb('癸酉'), hour: sb('壬子') });
  const t = baziDeepText(r);
  assert.match(t, /ยังไม่คำนวณ/);
  assert.match(t, /ห้ามคำนวณ/);
  for (const w of ['ความแข็งแรงของธาตุประจำตัว', 'ธาตุที่ควรเสริม', 'โครงสร้างดวง', 'ครึ่งสามประสาน', 'เทียนอี่กุ้ยเหริน']) assert.ok(t.includes(w), w);
  assert.match(t, /แนวโน้ม/);
});

test('KB tables for bazi: defaults valid, names locked, meanings editable, no fatalistic wording', () => {
  assert.deepEqual(['baziGods', 'baziStages', 'baziShensha', 'baziRelations'].map((k) => DEFAULT_KB[k].length), [10, 12, 4, 7]);
  for (const id of ['baziGods', 'baziStages', 'baziShensha', 'baziRelations']) {
    const v = validateTable(id, DEFAULT_KB[id]);
    assert.ok(v.ok, `${id}: ${v.error}`);
  }
  const rows = DEFAULT_KB.baziGods.map((x) => ({ ...x }));
  rows[0].mean = 'ความหมายใหม่ที่ทีมแก้'; rows[0].zh = 'ห้ามแก้';
  const v = validateTable('baziGods', rows);
  assert.equal(v.data[0].mean, 'ความหมายใหม่ที่ทีมแก้');
  assert.equal(v.data[0].zh, '比肩');
  assert.equal(validateTable('baziGods', rows.slice(1)).ok, false);
  const all = ['baziGods', 'baziStages', 'baziShensha', 'baziRelations'].flatMap((id) => DEFAULT_KB[id].map((r) => r.mean)).join(' ');
  assert.ok(!/ตาย|มรณะ|มะเร็ง|เลขเด็ด|หวย|อายุสั้น|ฆ่า/.test(all));
});

test('edited KB flows into the text; default marked as draft', () => {
  const pil = { year: sb('丙寅'), month: sb('癸巳'), day: sb('癸酉'), hour: sb('壬子') };
  assert.match(baziDeepText(baziDeep(pil)), /ร่าง/);
  const rows = DEFAULT_KB.baziStages.map((x) => ({ ...x, mean: x.zh === '臨官' ? 'ความหมายทดสอบจากทีม' : x.mean }));
  setKB({ baziStages: { data: rows, reviewed: true } });
  try { assert.match(baziDeepText(baziDeep(pil)), /ความหมายทดสอบจากทีม/); } finally { setKB({}); }
});

test('computeChart/chartText include the deep bazi block; tenGod uses the same rule as the existing ten-god line', () => {
  const P = { birthdate: '1986-05-29', birthtime: '00:30', gender: 'ชาย' };
  const c = computeChart(P, Date.UTC(2026, 11, 2, 5));
  assert.equal(c.baziDeep.pillars.length, 4);
  assert.equal(c.baziDeep.flow.year.text, '丙午');
  assert.equal(GOD_ZH[c.baziDeep.pillars[0].stemGod], '正財');
  assert.match(chartText(P, Date.UTC(2026, 11, 2, 5)), /ปาจื้อเชิงลึก/);
  assert.equal(computeChart({ birthdate: '1986-05-29' }).baziDeep.pillars.length, 3);
});
