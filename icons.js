// ===== อีโมจิ → ไอคอนเส้น (Lucide) =====
// หน้าเว็บ/ข้อมูลยังเขียนอีโมจิเหมือนเดิม · ไฟล์นี้แทนที่ตอนแสดงผลให้เป็นไอคอนเส้นชุดเดียวกัน (เปลี่ยนสีตามโหมดมืด/สว่าง ไม่ขึ้นกับฟอนต์ของเครื่อง)
// แทนที่เฉพาะ (1) ข้อความที่เป็นอีโมจิตัวเดียวในกล่องไอคอน (2) อีโมจิที่ขึ้นต้นข้อความ · อีโมจิที่ไม่มีในตาราง (ธง ราศี ✦) คงเดิม
(function () {
  var D = window.MOHDOO_ICONS;
  if (!D) return;
  var SKIP = /^(SCRIPT|STYLE|TEXTAREA|OPTION|TITLE|NOSCRIPT|SVG|INPUT)$/;
  var NO = '[translate="no"], .wc-bg, [class*="avatar"], .av-opt, .av-grid, .av-now, .lf, .tab-wheel'; // งานศิลป์/ภาพประจำตัว/ธง ไม่แทนที่
  var keys = Object.keys(D.emoji).sort(function (a, b) { return b.length - a.length; });
  var esc = function (s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); };
  var LEAD = new RegExp('^\\s*(' + keys.map(esc).join('|') + ')[\\uFE0E\\uFE0F]?\\s*');
  var SOLO = new RegExp('^\\s*(' + keys.map(esc).join('|') + ')[\\uFE0E\\uFE0F]?\\s*$');

  function svg(name, inline) {
    var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('viewBox', '0 0 24 24');
    s.setAttribute('class', inline ? 'ic ic-inline' : 'ic');
    s.setAttribute('aria-hidden', 'true');
    s.innerHTML = D.svg[name];
    return s;
  }
  // ธงชาติ: อีโมจิธง (🇹🇭) → รูป SVG ธงจริงจาก assets/flags (Windows แสดงอีโมจิธงเป็นตัวอักษร) · ในรายการเลือก (<option>) ใส่ไม่ได้ จึงใช้รหัสประเทศ เช่น TH
  var FLAG = /[\u{1F1E6}-\u{1F1FF}]{2}/gu;
  var FLAG_OK = new Set(D.flags || []);
  var codeOf = function (m) { return String.fromCharCode(m.codePointAt(0) - 0x1F1E6 + 65, m.codePointAt(2) - 0x1F1E6 + 65); };
  // แยกโหนดข้อความตามรูปแบบ (re) แล้วแทนที่ส่วนที่ตรงด้วยโหนดที่ build() สร้าง (คืน null = คงข้อความเดิม)
  function splitNode(n, re, build) {
    var v = n.nodeValue;
    var frag = document.createDocumentFragment();
    var last = 0;
    var any = false;
    v.replace(re, function (m) {
      var off = arguments[arguments.length - 2];
      var node = build.apply(null, arguments);
      if (!node) return m;
      any = true;
      if (off > last) frag.appendChild(document.createTextNode(v.slice(last, off)));
      frag.appendChild(node);
      last = off + m.length;
      return m;
    });
    if (!any) return false;
    if (last < v.length) frag.appendChild(document.createTextNode(v.slice(last)));
    n.parentNode.replaceChild(frag, n);
    return true;
  }
  function flagImg(code) {
    var img = document.createElement('img');
    img.className = 'flag'; img.src = '/assets/flags/' + code + '.svg'; img.alt = ''; img.width = 20; img.height = 15; img.decoding = 'async';
    return img;
  }
  // ภาพประจำภูมิภาคที่ไม่มีธงประเทศเดียว: ข้อมูลเขียนเป็นโทเคน ⟦ชื่อ⟧ แล้วแทนที่ด้วยภาพ/ธงหลายผืน
  function regionImg(name) { var i = document.createElement('img'); i.className = 'region-art'; i.src = '/assets/regions/' + name + '.svg'; i.alt = ''; i.width = 64; i.height = 64; i.decoding = 'async'; return i; }
  var ART = {
    tibet: function () { return regionImg('tibet'); },
    'west-africa': function () { return regionImg('west-africa'); },
    'arab-persian': function () { // ธงสันนิบาตอาหรับ + ธงอิหร่าน ครึ่งต่อครึ่ง (เปอร์เซียไม่ใช่อาหรับ)
      var w = document.createElement('span'); w.className = 'flag-split';
      ['arab', 'ir'].forEach(function (c) { var i = flagImg(c); i.className = ''; w.appendChild(i); });
      return w;
    },
  };
  var TOKEN = /\u27E6([a-z-]+)\u27E7/g;
  function fixFlags(n) {
    var v = n.nodeValue;
    var el = n.parentElement;
    if (!v || !el || /^(SCRIPT|STYLE|TEXTAREA|TITLE|NOSCRIPT)$/.test(el.nodeName) || el.closest('[class*="avatar"], .av-opt, .av-grid, .av-now')) return false;
    TOKEN.lastIndex = 0;
    if (TOKEN.test(v)) return splitNode(n, TOKEN, function (m, name) { return ART[name] ? ART[name]() : null; });
    FLAG.lastIndex = 0;
    if (!FLAG.test(v)) return false;
    if (el.nodeName === 'OPTION') { n.nodeValue = v.replace(FLAG, codeOf); return true; }
    return splitNode(n, FLAG, function (m) { var code = codeOf(m).toLowerCase(); return FLAG_OK.has(code) ? flagImg(code) : null; });
  }
  function blocked(el) { return !el || SKIP.test(el.nodeName) || (el.closest && el.closest(NO)); }

  function fixNode(n) {
    if (fixFlags(n)) return;
    var v = n.nodeValue;
    if (!v || v.length > 400) return;
    var el = n.parentElement;
    if (blocked(el)) return;
    var solo = v.replace(/️/g, '').match(SOLO);
    if (solo && el.childNodes.length === 1) { // กล่องที่มีแต่อีโมจิตัวเดียว
      el.textContent = '';
      el.appendChild(svg(D.emoji[solo[1]], false));
      el.setAttribute('data-emoji', solo[1]);
      return;
    }
    var m = v.match(LEAD);
    if (m) { // อีโมจิขึ้นต้นข้อความ → ไอคอนเล็กนำหน้า
      var key = m[1].replace(/️/g, '');
      if (!D.emoji[key]) return;
      n.nodeValue = v.slice(m[0].length);
      n.parentNode.insertBefore(svg(D.emoji[key], true), n);
    }
  }
  function scan(root) {
    if (root.nodeType === 3) return fixNode(root);
    if (root.nodeType !== 1 || SKIP.test(root.nodeName)) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    var list = [];
    for (var n = w.nextNode(); n; n = w.nextNode()) list.push(n);
    list.forEach(fixNode);
  }
  function start() {
    scan(document.body);
    new MutationObserver(function (muts) {
      muts.forEach(function (m) {
        if (m.type === 'characterData') fixNode(m.target);
        else m.addedNodes.forEach(scan);
      });
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
