// กฎของเจ้าของ: ทุกศาสตร์ที่เพิ่มในระบบคำนวณ ต้องมีหน้าเว็บของศาสตร์นั้นด้วย (หน้า /world/<id>) · ไม่ปล่อยให้ตกหล่น
// เพิ่มศาสตร์ใหม่ → เพิ่มแถวใน COVERAGE ด้านล่างพร้อมโมดูลคำนวณ แล้วเทสต์นี้จะบังคับให้มีรายการในหน้าเว็บ
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const world = new Function(`${fs.readFileSync('world-data.js', 'utf8')};return { WORLD_SCIENCES, WORLD_METHODS, NAV_CATEGORIES }`)();
const services = new Function(`${fs.readFileSync('services-data.js', 'utf8')};return { SCIENCES, SERVICES }`);
const sciById = Object.fromEntries(world.WORLD_SCIENCES.map((s) => [s.id, s]));
const sitemap = fs.readFileSync('sitemap.xml', 'utf8');

// id หน้าเว็บ ← ไฟล์คำนวณใน lib/calc ที่ทำให้ศาสตร์นี้ใช้งานได้จริง · words = คำที่คำอธิบายหน้าเว็บต้องพูดถึง (ให้ตรงกับที่ระบบคำนวณ)
const COVERAGE = [
  { id: 'bazi', module: 'lib/calc/bazi.js', words: ['ก้านซ่อน'] },
  { id: 'ziwei', module: 'lib/calc/ziwei.js', words: ['รายปี'] },
  { id: 'iching', module: 'lib/calc/iching.js', words: [] },
  { id: 'qimen', module: 'lib/calc/qimen.js', words: ['ผัง'] },
  { id: 'meihua', module: 'lib/calc/meihua.js', words: ['กว้า'] },
  { id: 'fengshui', module: 'lib/calc/xuankong.js', words: ['ดาวเหินประจำบ้าน', 'เลขกั้ว'] },
  { id: 'uranian', module: 'lib/calc/uranian.js', words: ['จุดกึ่งกลาง', 'ต้นแบบ', 'ดาวสมมติ'] },
  { id: 'signature', module: 'lib/calc/signature.js', words: ['ทักษา', 'ต้นแบบ', 'รูปทรง'] },
  { id: 'vastu', module: 'lib/calc/vastu.js', words: ['8 โซน', 'ต้นแบบ', 'ห้องพระ'] },
  { id: 'seven-nine', module: 'lib/calc/sevennine.js', words: [] },
  { id: 'taksa-mahayuk', module: 'lib/calc/taksayuk.js', words: ['ผังที่ 1'] },
  { id: 'mahabote', module: 'lib/calc/mahabote.js', words: [] },
  { id: 'numerology', module: 'lib/calc/numerology.js', words: ['พิธากอรัส'] },
  { id: 'dream', module: 'lib/calc/dreams.js', words: ['ตำราทำนายฝัน'] },
  { id: 'thai-astro', module: 'lib/calc/planets.js', words: [] },
];

for (const c of COVERAGE) {
  test(`ศาสตร์ ${c.id}: มีโมดูลคำนวณจริง · มีหน้าเว็บ /world/${c.id} · อยู่ใน sitemap · มีคำแนะนำสั้นและหมวด`, () => {
    assert.ok(fs.existsSync(c.module), `ไม่พบ ${c.module}`);
    const s = sciById[c.id];
    assert.ok(s, `world-data.js ไม่มีศาสตร์ ${c.id}`);
    assert.ok(s.th && s.intl && s.desc && s.needs.length, 'ข้อมูลหน้าเว็บไม่ครบ');
    assert.ok(s.short && s.good && s.good.length, 'ไม่มีคำแนะนำสั้น/เหมาะกับเรื่องอะไร (SCIENCE_GUIDE)');
    assert.ok(s.categoryIds.length >= 1, 'ไม่อยู่ในหมวดใดของเมนูดูดวงตามประเภท (NAV_CATEGORIES)');
    assert.ok((s.packages || []).length >= 1, 'ยังไม่ผูกแพ็กเกจที่เปิดให้ดูได้');
    for (const m of s.methods) assert.ok(world.WORLD_METHODS.some((x) => x.id === m), `ไม่มีวิธีดู ${m}`);
    assert.ok(sitemap.includes(`<loc>https://www.mohdooo.com/world/${c.id}</loc>`), 'ไม่อยู่ใน sitemap.xml');
    const text = `${s.desc} ${s.forms || ''} ${s.needs.join(' ')}`;
    for (const w of c.words) assert.ok(text.includes(w), `คำอธิบายควรพูดถึง "${w}" ให้ตรงกับที่ระบบคำนวณ`);
  });
}

test('แพ็กเกจที่ศาสตร์ผูกไว้มีอยู่จริงในรายการบริการ', () => {
  const { SERVICES } = services();
  const ids = new Set(SERVICES.map((x) => x.id));
  for (const s of world.WORLD_SCIENCES) for (const p of s.packages || []) assert.ok(ids.has(p), `${s.id} → แพ็กเกจ ${p} ไม่มี`);
});

test('หน้ารวมศาสตร์ของบริการ (services) พูดถึงศาสตร์ที่เพิ่ม: ฉีเหมิน เหมยฮวา ทักษามหายุค ดาวเหินประจำบ้าน ทำนายฝัน', () => {
  const { SCIENCES } = services();
  const all = SCIENCES.map((x) => `${x.name} ${x.how}`).join(' ');
  for (const w of ['ฉีเหมิน', 'เหมยฮวา', 'ทักษามหายุค', 'ดาวเหินประจำบ้าน', 'ทำนายฝัน']) assert.ok(all.includes(w), `services-data.js SCIENCES ไม่พูดถึง ${w}`);
});

test('ทะเบียนวิธี: วิธีที่เป็น computed/prototype ต้องมีหน้าเว็บที่อธิบายขอบเขต (ไม่โฆษณาเกินที่คำนวณ)', () => {
  const sci = (id) => sciById[id];
  // ทักษามหายุคเป็น prototype: หน้าเว็บต้องบอกว่าคำนวณเฉพาะผังที่ 1 และยังไม่เปิดส่วนอื่น
  assert.match(sci('taksa-mahayuk').forms, /ผังที่ 1/);
  assert.match(sci('taksa-mahayuk').forms, /ยังไม่เปิด/);
  // ฉีเหมินไม่คำนวณดาวจรครบทุกวัง: ต้องบอกว่าไม่เดา
  assert.match(sci('qimen').forms, /ไม่เดา/);
});

test('ข้อความไทยในข้อมูลหน้าเว็บของศาสตร์และบริการ (world-data.js · services-data.js) มีคำแปลอังกฤษ/จีนครบ', () => {
  const dict = JSON.parse(fs.readFileSync('i18n/dict.json', 'utf8'));
  const missing = [];
  for (const f of ['world-data.js', 'services-data.js']) {
    const src = fs.readFileSync(f, 'utf8');
    for (const m of src.matchAll(/(['"])((?:\\.|(?!\1).)*)\1/g)) {
      const s = m[2].replace(/\\'/g, "'");
      if (/[฀-๿]/.test(s) && !(s in dict)) missing.push(`${f}: ${s.slice(0, 60)}`);
    }
  }
  assert.deepEqual(missing, [], 'เติมใน i18n/dict.json แล้วรัน python3 i18n/build.py');
});
