// สร้างภาพตัวอย่างวัตถุมงคล (ภาพวาดเวกเตอร์) ลง assets/shop/<รหัสสินค้า>.svg · ใช้ระหว่างที่ยังไม่มีรูปถ่ายจริง
// รัน: node tools/gen-shop-art.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'assets', 'shop');
const { items, colors } = new Function(`${fs.readFileSync(path.join(ROOT, 'shop-data.js'), 'utf8')}; return { items: SHOP_ITEMS, colors: SHOP_COLOR_ART };`)();

const GOLD = '#f5c96b', GOLD2 = '#ffe7a8', GOLD3 = '#b8862f', CREAM = '#fbf3df', RED = '#a82c3c';
const n = (v) => Math.round(v * 10) / 10;
const polar = (cx, cy, r, deg) => [n(cx + r * Math.cos((deg * Math.PI) / 180)), n(cy + r * Math.sin((deg * Math.PI) / 180))];
const circle = (cx, cy, r, fill, extra = '') => `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="${fill}" ${extra}/>`;
const rect = (x, y, w, h, fill, rx = 0, extra = '') => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${rx}" fill="${fill}" ${extra}/>`;
const line = (d, stroke, w, extra = '') => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const shape = (d, fill, extra = '') => `<path d="${d}" fill="${fill}" ${extra}/>`;
const shadow = (cx = 200, cy = 334, rx = 112) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${n(rx / 7)}" fill="#05020f" opacity=".45"/>`;
const star = (x, y, r, fill = GOLD2) => shape(`M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`, fill);

// ลูกปัดเงา: สีหลัก + จุดสะท้อนแสง
const bead = (x, y, r, color) => circle(x, y, r, color) + circle(x, y, r, 'url(#gloss)');
const ring = (cx, cy, R, r, count, colors) => Array.from({ length: count }, (_, i) => {
  const [x, y] = polar(cx, cy, R, -90 + (360 / count) * i);
  return bead(x, y, r, colors[i % colors.length]);
}).join('');
// กลีบบัว
const lotus = (cx, cy, s, fill, edge = GOLD) => [-64, -32, 64, 32, 0].map((a) =>
  `<path transform="rotate(${a} ${cx} ${cy})" d="M${cx} ${cy}C${n(cx - s * 0.42)} ${n(cy - s * 0.35)} ${n(cx - s * 0.3)} ${n(cy - s * 0.8)} ${cx} ${n(cy - s)}C${n(cx + s * 0.3)} ${n(cy - s * 0.8)} ${n(cx + s * 0.42)} ${n(cy - s * 0.35)} ${cx} ${cy}Z" fill="${fill}" stroke="${edge}" stroke-width="2"/>`).join('');
const flame = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${circle(0, -10, 22, GOLD, 'opacity=".22"')}${shape('M0 -26C10 -12 11 0 0 4C-11 0 -10 -12 0 -26Z', '#ffb648')}${shape('M0 -13C5 -6 5 0 0 3C-5 0 -5 -6 0 -13Z', CREAM)}</g>`;
const candle = (x, top, h, color) => rect(x - 9, top, 18, h, color, 4) + rect(x - 9, top, 6, h, '#fff', 3, 'opacity=".2"') + flame(x, top - 4);
const sticks = (x, base, h) => [-12, 0, 12].map((d) => line(`M${x + d * 0.4} ${base}L${x + d} ${base - h}`, '#c9955a', 4) + circle(x + d, base - h, 4, '#ff8a3d')).join('');
const chain = (y) => line(`M96 40Q104 ${y - 24} 200 ${y}Q296 ${y - 24} 304 40`, GOLD3, 7, 'stroke-dasharray="3 9"');
const tassel = (x, y, color) => circle(x, y, 11, GOLD) + [-14, -7, 0, 7, 14].map((d) => line(`M${x} ${y + 8}Q${x + d * 0.4} ${y + 34} ${x + d} ${y + 66}`, color, 5)).join('');
const medal = (cx, cy, r, face, inner) => circle(cx, cy, r, 'url(#metal)') + circle(cx, cy, r - 12, face) + circle(cx, cy, r - 12, 'none', `stroke="${GOLD2}" stroke-width="2" stroke-dasharray="2 7"`) + inner;
const naga = (cx, cy, s, color = '#2fa36b') => `<g transform="translate(${cx} ${cy}) scale(${s})">${line('M-52 62C-10 92 62 66 36 30C12 0 -40 12 -28 -30C-20 -54 6 -60 24 -52', color, 26)}${line('M-52 62C-10 92 62 66 36 30C12 0 -40 12 -28 -30C-20 -54 6 -60 24 -52', GOLD2, 6, 'stroke-dasharray="1 15"')}${shape('M18 -68Q52 -78 66 -46Q46 -40 22 -40Z', color)}${shape('M16 -66L8 -92L28 -74L34 -98L44 -72L62 -88L56 -62Z', GOLD)}${circle(44, -58, 4, CREAM)}</g>`;
// ซุ้มเรือนแก้วกับดอกบัว ใช้แทนองค์เทพ (ไม่วาดรูปองค์ให้ผิดเพี้ยน)
const arch = (cx, top, w, h, fill) => shape(`M${cx - w / 2} ${top + h}V${top + w / 2}Q${cx - w / 2} ${top + 14} ${cx} ${top}Q${cx + w / 2} ${top + 14} ${cx + w / 2} ${top + w / 2}V${top + h}Z`, fill, `stroke="${GOLD}" stroke-width="5"`);
const altarMotif = (cx, cy, color) => Array.from({ length: 16 }, (_, i) => { const [a, b] = polar(cx, cy, 44, i * 22.5); const [c, d] = polar(cx, cy, 58, i * 22.5); return line(`M${a} ${b}L${c} ${d}`, GOLD, 4); }).join('') + circle(cx, cy, 36, color) + lotus(cx, cy + 20, 40, CREAM);
const yantra = (cx, cy, s) => `<g stroke="${GOLD}" stroke-width="3" fill="none">${[0, 1, 2].map((i) => `<rect x="${cx - s + i * 14}" y="${cy - s + i * 14}" width="${(s - i * 14) * 2}" height="${(s - i * 14) * 2}"/>`).join('')}<path d="M${cx} ${cy - s}L${cx + s} ${cy}L${cx} ${cy + s}L${cx - s} ${cy}Z"/><circle cx="${cx}" cy="${cy}" r="${n(s * 0.24)}"/></g>`;
const cloth = (base, inner) => rect(88, 62, 224, 12, GOLD3, 6) + line('M112 62L200 30L288 62', GOLD3, 4) + shape('M104 74H296V318L272 304L248 318L224 304L200 318L176 304L152 318L128 304L104 318Z', base) + rect(116, 86, 168, 200, 'none', 4, `stroke="${GOLD}" stroke-width="4"`) + inner;
const phone = (inner) => shadow(200, 352, 88) + rect(122, 40, 156, 306, '#0d0724', 30, `stroke="${GOLD}" stroke-width="4"`) + rect(132, 52, 136, 282, 'url(#night)', 20) + rect(174, 58, 52, 12, '#0d0724', 6) + inner;
const moon = (x, y, r) => shape(`M${x + r * 0.3} ${y - r}A${r} ${r} 0 1 0 ${x + r} ${y + r * 0.35}A${r * 0.8} ${r * 0.8} 0 0 1 ${x + r * 0.3} ${y - r}Z`, GOLD2);
const sky = (x0, y0, w, h) => Array.from({ length: 14 }, (_, i) => star(x0 + ((i * 47) % w), y0 + ((i * 71) % h), i % 4 === 0 ? 9 : 4)).join('');

const STONES = {
  'birth-bracelet': ['#9b59d0', '#5bb6f0', '#f28cc0', '#3fae6a', '#f4c542', '#e04848', '#f28c38'],
  amethyst: ['#8a54c8', '#a36fe0'], 'brace-moonstone': ['#dfe6f5', '#c4d3f2'], 'brace-tigereye': ['#a86b20', '#d79a3a', '#6e4214'],
  'brace-rosequartz': ['#f2a7c3', '#f7c4d6'], 'brace-obsidian': ['#17131f', '#2b2536'], 'brace-jade': ['#3d9a6c', '#62bd8c'], 'brace-clearquartz': ['#cfe6f2', '#eef8ff'],
};

const offering = (extra) => shadow(200, 340, 130) + shape('M70 282H330L304 322Q200 340 96 322Z', 'url(#metal)') + rect(62, 272, 276, 16, GOLD2, 8) + extra;
const bouquet = (x, y, color) => [[-24, 8], [0, -14], [24, 8], [0, 14]].map(([dx, dy]) => circle(x + dx, y + dy, 19, color) + circle(x + dx, y + dy, 9, GOLD2, 'opacity=".75"')).join('');

const redstring = (color) => {
  const loop = 'M200 86C292 86 316 160 300 214C282 280 118 290 100 214C84 150 112 86 200 86';
  return shadow() + line(loop, color, 18) + line(loop, '#fff', 4, 'stroke-dasharray="6 12" opacity=".45"') + bead(200, 270, 22, GOLD) + line('M188 288Q176 316 168 330M212 288Q224 316 232 330', color, 7);
};
const bracelet = (stones) => shadow() + ring(200, 188, 116, 24, 18, stones) + lotus(200, 214, 54, GOLD2, GOLD3);
const ART = {
  'brace-redstring': () => redstring('#c5283d'),
  coin: () => shadow() + medal(200, 190, 122, '#3b1f78', moon(188, 182, 50) + star(238, 150, 18) + star(232, 228, 11)),
  'charm-ganesha': () => chain(128) + medal(200, 234, 96, RED, arch(200, 176, 82, 108, '#5a1420') + lotus(200, 262, 46, GOLD2)),
  'charm-naga': () => chain(128) + medal(200, 234, 96, '#14432f', naga(196, 240, 0.78, '#5ed39a')),
  'charm-lotus': () => chain(150) + circle(200, 168, 14, 'none', `stroke="${GOLD}" stroke-width="7"`) + lotus(200, 300, 126, 'url(#metal)', GOLD2) + bead(200, 290, 18, '#f28cc0'),
  'charm-zodiac': () => shadow() + medal(200, 190, 122, '#7a1f2b', Array.from({ length: 12 }, (_, i) => { const [x, y] = polar(200, 190, 74, i * 30 - 90); return circle(x, y, 9, i === 0 ? CREAM : GOLD); }).join('') + star(200, 190, 40)),
  'charm-keyring': () => circle(200, 92, 46, 'none', `stroke="url(#metal)" stroke-width="12"`) + line('M200 138V170', GOLD3, 9, 'stroke-dasharray="4 8"') + shape('M160 172H240L284 216V296L240 340H160L116 296V216Z', 'url(#metal)') + circle(200, 256, 62, '#2a1352') + yantra(200, 256, 38),
  'charm-locket': () => chain(120) + rect(164, 130, 72, 190, 'url(#metal)', 36) + rect(164, 182, 72, 8, GOLD3) + rect(178, 204, 44, 92, CREAM, 8) + line('M186 226H214M186 244H214M186 262H206', GOLD3, 4),
  'charm-bell': () => line('M200 36V104', '#c5283d', 8) + circle(200, 110, 14, 'none', `stroke="${GOLD}" stroke-width="7"`) + shape('M200 126C136 126 144 222 108 272H292C256 222 264 126 200 126Z', 'url(#metal)') + rect(100, 268, 200, 20, GOLD2, 10) + circle(200, 306, 20, GOLD3) + line('M164 164Q150 200 146 236', CREAM, 7, 'opacity=".6"'),
  'candle-set': () => offering(candle(122, 170, 104, '#9b59d0') + candle(278, 170, 104, '#9b59d0') + rect(172, 224, 56, 50, 'url(#metal)', 10) + sticks(200, 226, 134)),
  'worship-lotus': () => offering([[132, 260, 74], [268, 260, 74], [200, 270, 108]].map(([x, y, s]) => lotus(x, y, s, '#f28cc0', CREAM)).join('')),
  'worship-ganesha': () => offering(bouquet(130, 250, '#f28c38') + candle(200, 150, 124, '#f4c542') + [240, 270, 300].map((x) => circle(x, 256, 18, GOLD2)).join('') + circle(256, 230, 18, GOLD2) + circle(286, 230, 18, GOLD2)),
  'worship-lakshmi': () => offering(bouquet(128, 246, '#e8527f') + candle(176, 176, 98, '#f28cc0') + candle(224, 176, 98, '#f28cc0') + lotus(284, 270, 80, '#f7a8c6', CREAM)),
  'worship-wessuwan': () => offering(bouquet(120, 248, RED) + bouquet(280, 248, RED) + candle(176, 156, 118, RED) + candle(224, 156, 118, RED) + sticks(200, 272, 96)),
  'worship-chong': () => offering(rect(96, 176, 76, 98, RED, 6) + rect(108, 190, 52, 70, GOLD2, 4) + line('M122 208H146M134 208V244M122 244H146', RED, 6) + rect(230, 196, 78, 14, GOLD, 4) + rect(236, 214, 78, 14, GOLD2, 4) + rect(228, 232, 78, 14, GOLD, 4) + rect(234, 250, 78, 22, RED, 4) + sticks(200, 274, 150)),
  'worship-incense': () => shadow() + rect(128, 186, 144, 144, '#6e3b1f', 14) + rect(128, 224, 144, 50, GOLD) + lotus(200, 266, 34, CREAM) + [-48, -32, -16, 0, 16, 32, 48].map((d, i) => line(`M${200 + d} 188L${200 + d * 1.35} ${72 + (i % 2) * 22}`, '#c9955a', 7)).join('') + line('M200 66Q180 46 200 30T200 6', CREAM, 4, 'opacity=".45"'),
  'worship-led': () => shadow() + [138, 262].map((x) => rect(x - 42, 290, 84, 34, 'url(#metal)', 10) + rect(x - 30, 158, 60, 136, CREAM, 12) + rect(x - 30, 158, 18, 136, '#fff', 10, 'opacity=".5"') + flame(x, 150, 2)).join(''),
  cloth: () => cloth('#3b1f78', yantra(200, 186, 66)),
  'cloth-ganesha': () => cloth('#c25a1e', arch(200, 108, 130, 164, '#7a2a10') + altarMotif(200, 198, '#a82c3c')),
  'cloth-wessuwan': () => cloth('#8f1f2e', yantra(200, 176, 58) + line('M150 256H250M164 272H236', GOLD2, 5, 'stroke-dasharray="10 7"')),
  'cloth-nine': () => cloth('#e8dcc0', `<g stroke="${RED}" stroke-width="4" fill="none">${[[200, 108], [176, 142], [224, 142], [152, 176], [200, 176], [248, 176], [128, 210], [176, 210], [224, 210]].map(([x, y]) => `<path d="M${x} ${y}l22 32h-44Z"/><circle cx="${x}" cy="${y + 20}" r="4"/>`).join('')}<path d="M128 262H272"/></g>`),
  'cloth-zodiac': () => cloth('#14324f', circle(200, 186, 72, 'none', `stroke="${GOLD}" stroke-width="3"`) + Array.from({ length: 12 }, (_, i) => { const [x, y] = polar(200, 186, 72, i * 30 - 90); return circle(x, y, 11, GOLD2); }).join('') + moon(196, 184, 26) + star(224, 166, 10)),
  'cloth-pouch': () => shadow() + shape('M156 130Q88 232 116 300Q134 336 200 336Q266 336 284 300Q312 232 244 130Z', '#7a1f4f') + shape('M140 82Q164 112 156 130H244Q236 112 260 82Q230 98 200 84Q170 98 140 82Z', '#932a62') + rect(150, 124, 100, 18, GOLD, 9) + line('M240 134Q276 168 270 204', GOLD, 7) + circle(270, 210, 11, GOLD2) + lotus(200, 270, 62, GOLD2, GOLD3),
  'cloth-altar': () => shadow(200, 344, 140) + rect(72, 148, 256, 26, GOLD2, 6) + shape('M80 172H320L342 312H58Z', '#e0a526') + line('M62 312q14 26 28 0q14 26 28 0q14 26 28 0q14 26 28 0q14 26 28 0q14 26 28 0q14 26 28 0q14 26 28 0q14 26 28 0q14 26 24 0', CREAM, 6) + altarMotif(200, 234, '#a82c3c'),
  'cloth-scarf': () => shadow() + shape('M84 92Q200 44 316 92L298 140Q200 104 102 140Z', '#1d2a6b') + shape('M152 118L132 326L204 306L226 112Z', '#25358a') + shape('M222 114L252 300L304 312L268 116Z', '#1d2a6b') + line('M160 178L190 210L172 252L196 286', GOLD, 3) + [[160, 178], [190, 210], [172, 252], [196, 286], [256, 180], [268, 246]].map(([x, y]) => star(x, y, 10)).join('') + [140, 156, 172, 188].map((x) => line(`M${x} 322L${x - 4} 346`, GOLD, 4)).join(''),
  'decor-ganesha': () => shadow() + rect(108, 300, 184, 32, 'url(#metal)', 8) + arch(200, 62, 156, 240, '#3b1f78') + altarMotif(200, 182, '#a82c3c') + lotus(200, 304, 62, GOLD2),
  'decor-naga': () => shadow() + rect(108, 300, 184, 32, 'url(#metal)', 8) + naga(196, 196, 1.7, '#3f9a68'),
  'decor-wealthcat': () => shadow() + shape('M130 316Q112 196 200 196Q288 196 270 316Z', CREAM) + circle(200, 154, 76, CREAM) + shape('M134 122L126 52L182 90ZM266 122L274 52L218 90Z', CREAM) + shape('M140 106L138 74L166 92ZM260 106L262 74L234 92Z', '#f28cc0') + line('M166 150q12 -14 24 0M210 150q12 -14 24 0', '#2a1352', 6) + circle(200, 174, 6, '#e04848') + line('M188 188q12 10 24 0', '#2a1352', 4) + rect(256, 110, 38, 108, CREAM, 19) + rect(140, 206, 120, 18, RED, 9) + circle(200, 234, 18, 'url(#metal)') + rect(166, 258, 68, 56, 'url(#metal)', 30),
  'decor-compass': () => shadow() + circle(200, 186, 128, 'url(#metal)') + circle(200, 186, 104, CREAM) + Array.from({ length: 24 }, (_, i) => { const [a, b] = polar(200, 186, 96, i * 15); const [c, d] = polar(200, 186, i % 3 ? 88 : 80, i * 15); return line(`M${a} ${b}L${c} ${d}`, GOLD3, 3); }).join('') + shape('M200 108L222 186H178Z', RED) + shape('M200 264L178 186H222Z', '#2a1352') + circle(200, 186, 10, GOLD),
  'decor-crystal': () => shadow() + shape('M134 290H266L288 330H112Z', '#6e3b1f') + rect(146, 274, 108, 22, 'url(#metal)', 8) + circle(200, 172, 108, '#9fc4ff', 'opacity=".45"') + circle(200, 172, 108, 'url(#gloss)') + line('M136 138Q152 92 204 82', '#fff', 10, 'opacity=".7"') + star(236, 204, 20, '#fff') + star(176, 184, 10, '#fff'),
  'decor-incenseholder': () => shadow() + [-60, 60, -30, 30, 0].map((a) => `<path transform="rotate(${a} 200 300)" d="M200 300C154 272 160 222 200 190C240 222 246 272 200 300Z" fill="#e8dcc0" stroke="${GOLD}" stroke-width="3"/>`).join('') + rect(150, 296, 100, 26, '#cbb98f', 13) + sticks(200, 262, 176) + line('M200 74Q178 54 200 36T200 8', CREAM, 4, 'opacity=".45"'),
  'decor-windchime': () => line('M200 24V74', GOLD3, 5) + shape('M108 118Q200 46 292 118Z', 'url(#metal)') + [[126, 236], [162, 270], [238, 270], [274, 236]].map(([x, y]) => line(`M${x} 118V142`, GOLD3, 3) + rect(x - 9, 140, 18, y - 140, 'url(#metal)', 9)).join('') + line('M200 118V300', GOLD3, 3) + circle(200, 228, 22, '#6e3b1f') + shape('M200 296L232 338H168Z', RED),
  'car-mirror': () => line('M200 16V92', GOLD3, 6) + circle(200, 158, 66, 'none', `stroke="#2f7d4f" stroke-width="30"`) + Array.from({ length: 10 }, (_, i) => { const [x, y] = polar(200, 158, 66, i * 36); return circle(x, y, 17, i % 2 ? CREAM : '#c65bd6') + circle(x, y, 6, GOLD); }).join('') + tassel(200, 240, CREAM),
  'car-naga': () => line('M200 14V78', GOLD3, 6) + bead(200, 56, 13, '#3fae6a') + medal(200, 160, 82, '#14432f', naga(197, 165, 0.66, '#5ed39a')) + tassel(200, 254, '#3fae6a'),
  'car-ganesha': () => line('M200 14V78', GOLD3, 6) + bead(200, 56, 13, '#e04848') + medal(200, 160, 82, RED, arch(200, 110, 70, 92, '#5a1420') + lotus(200, 184, 40, GOLD2)) + tassel(200, 254, '#e04848'),
  'car-sticker': () => shadow() + circle(200, 188, 130, CREAM) + circle(200, 188, 118, '#2a1352') + yantra(200, 188, 74) + shape('M292 280Q300 246 330 236Q322 282 292 280Z', '#e8dcc0'),
  'car-stand': () => shadow(200, 340, 140) + shape('M58 330L92 270H308L342 330Z', '#1d1638') + rect(100, 238, 200, 36, 'url(#metal)', 8) + rect(122, 214, 156, 28, GOLD2, 8) + lotus(200, 216, 96, '#3b1f78') + line('M112 256H288', RED, 6, 'stroke-dasharray="12 10"'),
  wallpaper: () => phone(moon(194, 148, 40) + sky(146, 90, 108, 90) + lotus(200, 316, 96, '#7b4dff')),
  'digital-mobile': () => phone(sky(146, 90, 108, 110) + ['#9b59d0', '#5bb6f0', '#f28cc0', '#f4c542'].map((c, i) => bead(158 + i * 28, 270, 12, c)).join('') + medal(200, 178, 52, '#3b1f78', star(200, 178, 26))),
  'digital-desktop': () => shadow(200, 340, 120) + rect(42, 72, 316, 204, '#0d0724', 16, `stroke="${GOLD}" stroke-width="4"`) + rect(54, 84, 292, 180, 'url(#night)', 8) + sky(70, 98, 260, 140) + moon(264, 144, 34) + line('M94 232L140 190L184 214L232 158', GOLD, 3) + rect(178, 278, 44, 38, GOLD3) + rect(134, 314, 132, 14, 'url(#metal)', 7),
  'digital-lakshmi': () => phone(arch(200, 108, 108, 170, '#7a1f4f') + lotus(200, 250, 86, '#f7a8c6') + star(200, 156, 18) + sky(146, 78, 108, 20)),
  'digital-ganesha': () => phone(arch(200, 108, 108, 170, '#7a2a10') + altarMotif(200, 196, '#a82c3c') + sky(146, 78, 108, 20) + lotus(200, 318, 56, GOLD2)),
  'digital-card': () => shadow(200, 320, 140) + `<g transform="rotate(-7 200 190)">${rect(70, 98, 260, 184, CREAM, 14)}${rect(84, 112, 232, 156, 'none', 8, `stroke="${GOLD}" stroke-width="4"`)}${lotus(200, 200, 66, '#f28cc0', GOLD3)}${line('M132 226H268M156 246H244', GOLD3, 5)}</g>` + star(326, 90, 22) + star(76, 312, 14),
  'digital-calendar': () => shadow() + rect(82, 72, 236, 256, CREAM, 18) + rect(82, 72, 236, 58, RED, 18) + rect(82, 112, 236, 18, RED) + [132, 268].map((x) => rect(x - 7, 52, 14, 40, 'url(#metal)', 7)).join('') + ['#e04848', '#f4c542', '#f28cc0', '#3fae6a', '#f28c38', '#5bb6f0', '#9b59d0'].flatMap((c, i, all) => [0, 1, 2, 3].map((r) => circle(108 + i * 30.6, 164 + r * 42, 11, all[(i + r) % 7]))).join(''),
};
const BG = { bracelet: ['#4a2a86', '#160a36'], charm: ['#3a2468', '#140a30'], worship: ['#5a2340', '#1a0a26'], cloth: ['#2c2a6e', '#100c2e'], decor: ['#3f2a5c', '#150c28'], car: ['#1f3a5c', '#0c1026'], digital: ['#2a1f66', '#0c0824'] };

fs.mkdirSync(OUT, { recursive: true });
const write = (name, cat, art) => {
  const [c1, c2] = BG[cat];
  fs.writeFileSync(path.join(OUT, `${name}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">
<defs><radialGradient id="bg" cx=".5" cy=".4" r=".75"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></radialGradient>
<radialGradient id="gloss" cx=".34" cy=".3" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset=".35" stop-color="#fff" stop-opacity=".12"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></radialGradient>
<linearGradient id="metal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${GOLD2}"/><stop offset=".5" stop-color="${GOLD}"/><stop offset="1" stop-color="${GOLD3}"/></linearGradient>
<linearGradient id="night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b1f78"/><stop offset="1" stop-color="#12082e"/></linearGradient></defs>
<rect width="400" height="400" fill="url(#bg)"/>
${art}
<text x="386" y="386" text-anchor="end" font-family="sans-serif" font-size="15" fill="#fff" opacity=".55">ภาพตัวอย่าง</text>
</svg>
`);
};
for (const p of items) {
  write(p.id, p.cat, ART[p.id] ? ART[p.id]() : bracelet(STONES[p.id]));
  if (p.cat === 'bracelet') Object.values(colors).forEach(([slug, hex]) => write(`${p.id}--${slug}`, p.cat, p.id === 'brace-redstring' ? redstring(hex) : bracelet([hex])));
}
console.log(`gen-shop-art: ${fs.readdirSync(OUT).length} ภาพ`);
