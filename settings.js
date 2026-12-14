// ===== หน้าตั้งค่า (เปิดจากปุ่มฟันเฟืองมุมขวาบนของหน้าบัญชี) =====
// รวมสิ่งที่เคยกระจายอยู่: ภาษา · โหมดมืด/สว่าง · แจ้งเตือน · ความเป็นส่วนตัวและข้อมูล · เอกสาร · ออกจากระบบ · ลบบัญชี
// ไม่ใส่สิ่งที่เว็บยังไม่มี (รหัส PIN, เชื่อม Google, บล็อกบัญชี, อุปกรณ์) · ฟังก์ชันที่เรียก (logout, deleteAccount, srvPushOn ฯลฯ) อยู่ในไฟล์อื่น
const settingsPanel = makePanel('settingsPanel', 'ตั้งค่า');
const settingsBody = settingsPanel.querySelector('.panel-body');
settingsBody.classList.add('st-body');

// ไอคอนเส้น (สไตล์ Lucide) · ใช้ currentColor เพื่อให้เปลี่ยนตามโหมดมืด/สว่าง
const ST_ICON = {
  gear: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
  user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  phone: '<rect width="14" height="20" x="5" y="2" rx="2"/><path d="M12 18h.01"/>',
  globe: '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
  palette: '<circle cx="13.5" cy="6.5" r=".5"/><circle cx="17.5" cy="10.5" r=".5"/><circle cx="8.5" cy="7.5" r=".5"/><circle cx="6.5" cy="12.5" r=".5"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.93 0 1.5-.75 1.5-1.5 0-.39-.15-.74-.39-1.04-.23-.29-.38-.63-.38-1.04 0-.83.67-1.5 1.5-1.5H16c3.31 0 6-2.69 6-6 0-4.96-4.48-9-10-9z"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  list: '<path d="M8 6h13"/><path d="M8 12h13"/><path d="M8 18h13"/><path d="M3 6h.01"/><path d="M3 12h.01"/><path d="M3 18h.01"/>',
  shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
  image: '<rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.09-3.09a2 2 0 0 0-2.82 0L6 21"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
  help: '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>',
  mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
  doc: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>',
  undo: '<path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"/>',
  trash: '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
  chev: '<path d="m9 18 6-6-6-6"/>',
};
const stIcon = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ST_ICON[k]}</svg>`;

// ปุ่มฟันเฟืองมุมขวาบนของหน้าบัญชี (ใช้ช่องว่างฝั่งขวาของแถบหัวเรื่องที่มีอยู่)
(() => {
  const slot = profilePanel.querySelector('.panel-bar > span');
  const btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'pf-gear'; btn.id = 'pfGear';
  btn.setAttribute('aria-label', 'ตั้งค่า'); btn.title = 'ตั้งค่า';
  btn.innerHTML = stIcon('gear');
  btn.addEventListener('click', openSettings);
  if (slot) slot.replaceWith(btn); else profilePanel.querySelector('.panel-bar').appendChild(btn);
})();

// ลิงก์แชร์ใบผลดวงที่ผู้ใช้สร้างไว้ (แสดงในกลุ่มความเป็นส่วนตัว · แตะเพื่อลบลิงก์)
let stShares = [];
let stCerts = [];
async function loadShares() {
  if (!window.SERVER || !currentUser()) { stShares = []; stCerts = []; return; }
  try { stShares = (await srv('me/shares')).shares || []; } catch (_) { stShares = []; }
  try { stCerts = (await srv('me/certificates')).certificates || []; } catch (_) { stCerts = []; }
  renderSettings();
}
function openSettings() {
  renderSettings();
  openPanel('settingsPanel');
  loadShares();
}

const stPushSupported = () => !!(window.SERVER && window.SERVER.push && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window);
const stPushOn = () => stPushSupported() && Notification.permission === 'granted' && localStorage.getItem('mohdooPush') === '1';

// แถว: ไอคอน + ชื่อ + คำอธิบาย + (ลูกศร | ตัวควบคุมด้านขวา)
function stRow({ icon, title, sub = '', attrs = '', right = '', danger = false, tag = 'button' }) {
  const body = `<span class="st-ico">${stIcon(icon)}</span>
    <span class="st-tx"><b>${title}</b>${sub ? `<small>${sub}</small>` : ''}</span>
    ${right || `<span class="st-chev">${stIcon('chev')}</span>`}`;
  const cls = `st-row${danger ? ' danger' : ''}`;
  if (tag === 'a') return `<a class="${cls}" ${attrs}>${body}</a>`;
  if (tag === 'div') return `<div class="${cls}" ${attrs}>${body}</div>`;
  return `<button type="button" class="${cls}" ${attrs}>${body}</button>`;
}
const stSeg = (name, items, current, noTr = false) => `<span class="st-seg" role="group" aria-label="${name}"${noTr ? ' translate="no"' : ''}>${items.map(([val, label, attr]) =>
  `<button type="button" ${attr}="${val}" aria-pressed="${val === current}" class="${val === current ? 'on' : ''}">${label}</button>`).join('')}</span>`;
const stGroup = (title, rows) => `<section class="st-group"><h3>${title}</h3><div class="st-card">${rows.join('')}</div></section>`;

function renderSettings() {
  const u = currentUser();
  if (!u) return;
  const theme = document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
  const lang = window.LANG || 'th';
  const pushOn = stPushOn();
  const cloud = !!(window.SERVER && u.photoCloud);
  const name = typeof displayName === 'function' ? displayName(u, true) : u.name || '';
  const phone = u.phone ? prettyPhone(u.phone) : '';

  settingsBody.innerHTML = [
    stGroup('บัญชีของคุณ', [
      `<div class="st-account">
        <span class="st-avatar">${typeof avatarInner === 'function' ? avatarInner(u) : esc((u.first || u.name || '?').slice(0, 1))}</span>
        <span class="st-tx"><b translate="no">${esc(name)}</b>${phone ? `<small>${esc(phone)}</small>` : ''}</span>
        <button type="button" class="st-link" data-st="edit">แก้ไขข้อมูล</button>
      </div>`,
    ]),
    stGroup('ภาษาและการแสดงผล', [
      stRow({ icon: 'globe', title: 'ภาษา', tag: 'div', right: stSeg('ภาษา', [['th', 'ไทย', 'data-lang'], ['en', 'EN', 'data-lang'], ['zh', '中文', 'data-lang']], lang, true) /* ชื่อภาษาไม่แปล */ }),
      stRow({ icon: 'palette', title: 'โหมดการแสดงผล', tag: 'div', right: stSeg('โหมดการแสดงผล', [['dark', 'มืด', 'data-st-theme'], ['light', 'สว่าง', 'data-st-theme']], theme) }),
    ]),
    stGroup('การแจ้งเตือน', [
      stPushSupported()
        ? stRow({ icon: 'bell', title: 'แจ้งเตือนบนมือถือ', sub: pushOn ? 'เปิดอยู่ · ได้รับแม้ปิดเว็บ' : 'จะได้รู้ทันทีเมื่อหมอดูตอบ', tag: 'div',
          right: `<button type="button" class="st-switch" role="switch" aria-checked="${pushOn}" aria-label="แจ้งเตือนบนมือถือ" data-st="push"><i></i></button>` })
        : '',
      window.SERVER ? stRow({ icon: 'list', title: 'ประวัติการแจ้งเตือน', sub: 'ดูรายการแจ้งเตือนล่าสุด', attrs: 'data-st="notes"' }) : '',
    ].filter(Boolean)),
    stGroup('ความเป็นส่วนตัวและข้อมูล', [
      window.SERVER ? stRow({ icon: 'image', title: 'สำเนารูปในแฟ้มดวงบนระบบ', sub: cloud ? 'เปิดอยู่ · แตะเพื่อยกเลิกและลบสำเนาบนระบบ' : 'ปิดอยู่ · เลือกเปิดได้ที่ส่วนรูปในหน้าโปรไฟล์', tag: cloud ? 'button' : 'div', attrs: cloud ? 'data-st="photo-off"' : '', right: cloud ? '' : '<span class="st-state">ปิดอยู่</span>' }) : '',
      window.SERVER ? stRow({ icon: 'download', title: 'ดาวน์โหลดข้อมูลของฉัน', sub: 'ไฟล์ข้อมูลส่วนตัวทั้งหมดที่เราเก็บไว้', tag: 'a', attrs: 'href="/api/v1/me/export" download data-st="export"' }) : '',
      ...stShares.map((s) => stRow({ icon: 'trash', title: `ลิงก์แชร์: ${esc(s.title)}`, sub: `สร้างเมื่อ ${new Date(s.created_at).toLocaleDateString('th-TH')} · แตะเพื่อลบลิงก์`, attrs: `data-st="share-del" data-id="${esc(s.id)}"` })),
      ...stCerts.map((c) => stRow({ icon: 'trash', title: `ใบรับรองทำบุญ: ${esc(c.title)}`, sub: `ออกเมื่อ ${new Date(c.created_at).toLocaleDateString('th-TH')} · แตะเพื่อลบใบรับรอง`, attrs: `data-st="cert-del" data-id="${esc(c.id)}"` })),
      stRow({ icon: 'shield', title: 'นโยบายความเป็นส่วนตัว', sub: 'ข้อมูลที่เก็บ วิธีใช้ และสิทธิ์ของคุณ (PDPA)', attrs: 'data-st="doc" data-href="privacy.html" data-title="นโยบายความเป็นส่วนตัว"' }),
    ].filter(Boolean)),
    stGroup('ช่วยเหลือและเอกสาร', [
      stRow({ icon: 'help', title: 'ศูนย์ช่วยเหลือ', sub: 'คำถามที่พบบ่อย และใครเป็นผู้ทำนาย', attrs: 'data-st="doc" data-href="about.html" data-title="ศูนย์ช่วยเหลือ"' }),
      stRow({ icon: 'mail', title: 'ติดต่อเรา', attrs: 'data-st="doc" data-href="contact.html" data-title="ติดต่อเรา"' }),
      stRow({ icon: 'doc', title: 'เงื่อนไขการใช้บริการ', attrs: 'data-st="doc" data-href="terms.html" data-title="เงื่อนไขการใช้บริการ"' }),
      stRow({ icon: 'undo', title: 'นโยบายการคืนเงิน', attrs: 'data-st="doc" data-href="refund.html" data-title="นโยบายการคืนเงิน"' }),
    ]),
    `<section class="st-group"><div class="st-card">${stRow({ icon: 'trash', title: 'ลบบัญชี', sub: 'ลบโปรไฟล์ ประวัติ รูป และการแจ้งเตือนถาวร', attrs: 'data-st="delete"', danger: true })}</div></section>`,
    `<button type="button" class="st-logout" data-st="logout">${stIcon('logout')}<span>ออกจากระบบ</span></button>`,
    `<p class="st-foot"><button type="button" class="st-wipe" data-st="wipe">ออกจากระบบและลบข้อมูลในเครื่องนี้</button><br><small>ใช้เมื่อเป็นเครื่องสาธารณะหรือใช้ร่วมกับคนอื่น</small></p>`,
  ].join('');
}

// เปิดเอกสาร (ข้อกำหนด/นโยบาย/ช่วยเหลือ) ในป๊อปอัปเดียวกับตอนสมัคร · ไม่รองรับป๊อปอัป → เปิดแท็บใหม่
function stOpenDoc(href, title) {
  const dlg = $('policyDialog');
  if (!dlg || typeof dlg.showModal !== 'function') { window.open(href, '_blank', 'noopener'); return; }
  policyOpen = null;
  dlg.classList.add('readonly'); // เปิดอ่านเฉย ๆ ไม่ใช่ตอนสมัคร → ซ่อนปุ่ม "อ่านแล้ว ยอมรับ"
  $('policyTitle').textContent = title;
  $('policyFrame').src = `${href}?embed=1`;
  dlg.showModal();
}

settingsBody.addEventListener('click', async (e) => {
  const t = e.target;
  const themeBtn = t.closest('[data-st-theme]');
  if (themeBtn) { window.setTheme(themeBtn.dataset.stTheme); renderSettings(); return; }
  const act = t.closest('[data-st]');
  if (!act) return; // ปุ่มภาษา (data-lang) มีตัวจัดการกลางใน script.js อยู่แล้ว
  switch (act.dataset.st) {
    case 'edit': return openEdit();
    case 'notes': return openNotes();
    case 'doc': return stOpenDoc(act.dataset.href, act.dataset.title);
    case 'delete': return deleteAccount();
    case 'logout': return logout();
    case 'wipe': return logoutAndWipe();
    case 'push': {
      act.disabled = true;
      try { await (stPushOn() ? srvPushOff() : srvPushOn()); } catch (err) { toast(err.message || 'ตั้งค่าการแจ้งเตือนไม่สำเร็จ'); }
      renderSettings();
      return undefined;
    }
    case 'share-del':
      if (!confirm('ลบลิงก์แชร์นี้? คนที่มีลิงก์จะเปิดดูไม่ได้อีก')) return undefined;
      srv(`share/${encodeURIComponent(act.dataset.id)}`, { method: 'DELETE' })
        .then(() => { toast('ลบลิงก์แล้ว'); return loadShares(); })
        .catch(() => toast('ลบลิงก์ไม่สำเร็จ ลองอีกครั้ง'));
      return undefined;
    case 'cert-del':
      if (!confirm('ลบใบรับรองนี้? คนที่มีลิงก์จะเปิดดูไม่ได้อีก (ออกใหม่ได้จากหน้าคำสั่งซื้อ)')) return undefined;
      srv(`certificate/${encodeURIComponent(act.dataset.id)}`, { method: 'DELETE' })
        .then(() => { toast('ลบใบรับรองแล้ว'); return loadShares(); })
        .catch(() => toast('ลบใบรับรองไม่สำเร็จ ลองอีกครั้ง'));
      return undefined;
    case 'photo-off':
      if (!confirm('ยกเลิกการเก็บรูปบนระบบ และลบรูปที่เก็บไว้บนระบบทั้งหมด? (รูปในเครื่องนี้ยังอยู่)')) return undefined;
      srvPhotoConsent(false).then(() => { renderSettings(); if ($('profilePanel').classList.contains('open')) renderProfile(); toast('ลบรูปบนระบบแล้ว'); })
        .catch(() => toast('ทำรายการไม่สำเร็จ ลองอีกครั้ง'));
      return undefined;
    default: return undefined; // export = ลิงก์ดาวน์โหลดตามปกติ
  }
});

$('policyDialog')?.addEventListener('close', () => $('policyDialog').classList.remove('readonly'));

// เปลี่ยนภาษา = โหลดหน้าใหม่ (i18n.js) → จำว่าอยู่หน้าตั้งค่า แล้วเปิดกลับมาที่เดิม (ไม่เด้งไปหน้าแรก) พร้อมตำแหน่งเลื่อน
const ST_RESTORE = 'mohdoo-restore-settings';
settingsBody.addEventListener('click', (e) => {
  if (!e.target.closest('[data-lang]')) return;
  try { sessionStorage.setItem(ST_RESTORE, JSON.stringify({ top: settingsPanel.scrollTop })); } catch (_) { /* ไม่มีที่เก็บ → กลับหน้าแรกตามเดิม */ }
}, true);
window.addEventListener('load', async () => {
  let saved = null;
  try { saved = JSON.parse(sessionStorage.getItem(ST_RESTORE) || 'null'); sessionStorage.removeItem(ST_RESTORE); } catch (_) {}
  if (!saved || !currentUser()) return;
  try { await (typeof serverReady !== 'undefined' ? serverReady : null); } catch (_) {}
  if (!currentUser()) return;
  openProfile();
  openSettings();
  setTimeout(() => { settingsPanel.scrollTop = saved.top || 0; }, 50);
});
