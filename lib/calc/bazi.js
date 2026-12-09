// ===== ปาจื้อเชิงลึก (八字) =====
// ต่อยอดจากเสาทั้งสี่ใน chinese.js: 藏干 · สิบเทพของก้านซ่อน · 十二長生 ของธาตุประจำตัว · 納音 · 旬空 · 刑沖合害ระหว่างกิ่ง · 神煞ที่ตำราตรงกัน · ปีจร/วัยจร
// ตารางตรงกับเอกสารไลบรารีโอเพนซอร์ส 6tail/lunar-javascript และตำราส่วนใหญ่ (ตรวจใน tests/bazi.test.mjs)
// ✘ ยังไม่คำนวณ (สำนักต่างกัน ไม่เดา): ความแข็งแรงของธาตุประจำตัว · 用神/喜忌 · 格局 · ผลแปรธาตุของ 合 · ครึ่งสามประสาน/ครึ่งสามชุมนุม · 刑 แบบครึ่ง · 天乙貴人 และ 神煞 อื่น ๆ · น้ำหนักธาตุ
// ข้อกำหนดที่สำนักอาจถือต่างกัน (บอกในหมายเหตุ): 戊己 ใช้ 十二長生 แบบ 火土同宮 (ตามไลบรารีอ้างอิง) · ก้านซ่อนของ 午 = 丁己
import { STEMS, BRANCHES } from './chinese.js';
import { kbRows, kbReviewed } from './kb.js';

export const GOD_ZH = ['比肩', '劫財', '食神', '傷官', '偏財', '正財', '七殺', '正官', '偏印', '正印'];
export const STAGE_ZH = ['長生', '沐浴', '冠帶', '臨官', '帝旺', '衰', '病', '死', '墓', '絕', '胎', '養'];
const mod = (n, m = 12) => ((n % m) + m) % m;
const ROLE = ['main', 'mid', 'rest'];

// 子 丑 寅 卯 辰 巳 午 未 申 酉 戌 亥 (ลำดับ: 本氣 · 中氣 · 餘氣)
const HIDDEN = ['癸', '己癸辛', '甲丙戊', '乙', '戊乙癸', '丙庚戊', '丁己', '己丁乙', '庚壬戊', '辛', '戊辛丁', '壬甲'];
export const hiddenStems = (branch) => [...HIDDEN[branch]].map((ch, k) => ({ stem: STEMS.indexOf(ch), role: ROLE[k] }));

// สิบเทพ: ดัชนี 0–9 ตามลำดับ GOD_ZH (ธาตุสัมพันธ์ × ขั้วเดียวกัน/ต่างกัน)
export function godIndex(dayStem, stem) {
  const d = Math.floor(dayStem / 2), o = Math.floor(stem / 2);
  const rel = mod(o - d, 5); // 0 เท่ากัน · 1 ธาตุที่เราสร้าง · 2 ธาตุที่เราข่ม · 3 ธาตุที่ข่มเรา · 4 ธาตุที่สร้างเรา
  return rel * 2 + (dayStem % 2 === stem % 2 ? 0 : 1);
}

// 十二長生 ของก้านวัน ณ กิ่งหนึ่ง: ก้านหยางเดินหน้า ก้านหยินถอยหลัง · 戊 ตามตำแหน่งของ 丙 · 己 ตามตำแหน่งของ 丁 (火土同宮)
const STAGE_START = [11, 6, 2, 9, 2, 9, 5, 0, 8, 3]; // 甲亥 乙午 丙寅 丁酉 戊寅 己酉 庚巳 辛子 壬申 癸卯
export function lifeStage(dayStem, branch) {
  const i = dayStem % 2 === 0 ? mod(branch - STAGE_START[dayStem]) : mod(STAGE_START[dayStem] - branch);
  return { i, zh: STAGE_ZH[i] };
}

// 納音 30 คู่
const NAYIN = [['海中金', 'ทอง'], ['爐中火', 'ไฟ'], ['大林木', 'ไม้'], ['路旁土', 'ดิน'], ['劍鋒金', 'ทอง'], ['山頭火', 'ไฟ'], ['澗下水', 'น้ำ'], ['城頭土', 'ดิน'], ['白蠟金', 'ทอง'], ['楊柳木', 'ไม้'],
  ['泉中水', 'น้ำ'], ['屋上土', 'ดิน'], ['霹靂火', 'ไฟ'], ['松柏木', 'ไม้'], ['長流水', 'น้ำ'], ['砂中金', 'ทอง'], ['山下火', 'ไฟ'], ['平地木', 'ไม้'], ['壁上土', 'ดิน'], ['金箔金', 'ทอง'],
  ['覆燈火', 'ไฟ'], ['天河水', 'น้ำ'], ['大驛土', 'ดิน'], ['釵釧金', 'ทอง'], ['桑柘木', 'ไม้'], ['大溪水', 'น้ำ'], ['沙中土', 'ดิน'], ['天上火', 'ไฟ'], ['石榴木', 'ไม้'], ['大海水', 'น้ำ']];
const jiazi = (stem, branch) => { for (let k = 0; k < 60; k++) if (k % 10 === stem && k % 12 === branch) return k; return -1; };
export function nayinOf(stem, branch) {
  const k = jiazi(stem, branch);
  if (k < 0) return null;
  const [zh, element] = NAYIN[Math.floor(k / 2)];
  return { zh, element };
}

// 旬空: กิ่งที่ว่างของรอบสิบที่เสานั้นอยู่ (甲子旬 → 戌亥 · ถอยทีละ 2)
export function xunKong(stem, branch) {
  const k = Math.floor(jiazi(stem, branch) / 10);
  return [mod(10 - 2 * k), mod(11 - 2 * k)];
}

// ---------- ความสัมพันธ์ระหว่างกิ่ง ----------
const PAIRS = {
  combine6: ['子丑', '寅亥', '卯戌', '辰酉', '巳申', '午未'],
  clash: ['子午', '丑未', '寅申', '卯酉', '辰戌', '巳亥'],
  harm: ['子未', '丑午', '寅巳', '卯辰', '申亥', '酉戌'],
  punish: ['子卯'],
};
const TRIPLES = {
  combine3: [['申子辰', 'ธาตุน้ำ'], ['寅午戌', 'ธาตุไฟ'], ['巳酉丑', 'ธาตุทอง'], ['亥卯未', 'ธาตุไม้']],
  meet3: [['寅卯辰', 'ธาตุไม้'], ['巳午未', 'ธาตุไฟ'], ['申酉戌', 'ธาตุทอง'], ['亥子丑', 'ธาตุน้ำ']],
  punish3: [['寅巳申', ''], ['丑戌未', '']],
};
const SELF = [4, 6, 9, 11]; // 辰 午 酉 亥
const KIND_TH = { combine6: 'หกประสาน', clash: 'ปะทะ', harm: 'เบียดเบียน', punish: 'ลงโทษ (子卯)', combine3: 'สามประสาน', meet3: 'สามชุมนุม', punish3: 'สามลงโทษ', selfpunish: 'ลงโทษตัวเอง' };
const idxOf = (ch) => BRANCHES.indexOf(ch);

// items = [[label, branchIdx], …] · ไม่นับครึ่งสามประสาน/ครึ่งสามลงโทษ
export function branchRelations(items) {
  const out = [];
  for (let i = 0; i < items.length; i++) {
    for (let j = i + 1; j < items.length; j++) {
      const [la, a] = items[i], [lb, bb] = items[j];
      for (const [kind, list] of Object.entries(PAIRS)) {
        const hit = list.find((p) => (idxOf(p[0]) === a && idxOf(p[1]) === bb) || (idxOf(p[0]) === bb && idxOf(p[1]) === a));
        if (hit) out.push({ kind, names: hit, between: [la, lb] });
      }
      if (a === bb && SELF.includes(a)) out.push({ kind: 'selfpunish', names: BRANCHES[a] + BRANCHES[a], between: [la, lb] });
    }
  }
  for (const [kind, list] of Object.entries(TRIPLES)) {
    for (const [names, element] of list) {
      const found = [...names].map((ch) => items.find(([, br]) => br === idxOf(ch)));
      if (found.every(Boolean)) out.push({ kind, names, element, between: found.map((f) => f[0]) });
    }
  }
  return out;
}

// ---------- 神煞 ที่ตำราตรงกัน: ตามกลุ่มสามประสานของกิ่งปีและกิ่งวัน ----------
const GROUP = [0, 1, 2, 3, 0, 1, 2, 3, 0, 1, 2, 3].map((_, i) => ({ 0: 0, 4: 0, 8: 0, 2: 1, 6: 1, 10: 1, 5: 2, 9: 2, 1: 2, 11: 3, 3: 3, 7: 3 })[i]);
const SHENSHA = { 桃花: [9, 3, 6, 0], 驛馬: [2, 8, 11, 5], 華蓋: [4, 10, 1, 7] }; // ตามกลุ่ม 申子辰 · 寅午戌 · 巳酉丑 · 亥卯未

const KEYS = ['year', 'month', 'day', 'hour'];
const LABEL_TH = { year: 'ปี', month: 'เดือน', day: 'วัน', hour: 'ยาม' };

const describe = (p, dayStem, natalItems) => ({
  text: p.text, stem: p.stem, branch: p.branch,
  stemGod: godIndex(dayStem, p.stem),
  stage: lifeStage(dayStem, p.branch),
  nayin: nayinOf(p.stem, p.branch),
  hidden: hiddenStems(p.branch).map((h) => ({ ...h, god: godIndex(dayStem, h.stem) })),
  relations: branchRelations([...natalItems, ['flow', p.branch]]).filter((x) => x.between.includes('flow')).map((x) => ({ ...x, with: x.between.find((l) => l !== 'flow') })),
});

// pillars = { year, month, day, hour|null } แต่ละเสา { stem, branch, text } · opts = { flowYear, luck }
export function baziDeep(pillars, opts = {}) {
  const notes = [];
  const day = pillars.day;
  const list = KEYS.filter((k) => pillars[k]).map((k) => ({ key: k, label: LABEL_TH[k], p: pillars[k] }));
  if (!pillars.hour) notes.push('ไม่ทราบเวลาเกิด จึงมีเพียง 3 เสา (ไม่มีเสายาม)');
  const natalItems = list.map(({ key, p }) => [key, p.branch]);
  const rows = list.map(({ key, label, p }) => ({
    key, label, text: p.text, stem: p.stem, branch: p.branch,
    stemGod: key === 'day' ? null : godIndex(day.stem, p.stem),
    stage: lifeStage(day.stem, p.branch),
    nayin: nayinOf(p.stem, p.branch),
    hidden: hiddenStems(p.branch).map((h) => ({ ...h, god: godIndex(day.stem, h.stem) })),
  }));
  const kong = xunKong(day.stem, day.branch);
  const kongHits = list.filter(({ key, p }) => key !== 'day' && kong.includes(p.branch)).map(({ key, p }) => ({ pillar: key, branch: p.branch }));
  const shensha = [];
  for (const base of ['year', 'day']) {
    if (!pillars[base]) continue;
    const g = GROUP[pillars[base].branch];
    for (const [name, targets] of Object.entries(SHENSHA)) {
      list.forEach(({ key, p }) => { if (key !== base && p.branch === targets[g]) shensha.push({ name, base, pillar: key, branch: p.branch }); });
    }
  }
  const r = {
    dayMaster: STEMS[day.stem], dayMasterIndex: day.stem, pillars: rows, xunKong: { day: kong }, kongHits, shensha,
    stemCombos: stemCombos(list), relations: branchRelations(natalItems), notes,
    flow: {},
  };
  if (opts.flowYear) r.flow.year = describe(opts.flowYear, day.stem, natalItems);
  if (opts.luck) r.flow.luck = describe(opts.luck, day.stem, natalItems);
  if (day.stem === 4 || day.stem === 5) notes.push('ธาตุประจำตัวเป็นดิน (戊/己): 十二長生 ใช้แบบ 火土同宮 ตามไลบรารีอ้างอิง บางสำนักใช้แบบ 水土同宮 ผลต่างกัน');
  return r;
}
const COMBO = ['甲己', '乙庚', '丙辛', '丁壬', '戊癸'];
function stemCombos(list) {
  const out = [];
  for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
    const a = STEMS[list[i].p.stem], b = STEMS[list[j].p.stem];
    const hit = COMBO.find((c) => (c[0] === a && c[1] === b) || (c[0] === b && c[1] === a));
    if (hit) out.push({ names: hit, between: [list[i].key, list[j].key] });
  }
  return out;
}

// ---------- ข้อความสำหรับแม่หมอ AI ----------
const NOT_COMPUTED = 'ความแข็งแรงของธาตุประจำตัว · ธาตุที่ควรเสริม/ควรเลี่ยง (用神 喜忌) · โครงสร้างดวง (格局) · ผลแปรธาตุของการประสาน · ครึ่งสามประสาน/ครึ่งสามชุมนุม/การลงโทษแบบครึ่ง · ดาวเทียนอี่กุ้ยเหริน (天乙貴人) และดาวอื่น ๆ นอกจากที่ระบุ';
export function baziDeepText(r) {
  if (!r) return '';
  const gods = kbRows('baziGods'), stages = kbRows('baziStages'), sha = kbRows('baziShensha'), rel = kbRows('baziRelations');
  const reviewed = ['baziGods', 'baziStages', 'baziShensha', 'baziRelations'].every(kbReviewed);
  const g = (i) => GOD_ZH[i];
  const lines = [`ปาจื้อเชิงลึก (八字 · ระบบคำนวณแล้ว ห้ามคำนวณใหม่หรือเดาเพิ่มเอง): ธาตุประจำตัว (ก้านวัน) ${r.dayMaster}`];
  r.pillars.forEach((p) => {
    lines.push(`  - เสา${p.label} ${p.text}: นาอิน ${p.nayin.zh} (${p.nayin.element}) · ${p.stemGod === null ? 'ก้านวัน = ตัวเรา' : `ก้าน ${g(p.stemGod)}`} · ก้านซ่อน ${p.hidden.map((h) => `${STEMS[h.stem]}${g(h.god)}`).join(' ')} · ขั้นพลัง ${p.stage.zh}`);
  });
  lines.push(`  ความหมายสิบเทพ${reviewed ? '' : ' [ความหมายเป็นร่าง]'}: ${gods.map((x) => `${x.zh} ${x.mean}`).join(' · ')}`);
  lines.push(`  ความหมายขั้นพลัง 十二長生 (เป็นจังหวะชีวิต ไม่ใช่ดีร้ายตายตัว): ${stages.map((x) => `${x.zh} ${x.mean}`).join(' · ')}`);
  lines.push(`  กิ่งว่าง (旬空) ของเสาวัน: ${r.xunKong.day.map((i) => BRANCHES[i]).join('')}${r.kongHits.length ? ` · ตกในเสา${r.kongHits.map((x) => LABEL_TH[x.pillar] + BRANCHES[x.branch]).join(' ')}` : ' · ไม่มีเสาอื่นตกกิ่งว่าง'} (${sha[3].mean})`);
  if (r.stemCombos.length) lines.push(`  ก้านประสานกัน (五合): ${r.stemCombos.map((x) => `${x.names} (${x.between.map((k) => LABEL_TH[k]).join('-')})`).join(' · ')}`);
  lines.push(r.relations.length
    ? `  ความสัมพันธ์ระหว่างกิ่งในดวง: ${r.relations.map((x) => `${KIND_TH[x.kind]} ${x.names}${x.element ? ` (${x.element})` : ''} (${x.between.map((k) => LABEL_TH[k]).join('-')})`).join(' · ')}`
    : '  ความสัมพันธ์ระหว่างกิ่งในดวง: ไม่มี (ที่นับตามเกณฑ์ที่ระบบใช้)');
  lines.push(`  ความหมายความสัมพันธ์: ${rel.map((x) => `${x.zh} ${x.mean}`).join(' · ')}`);
  if (r.shensha.length) lines.push(`  ดาวที่ตำราตรงกัน: ${r.shensha.map((x) => `${x.name} ตามกิ่ง${LABEL_TH[x.base]} ตกเสา${LABEL_TH[x.pillar]}${BRANCHES[x.branch]}`).join(' · ')} · ความหมาย: ${sha.slice(0, 3).map((x) => `${x.zh} ${x.mean}`).join(' · ')}`);
  const fl = (title, f) => {
    if (!f) return;
    lines.push(`  ${title} ${f.text}: ก้าน ${g(f.stemGod)} · ขั้นพลัง ${f.stage.zh} · นาอิน ${f.nayin.zh} · ก้านซ่อน ${f.hidden.map((h) => `${STEMS[h.stem]}${g(h.god)}`).join(' ')}${f.relations.length ? ` · กิ่งสัมพันธ์กับดวง: ${f.relations.map((x) => `${KIND_TH[x.kind]} ${x.names} (${x.between.filter((k) => k !== 'flow').map((k) => LABEL_TH[k]).join('-')})`).join(' ')}` : ' · ไม่มีปะทะ/ประสานตามเกณฑ์'}`);
  };
  fl('ปีจร', r.flow.year);
  fl('วัยจรปัจจุบัน', r.flow.luck);
  r.notes.forEach((n) => lines.push(`  หมายเหตุ: ${n}`));
  lines.push(`  ยังไม่คำนวณ (ห้ามเดาหรือต่อเอง เพราะแต่ละสำนักใช้สูตรต่างกัน): ${NOT_COMPUTED}`);
  lines.push('  ข้อกำหนด: ตีความเป็นแนวโน้ม ไม่ฟันธง · ไม่ทำนายความตาย โรคร้าย หรือเลขเสี่ยงโชค · ใช้เฉพาะสิ่งที่ระบบคำนวณให้ไว้');
  return lines.join('\n');
}
