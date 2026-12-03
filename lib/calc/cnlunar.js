// ===== ปฏิทินจันทรคติจีน (農曆) คำนวณจากดาราศาสตร์ ใช้กับจื่อเวยโต่วซู่ =====
// ต่างจากปฏิทินจันทรคติไทย (lunar.js) — จื่อเวยใช้ปฏิทินจีนเท่านั้น
// หลัก (กฎ 農曆 ปัจจุบัน): วันที่ 1 ของเดือน = วันที่เกิดจันทร์ดับ ตามเวลาปักกิ่ง (UTC+8 ตั้งแต่ปี 1929 · ก่อนหน้านั้นใช้เวลาท้องถิ่นปักกิ่ง UTC+7:45:40 ซึ่งตรงกับ HKO ปี 1914–1928 · 1906-04-24 เป็นกรณีเดียวที่ HKO ต่างจากกฎนี้ ดูเทสต์)
//   · เดือนที่มีวันเหมายัน (冬至 ดวงอาทิตย์ 270°) = เดือน 11 · ระหว่างเดือน 11 สองครั้งถ้ามี 13 เดือน เดือนแรกที่ไม่มี 中氣 (ดวงอาทิตย์ผ่านพหุคูณของ 30°) = เดือนอธิก
//   · ปีจันทรคติ (ใช้ตั้งก้านกิ่งปี) เปลี่ยนที่วันตรุษจีน ไม่ใช่ลี่ชุน
// ที่มา: จันทร์ดับจาก Jean Meeus "Astronomical Algorithms" บท 49 (ความแม่นระดับนาที) + sunReaches ใน astro.js
// ตรวจเทียบตารางแปลงวันของหอดูดาวฮ่องกง (HKO) ทุกต้นเดือน 1901–2100 ใน tests/ziwei.test.mjs
// HKO เองระบุว่าวันที่จันทร์ดับ/สารทใกล้เที่ยงคืนอาจต่างกัน 1 วันในบางกรณี (เช่น 28 ก.ย. 2057 · 4 ก.ย. 2089 · 7 ส.ค. 2097)
import { sunReaches } from './astro.js';

const D2R = Math.PI / 180;
const sin = (d) => Math.sin(d * D2R);
export const FIRST_YEAR = 1901, LAST_YEAR = 2100;
const JD_1929 = Date.UTC(1929, 0, 1) / 86400000 + 2440587.5;

// ΔT (วินาที) ประมาณคร่าว ๆ พอสำหรับระดับนาที
const DT = [[1900, -3], [1920, 21], [1950, 29], [1970, 40], [1990, 57], [2000, 64], [2020, 70], [2050, 93], [2100, 200]];
function deltaT(year) {
  for (let i = 1; i < DT.length; i++) if (year <= DT[i][0]) return DT[i - 1][1] + ((year - DT[i - 1][0]) / (DT[i][0] - DT[i - 1][0])) * (DT[i][1] - DT[i - 1][1]);
  return DT[DT.length - 1][1];
}
const tzHours = (jd) => (jd < JD_1929 ? 7 + 45 / 60 + 40 / 3600 : 8);
// เลขวันจูเลียนของ "วันท้องถิ่นปักกิ่ง" ที่ jd (UT) ตกอยู่
const localDay = (jd) => Math.floor(jd + 0.5 + tzHours(jd) / 24);
const termLocalDay = (jd) => Math.floor(jd + 0.5 + 8 / 24);
const dayOfDate = (y, m, d) => Math.floor(Date.UTC(y, m - 1, d) / 86400000) + 2440588;

// เวลาจันทร์ดับ ลำดับที่ k (k=0 ≈ 6 ม.ค. 2000) เป็น JD (UT)
function newMoonJD(k) {
  const T = k / 1236.85;
  let jde = 2451550.09766 + 29.530588861 * k + 0.00015437 * T * T - 0.00000015 * T ** 3 + 0.00000000073 * T ** 4;
  const E = 1 - 0.002516 * T - 0.0000074 * T * T;
  const M = 2.5534 + 29.1053567 * k - 0.0000014 * T * T - 0.00000011 * T ** 3;
  const Mp = 201.5643 + 385.81693528 * k + 0.0107582 * T * T + 0.00001238 * T ** 3 - 0.000000058 * T ** 4;
  const F = 160.7108 + 390.67050284 * k - 0.0016118 * T * T - 0.00000227 * T ** 3 + 0.000000011 * T ** 4;
  const O = 124.7746 - 1.56375588 * k + 0.0020672 * T * T + 0.00000215 * T ** 3;
  jde += -0.4072 * sin(Mp) + 0.17241 * E * sin(M) + 0.01608 * sin(2 * Mp) + 0.01039 * sin(2 * F)
    + 0.00739 * E * sin(Mp - M) - 0.00514 * E * sin(Mp + M) + 0.00208 * E * E * sin(2 * M)
    - 0.00111 * sin(Mp - 2 * F) - 0.00057 * sin(Mp + 2 * F) + 0.00056 * E * sin(2 * Mp + M)
    - 0.00042 * sin(3 * Mp) + 0.00042 * E * sin(M + 2 * F) + 0.00038 * E * sin(M - 2 * F)
    - 0.00024 * E * sin(2 * Mp - M) - 0.00017 * sin(O) - 0.00007 * sin(Mp + 2 * M)
    + 0.00004 * sin(2 * Mp - 2 * F) + 0.00004 * sin(3 * M) + 0.00003 * sin(Mp + M - 2 * F)
    + 0.00003 * sin(2 * Mp + 2 * F) - 0.00003 * sin(Mp + M + 2 * F) + 0.00003 * sin(Mp - M + 2 * F)
    - 0.00002 * sin(Mp - M - 2 * F) - 0.00002 * sin(3 * Mp + M) + 0.00002 * sin(4 * Mp);
  // ปรับด้วยผลดาวเคราะห์ (ค่าเล็กมาก)
  const A = [[299.77, 0.107408, 0.000325], [251.88, 0.016321, 0.000165], [251.83, 26.651886, 0.000164], [349.42, 36.412478, 0.000126],
    [84.66, 18.206239, 0.00011], [141.74, 53.303771, 0.000062], [207.14, 2.453732, 0.00006], [154.84, 7.30686, 0.000056],
    [34.52, 27.261239, 0.000047], [207.19, 0.121824, 0.000042], [291.34, 1.844379, 0.00004], [161.72, 24.198154, 0.000037],
    [239.56, 25.513099, 0.000035], [331.55, 3.592518, 0.000023]];
  A.forEach(([a0, a1, c], i) => { jde += c * sin(a0 + a1 * k - (i === 0 ? 0.009173 * T * T : 0)); });
  const year = 2000 + (jde - 2451545) / 365.25;
  return jde - deltaT(year) / 86400;
}

const nmCache = new Map();
const nmDay = (k) => { let v = nmCache.get(k); if (v === undefined) { v = localDay(newMoonJD(k)); nmCache.set(k, v); } return v; };
const kOf = (dn) => {
  let k = Math.floor((dn - 2451550.5) / 29.530588861);
  while (nmDay(k + 1) <= dn) k++;
  while (nmDay(k) > dn) k--;
  return k;
};

// วันตกของ 節/中氣 (นับตามเวลา UTC+8 ทุกยุค ซึ่งตรงกับตาราง HKO ปี 1901–1928 ทั้งหมด) ที่ดวงอาทิตย์ถึง lon องศา ใกล้ jdGuess
const termDay = (lon, jdGuess) => termLocalDay(sunReaches(lon, jdGuess));
const wsJD = (y) => sunReaches(270, Date.UTC(y, 11, 21) / 86400000 + 2440587.5);

// ตารางเดือนของ "ปีจันทรคติที่เริ่มนับเดือน 11 ตรงกับเหมายันปี Z"
const yearCache = new Map();
function monthsFrom(Z) {
  if (yearCache.has(Z)) return yearCache.get(Z);
  const ws0 = wsJD(Z);
  const kA = kOf(termLocalDay(ws0)), kB = kOf(termLocalDay(wsJD(Z + 1)));
  const n = kB - kA; // 12 หรือ 13
  const terms = [];
  for (let j = 0; j <= 12; j++) terms.push(termDay((270 + 30 * j) % 360, ws0 + 30.4368 * j));
  const out = [];
  let label = 11, leapFound = false;
  for (let i = 0; i < n; i++) {
    const start = nmDay(kA + i), end = nmDay(kA + i + 1);
    let leap = false;
    if (i > 0) {
      const has = terms.some((t) => t >= start && t < end);
      if (n === 13 && !leapFound && !has) { leap = true; leapFound = true; } else label = (label % 12) + 1;
    }
    out.push({ start, end, month: label, leap, len: end - start });
  }
  yearCache.set(Z, out);
  return out;
}

// วันสากล → วันจันทรคติจีน · นอกช่วง 1901–2100 คืน null
export function chineseLunar(y, m, d) {
  if (y < FIRST_YEAR || y > LAST_YEAR) return null;
  const dn = dayOfDate(y, m, d);
  const Z = dn >= nmDay(kOf(termLocalDay(wsJD(y)))) ? y : y - 1;
  const mo = monthsFrom(Z).find((x) => dn >= x.start && dn < x.end);
  if (!mo) return null;
  const year = mo.month >= 11 ? Z : Z + 1;
  return { year, month: mo.month, leap: mo.leap, day: dn - mo.start + 1, monthLen: mo.len, yearStem: (((year - 4) % 10) + 10) % 10, yearBranch: (((year - 4) % 12) + 12) % 12 };
}
