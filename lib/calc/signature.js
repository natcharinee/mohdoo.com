// ===== ลายเซ็นมงคล แบบต้นแบบ =====
// ทำ: ประเมินตัวอักษรที่ลูกค้าเซ็นด้วยทักษาวันเกิด (อักษรกาลกิณี · ตัวแรกตกตำแหน่งไหน · ค่าตัวเลข) เหมือนการวิเคราะห์ชื่อ
//     และแนะนำอักษรตั้งต้นกับสีหมึกจากตำแหน่ง เดช ศรี มนตรี อายุ ของทักษา · ตารางอักษรและสีมาจากคลังตำรา (kb.js: planets) ซึ่งทีมแก้ได้
// ไม่ทำ (ห้ามเดา): รูปทรงลายเซ็น เช่น เอียง ขีดเส้นใต้ ขนาด ความอ่านออก เพราะไม่มีแหล่งที่ตรวจได้ · ลายเซ็นอักษรอังกฤษ (ทักษาใช้อักษรไทย)
import { taksa } from './thai.js';
import { analyzeName } from './numbers.js';

const FAVORABLE = ['เดช', 'ศรี', 'มนตรี', 'อายุ'];
const hasThai = (s) => /[ก-ฮ]/.test(s);

// input: { text (ตัวอักษรที่เซ็น เช่น ชื่อหรืออักษรย่อ), birthPlanet (ดาววันเกิด 1–8 จาก thai.js) }
export function signatureAdvice({ text, birthPlanet } = {}) {
  const t = String(text || '').trim();
  if (!t || !birthPlanet || !hasThai(t)) return null;
  const n = analyzeName(t, '', birthPlanet);
  if (!n || n.score == null) return null;
  const roles = taksa(birthPlanet);
  return {
    text: t,
    firstLetter: n.firstLetter,
    kalakini: { letters: n.kalakini.letters, found: n.kalakini.inFirst, vowelOnly: n.kalakini.vowelOnly },
    favorable: FAVORABLE.map((role) => { const r = roles.find((x) => x.role === role); return { role, letters: r.letters, color: r.color }; }),
    avoidColor: roles[7].color,
    sum: n.total, root: n.root, score: n.score,
  };
}

export function signatureText(r) {
  if (!r) return '';
  const k = r.kalakini;
  return [
    `ลายเซ็นมงคล (ต้นแบบ รอผู้รู้ตรวจ · ระบบคำนวณแล้ว ห้ามคำนวณใหม่): ตัวอักษรที่เซ็น "${r.text}" · ตัวแรก "${r.firstLetter.ch}" ตกตำแหน่งทักษา${r.firstLetter.role || 'ที่ไม่อยู่ในตาราง'} · ค่าตัวเลขรวม ${r.sum} ลดเหลือ ${r.root}`,
    k.found.length
      ? `  อักษรกาลกิณีตามวันเกิด (${k.letters}) ที่พบในลายเซ็น: ${k.found.join(' ')}${k.vowelOnly ? ' (กาลกิณีเป็นสระ ตำราส่วนใหญ่ผ่อนปรน)' : ''}`
      : `  ไม่พบอักษรกาลกิณีตามวันเกิด (${k.letters}) ในลายเซ็น`,
    `  อักษรตั้งต้นที่ตำราทักษานิยม: ${r.favorable.map((f) => `${f.role} (${f.letters})`).join(' · ')} · สีหมึกที่เข้ากับทักษา: ${r.favorable.map((f) => `${f.role} ${f.color}`).join(' · ')} · สีที่ควรเลี่ยง (กาลกิณี): ${r.avoidColor}`,
    '  ยังไม่คำนวณ (ห้ามเดา เพราะไม่มีแหล่งที่ตรวจได้): รูปทรงลายเซ็น เช่น ความเอียง ขีดเส้นใต้ ขนาด ความอ่านออก จำนวนเส้น · ลายเซ็นที่เป็นอักษรอังกฤษ',
    '  ข้อกำหนด: ตีความเป็นแนวโน้ม ไม่ฟันธง · ห้ามขู่ว่าลายเซ็นเดิมทำให้โชคร้าย · บอกชัดว่าเป็นหลักทักษาของลายเซ็นตัวอักษร ไม่ใช่การอ่านบุคลิกจากรูปทรงลายมือ',
  ].join('\n');
}
