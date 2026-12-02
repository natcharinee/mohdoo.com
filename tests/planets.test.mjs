// ตำแหน่งดาวเคราะห์ (lib/calc/planets.js) เทียบกับ NASA JPL Horizons
// ค่าอ้างอิง: ลองจิจูดสุริยวิถีปรากฏ (geocentric, ecliptic of date · QUANTITIES 31) ดึงจาก ssd.jpl.nasa.gov เมื่อ 2 ธ.ค. 2569
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { planetLongitude, planetPositions, meanNode, PLANETS, houseOf, aspectsOf } from '../lib/calc/planets.js';

const JPL = {
  2433282.5: { mercury: 299.447, venus: 316.979, mars: 182.211, jupiter: 306.505, saturn: 169.437, uranus: 92.683, neptune: 197.266, pluto: 137.798 }, // 1950-01-01
  2436943.5: { mercury: 278.676, venus: 249.156, mars: 266.899, jupiter: 260.68, saturn: 280.518, uranus: 140.247, neptune: 218.867, pluto: 155.909 }, // 1960-01-10
  2446298.0: { mercury: 133.227, venus: 110.979, mars: 136.914, jupiter: 310.01, saturn: 231.998, uranus: 253.965, neptune: 270.985, pluto: 212.355 }, // 1985-08-20 12:00
  2451545.0: { mercury: 271.889, venus: 241.566, mars: 327.963, jupiter: 25.253, saturn: 40.396, uranus: 314.809, neptune: 303.193, pluto: 251.455 }, // 2000-01-01 12:00
  2459580.5: { mercury: 298.183, venus: 293.295, mars: 253.099, jupiter: 330.546, saturn: 311.903, uranus: 40.953, neptune: 350.669, pluto: 295.934 }, // 2022-01-01
  2461376.5: { mercury: 233.503, venus: 208.571, mars: 152.302, jupiter: 146.826, saturn: 8.005, uranus: 63.422, neptune: 1.647, pluto: 303.579 }, // 2026-12-02
  2469327.5: { mercury: 192.019, venus: 193.46, mars: 264.579, jupiter: 88.435, saturn: 279.38, uranus: 161.844, neptune: 53.838, pluto: 336.764 }, // 2048-09-08
};
const diff = (a, b) => Math.abs((((a - b) % 360) + 540) % 360 - 180);

test('8 planets match JPL Horizons within 0.5° (Pluto 1°) from 1950 to 2048', () => {
  for (const [jd, ref] of Object.entries(JPL)) {
    for (const [key, lon] of Object.entries(ref)) {
      const got = planetLongitude(key, +jd);
      assert.ok(diff(got, lon) < (key === 'pluto' ? 1 : 0.5), `${key} @ JD ${jd}: got ${got.toFixed(3)} want ${lon}`);
    }
  }
});

test('mean lunar node (Rahu) at J2000 is 125.04°', () => {
  assert.ok(diff(meanNode(2451545.0), 125.044) < 0.01);
});

test('retrograde flags on known dates', () => {
  const at = (jd, key) => planetPositions(jd).find((p) => p.key === key);
  assert.equal(at(2460999.5, 'mercury').retro, true); // 2025-11-20 พุธพักร (9–29 พ.ย. 2568)
  assert.equal(at(2461024.5, 'mercury').retro, false); // 2025-12-15 เดินหน้า
  assert.equal(at(2460919.5, 'saturn').retro, true); // 2025-09-01 เสาร์พักร
  assert.equal(at(2451545.0, 'rahu').retro, true); // ราหู (โหนดเฉลี่ย) ถอยหลังเสมอ
});

test('planetPositions lists Sun…Saturn, Rahu, Ketu, Uranus, Neptune, Pluto with Thai numbers', () => {
  const ps = planetPositions(2451545.0);
  assert.deepEqual(ps.map((p) => p.key), ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn', 'rahu', 'ketu', 'uranus', 'neptune', 'pluto']);
  const th = Object.fromEntries(ps.map((p) => [p.key, p.th]));
  assert.equal(th.sun, 1); assert.equal(th.moon, 2); assert.equal(th.mars, 3); assert.equal(th.mercury, 4);
  assert.equal(th.jupiter, 5); assert.equal(th.venus, 6); assert.equal(th.saturn, 7); assert.equal(th.rahu, 8); assert.equal(th.uranus, 0);
  const rahu = ps.find((p) => p.key === 'rahu'), ketu = ps.find((p) => p.key === 'ketu');
  assert.ok(diff(ketu.lon, rahu.lon + 180) < 1e-9);
  assert.equal(PLANETS.length, ps.length);
  for (const p of ps) assert.ok(p.lon >= 0 && p.lon < 360 && typeof p.name === 'string');
});

test('whole-sign houses count from the ascendant sign', () => {
  assert.equal(houseOf(200, 15), 7); // ลัคนาเมษ 15° · ดาวตุลย์ 20° → ภพ 7
  assert.equal(houseOf(10, 15), 1); // ราศีเดียวกับลัคนา
  assert.equal(houseOf(5, 355), 2); // ลัคนามีน · ดาวเมษ
  assert.equal(houseOf(100, null), null); // ไม่รู้เวลาเกิด = ไม่มีลัคนา
});

test('major aspects with orbs (conjunction, opposition, trine, square, sextile)', () => {
  const ps = [{ key: 'sun', name: 'อาทิตย์', lon: 10 }, { key: 'moon', name: 'จันทร์', lon: 191 }, { key: 'mars', name: 'อังคาร', lon: 128 },
    { key: 'venus', name: 'ศุกร์', lon: 103 }, { key: 'saturn', name: 'เสาร์', lon: 72 }, { key: 'rahu', name: 'ราหู', lon: 10 }];
  const got = aspectsOf(ps).map((a) => `${a.a}-${a.b}:${a.type}`);
  assert.ok(got.includes('sun-moon:opposition'));
  assert.ok(got.includes('sun-mars:trine'));
  assert.ok(got.includes('sun-venus:square'));
  assert.ok(got.includes('sun-saturn:sextile'));
  assert.ok(!got.some((x) => x.includes('rahu')), 'ราหู/เกตุ ไม่นับมุมสัมพันธ์แบบตะวันตก');
  const opp = aspectsOf(ps).find((a) => a.a === 'sun' && a.b === 'moon');
  assert.equal(opp.th, 'เล็ง');
  assert.ok(Math.abs(opp.orb - 1) < 1e-9);
});

// ---------- ผูกเข้ากับผังดวง (lib/calc/chart.js) ----------
import { computeChart, chartText } from '../lib/calc/chart.js';
const NOW = Date.UTC(2026, 11, 2, 5);

test('computeChart includes all planets (tropical + sidereal), houses only with birth time', () => {
  const c = computeChart({ birthdate: '1990-06-15', birthtime: '08:30', birthplace: 'กรุงเทพ' }, NOW);
  assert.equal(c.planets.length, 12);
  const mars = c.planets.find((p) => p.key === 'mars');
  assert.ok(mars.tropical && mars.sidereal && typeof mars.house === 'number' && typeof mars.houseSid === 'number');
  assert.ok(Array.isArray(c.aspects));
  assert.equal(c.today.planets.length, 12);
  const noTime = computeChart({ birthdate: '1990-06-15' }, NOW);
  assert.equal(noTime.planets.find((p) => p.key === 'mars').house, null);
});

test('chartText gives the AI planets for Western, Thai/Indian, aspects and today’s transits', () => {
  const t = chartText({ birthdate: '1990-06-15', birthtime: '08:30', birthplace: 'กรุงเทพ' }, NOW);
  assert.match(t, /ดาวเคราะห์ตะวันตก \(สายนะ/);
  assert.match(t, /ดาวเคราะห์ไทย\/อินเดีย \(นิรายนะ/);
  assert.match(t, /มุมสัมพันธ์/);
  assert.match(t, /ดาวจรวันนี้/);
  assert.match(t, /\(ภพ \d+\)/);
  const noTime = chartText({ birthdate: '1990-06-15' }, NOW);
  assert.ok(!/\(ภพ \d+\)/.test(noTime));
});

test('degree display never shows 30.0° (29.96° stays in its sign as 29.9°)', () => {
  const t = chartText({ birthdate: '1990-06-15', birthtime: '08:30', birthplace: 'กรุงเทพ' }, NOW);
  assert.ok(!/ 30\.0°/.test(t), t.match(/[^ ]+ 30\.0°/)?.[0]);
});
