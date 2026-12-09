// ดาวเหินรายเดือน/รายวัน (紫白九星) · lib/calc/flyingstars.js
// รายเดือน: ตรวจกับตารางเอกสารไลบรารี 6tail/lunar-javascript (九星值月速查表 ครบ 12 เดือน × 3 กลุ่มปี) · เดือนตัดที่สารทจีน (立春 = เดือน 寅)
// รายวัน: กฎ "甲子ที่ใกล้ 冬至 = 一白 (เดินหน้า) · 甲子ที่ใกล้ 夏至 = 九紫 (ถอยหลัง)" ของไลบรารีเดียว ไม่มีแหล่งที่สองให้เทียบ → ยังไม่คำนวณเป็นค่าเริ่มต้น เปิดได้ด้วย dayRule: 'nearest'
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { monthCenter, flyFrom, flyingMonth, flyingDay, solsticeAnchor, flyingNow, flyingStarsText, DAY_RULE_DEFAULT } from '../lib/calc/flyingstars.js';
import { dayPillar } from '../lib/calc/chinese.js';
import { sunReaches } from '../lib/calc/astro.js';
import { annualStars } from '../lib/calc/fengshui.js';
import { computeChart, chartText } from '../lib/calc/chart.js';

test('monthly center star: matches the published table for all 12 months × 3 year-branch groups', () => {
  const table = {
    子午卯酉: [8, 7, 6, 5, 4, 3, 2, 1, 9, 8, 7, 6],
    辰戌丑未: [5, 4, 3, 2, 1, 9, 8, 7, 6, 5, 4, 3],
    寅申巳亥: [2, 1, 9, 8, 7, 6, 5, 4, 3, 2, 1, 9],
  };
  const BR = '子丑寅卯辰巳午未申酉戌亥';
  for (const [group, row] of Object.entries(table)) {
    for (const ch of group) for (let m = 1; m <= 12; m++) assert.equal(monthCenter(BR.indexOf(ch), m), row[m - 1], `${ch} month ${m}`);
  }
});

test('flight order: center → NW → W → NE → S → N → SW → E → SE with ascending numbers (same path as the annual stars)', () => {
  const f = flyFrom(1);
  assert.deepEqual(f.map((x) => x.code), ['C', 'NW', 'W', 'NE', 'S', 'N', 'SW', 'E', 'SE']);
  assert.deepEqual(f.map((x) => x.star), [1, 2, 3, 4, 5, 6, 7, 8, 9]);
  assert.deepEqual(flyFrom(8).map((x) => x.star), [8, 9, 1, 2, 3, 4, 5, 6, 7]);
  // เส้นทางเดียวกับดาวเหินประจำปีเดิม: ปี 2026 ดาวกลาง 1
  assert.deepEqual(flyFrom(annualStars(2026)[0].star).map((x) => x.star), annualStars(2026).map((x) => x.star));
});

test('flyingMonth: 2026-12-02 is before 大雪 → 亥 month (10th), year 丙午 (午 group) → center 8', () => {
  const r = flyingMonth(2026, 12, 2, 12, 0);
  assert.equal(r.monthNo, 10);
  assert.equal(r.monthLabel, '亥月');
  assert.equal(r.yearBranch, 6);
  assert.equal(r.center, 8);
  assert.equal(r.stars.length, 9);
  assert.equal(r.stars[0].star, 8);
});

test('month boundaries follow the solar terms: 立春 starts month 1 of the new Chinese year; near a boundary the result carries a warning', () => {
  const jd = sunReaches(315, Date.UTC(2026, 1, 4) / 864e5 + 2440587.5); // 立春 2026
  const ms = (jd - 2440587.5) * 864e5 + 7 * 3600e3;
  const at = (t) => flyingMonth(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate(), t.getUTCHours(), t.getUTCMinutes());
  const before = at(new Date(ms - 3 * 3600e3)), after = at(new Date(ms + 3 * 3600e3));
  assert.deepEqual([before.monthNo, before.chineseYear], [12, 2025]); // 丑月 ของปี 乙巳
  assert.deepEqual([after.monthNo, after.chineseYear], [1, 2026]); // 寅月 ของปี 丙午
  assert.equal(after.center, 8); // 午 → 正月 8
  assert.ok(at(new Date(ms - 20 * 60e3)).notes.some((n) => /ใกล้รอยต่อ/.test(n)));
  assert.ok(!flyingMonth(2026, 12, 2, 12, 0).notes.some((n) => /ใกล้รอยต่อ/.test(n)));
});

test('daily stars are not computed by default (rule differs between schools) and computed with dayRule "nearest"', () => {
  assert.equal(DAY_RULE_DEFAULT, null);
  const r = flyingDay(2026, 12, 2);
  assert.equal(r.computed, false);
  assert.ok(r.pending.some((p) => /รายวัน|ไม่คำนวณ|ยังไม่คำนวณ/.test(p)));
  const d = flyingDay(2026, 12, 2, { dayRule: 'nearest' });
  assert.equal(d.computed, true);
  assert.ok(d.center >= 1 && d.center <= 9);
  assert.equal(d.stars.length, 9);
});

test('day rule: anchor is the 甲子 day nearest to each solstice; 冬至 anchor = 一白 ascending, 夏至 anchor = 九紫 descending', () => {
  for (const year of [2020, 2024, 2026, 2031]) {
    const w = solsticeAnchor(year, 'winter'), s = solsticeAnchor(year, 'summer');
    assert.equal(dayPillar(w.y, w.m, w.d).text, '甲子', `winter ${year}`);
    assert.equal(dayPillar(s.y, s.m, s.d).text, '甲子', `summer ${year}`);
    // ใกล้ที่สุด: ห่างจากวันอายัน ≤ 30 วัน
    assert.ok(Math.abs(w.offsetDays) <= 30 && Math.abs(s.offsetDays) <= 30);
    const star = (a, k) => flyingDay(...ymdPlus(a, k), { dayRule: 'nearest' }).center;
    assert.deepEqual([0, 1, 2, 8, 9].map((k) => star(w, k)), [1, 2, 3, 9, 1]);
    assert.deepEqual([0, 1, 2, 8, 9].map((k) => star(s, k)), [9, 8, 7, 1, 9]);
  }
});

function ymdPlus(a, k) {
  const t = new Date(Date.UTC(a.y, a.m - 1, a.d + k));
  return [t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate()];
}

test('daily stars run continuously: +1 after the 冬至 anchor, −1 after the 夏至 anchor, for 400 days (changes of direction only on anchor days)', () => {
  const anchors = new Set();
  for (const yr of [2024, 2025, 2026, 2027]) for (const kind of ['winter', 'summer']) { const a = solsticeAnchor(yr, kind); anchors.add(`${a.y}-${a.m}-${a.d}`); }
  let prev = null, bad = 0, switches = 0;
  for (let k = 0; k < 400; k++) {
    const t = new Date(Date.UTC(2025, 0, 1 + k));
    const key = `${t.getUTCFullYear()}-${t.getUTCMonth() + 1}-${t.getUTCDate()}`;
    const r = flyingDay(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate(), { dayRule: 'nearest' });
    if (prev) {
      const step = (((r.center - prev.center) % 9) + 9) % 9;
      if (anchors.has(key)) switches++;
      else if (!(step === 1 || step === 8)) bad++; // +1 (陽遁) หรือ −1 (陰遁) เท่านั้น
    }
    prev = r;
  }
  assert.equal(bad, 0);
  assert.ok(switches >= 2);
});

test('text: monthly stars; daily only when enabled; hourly stars and unproven items stated as not computed; no verdicts', () => {
  const t = flyingStarsText(flyingNow(2026, 12, 2, 12, 0));
  for (const w of ['ดาวเหินรายเดือน', 'ห้ามคำนวณ', 'ยังไม่คำนวณ', 'แนวโน้ม', 'รายวัน', 'รายยาม', '亥月']) assert.ok(t.includes(w), w);
  const d = flyingStarsText(flyingNow(2026, 12, 2, 12, 0, { dayRule: 'nearest' }));
  assert.match(d, /ดาวเหินรายวัน/);
  assert.match(d, /甲子/);
  assert.equal(flyingStarsText(null), '');
  assert.match(t, /ไม่ตัดสิน/);
});

test('computeChart/chartText include the monthly flying stars of today (Thai time)', () => {
  const NOW = Date.UTC(2026, 11, 2, 5);
  const c = computeChart({ birthdate: '1990-08-15' }, NOW);
  assert.equal(c.flying.month.center, 8);
  assert.equal(c.flying.day.computed, false);
  assert.match(chartText({ birthdate: '1990-08-15' }, NOW), /ดาวเหินรายเดือน/);
});
