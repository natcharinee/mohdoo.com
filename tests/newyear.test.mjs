// ข้อมูลปีใหม่ (lib/calc/newyear.js): ข้อมูลประจำปี · ช่วงเทศกาล + สิ่งที่ควรทำ · ข้อความแจ้งเตือนรายวัน · ปฏิทินสีเสื้อทั้งปี
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { yearInfo, seasonFor, dailyPush, yearCalendar } from '../lib/calc/newyear.js';

const bkk = (iso, h = 7) => Date.parse(`${iso}T${String(h).padStart(2, '0')}:00:00+07:00`);
const ox = { birthdate: '1985-06-01' }; // ปีฉลู → ชงตรงกับปีมะแม 2570
const dragon = { birthdate: '1988-06-01' }; // ปีมะโรง → ไม่ชงตามสูตร

test('yearInfo(2570): Fire Goat, CNY, lichun, ชง list, กาลโยค จ.ศ. 1389, 1 ม.ค. colours, Songkran pending', () => {
  const y = yearInfo(2570);
  assert.equal(y.ce, 2027);
  assert.equal(y.animal, 'มะแม (แพะ)');
  assert.equal(y.pillar, '丁未');
  assert.match(y.element, /ไฟ/);
  assert.equal(y.cny, '2027-02-06');
  assert.equal(y.lichun.slice(0, 10), '2027-02-04');
  assert.deepEqual(y.chong.map((c) => c.animal.split(' ')[0]).sort(), ['จอ', 'ฉลู', 'ชวด', 'มะแม'].sort());
  assert.ok(y.chong.find((c) => c.animal.startsWith('ฉลู')).direct);
  assert.deepEqual([y.kala.cs, y.kala.thongchai, y.kala.athibodi, y.kala.ubat, y.kala.lokawinat], [1389, 'พฤหัสบดี', 'อาทิตย์', 'พุธ', 'อังคาร']);
  assert.deepEqual([y.newYearDay.day, y.newYearDay.colors.work, y.newYearDay.colors.money, y.newYearDay.colors.avoid], ['ศุกร์', 'เหลือง', 'ชมพู', 'เทา']);
  assert.equal(y.songkran.status, 'รอประกาศ');
});

test('seasons: new year, Chinese New Year, Songkran windows; none in between', () => {
  assert.equal(seasonFor('2026-12-24'), null);
  assert.equal(seasonFor('2026-12-25').key, 'newyear');
  assert.match(seasonFor('2026-12-31').tips.join(' '), /สวดมนต์ข้ามปี/);
  const d1 = seasonFor('2027-01-01').tips.join(' ');
  assert.match(d1, /ตักบาตร/);
  assert.match(d1, /เหลือง/); // สีเสื้อวันศุกร์ (งาน)
  assert.equal(seasonFor('2027-01-08'), null);
  assert.equal(seasonFor('2027-02-04').key, 'cny'); // วันจ่าย (2 วันก่อนตรุษจีน)
  assert.match(seasonFor('2027-02-05').tips.join(' '), /วันไหว้/);
  assert.match(seasonFor('2027-02-06').tips.join(' '), /วันเที่ยว/);
  assert.equal(seasonFor('2027-02-21'), null);
  assert.equal(seasonFor('2027-04-13').key, 'songkran');
  assert.match(seasonFor('2027-04-16').tips.join(' '), /ธงชัย.*พฤหัสบดี/);
  assert.equal(seasonFor('2027-03-01'), null);
});

test('personal tips: wallet colour by birth day; ชง warning only for affected years', () => {
  const ny = seasonFor('2027-01-03', ox).tips.join(' ');
  assert.match(ny, /กระเป๋าสตางค์/);
  assert.match(ny, /2027-01-\d\d|\d+ ม\.ค\./); // วันมงคลที่แนะนำในเดือนมกราคม
  assert.match(seasonFor('2027-02-08', ox).tips.join(' '), /ชง/);
  assert.ok(!/ชง/.test(seasonFor('2027-02-08', dragon).tips.join(' ')));
});

test('daily push: today shirt colours always, plus a short season tip', () => {
  const p = dailyPush({}, bkk('2027-03-01')); // จันทร์ · นอกเทศกาล
  assert.match(p.body, /เขียว/); // งาน
  assert.match(p.body, /แดง/); // เลี่ยง
  const s = dailyPush(ox, bkk('2027-01-01'));
  assert.match(s.body, /ตักบาตร/);
  assert.ok(s.body.length <= 140, s.body);
  assert.ok(p.title && s.title);
});

test('yearCalendar(2570): 365 days with taksa colours, วันพระ and กาลโยค flags', () => {
  const cal = yearCalendar(2570);
  assert.equal(cal.length, 365);
  assert.equal(cal[0].date, '2027-01-01');
  assert.equal(cal[0].day, 'ศุกร์');
  assert.equal(cal[0].colors.avoid, 'gray');
  const wanPhra = cal.filter((d) => d.wanPhra).length;
  assert.ok(wanPhra >= 45 && wanPhra <= 52, String(wanPhra));
  assert.ok(cal.some((d) => d.kala.includes('วันธงชัย')));
  assert.ok(cal.find((d) => d.date === '2027-04-14').songkran);
});

test('push text is not truncated or repetitive on 1 Jan; past wallet date is not suggested', () => {
  const s = dailyPush(ox, bkk('2027-01-01'));
  assert.ok(!s.body.endsWith('…'), s.body);
  assert.equal((s.body.match(/เหลือง/g) || []).length, 1, s.body);
  const late = seasonFor('2027-01-07', ox).tips.join(' ');
  assert.ok(!/วันที่แนะนำ 5 ม\.ค\./.test(late), late);
});

test('06:00 daily job sends the taksa colours / season text (dailyPush) to AI members', async () => {
  const src = (await import('node:fs')).readFileSync('api/v1.js', 'utf8');
  const run = src.slice(src.indexOf('async function runDaily()'));
  assert.match(run.slice(0, 2500), /dailyPush\(/);
  assert.ok(!run.slice(0, 2500).includes("body: 'ดวงโดยรวมวันนี้จากทุกศาสตร์พร้อมแล้ว"), 'old fixed text should be replaced');
});

test('browser: season data reaches the daily report and the saveable slip (6 colour slots + season block)', async () => {
  const fs = (await import('node:fs')).default;
  assert.match(fs.readFileSync('lib/calc/browser.js', 'utf8'), /seasonFor/);
  const ai = fs.readFileSync('ai.js', 'utf8');
  assert.match(ai, /season:/);
  assert.match(ai, /patron/);
  const slip = fs.readFileSync('fortune-slip.js', 'utf8');
  assert.match(slip, /sl-season/);
  assert.match(slip, /\['ผู้ใหญ่', r\.color\.patron\]/);
  assert.match(slip, /\['สุขภาพ', r\.color\.health\]/);
});

test('public calendar API route: /api/v1/calendar?year=2570 returns year info + 365 days', async () => {
  const fs = (await import('node:fs')).default;
  const src = fs.readFileSync('api/v1.js', 'utf8');
  assert.match(src, /on\('GET', 'calendar'/);
  assert.match(src, /yearCalendar\(/);
});
