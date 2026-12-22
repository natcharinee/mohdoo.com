// ฉากไพ่ทำนาย (cards-stage.js): การ์ดไม่โดนตัดขอบ · เปลี่ยนแบบโดยซ้อนสลับ ภาพไม่จางหาย
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

// canvas จำลองที่จำตำแหน่ง (เมทริกซ์) และความทึบ เพื่อตรวจสิ่งที่วาดจริง
function fakeContext(log) {
  let s = { m: [1, 0, 0, 1, 0, 0], globalAlpha: 1, globalCompositeOperation: 'source-over' };
  const stack = [];
  const mul = ([a, b, c, d, e, f]) => {
    const [A, B, C, D, E, F] = s.m;
    s.m = [A * a + C * b, B * a + D * b, A * c + C * d, B * c + D * d, A * e + C * f + E, B * e + D * f + F];
  };
  const api = {
    save: () => stack.push({ ...s, m: [...s.m] }),
    restore: () => { s = stack.pop(); },
    translate: (x, y) => mul([1, 0, 0, 1, x, y]),
    rotate: (a) => mul([Math.cos(a), Math.sin(a), -Math.sin(a), Math.cos(a), 0, 0]),
    scale: (x, y) => mul([x, 0, 0, y, 0, 0]),
    drawImage: (img, ...a) => {
      const [x, y, w, h] = a.length === 8 ? a.slice(4) : [a[0], a[1], img.width, img.height];
      const [A, B, C, D, E, F] = s.m;
      const corners = [[x, y], [x + w, y], [x, y + h], [x + w, y + h]].map(([px, py]) => [A * px + C * py + E, B * px + D * py + F]);
      log.push({ sheet: a.length === 8, corners, alpha: s.globalAlpha, op: s.globalCompositeOperation });
    },
    createRadialGradient: () => ({ addColorStop() {} }),
    fillRect: () => log.push({ scene: true, alpha: s.globalAlpha }),
  };
  return new Proxy(api, {
    get: (t, k) => (k in t ? t[k] : k in s ? s[k] : () => {}),
    set: (t, k, v) => { if (k in s) s[k] = v; return true; },
  });
}

function mount({ deck = 0, reduce = false } = {}) {
  const log = []; const frames = []; const handlers = {};
  const canvas = (ctx) => ({ width: 1200, height: 760, getContext: () => ctx });
  const stage = {
    ...canvas(fakeContext(log)), dataset: { deck: String(deck) }, isConnected: true, offsetParent: {}, classList: { add() {} },
    addEventListener: (type, fn) => { handlers[type] = fn; }, getBoundingClientRect: () => ({ top: 0, bottom: 100, left: 0, right: 100 }),
  };
  let now = 0;
  vm.runInNewContext(fs.readFileSync('cards-stage.js', 'utf8'), {
    Image: class { complete = true; naturalWidth = 1500; addEventListener() {} },
    Path2D: class {}, MutationObserver: class { observe() {} }, WeakMap,
    document: { hidden: false, documentElement: { dataset: {} }, addEventListener() {}, querySelectorAll: () => [stage], createElement: () => canvas(fakeContext([])) },
    window: { matchMedia: true }, matchMedia: () => ({ matches: reduce }), innerWidth: 1000, innerHeight: 800,
    performance: { now: () => now }, requestAnimationFrame: (fn) => { frames.push(fn); return 1; },
  });
  // เดินเวลาไปทีละ 40 มิลลิวินาที คืนสิ่งที่วาดในแต่ละเฟรม
  const run = (seconds) => {
    const out = [];
    for (let i = 0; i < Math.round(seconds / 0.04); i++) {
      now += 40; log.length = 0;
      frames.shift()?.(now);
      out.push([...log]);
    }
    return out;
  };
  return { run, tap: () => handlers.click() };
}

test('สำรับทาโรต์: ไม่มีการ์ดใบไหนล้นออกนอกผืนภาพตลอดครบ 3 แบบ', () => {
  const out = mount().run(22);
  const bad = out.flat().filter((d) => d.sheet).flatMap((d) => d.corners).filter(([x, y]) => x < 0 || x > 1200 || y < 0 || y > 760);
  assert.equal(bad.length, 0, `ล้น ${bad.length} มุม เช่น ${bad[0]?.map(Math.round)}`);
});

test('เปลี่ยนแบบ: ภาพเก่ากับภาพใหม่ซ้อนสลับกัน ความทึบรวมคงที่ ไม่จางหาย', () => {
  const out = mount().run(9);
  let mixed = 0;
  for (const f of out) {
    const scene = f.find((d) => d.scene);
    if (!scene) continue;
    const old = f.find((d) => !d.sheet && d.op === 'lighter');
    if (old) mixed += 1;
    assert.ok(Math.abs(scene.alpha + (old?.alpha || 0) - 1) < 0.001, `ความทึบรวม ${scene.alpha + (old?.alpha || 0)}`);
  }
  assert.ok(mixed >= 8, `เฟรมที่ซ้อนสลับ ${mixed}`);
});

test('แตะเพื่อข้ามแบบก็ซ้อนสลับ · ตั้งค่าลดการเคลื่อนไหวไม่ซ้อน', () => {
  for (const reduce of [false, true]) {
    const stage = mount({ reduce });
    stage.run(1);
    stage.tap();
    const old = stage.run(0.2).flat().filter((d) => d.op === 'lighter');
    assert.equal(old.length > 0, !reduce);
  }
});
