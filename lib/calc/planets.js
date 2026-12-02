// ===== ตำแหน่งดาวเคราะห์ (ลองจิจูดสุริยวิถีแบบสายนะ ณ วันนั้น ดูจากโลก) =====
// สูตร: องค์ประกอบวงโคจรโดยประมาณของ NASA JPL (E.M. Standish, "Keplerian Elements for Approximate Positions of the
// Major Planets", ช่วงใช้ได้ ค.ศ. 1800–2050) → พิกัดดวงอาทิตย์เป็นศูนย์กลาง → ลบตำแหน่งโลก → ปรับแกนจาก J2000 เป็นวันนั้น (precession)
// ความแม่นเทียบ JPL Horizons (tests/planets.test.mjs): ต่างไม่เกิน 0.5° ช่วง 1950–2048 (พลูโต 1°) · ใช้ระบุราศีและภพได้
// ดาวที่ใกล้ขอบราศี (ไม่ถึง 0.5°) ควรบอกว่าอาจอยู่ราศีข้างเคียง
// ราหู = โหนดขึ้นเฉลี่ยของดวงจันทร์ (mean node) · เกตุ = จุดตรงข้ามราหู (แบบอินเดีย) — เกตุแบบสุริยยาตรของไทยคำนวณต่างจากนี้
import { sunLongitude, moonLongitude, norm } from './astro.js';

const D2R = Math.PI / 180;
// [a, e, I, L, ϖ (long. perihelion), Ω (long. asc. node)] และอัตราเปลี่ยนต่อศตวรรษ (หน่วย AU, องศา)
const ELEMENTS = {
  mercury: [[0.38709927, 0.20563593, 7.00497902, 252.25032350, 77.45779628, 48.33076593], [0.00000037, 0.00001906, -0.00594749, 149472.67411175, 0.16047689, -0.12534081]],
  venus: [[0.72333566, 0.00677672, 3.39467605, 181.97909950, 131.60246718, 76.67984255], [0.00000390, -0.00004107, -0.00078890, 58517.81538729, 0.00268329, -0.27769418]],
  earth: [[1.00000261, 0.01671123, -0.00001531, 100.46457166, 102.93768193, 0.0], [0.00000562, -0.00004392, -0.01294668, 35999.37244981, 0.32327364, 0.0]],
  mars: [[1.52371034, 0.09339410, 1.84969142, -4.55343205, -23.94362959, 49.55953891], [0.00001847, 0.00007882, -0.00813131, 19140.30268499, 0.44441088, -0.29257343]],
  jupiter: [[5.20288700, 0.04838624, 1.30439695, 34.39644051, 14.72847983, 100.47390909], [-0.00011607, -0.00013253, -0.00183714, 3034.74612775, 0.21252668, 0.20469106]],
  saturn: [[9.53667594, 0.05386179, 2.48599187, 49.95424423, 92.59887831, 113.66242448], [-0.00125060, -0.00050991, 0.00193609, 1222.49362201, -0.41897216, -0.28867794]],
  uranus: [[19.18916464, 0.04725744, 0.77263783, 313.23810451, 170.95427630, 74.01692503], [-0.00196176, -0.00004397, -0.00242939, 428.48202785, 0.40805281, 0.04240589]],
  neptune: [[30.06992276, 0.00859048, 1.77004347, -55.12002969, 44.96476227, 131.78422574], [0.00026291, 0.00005105, 0.00035372, 218.45945325, -0.32241464, -0.00508664]],
  pluto: [[39.48211675, 0.24882730, 17.14001206, 238.92903833, 224.06891629, 110.30393684], [-0.00031596, 0.00005170, 0.00004818, 145.20780515, -0.04062942, -0.01183482]],
};
const LIGHT_DAYS_PER_AU = 0.0057755183;

// ลำดับและเลขดาวแบบไทย (1 อาทิตย์ … 8 ราหู · 9 เกตุ · 0 มฤตยู) · เนปจูน/พลูโตไม่มีเลขในตำราไทย
export const PLANETS = [
  { key: 'sun', name: 'อาทิตย์', th: 1 }, { key: 'moon', name: 'จันทร์', th: 2 }, { key: 'mars', name: 'อังคาร', th: 3 },
  { key: 'mercury', name: 'พุธ', th: 4 }, { key: 'jupiter', name: 'พฤหัสบดี', th: 5 }, { key: 'venus', name: 'ศุกร์', th: 6 },
  { key: 'saturn', name: 'เสาร์', th: 7 }, { key: 'rahu', name: 'ราหู', th: 8 }, { key: 'ketu', name: 'เกตุ', th: 9 },
  { key: 'uranus', name: 'มฤตยู (ยูเรนัส)', th: 0 }, { key: 'neptune', name: 'เนปจูน', th: null }, { key: 'pluto', name: 'พลูโต', th: null },
];

// ตำแหน่งดวงอาทิตย์เป็นศูนย์กลาง ในระบบสุริยวิถี J2000 (AU)
function helio(key, T) {
  const [b, r] = ELEMENTS[key];
  const [a, e, I, L, peri, node] = b.map((v, i) => v + r[i] * T);
  const w = peri - node;
  const M = norm(L - peri) * D2R;
  let E = M + e * Math.sin(M);
  for (let i = 0; i < 10; i++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
  const xp = a * (Math.cos(E) - e), yp = a * Math.sqrt(1 - e * e) * Math.sin(E);
  const [cw, sw, cO, sO, cI, sI] = [w, w, node, node, I, I].map((v, i) => (i % 2 ? Math.sin : Math.cos)(v * D2R));
  return [
    (cw * cO - sw * sO * cI) * xp + (-sw * cO - cw * sO * cI) * yp,
    (cw * sO + sw * cO * cI) * xp + (-sw * sO + cw * cO * cI) * yp,
    sw * sI * xp + cw * sI * yp,
  ];
}

// ลองจิจูดปรากฏ (องศา, สายนะ ณ วันนั้น) ของดาวพุธ–พลูโต
export function planetLongitude(key, jd) {
  const T = (jd - 2451545) / 36525;
  const earth = helio('earth', T);
  let p = helio(key, T);
  let g = p.map((v, i) => v - earth[i]);
  // แก้เวลาแสงเดินทาง (ดาวเคลื่อนไประหว่างที่แสงมาถึงโลก)
  const tau = Math.hypot(...g) * LIGHT_DAYS_PER_AU;
  p = helio(key, (jd - tau - 2451545) / 36525);
  g = p.map((v, i) => v - earth[i]);
  const lonJ2000 = Math.atan2(g[1], g[0]) / D2R;
  return norm(lonJ2000 + 1.396971 * T + 0.0003086 * T * T); // precession จาก J2000 ถึงวันนั้น
}

// ราหู: โหนดขึ้นเฉลี่ยของดวงจันทร์
export const meanNode = (jd) => {
  const T = (jd - 2451545) / 36525;
  return norm(125.04452 - 1934.136261 * T + 0.0020708 * T * T + (T * T * T) / 450000);
};

function longitudeOf(key, jd) {
  if (key === 'sun') return sunLongitude(jd);
  if (key === 'moon') return moonLongitude(jd);
  if (key === 'rahu') return meanNode(jd);
  if (key === 'ketu') return norm(meanNode(jd) + 180);
  return planetLongitude(key, jd);
}

// ตำแหน่งดาวทั้งหมด ณ เวลา jd (UT) · retro = ดาวพักร (เดินถอยหลังเมื่อมองจากโลก)
export function planetPositions(jd) {
  return PLANETS.map((p) => {
    const lon = longitudeOf(p.key, jd);
    let speed = longitudeOf(p.key, jd + 0.5) - longitudeOf(p.key, jd - 0.5);
    speed = ((speed + 540) % 360) - 180;
    return { ...p, lon, speed, retro: speed < 0 };
  });
}

// ภพแบบราศีทั้งราศี (whole-sign) นับจากราศีลัคนา = ภพ 1 · ไม่มีลัคนา (ไม่รู้เวลาเกิด) → null
export function houseOf(lon, ascLon) {
  if (ascLon == null) return null;
  return ((Math.floor(norm(lon) / 30) - Math.floor(norm(ascLon) / 30) + 12) % 12) + 1;
}

// มุมสัมพันธ์หลักแบบตะวันตก (ไม่นับราหู/เกตุ) · orb = ห่างจากมุมพอดีกี่องศา
const ASPECTS = [
  { type: 'conjunction', th: 'กุมกัน', angle: 0, orb: 8 },
  { type: 'opposition', th: 'เล็ง', angle: 180, orb: 8 },
  { type: 'trine', th: 'ตรีโกณ', angle: 120, orb: 7 },
  { type: 'square', th: 'จตุโกณ', angle: 90, orb: 7 },
  { type: 'sextile', th: 'โยค', angle: 60, orb: 5 },
];
export function aspectsOf(positions) {
  const ps = positions.filter((p) => p.key !== 'rahu' && p.key !== 'ketu');
  const out = [];
  for (let i = 0; i < ps.length; i++) {
    for (let j = i + 1; j < ps.length; j++) {
      let d = Math.abs(norm(ps[i].lon - ps[j].lon));
      if (d > 180) d = 360 - d;
      const hit = ASPECTS.find((x) => Math.abs(d - x.angle) <= x.orb);
      if (hit) out.push({ a: ps[i].key, b: ps[j].key, aName: ps[i].name, bName: ps[j].name, type: hit.type, th: hit.th, orb: Math.abs(d - hit.angle) });
    }
  }
  return out.sort((x, y) => x.orb - y.orb);
}
