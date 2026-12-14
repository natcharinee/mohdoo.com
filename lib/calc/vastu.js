// ===== วาสตุ (Vastu Shastra) แบบต้นแบบ =====
// ทำ: จัดทิศ/องศาเข้า 8 โซน (45°) · ตำแหน่งห้องที่แนะนำ 3 ห้อง · ข้อความส่งให้แม่หมอ AI
// ไม่ทำ (ห้ามเดา): 16 โซน 22.5° · 32 ทางเข้า · 45 เทพของมัณฑละ · อ่านผังห้องจริง · ฤกษ์ลงเสา · แหล่งอ้างอิงขัดแย้งกันเอง จึงต้องให้ผู้รู้ยืนยัน
import { VASTU_ZONES_DATA, VASTU_ROOMS_DATA } from './data/vastu-data.js';

export const VASTU_ZONES = VASTU_ZONES_DATA;
export const VASTU_ROOMS = VASTU_ROOMS_DATA;
const byCode = (c) => VASTU_ZONES.find((z) => z.code === c);

// input: { degrees (0–360 นับตามเข็มจากเหนือ) | direction (รหัส N NE E SE S SW W NW) }
export function vastuZone(input = {}) {
  const { degrees, direction } = input;
  if (Number.isFinite(degrees)) {
    if (degrees < 0 || degrees > 360) return null;
    const d = degrees % 360;
    const i = Math.floor(((d + 22.5) % 360) / 45);
    const z = VASTU_ZONES[i];
    const off = Math.abs(((d - z.center + 540) % 360) - 180);
    const notes = off > 20 ? [`องศา ${degrees}° อยู่ใกล้รอยต่อของโซน (ห่างศูนย์กลางโซน ${off.toFixed(1)}°) ผลอาจต่างตามวิธีวัดทิศ ควรวัดซ้ำด้วยเข็มทิศ`] : [];
    return { ...z, degrees, notes };
  }
  const z = byCode(direction);
  return z ? { ...z, degrees: z.center, notes: ['รู้ทิศแต่ไม่รู้องศา จึงใช้ศูนย์กลางโซน (' + z.center + '°) ถ้าองศาจริงต่างไปมากผลอาจเปลี่ยนโซน'] } : null;
}

export function vastuRoomCheck(roomId, zoneCode) {
  const r = VASTU_ROOMS.find((x) => x.id === roomId), z = byCode(zoneCode);
  if (!r || !z) return null;
  const match = r.zones.includes(zoneCode);
  const want = r.zones.map((c) => byCode(c).th).join(' หรือ ');
  const note = match
    ? `${r.th}อยู่ทิศ${z.th} ตรงกับที่แหล่งส่วนใหญ่แนะนำ${r.note ? ` (${r.note})` : ''}`
    : `${r.th}อยู่ทิศ${z.th} ไม่ตรงกับทิศที่แหล่งส่วนใหญ่แนะนำคือทิศ${want} ไม่ได้แปลว่าไม่ดีเสมอไป ให้ผู้รู้ดูผังจริงประกอบ${r.note ? ` (${r.note})` : ''}`;
  return { room: r.id, zone: zoneCode, match, note };
}

export function vastuText(input = {}) {
  const z = vastuZone(input);
  if (!z) return '';
  const rooms = VASTU_ROOMS.map((r) => `${r.th} → ทิศ${r.zones.map((c) => byCode(c).th).join('/')}${r.note ? ` (${r.note})` : ''}`).join(' · ');
  return [
    `วาสตุ (Vastu Shastra · ต้นแบบ รอผู้รู้ตรวจ · ระบบคำนวณแล้ว ห้ามคำนวณใหม่): ด้านที่ระบุตรงกับทิศ${z.th} (${z.sanskrit}${z.deity ? ` · เทพ ${z.deity}` : ''}) โซน 45° รอบ ${z.center}° — ${z.mean}`,
    ...z.notes.map((n) => `  หมายเหตุ: ${n}`),
    `  ตำแหน่งห้องที่แหล่งส่วนใหญ่แนะนำในผังบ้าน (วัดจากทิศเหนือของผัง ไม่ใช่ทิศหน้าบ้าน): ${rooms}`,
    '  ยังไม่คำนวณ (ห้ามเดา เพราะแหล่งขัดแย้งกันเอง): การแบ่ง 16 โซน · 32 ทางเข้า · เทพ 45 ช่องของมัณฑละ · ตำแหน่งห้องอื่น (ห้องน้ำ บันได ห้องนั่งเล่น ประตูทางเข้า) · การอ่านผังห้องจริง',
    '  ข้อกำหนด: ตีความเป็นแนวโน้ม ไม่ฟันธง · ห้ามใช้คำว่าอัปมงคลหรือขู่ให้กลัว · บอกชัดว่าเป็นหลักทั่วไป ไม่ใช่ตำราเดียว · ถ้าไม่ทราบผังห้องจริง ให้ถามหรือแนะนำให้ผู้รู้ดูหน้างาน',
  ].join('\n');
}
