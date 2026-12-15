// Layar mengikuti bingkai FigCraft; peta ada di PETA-DESAIN.md.
import { api, kekurangan, kekuranganMK, LANGKAH, BAGIAN_ITEM } from './api.js';
import { olahFoto, MUTU } from './foto.js';
import { pengaturan } from './pengaturan.js';

const $app = document.getElementById('app');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let waktuToast;
const toast = (t) => { const e = document.getElementById('toast'); e.textContent = t; e.classList.add('tampil'); clearTimeout(waktuToast); waktuToast = setTimeout(() => e.classList.remove('tampil'), 2200); };
const svg = (d, w = 22) => `<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
// Ikon dock: tiap bagian punya kelas sendiri supaya gerak tiap ikon khas (lihat CSS .dock button.pop)
const DOCK_IKON = {
  kerjakan: svg('<g transform="translate(6 5)"><path class="a-box" d="M0 0L14 0L14 16L0 16Z"/><path class="a-c a-c1" pathLength="1" d="M3 5L4.5 6.5L7 4"/><path class="a-g a-g1" d="M9.5 5.5L11.5 5.5"/><path class="a-c a-c2" pathLength="1" d="M3 11L4.5 12.5L7 10"/><path class="a-g a-g2" d="M9.5 11.5L11.5 11.5"/></g>', 24),
  mapping: svg('<g transform="translate(3 4)"><path class="a-dasar" d="M0 18L14 18"/><g class="a-pin"><path d="M7 0C3.7 0 1 2.6 1 5.8C1 9.8 7 15 7 15C7 15 13 9.8 13 5.8C13 2.6 10.3 0 7 0Z"/><path class="a-tit" d="M7 4C8.1 4 9 4.9 9 6C9 7.1 8.1 8 7 8C5.9 8 5 7.1 5 6C5 4.9 5.9 4 7 4Z"/></g></g>', 24),
  rekap: svg('<g transform="translate(4 6)"><path class="a-box" d="M0 0L16 0L16 14L0 14Z"/><path class="a-h a-h1" d="M0 5L16 5"/><path class="a-h a-h2" d="M0 9.5L16 9.5"/><path class="a-v" d="M6 5L6 14"/></g>', 24),
  kelola: svg('<g transform="translate(4 4)"><path class="a-ground" d="M0 15L18 15"/><path class="a-twr" d="M3 15L3 0L13 0L13 15"/><path class="a-wing" d="M13 5L16 5L16 15"/><path class="a-w a-w3" d="M6 11L10 11"/><path class="a-w a-w2" d="M6 7L10 7"/><path class="a-w a-w1" d="M6 3L10 3"/></g>', 24),
};
const ICON = {
  kerjakan: svg('<g transform="translate(6 5)"><path d="M3 5L4.5 6.5L7 4M9.5 5.5L11.5 5.5M3 11L4.5 12.5L7 10M9.5 11.5L11.5 11.5M0 0L14 0L14 16L0 16L0 0Z"/></g>', 24),
  mapping: svg('<g transform="translate(3 4)"><path d="M0 18L14 18M7 0C3.7 0 1 2.6 1 5.8C1 9.8 7 15 7 15C7 15 13 9.8 13 5.8C13 2.6 10.3 0 7 0ZM7 4C8.1 4 9 4.9 9 6C9 7.1 8.1 8 7 8C5.9 8 5 7.1 5 6C5 4.9 5.9 4 7 4Z"/></g>', 24),
  rekap: svg('<g transform="translate(4 6)"><path d="M0 5L16 5M0 9.5L16 9.5M6 5L6 14M0 0L16 0L16 14L0 14L0 0Z"/></g>', 24),
  kembali: svg('<path d="M15 5l-7 7 7 7"/>').replace('stroke-width="2"', 'stroke-width="2.4"'),
  filter: svg('<path d="M4 7h16M7 12h10M10 17h4"/>', 20),
  urut: svg('<path d="M8 5v14M8 5L5 8M8 5l3 3M16 19V5M16 19l-3-3M16 19l3-3"/>', 20),
  plus: '<svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="M7 1v12M1 7h12"/></svg>',
  cek: svg('<path d="M5 12l5 5 9-10"/>', 14).replace('stroke-width="2"', 'stroke-width="3"'),
  kelola: svg('<g transform="translate(4 4)"><path d="M3 15L3 0L13 0L13 15M13 5L16 5L16 15M0 15L18 15M6 3L10 3M6 7L10 7M6 11L10 11"/></g>', 24),
};

const STATUS = {
  draf: ['draf', 'Draf'], menunggu_kirim: ['berjalan', 'Menunggu kirim'], menunggu_diperiksa: ['diperiksa', 'Menunggu'],
  diperbaiki: ['diperbaiki', 'Diperbaiki'], pengesahan: ['diperiksa', 'Pengesahan'], diterima: ['diterima', 'Diterima'],
};
const pil = (d, mk) => {
  let [k, t] = STATUS[d.status] || ['draf', d.status];
  if (d.status === 'draf' && d.dinilai > 0) { k = 'berjalan'; t = 'Berjalan'; }
  if (d.status === 'menunggu_diperiksa' && !mk) t = 'Menunggu MK';
  return `<span class="pil ${k}">${t}</span>`;
};
const lantai = (d) => d.lokasi.split(',')[0];
const judulElemen = (d) => `${d.elemen}, ${d.pekerjaan.toLowerCase()}`;
const sesi = () => api.sesi();
const adalahMK = () => sesi().peran !== 'QC PJ'; // QC PJ mengerjakan; peran lain memeriksa atau mengesahkan
const adalahAdmin = () => sesi()?.peran === 'Admin';
const JUDUL_UTAMA = () => (adalahAdmin() ? 'Kelola' : adalahMK() ? 'Periksa' : 'Kerjakan');

// ---------- Lembar (bottom sheet) ----------
let tutupLembar = null;
const tanpaGerak = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('hemat');
function lembar(html, { judul, aman } = {}) {
  tutupLembar?.(true);
  const lat = document.createElement('div'); lat.className = 'latar';
  lat.innerHTML = `<div class="lembar" role="dialog" aria-modal="true" ${judul ? `aria-label="${esc(judul)}"` : ''}><div class="pegangan"></div>${html}</div>`;
  document.body.appendChild(lat); document.documentElement.classList.add('kunci');
  const lm = lat.querySelector('.lembar');
  const sebelum = document.activeElement;
  let tertutup = false;
  // Tutup: turun dulu lalu dilepas; langsung dilepas bila gerak dimatikan atau ada lembar baru menggantikan.
  const tutup = (cepat) => {
    if (tertutup) return; tertutup = true;
    document.removeEventListener('keydown', esc_); tutupLembar = null; document.documentElement.classList.remove('kunci'); sebelum?.focus?.();
    if (cepat === true || tanpaGerak()) { lat.remove(); return; }
    lm.style.animation = ''; lm.style.transition = 'none'; // lanjut turun dari posisi tarikan
    lat.classList.add('menutup'); setTimeout(() => lat.remove(), 260);
  };
  const esc_ = (e) => { if (e.key !== 'Escape') return; e.preventDefault(); tutup(); document.querySelectorAll('.latar').forEach((x) => x.remove()); }; // Esc menutup dialog sekaligus, tanpa kembali ke dialog sebelumnya
  document.addEventListener('keydown', esc_);
  lat.addEventListener('click', (e) => { if (e.target === lat) tutup(); });
  lat.querySelectorAll('[data-tutup]').forEach((b) => b.addEventListener('click', () => tutup()));
  lat.querySelector('button')?.focus();
  tutupLembar = tutup;
  // Tarik ke bawah untuk menutup. Sentuh: dari pegangan atau judul (touch-action none); mouse/pena: dari mana saja bila isi di paling atas.
  let y0 = 0, dy = 0, t0 = 0, siap = false, tarik = false;
  lm.addEventListener('pointerdown', (e) => {
    if (e.target.closest('canvas,input,textarea,select,[data-nodrag]')) return;
    if (lm.scrollTop > 0 && !e.target.closest('.pegangan')) return;
    siap = true; tarik = false; y0 = e.clientY; dy = 0; t0 = performance.now();
  });
  lm.addEventListener('pointermove', (e) => {
    if (!siap) return;
    dy = Math.max(0, e.clientY - y0);
    if (!tarik && dy > 6) { tarik = true; try { lm.setPointerCapture(e.pointerId); } catch { /* pointer sintetis atau sudah lepas */ } lm.style.transition = 'none'; lm.style.animation = 'none'; }
    if (tarik) { lm.style.transform = `translateY(${dy}px)`; lat.style.setProperty('--lat', String(Math.max(0, 1 - dy / lm.offsetHeight))); }
  });
  const lepas = () => {
    if (!siap) return; siap = false;
    if (!tarik) return;
    tarik = false;
    const laju = dy / Math.max(1, performance.now() - t0);
    if (dy > Math.min(140, lm.offsetHeight * 0.3) || (laju > 0.6 && dy > 40)) { lat.style.setProperty('--lat', '0'); tutup(); return; }
    lm.style.transition = 'transform .28s cubic-bezier(.32,.72,0,1)'; lm.style.transform = ''; lat.style.setProperty('--lat', '1');
  };
  lm.addEventListener('pointerup', lepas); lm.addEventListener('pointercancel', lepas);
  return { el: lat, tutup };
}
const barisAbu = (k, v) => `<div class="abu"><span>${esc(k)}</span><span>${v}</span></div>`;

// ---------- Masuk ----------
const LOGO = '<svg class="logo" viewBox="0 0 72 72" aria-hidden="true"><rect width="72" height="72" rx="16" fill="#0071E3"/><path d="M36 13.5c-8.8 0-16 7-16 15.700 0 11.800 16 28.300 16 28.300s16-16.500 16-28.300c0-8.700-7.200-15.700-16-15.700z" fill="none" stroke="#fff" stroke-width="4" stroke-linejoin="round"/><path d="M29 29.500l5 5 9-10" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const BATAS_GAGAL = 5, KUNCI_DETIK = 60; // shortcut: hitungan di perangkat saja; batas sungguhan ada di server (GAS), upgrade saat API tersambung
const sisaKunci = () => Math.max(0, Math.ceil((Number(localStorage.getItem('ceklap.kunci')) - Date.now()) / 1000) || 0);
const mmss = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

function masuk(pesanSalah = '') {
  let sisa = sisaKunci();
  if (sisa) pesanSalah = '';
  $app.innerHTML = `
  <main class="masuk">
    <div class="merek">${LOGO}<h1 class="judul">CekLap</h1><p class="kecil">Ceklis lapangan untuk proyek konstruksi</p></div>
    ${sisa ? `<div class="banner oranye" role="alert"><strong>Terlalu banyak percobaan</strong><span>Demi keamanan, masuk dikunci sebentar. Hubungi admin proyek bila kode Anda hilang.</span></div>` : ''}
    <form id="f" novalidate>
      <h2 class="judul-kecil">Masuk</h2>
      <label class="label" id="lk">KODE AKSES</label>
      <div class="kotak-kode" role="group" aria-labelledby="lk" aria-describedby="ps">
        ${[0, 1, 2, 3].map((i) => `<input class="ks ${pesanSalah ? 'salah' : ''}" data-i="${i}" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" inputmode="text" aria-label="Kode bagian ${i + 1} dari 4" ${sisa ? 'disabled' : ''}>`).join('')}
      </div>
      <p id="ps" class="pesan salah" role="alert">${esc(pesanSalah)}</p>
      <button class="utama" type="submit" ${sisa ? 'disabled' : ''}>${sisa ? `Coba lagi dalam <span id="hit">${mmss(sisa)}</span>` : 'Masuk'}</button>
      <p class="kecil tengah">Belum punya kode? Hubungi admin proyek Anda.</p>
    </form>
  </main>`;
  const kotak = [...$app.querySelectorAll('.ks')];
  const bersih = (t) => t.replace(/[^A-Za-z0-9]/g, '').toUpperCase();
  const isi = (r) => kotak.forEach((k, i) => { k.value = r.slice(i * 4, i * 4 + 4); });
  const kode = () => kotak.map((k) => k.value).join('');
  if (sisa) {
    const t = setInterval(() => {
      const h = document.getElementById('hit');
      if (!h) return clearInterval(t);
      sisa = sisaKunci();
      if (!sisa) { clearInterval(t); localStorage.removeItem('ceklap.gagal'); masuk(); } else h.textContent = mmss(sisa);
    }, 1000);
    return;
  }
  kotak[0].focus();
  kotak.forEach((k, i) => {
    k.addEventListener('input', () => {
      k.value = bersih(k.value).slice(0, 4);
      if (k.value.length === 4 && kotak[i + 1]) kotak[i + 1].focus();
    });
    k.addEventListener('keydown', (e) => { if (e.key === 'Backspace' && !k.value && kotak[i - 1]) { kotak[i - 1].focus(); } });
    k.addEventListener('paste', (e) => {
      e.preventDefault();
      const r = bersih(e.clipboardData.getData('text')).slice(0, 16);
      isi(r); kotak[Math.min(Math.floor(r.length / 4), 3)].focus();
    });
  });
  document.getElementById('f').addEventListener('submit', async (e) => {
    e.preventDefault();
    const r16 = kode();
    if (r16.length < 16) { masuk('Kode terdiri dari 16 karakter. Periksa lagi.'); return; }
    const r = await api.masuk(r16.match(/.{4}/g).join('-'));
    if (r.ok) { localStorage.removeItem('ceklap.gagal'); location.hash = '#/utama'; return; }
    const n = (Number(localStorage.getItem('ceklap.gagal')) || 0) + 1;
    localStorage.setItem('ceklap.gagal', n);
    if (n >= BATAS_GAGAL) localStorage.setItem('ceklap.kunci', Date.now() + KUNCI_DETIK * 1000);
    masuk('Kode tidak dikenali. Periksa lagi, atau minta kode baru ke admin proyek.');
  });
}

// ---------- Dock ----------
// Bilah sinkron di atas dock: offline dan jumlah dokumen yang menunggu kirim.
function bilahSinkron() {
  const n = api.jumlahAntrean(); const on = api.daring();
  if (on && !n) return '';
  return `<div class="bilah" role="status">${on ? '' : 'Offline. '}${n ? `${n} dokumen menunggu kirim` : 'Data terakhir ditampilkan'}</div>`;
}
function dock(aktif = 'utama') {
  const nama = JUDUL_UTAMA();
  const cur = (k) => (aktif === k ? ' aria-current="page"' : '');
  return `${bilahSinkron()}<nav class="dock" aria-label="Menu utama"><i class="ind" aria-hidden="true"></i>
    <button data-ke="utama"${cur('utama')}>${adalahAdmin() ? DOCK_IKON.kelola : DOCK_IKON.kerjakan}<span>${nama}</span></button>
    <button data-ke="mapping"${cur('mapping')}>${DOCK_IKON.mapping}<span>Mapping</span></button>
    <button data-ke="rekap"${cur('rekap')}>${DOCK_IKON.rekap}<span>Rekap</span></button>
    ${adalahMK() ? '' : `<button class="fab" data-ke="baru" aria-label="Mulai dokumen baru">${ICON.plus}</button>`}
  </nav>`;
}
// Dock mengikuti Defect List: lensa meluncur antar tab (posisi lama diingat lintas layar), meregang sedikit, geser jari melintasi tab,
// mengecil saat daftar digulir ke bawah, dan hormat pada mode hemat atau gerak dikurangi.
let lensaLama = null; let dockMini = false; let popKe = ''; let popSampai = 0;
const gerakBoleh = () => !tanpaGerak();
const lebarTab = () => matchMedia('(min-width: 768px)').matches;
function taruhLensa(dk, b, { dari = null } = {}) {
  const ind = dk.querySelector('.ind'); if (!ind) return;
  if (!b || !b.offsetWidth) { ind.style.width = '0'; ind.style.height = '0'; lensaLama = null; return; }
  const k = { x: b.offsetLeft, y: b.offsetTop, w: b.offsetWidth, h: b.offsetHeight, ke: b.dataset.ke };
  const pasang = (p) => { ind.style.width = p.w + 'px'; ind.style.height = p.h + 'px'; ind.style.transform = `translate(${p.x}px,${p.y}px)`; };
  if (dari && gerakBoleh() && dari.ke !== k.ke) {
    dk.classList.remove('anim'); pasang(dari); void ind.offsetWidth; dk.classList.add('anim'); pasang(k);
    ind.animate?.([{ scale: '1 1' }, { scale: '1.14 .92', offset: .35 }, { scale: '1 1' }], { duration: 480, easing: 'cubic-bezier(.3,1.2,.5,1)' });
  } else { pasang(k); requestAnimationFrame(() => dk.classList.add('anim')); }
  lensaLama = k;
}
const ikutiLensa = (dk, ms) => { const t0 = performance.now(); const f = () => { const b = dk.querySelector('[aria-current="page"]'); if (!dk.isConnected) return; dk.classList.remove('anim'); taruhLensa(dk, b); if (performance.now() - t0 < ms) requestAnimationFrame(f); else dk.classList.add('anim'); }; f(); };
function pasangDock() {
  const dk = $app.querySelector('.dock'); if (!dk) return;
  dk.querySelectorAll('[data-ke]').forEach((b) => b.addEventListener('click', () => {
    const k = b.dataset.ke;
    if (k === 'baru') mulaiBaru(); else location.hash = '#/' + k;
  }));
  const aktif = dk.querySelector('[aria-current="page"]');
  if (dockMini && !lebarTab() && scrollY > 40) dk.classList.add('mini');
  if (aktif && lensaLama && lensaLama.ke !== aktif.dataset.ke && gerakBoleh()) { popKe = aktif.dataset.ke; popSampai = Date.now() + 1300; } // tab baru dipilih
  if (aktif && popKe === aktif.dataset.ke && Date.now() < popSampai) { aktif.classList.add('pop'); setTimeout(() => aktif.classList.remove('pop'), Math.max(50, popSampai - Date.now())); } // gerak ikon sekali jalan; bertahan walau halaman digambar dua kali
  taruhLensa(dk, aktif, { dari: lensaLama });
  // geser jari melintasi tab (HP saja)
  let sc = null; const tabs = () => [...dk.querySelectorAll('button:not(.fab)')];
  dk.addEventListener('pointerdown', (e) => { const b = e.target.closest('button:not(.fab)'); if (!b || lebarTab() || (e.pointerType === 'mouse' && e.button !== 0)) return; sc = { id: e.pointerId, x0: e.clientX, on: false, hot: b }; });
  dk.addEventListener('pointermove', (e) => {
    if (!sc || e.pointerId !== sc.id) return;
    if (!sc.on) { if (Math.abs(e.clientX - sc.x0) < 10) return; sc.on = true; dk.classList.add('scrub'); dk.classList.remove('anim'); try { dk.setPointerCapture(e.pointerId); } catch { /* pointer sintetis */ } }
    const ts = tabs(); const dr = dk.getBoundingClientRect(); const f = ts[0].getBoundingClientRect(); const l = ts[ts.length - 1].getBoundingClientRect();
    const x = Math.max(f.left, Math.min(l.right, e.clientX)); let hot = ts[0]; ts.forEach((t) => { const r = t.getBoundingClientRect(); if (x >= r.left && x <= r.right) hot = t; });
    const ind = dk.querySelector('.ind'); const w = hot.offsetWidth; ind.style.width = w + 'px'; ind.style.transform = `translate(${Math.round(Math.max(f.left, Math.min(l.right - w, x - w / 2)) - dr.left)}px,${hot.offsetTop}px)`;
    if (hot !== sc.hot) { sc.hot = hot; ts.forEach((t) => t.classList.toggle('hot', t === hot)); try { if (gerakBoleh()) navigator.vibrate?.(8); } catch { /* tanpa getar */ } }
  });
  const akhiri = (e, pilih) => {
    if (!sc || e.pointerId !== sc.id) return; const s2 = sc; sc = null; if (!s2.on) return;
    dk.classList.remove('scrub'); tabs().forEach((t) => t.classList.remove('hot')); try { dk.releasePointerCapture(e.pointerId); } catch { /* sudah lepas */ }
    dk.dataset.tutupKlik = String(Date.now());
    if (pilih && s2.hot && s2.hot !== aktif) s2.hot.click(); else { dk.classList.add('anim'); taruhLensa(dk, aktif); }
  };
  dk.addEventListener('pointerup', (e) => akhiri(e, true)); dk.addEventListener('pointercancel', (e) => akhiri(e, false));
  dk.addEventListener('click', (e) => { if (Date.now() - Number(dk.dataset.tutupKlik || 0) < 350 && e.target.closest('button')) { e.stopPropagation(); e.preventDefault(); } }, true);
}
{ // mengecil saat gulir ke bawah, pulih saat gulir ke atas (sekali pasang, bekerja pada dock yang sedang tampil)
  let lastY = 0; let acc = 0;
  addEventListener('scroll', () => {
    const dk = document.querySelector('.dock'); if (!dk || lebarTab()) return;
    const y = scrollY; if (y < 0) return; const dy = y - lastY; lastY = y; if (dy * acc < 0) acc = 0; acc += dy;
    const sisa = document.documentElement.scrollHeight - innerHeight; let mau = dockMini;
    if (y < 40) mau = false; else if (acc > 28 && sisa > 200 && y > 120) mau = true; else if (acc < -14) mau = false;
    if (mau !== dockMini) { dockMini = mau; dk.classList.toggle('mini', mau); if (gerakBoleh()) ikutiLensa(dk, 460); else taruhLensa(dk, dk.querySelector('[aria-current="page"]')); }
  }, { passive: true });
  addEventListener('resize', () => { const dk = document.querySelector('.dock'); if (dk) { dk.classList.remove('anim'); taruhLensa(dk, dk.querySelector('[aria-current="page"]')); dk.classList.add('anim'); } });
}

// ---------- Daftar: Kerjakan (PJ) dan Periksa (MK) ----------
let filter = 'semua'; let cari = ''; let urut = 'baru'; let saya = false;
const MKF = { bidangSaya: false, dokSaya: false };
const F = { bidang: '', gedung: '', lantai: '', status: '' };
const statusTeks = (d) => (d.status === 'draf' && d.dinilai > 0 ? 'Berjalan' : d.status === 'menunggu_diperiksa' && !adalahMK() ? 'Menunggu MK' : (STATUS[d.status] || [0, d.status])[1]);
const urutan = [['baru', 'Terbaru diperbarui'], ['lokasi', 'Lokasi'], ['kemajuan', 'Kemajuan terendah']];
const cocokF = (d) => (!F.bidang || d.bidang === F.bidang) && (!F.gedung || d.gedung === F.gedung) && (!F.lantai || lantai(d) === F.lantai) && (!F.status || statusTeks(d) === F.status);
const kerangka = (n = 3) => Array.from({ length: n }, () => '<div class="rangka-kartu" aria-hidden="true"><i class="r-mini"></i><span><i class="r-b1"></i><i class="r-b2"></i><i class="r-b3"></i></span></div>').join('');
async function utama() {
  const s = sesi(); const mk = adalahMK();
  const awal = !$app.querySelector('.layar.kerja:not(.rekap):not(.kelola)'); // keadaan memuat hanya saat masuk halaman, bukan tiap ketikan
  const kepalaKeadaan = (label, kelas = '') => `<main class="layar kerja"><div class="kepala"><div><div class="kecil ${kelas}">${label}</div><h1 class="judul">${JUDUL_UTAMA()}</h1></div></div>`;
  // kerangka hanya bila memuat lebih dari 250 ms; muat cepat langsung tampil tanpa dua kali ganti layar (penyebab kedip)
  const tundaKerangka = awal ? setTimeout(() => { $app.innerHTML = `${kepalaKeadaan('MEMUAT')}<div class="rangka" role="status" aria-label="Memuat daftar">${kerangka()}</div></main>${dock()}`; pasangDock(); }, 250) : 0;
  let semua;
  try { semua = await api.daftarDokumen(); clearTimeout(tundaKerangka); if (api.daring()) localStorage.setItem('ceklap.muat', jamID()); } catch {
    clearTimeout(tundaKerangka);
    $app.innerHTML = `${kepalaKeadaan('GAGAL MEMUAT', 'merah')}<section class="kartu-keadaan"><h2>Daftar tidak bisa dimuat</h2><p>Server tidak merespons. Data di perangkat tetap aman.</p><button class="utama" id="coba">Coba lagi</button></section></main>${dock()}`;
    pasangDock(); document.getElementById('coba').addEventListener('click', () => utama()); return;
  }
  const dasar = mk ? semua.filter((d) => ['menunggu_diperiksa', 'pengesahan'].includes(d.status)) : semua;
  const aturan = mk
    ? [['semua', 'Semua', () => true], ['menunggu', 'Menunggu', (d) => d.status === 'menunggu_diperiksa'], ['pengesahan', 'Pengesahan', (d) => d.status === 'pengesahan']]
    : [['semua', 'Semua', () => true], ['berjalan', 'Berjalan', (d) => d.status === 'draf' && d.dinilai > 0], ['diperbaiki', 'Diperbaiki', (d) => d.status === 'diperbaiki']];
  if (!aturan.some((a) => a[0] === filter)) filter = 'semua';
  const f = aturan.find((a) => a[0] === filter)[2];
  const q = cari.trim().toLowerCase();
  const milik = (d) => (mk ? (!MKF.dokSaya || d.giliran === s.peran) && (!MKF.bidangSaya || !s.bidang || d.bidang === s.bidang) : !saya || d.pengirim === s.nama);
  const terSaring = dasar.filter(cocokF).filter(milik);
  let lihat = terSaring.filter(f).filter((d) => !q || `${d.elemen} ${d.lokasi} ${d.nomor}`.toLowerCase().includes(q));
  if (urut === 'lokasi') lihat = [...lihat].sort((a, b) => a.lokasi.localeCompare(b.lokasi));
  if (urut === 'lama') lihat = [...lihat].sort((a, b) => umurHari(b) - umurHari(a));
  if (urut === 'kemajuan') lihat = [...lihat].sort((a, b) => a.dinilai / a.total - b.dinilai / b.total);
    const hitung = mk ? dasar.filter((d) => d.status === 'menunggu_diperiksa').length : dasar.filter(milik).length;
  if (!dasar.length) { // keadaan kosong
    $app.innerHTML = `${kepalaKeadaan(`${esc(s.proyek)} - 0 DOKUMEN`)}<section class="kartu-keadaan"><h2>Belum ada dokumen</h2><p>${mk ? 'Dokumen yang menunggu diperiksa muncul di sini.' : 'Tekan tombol tambah untuk membuat dokumen.'}</p>${mk ? '' : '<button class="utama" id="mulai">Mulai dokumen baru</button>'}</section></main>${dock()}`;
    pasangDock(); document.getElementById('mulai')?.addEventListener('click', () => mulaiBaru()); return;
  }
  const luring = !api.daring(); const antri = api.jumlahAntrean();
  $app.innerHTML = `
  <main class="layar kerja${luring ? ' offline' : ''}">
    <div class="kepala"><div><div class="kecil ${luring ? 'oranye' : ''}">${luring ? `OFFLINE - DATA TERAKHIR ${esc(localStorage.getItem('ceklap.muat') || jamID())}` : `${esc(s.proyek)} - ${mk ? '' : saya ? 'MILIK SAYA - ' : 'SEMUA PJ - '}${hitung} ${mk ? 'MENUNGGU' : 'DOKUMEN'}`}</div><h1 class="judul">${JUDUL_UTAMA()}</h1></div>
      <button class="avatar" id="akun" aria-label="Akun ${esc(s.nama)}">${esc(s.nama.slice(0, 2).toUpperCase())}</button></div>
    ${luring ? `<div class="banner-offline" role="status"><b>Tidak ada sinyal</b><span>Isi ceklis tetap bisa.${antri ? ` ${antri} dokumen menunggu dikirim.` : ''}</span></div>` : ''}
    ${mk ? '' : `<div class="seg besar" role="group" aria-label="Pemilik dokumen">
      <button data-s="saya" aria-pressed="${saya}">Milik saya${saya ? ' ' + hitung : ''}</button>
      <button data-s="semua" aria-pressed="${!saya}">Semua PJ${saya ? '' : ' ' + hitung}</button></div>`}
    <div class="alat">
      <label class="cari"><span class="kecil">Cari dokumen</span><input id="cari" type="search" value="${esc(cari)}" placeholder="Elemen, lantai, atau nomor" autocomplete="off"></label>
      <button class="kotak ${Object.values(F).some(Boolean) ? 'aktif' : ''}" id="filter" aria-label="Saring dokumen${Object.values(F).some(Boolean) ? ', ada saringan aktif' : ''}">${ICON.filter}</button>
      <button class="kotak ${urut !== 'baru' ? 'aktif' : ''}" id="urut" aria-label="Urutkan dan menu">${ICON.urut}</button>
    </div>
    <div class="seg" role="group" aria-label="Kelompok">
      ${aturan.map(([k, t, fn]) => `<button data-f="${k}" aria-pressed="${filter === k}">${t} ${terSaring.filter(fn).length}</button>`).join('')}
    </div>
    ${lihat.length ? `<div class="daftar-kartu">${lihat.map((d) => `
      <button class="kartu" data-id="${esc(d.id)}">
        <span class="mini" aria-hidden="true"></span>
        <span class="isi">
          <span class="baris1"><span class="lokasi">${esc(d.lokasi)}</span>${pil(d, mk)}</span>
          <div class="sub">${esc(d.elemen)} · ${esc(d.pekerjaan)}</div>
          <div class="kecil">${esc(d.gedung)} · ${esc(d.bidang)} · ${mk ? `${esc(d.pengirim || '-')}, ` : ''}${esc(d.diubah)}</div>
          <div class="progres"><span class="bar"><i style="width:${(d.dinilai / d.total) * 100}%"></i></span>${d.dinilai}/${d.total}</div>
        </span>
      </button>`).join('')}</div>` : '<p class="kosong">Belum ada dokumen di kelompok ini.</p>'}
    <aside id="panel-detail" class="panel-detail" aria-label="Detail dokumen"></aside>
  </main>${dock()}`;
  pasangDock();
  const cr = document.getElementById('cari');
  cr.addEventListener('input', () => { cari = cr.value; const pos = cr.selectionStart; utama().then(() => { const c = document.getElementById('cari'); c.focus(); c.setSelectionRange(pos, pos); }); });
  document.getElementById('filter').addEventListener('click', () => saringSheet(dasar.filter(milik)));
  document.getElementById('urut').addEventListener('click', () => (mk ? urutSheetMK() : urutSheet()));
  $app.querySelectorAll('[data-s]').forEach((b) => b.addEventListener('click', () => { saya = b.dataset.s === 'saya'; utama(); }));
  $app.querySelectorAll('[data-f]').forEach((b) => b.addEventListener('click', () => { filter = b.dataset.f; utama(); }));
  $app.querySelectorAll('.kartu').forEach((b) => b.addEventListener('click', () => detail(b.dataset.id)));
  document.getElementById('akun').addEventListener('click', () => { location.hash = '#/akun'; });
  if (lebar() && panelDok && lihat.some((d) => d.id === panelDok)) detail(panelDok); else if (panelDok) tutupPanel(); // panel hanya terbuka bila ada kartu dipilih
}

// ---------- Saring dan urut (lembar) ----------
const kunciF = [['bidang', 'Bidang', (d) => d.bidang], ['gedung', 'Gedung', (d) => d.gedung], ['lantai', 'Lantai', lantai], ['status', 'Status', statusTeks]];
function saringSheet(data) {
  const n = data.filter(cocokF).length;
  const l = lembar(`
    <h2 class="judul2 tengah">Saring dokumen</h2>
    ${kunciF.map(([k, nama]) => `<button class="abu baris-pilih" data-k="${k}"><span>${nama}</span><span>${esc(F[k] || 'Semua')} ›</span></button>`).join('')}
    <p class="kecil tengah">${n} dari ${data.length} dokumen tampil</p>
    <div class="tombol"><button class="sekunder" data-reset>Atur ulang</button><button class="utama" data-tutup>Selesai</button></div>`, { judul: 'Saring dokumen' });
  l.el.querySelector('[data-tutup]').addEventListener('click', () => utama());
  l.el.querySelector('[data-reset]').addEventListener('click', () => { Object.keys(F).forEach((k) => { F[k] = ''; }); saringSheet(data); });
  l.el.querySelectorAll('[data-k]').forEach((b) => b.addEventListener('click', () => {
    const [k, nama, ambil] = kunciF.find((x) => x[0] === b.dataset.k);
    const opsi = [...new Set(data.map(ambil))];
    const p = lembar(`<h2 class="judul2 tengah">${nama}</h2>
      ${['', ...opsi].map((o) => `<button class="abu baris-pilih" data-o="${esc(o)}"><span>${esc(o || 'Semua')}</span><span>${(F[k] || '') === o ? '✓' : ''}</span></button>`).join('')}`, { judul: nama });
    p.el.querySelectorAll('[data-o]').forEach((c) => c.addEventListener('click', () => { F[k] = c.dataset.o; saringSheet(data); }));
  }));
}
function urutSheet() {
  const l = lembar(`
    <h2 class="judul2 tengah">Urutkan dan menu</h2>
    <div class="label2">URUTAN</div>
    ${urutan.map(([k, t]) => `<button class="abu baris-pilih" data-u="${k}"><span>${t}</span><span>${urut === k ? '✓' : ''}</span></button>`).join('')}
    <div class="label2">MENU</div>
    <button class="abu baris-pilih" data-pdf><span>Unduh PDF</span><span></span></button>
    <button class="abu baris-pilih" data-muat><span>Muat ulang</span><span></span></button>
    <div class="tombol"><button class="utama" data-tutup>Selesai</button></div>`, { judul: 'Urutkan dan menu' });
  l.el.querySelectorAll('[data-u]').forEach((b) => b.addEventListener('click', () => { urut = b.dataset.u; l.tutup(); utama(); urutSheet(); }));
  l.el.querySelector('[data-pdf]').addEventListener('click', () => toast('PDF belum tersedia di versi percobaan'));
  l.el.querySelector('[data-muat]').addEventListener('click', () => { l.tutup(); utama(); });
}

function urutSheetMK() { // bingkai 2372
  const sak = (k, n) => `<div class="abu baris-pilih"><span class="t">${n}</span><button class="saklar" role="switch" data-sk="${k}" aria-checked="${MKF[k]}" aria-label="${n}"><i></i></button></div>`;
  const l = lembar(`<h2 class="judul2 tengah">Urutkan dan menu</h2>
    <div class="label2">URUTAN</div>
    ${[['baru', 'Terbaru dikirim'], ['lokasi', 'Lokasi'], ['lama', 'Terlama menunggu']].map(([k, t]) => `<button class="abu baris-pilih" data-u="${k}"><span>${t}</span><span>${urut === k ? ICON.cek.replace('<svg', '<svg class="cek-biru"') : ''}</span></button>`).join('')}
    <div class="label2">MENU</div>
    ${sak('bidangSaya', 'Bidang saya saja')}${sak('dokSaya', 'Dokumen saya saja')}
    <button class="abu baris-pilih" data-muat><span>Muat ulang</span><span></span></button>
    <div class="tombol"><button class="utama" data-tutup>Selesai</button></div>`, { judul: 'Urutkan dan menu' });
  l.el.querySelectorAll('[data-u]').forEach((b) => b.addEventListener('click', () => { urut = b.dataset.u; l.tutup(true); utama(); urutSheetMK(); }));
  l.el.querySelectorAll('[data-sk]').forEach((b) => b.addEventListener('click', () => { MKF[b.dataset.sk] = !MKF[b.dataset.sk]; b.setAttribute('aria-checked', MKF[b.dataset.sk]); utama(); }));
  l.el.querySelector('[data-muat]').addEventListener('click', () => { l.tutup(); utama(); });
}
function tarikSheet(d) { // Tarik kembali dokumen yang sudah dikirim (MK belum menilai)
  const k = lembar(`<h2 class="judul2 tengah">Tarik kembali dokumen?</h2>
    <p class="isi-pop tengah" style="font-size:15px">Dokumen kembali ke draf dan hilang dari daftar MK. Isi ceklis dan foto tidak berubah. Setelah diperbaiki, kirim lagi ke MK.</p>
    <div class="tombol"><button class="sekunder" data-tutup>Batal</button><button class="utama bahaya" data-ya>Tarik kembali</button></div>`, { judul: 'Tarik kembali' });
  k.el.querySelector('[data-ya]').addEventListener('click', async () => { const r = await api.tarikKembali(d.id); k.tutup(true); toast(r.ok ? 'Dokumen ditarik kembali ke draf' : r.pesan); tutupPanel(); utama(); });
}
function aksiSheetMK(d) { // bingkai 2288
  const l = lembar(`<h2 class="judul2 tengah">${esc(judulElemen(d))}</h2>
    ${['Mulai periksa', 'Validasi foto', 'Beri catatan'].map((t) => `<button class="abu baris-pilih" data-go><span class="t">${t}</span></button>`).join('')}
    <button class="abu baris-pilih" data-tolak><span class="t" style="color:var(--merah)">Tolak, kembalikan ke PJ</span></button>
    <button class="sekunder penuh" data-tutup>Tutup</button>`, { judul: 'Aksi dokumen' });
  l.el.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => { l.tutup(true); location.hash = '#/periksa/' + d.id; }));
  l.el.querySelector('[data-tolak]').addEventListener('click', () => {
    const k = lembar(`<h2 class="judul2 tengah">Kembalikan ke QC PJ?</h2>
      <p class="isi-pop tengah" style="font-size:15px">Seluruh dokumen ${esc(d.elemen)} dikembalikan ke QC PJ untuk diperbaiki. QC PJ bisa mengirim ulang setelah memperbaiki.</p>
      <div class="tombol"><button class="sekunder" data-tutup>Batal</button><button class="utama bahaya" data-ya>Kembalikan</button></div>`, { judul: 'Kembalikan ke QC PJ' });
    k.el.querySelector('[data-ya]').addEventListener('click', async () => { const r = await api.tolakDokumen(d.id); k.tutup(); toast(r.ok ? 'Dokumen dikembalikan ke QC PJ' : r.pesan); utama(); });
  });
}

// ---------- Bagian ceklis (judul diatur Admin di Template ceklis) ----------
const kelompokBagian = (items) => { const gr = []; items.forEach((x) => { let g = gr.find((q) => q.id === x.bagian); if (!g) { g = { id: x.bagian, items: [] }; gr.push(g); } g.items.push(x); }); return gr; };
function judulBagian(id) {
  let t = null; try { t = JSON.parse(localStorage.getItem('ceklap.templat')); } catch { /* bawaan */ }
  const g = t?.grup?.find((q) => q.judul.trim().toUpperCase().startsWith(`${id} `));
  if (g) return g.judul.trim().replace(/^(\S)\s+/, '$1. ');
  return (BAGIAN_ITEM.find((b) => b.id === id) || { judul: id }).judul;
}

// ---------- Foto kecil dan pratinjau PDF ----------
function muatFoto(root) { root.querySelectorAll('img[data-fid], .thumb').forEach(async (el) => { const im = el.tagName === 'IMG' ? el : el.querySelector('img'); const id = el.dataset.fid || im?.dataset.fid; if (id && im && !im.src) { im.onerror = async () => { im.onerror = null; im.src = await api.fotoUrl(''); }; im.src = await api.fotoUrl(id); } }); }
function fotoBesar(src) { const l = lembar(`<img class="foto-besar" src="${src}" alt="Foto"><button class="utama penuh" data-tutup>Tutup</button>`, { judul: 'Foto' }); return l; }
const HASIL = { diterima: 'Diterima', diperbaiki: 'Diperbaiki' };
const NAMA_PAKET = 'PEMBANGUNAN BANGUNAN GEDUNG DAN KAWASAN LEMBAGA MAHKAMAH AGUNG DAN PLAZA KEADILAN IBU KOTA NUSANTARA';
const SLOT_COR = ['Penuangan beton', 'Pemadatan beton (vibrator)', 'Slump test', 'Pengambilan benda uji'];
const SLOT_PDF = [['QC Penyedia Jasa'], ['Site Operational Manager'], ['Quality Control MK'], ['Tenaga Ahli MK'], ['PPK E.4']];
const GRUP_TTD = [['Dibuat oleh:', 'Penyedia Jasa Design and Build', [0, 1]], ['Diperiksa dan Disetujui oleh:', 'Manajemen Konstruksi', [2, 3]], ['Diketahui oleh:', 'Otorita Ibu Kota Nusantara<br>Deputi Bidang Sarana dan Prasarana', [4]]];
async function pratinjauPdf(d0) { // PDF sungguhan dibuat di HP (jsPDF); layar ini menampilkan berkas yang sama persis dengan yang diunduh
  const d = await api.dokumen(d0.id || d0); const sekarang = new Date();
  const l = lembar(`<div class="atas-pdf"><h2 class="judul2">Pratinjau dokumen</h2><span class="kecil">Kondisi saat ini${d.status === 'diterima' ? '' : ', belum disahkan'}. Berkas yang diunduh sama dengan yang tampil di sini.</span></div>
    <div class="halaman-pdf" id="hp"><p class="kecil tengah">Menyusun PDF...</p></div>
    <div class="tombol" id="aksi-pdf"><button class="sekunder" data-tutup>Tutup</button><button class="utama" disabled>Unduh PDF</button></div>`, { judul: 'Pratinjau dokumen' });
  l.el.querySelector('.lembar').classList.add('pdf');
  try {
    const muat = (src, g) => new Promise((res, rej) => { if (window[g]) return res(); const e = document.createElement('script'); e.src = src; e.onload = () => (window[g] ? res() : rej(new Error(g))); e.onerror = () => rej(new Error(src)); document.head.appendChild(e); });
    await Promise.all([muat('lib/jspdf.umd.min.js', 'jspdf'), muat('lib/pdf.min.js', 'pdfjsLib')]);
    const { buatPdf, muatGambar } = await import('./pdf.js');
    const p2 = (n) => String(n).padStart(2, '0');
    const grup = []; d.items.forEach((x) => { let g = grup.find((q) => q.id === x.bagian); if (!g) { g = { id: x.bagian, judul: judulBagian(x.bagian).toUpperCase(), items: [] }; grup.push(g); } g.items.push(x); });
    const logo = (k) => muatGambar(localStorage.getItem(`ceklap.logo.${k}`) || `aset/image${{ ow: 3, mk: 1, pj: 2 }[k]}.png`);
    const [ow, mk, pj] = await Promise.all([logo('ow'), logo('mk'), logo('pj')]);
    const slots = await Promise.all([0, 1, 2, 3, 4].map(async (n) => { const t = (d.ttd || [])[n]; const w = t ? new Date(t.waktu) : null;
      return { nama: t ? t.nama : '', peran: SLOT_PDF[n][0], gbr: t ? await muatGambar(localStorage.getItem(`ceklap.ttd.${t.pengguna}`)) : null, paraf: n === 2 && d.parafOleh ? await muatGambar(localStorage.getItem(`ceklap.paraf.${d.parafOleh}`)) : null, tgl: w ? `${w.getDate()} ${BLN_ID[w.getMonth()]} ${w.getFullYear()}` : '' }; }));
    const fotoA = []; for (const x of d.items) for (const f of (x.foto || [])) fotoA.push([await api.fotoUrl(f), x.teks]);
    const tpl = await api.templat(); const kepalaExtra = tpl.kepala.filter((k) => k.aktif).map((k) => ({ label: k.label, nilai: (d.kepala || {})[k.id] || (k.id === 'supplier' ? d.supplier : '') || '' }));
    const lt = lantai(d); const semua = await api.daftarDokumen();
    const denah = semua.filter((q) => q.gedung === d.gedung && q.lokasi.startsWith(lt.replace('Lantai ', 'Lt '))).map((q) => ({ x: q.x, y: q.y, geo: q.geo, ini: q.id === d.id, label: q.elemen }));
    const hasil = d.status === 'diterima' ? 'Diterima' : d.items.some((x) => x.nilai === 'diperbaiki' || x.mk === 'diperbaiki') ? 'Ada item diperbaiki' : 'Belum selesai diperiksa';
    const bytes = await buatPdf({ d, lantai: lt, judulBidang: d.bidang.toUpperCase(), kepalaExtra, paket: NAMA_PAKET, paket2: NAMA_PAKET, logos: { ow, mk, pj }, grup, hasil, slots, fotoA, fotoCor: [], denah,
      dibuat: `PDF dibuat ${sekarang.getDate()} ${BLN_ID[sekarang.getMonth()]} ${sekarang.getFullYear()} ${p2(sekarang.getHours())}:${p2(sekarang.getMinutes())}`, pencetak: sesi().nama }, window.jspdf.jsPDF);
    const nama = `Ceklis_${d.nomor}_${d.elemen}`.replace(/[^\w.-]+/g, '_') + '.pdf';
    const blob = new Blob([bytes], { type: 'application/pdf' }); const url = URL.createObjectURL(blob);
    let berkas = null, bisaBagi = false; try { berkas = new File([blob], nama, { type: 'application/pdf' }); bisaBagi = !!(navigator.canShare && navigator.canShare({ files: [berkas] })); } catch { /* tanpa Web Share */ }
    window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'lib/pdf.worker.min.js';
    const pdf = await window.pdfjsLib.getDocument({ data: new Uint8Array(bytes.slice(0)) }).promise; const hp = l.el.querySelector('#hp'); hp.innerHTML = '';
    for (let i = 1; i <= pdf.numPages; i++) { const pg = await pdf.getPage(i); const vp = pg.getViewport({ scale: 1.6 }); const c = document.createElement('canvas'); c.width = vp.width; c.height = vp.height; c.className = 'kanvas-pdf'; c.setAttribute('aria-label', `Halaman ${i} dari ${pdf.numPages}`); hp.appendChild(c); await pg.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise; }
    l.el.querySelector('#aksi-pdf').innerHTML = `<button class="sekunder" data-tutup>Tutup</button>${bisaBagi ? '<button class="sekunder" data-bagi>Bagikan</button>' : `<a class="sekunder btn-tautan" href="${url}" target="_blank" rel="noopener">Buka di tab baru</a>`}<a class="utama btn-tautan" href="${url}" download="${esc(nama)}">Unduh PDF</a>`;
    l.el.querySelector('[data-bagi]')?.addEventListener('click', () => navigator.share({ files: [berkas], title: nama }).catch(() => {}));
  } catch (e) { l.el.querySelector('#hp').innerHTML = '<p class="kecil tengah">PDF gagal disusun. Coba lagi.</p>'; console.error(e); }
}

// ---------- Detail kartu (lembar) ----------
let panelDok = null; // id dokumen yang dibuka di panel kanan (desktop); null = panel tertutup
function tutupPanel() {
  panelDok = null; const m = $app.querySelector('.ada-panel'); m?.classList.remove('ada-panel');
  const p = document.getElementById('panel-detail'); if (p) p.innerHTML = '';
  $app.querySelectorAll('.kartu.terpilih').forEach((k) => k.classList.remove('terpilih'));
}
addEventListener('keydown', (e) => { if (e.key !== 'Escape' || document.querySelector('.latar')) return; if (PETA.penuh) { PETA.penuh = false; document.documentElement.classList.remove('denah-kunci'); mapping(); } else if (panelDok) tutupPanel(); });
const lebar = () => matchMedia('(min-width: 1100px)').matches && !!document.getElementById('panel-detail') && !document.querySelector('.denah-penuh');
async function detail(id) {
  const d = await api.dokumen(id); if (!d) return;
  const panel = lebar();
  if (panel) { dipilih = id; panelDok = id; $app.querySelector('main')?.classList.add('ada-panel'); $app.querySelectorAll('.kartu').forEach((k) => k.classList.toggle('terpilih', k.dataset.id === id)); }
  const s = sesi(); const dinilai = d.items.filter((x) => x.nilai).length;
  const bisaTarik = s.peran === 'QC PJ' && d.status === 'menunggu_diperiksa' && !d.items.some((x) => x.mk); // MK belum menilai satu item pun
  const giliran = d.status === 'pengesahan' ? LANGKAH[d.ttd.length] : null;
  const langkah = () => LANGKAH.map((p, n) => {
    const t = (d.ttd || [])[n]; const aktif = d.status === 'pengesahan' && n === d.ttd.length;
    const bulat = t ? `<span class="b sudah">${ICON.cek}</span>` : `<span class="b ${aktif ? 'aktif' : ''}">${n + 1}</span>`;
    return `<div class="lg">${bulat}<b>${esc(p)}</b><span class="kecil">${t ? new Date(t.waktu).getDate() + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'][new Date(t.waktu).getMonth()] : aktif ? 'Menunggu' : '-'}</span></div>`;
  }).join('');
  // satu tombol utama menurut peran dan status (SPEC-DESAIN bagian 5)
  let utamaTombol = ''; let tujuan = null;
  if (['draf', 'diperbaiki'].includes(d.status) && s.peran === 'QC PJ') { utamaTombol = d.status === 'draf' ? 'Lanjutkan' : 'Perbaiki'; tujuan = '#/dokumen/' + id; }
  else if (d.status === 'menunggu_kirim' && s.peran === 'QC PJ') { utamaTombol = 'Kirim sekarang'; }
  else if (d.status === 'menunggu_diperiksa' && s.peran === 'Inspektor MK') { utamaTombol = 'Periksa item'; tujuan = '#/periksa/' + id; }
  else if (giliran && giliran === s.peran) { utamaTombol = 'Tanda tangan'; }
  const bukaSendiri = utamaTombol === 'Lanjutkan' || utamaTombol === 'Perbaiki';
  void bukaSendiri;
  const isi = `
    <div class="kepala"><div><div class="kecil">${esc(d.elemen.toUpperCase())} · ${esc(d.pekerjaan.toUpperCase())}</div><h2 class="judul2">${esc(d.lokasi)}</h2></div><div class="aksi-kepala">${pil({ ...d, dinilai }, adalahMK())}${s.peran === 'Inspektor MK' && d.status === 'menunggu_diperiksa' ? '<button class="tiga-titik" data-aksi aria-label="Aksi dokumen"><i></i><i></i><i></i></button>' : ''}</div></div>
    <div class="denah-baris"><span class="mini" aria-hidden="true"></span><div><div class="kecil">Lokasi di denah</div><b>${esc(d.gedung)}, ${esc(lantai(d))}</b><button class="tautan tautan-kecil" data-peta>Lihat di Mapping ›</button></div></div>
    <div class="grup">${barisInfo('Gedung', d.gedung)}${barisInfo('Bidang', d.bidang)}${barisInfo('Pekerjaan', d.pekerjaan)}${barisInfo('Item ceklis', `${dinilai} dari ${d.items.length} dinilai`)}${barisInfo('Tanggal pekerjaan', d.tanggal || '-')}</div>
    <div class="grup">${barisInfo('Dimulai', d.dimulai || '-')}${d.verifikasi ? barisInfo('Diverifikasi', d.verifikasi) : ''}${barisInfo('Terakhir diubah', d.diubah)}</div>
    ${['pengesahan', 'diterima'].includes(d.status) ? `<div class="label2">PENGESAHAN</div><div class="langkah">${langkah()}</div>` : ''}
    <div class="tombol">
      ${bisaTarik || utamaTombol ? '<button class="sekunder" data-buka>Buka dokumen</button>' : ''}
      ${bisaTarik ? '<button class="sekunder tarik" data-tarik>Tarik kembali</button>' : utamaTombol ? `<button class="utama" data-utama>${utamaTombol === 'Periksa item' ? 'Mulai periksa' : utamaTombol}</button>` : '<button class="utama" data-buka>Buka dokumen</button>'}
    </div>`;
  let l;
  if (panel) { const el = document.getElementById('panel-detail'); el.innerHTML = isi; const tp = document.createElement('button'); tp.className = 'tutup-panel dalam'; tp.setAttribute('aria-label', 'Tutup detail'); tp.innerHTML = '&times;'; tp.addEventListener('click', tutupPanel); el.querySelector('.aksi-kepala')?.appendChild(tp); l = { el, tutup() {} }; } else l = lembar(isi, { judul: d.lokasi });
  l.el.querySelector('[data-aksi]')?.addEventListener('click', () => aksiSheetMK(d));
  l.el.querySelector('[data-tarik]')?.addEventListener('click', () => tarikSheet(d));
  l.el.querySelector('[data-peta]').addEventListener('click', () => { dipilih = d.id; PETA.lantai = lantai(d).replace('Lt ', 'Lantai '); PETA.kerja = 'Semua'; l.tutup(true); if (location.hash === '#/mapping') mapping(); else location.hash = '#/mapping'; });
  const buka = l.el.querySelector('[data-buka]');
  if (buka) buka.addEventListener('click', () => { if (!panel) l.tutup(true); pratinjauPdf(d); }); // Buka dokumen = pratinjau PDF, di HP maupun desktop
  const u = l.el.querySelector('[data-utama]');
  if (u) u.addEventListener('click', () => {
    l.tutup();
    if (tujuan) location.hash = tujuan;
    else if (utamaTombol === 'Kirim sekarang') kirimSekarang();
    else tandaTangan(d);
  });
}
// ---------- Akun (lembar): tanda tangan, paraf, mode hemat, antrean, keluar ----------
// shortcut: gambar tanda tangan disimpan di localStorage perangkat ini; saat GAS hidup, kirim ke folder TandaTangan/{pengguna_id}.
const hemat = () => localStorage.getItem('ceklap.hemat') === '1';
const terapkanHemat = () => document.documentElement.classList.toggle('hemat', hemat());
terapkanHemat();
const gambarAda = (jenis, s) => !!localStorage.getItem(`ceklap.${jenis}.${s.id}`);
const IKON_SIANG = svg('<circle cx="12" cy="12" r="4"/><path d="M12 1v3M12 20v3M1 12h3M20 12h3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>', 17);
const IKON_MALAM = svg('<path d="M12 2a10 10 0 1 0 10 10 7 7 0 0 1-10-10z"/>', 16);
const IKON_OTO = '<svg width="10" height="15" viewBox="6 3 12 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 3h10a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM11 18h2"/></svg>';
const PANAH = svg('<path d="M9 5l7 7-7 7"/>', 18);
const MUTU_NAMA = { hemat: 'Hemat', standar: 'Standar', tinggi: 'Tinggi' };
const jamID = (d = new Date()) => `${String(d.getHours()).padStart(2, '0')}.${String(d.getMinutes()).padStart(2, '0')}`;
const mb = (b) => (b < 1048576 ? `${Math.max(1, Math.round(b / 1024))} KB` : `${Math.round(b / 1048576)} MB`);

function akunLayar() {
  const s = sesi(); const n = api.jumlahAntrean(); const st = pengaturan.ambil();
  const info = (k, v) => `<div class="baris-akun"><span class="jb">${k}</span><span class="nilai-akun">${esc(v)}</span></div>`;
  const sak = (id, judul, sub, on) => `<div class="baris-akun"><div><div class="jb">${judul}</div>${sub ? `<div class="kecil sub">${sub}</div>` : ''}</div><button class="saklar" role="switch" data-set="${id}" aria-checked="${on}" aria-label="${judul}"><i></i></button></div>`;
  const ttd = (jenis, nama) => { const g = localStorage.getItem(`ceklap.${jenis}.${s.id}`); return `<div class="baris-akun"><span class="jb">${nama}</span><span class="ttd-kanan"><span class="ttd-mini">${g ? `<img src="${g}" alt="${nama} Anda">` : ''}</span><button class="teks-biru" data-gambar="${jenis}" aria-label="${g ? 'Ubah' : 'Buat'} ${nama.toLowerCase()}">${g ? 'Ubah' : 'Buat'}</button></span></div>`; };
  const seg = (nama, kunci, opsi, aktif) => `<div class="seg besar" role="group" aria-label="${nama}">${opsi.map(([v, t]) => `<button aria-pressed="${aktif === v}" data-seg="${kunci}" data-v="${v}">${t}</button>`).join('')}</div>`;
  const huruf = [['kecil', 'Kecil', 14], ['sedang', 'Sedang', 19], ['besar', 'Besar', 25]];
  $app.innerHTML = `<main class="layar akun">
    <div class="akun-kepala"><span class="avatar" aria-hidden="true">${esc(s.nama.slice(0, 2).toUpperCase())}</span><div><h1 class="judul akun-nama">${esc(s.nama)}</h1><div class="akun-peran">${esc(s.peran)} - ${s.pihak === 'mk' ? 'Manajemen Konstruksi' : 'Penyedia Jasa'}</div></div></div>

    <div class="akun-grup"><div class="g">
    <h2 class="sek">PROFIL</h2>
    <section class="akun-kartu">${info('Nama', s.nama)}${info('Peran', s.peran)}${info('Proyek', s.proyek)}${info('Akses bidang', (s.bidang && s.bidang.join(', ')) || 'Semua bidang')}</section>
    <p class="cat-akun">Nama, peran, dan akses diatur oleh admin proyek.</p>

    </div><div class="g">
    <h2 class="sek">TANDA TANGAN DAN PARAF</h2>
    <section class="akun-kartu">${ttd('ttd', 'Tanda tangan')}${ttd('paraf', 'Paraf')}</section>

    </div><div class="g">
    <h2 class="sek">TAMPILAN</h2>
    <section class="akun-kartu">
      <div class="baris-akun"><div class="tema-teks"><div class="jb">Tema</div><div class="kecil sub">${{ auto: 'Mengikuti pengaturan HP', terang: 'Selalu terang', gelap: 'Selalu gelap' }[st.tema]}</div></div>
        <div class="tema3" role="radiogroup" aria-label="Tema" data-pos="${['terang', 'auto', 'gelap'].indexOf(st.tema)}"><i class="bulat" aria-hidden="true"></i>
          <button role="radio" aria-checked="${st.tema === 'terang'}" aria-label="Siang" data-tema="terang" class="p-terang">${IKON_SIANG}</button>
          <button role="radio" aria-checked="${st.tema === 'auto'}" aria-label="Otomatis, ikuti pengaturan HP" data-tema="auto" class="p-auto">${IKON_OTO}</button>
          <button role="radio" aria-checked="${st.tema === 'gelap'}" aria-label="Malam" data-tema="gelap" class="p-gelap">${IKON_MALAM}</button></div></div>
      <div class="baris-blok"><div class="jb">Ukuran teks</div>
        <div class="seg besar seg-teks" role="group" aria-label="Ukuran teks">${huruf.map(([v, t, px]) => `<button aria-pressed="${st.teks === v}" data-seg="teks" data-v="${v}"><span class="huruf" style="font-size:${px}px">A</span><span class="cap">${t}</span></button>`).join('')}</div></div>
      ${sak('hemat', 'Mode hemat', 'Matikan animasi, kurangi data', hemat())}
    </section>

    </div><div class="g">
    <h2 class="sek">FOTO</h2>
    <section class="akun-kartu">
      <div class="baris-blok"><div class="jb">Kualitas foto</div>${seg('Kualitas foto', 'kualitas', Object.entries(MUTU_NAMA), st.kualitas)}<div class="kecil cat-mutu">${MUTU_NAMA[st.kualitas]}: ${MUTU[st.kualitas][2]}</div></div>
      ${sak('capWaktu', 'Cap waktu pada foto', 'Tanggal, jam, dan lokasi dokumen', st.capWaktu)}
      ${sak('capLogo', 'Cap logo pihak', 'Logo penyedia jasa, MK, dan owner', st.capLogo)}
      ${sak('galeri', 'Simpan salinan ke galeri', 'Foto juga tersimpan di HP ini', st.galeri)}
    </section>

    </div><div class="g">
    <h2 class="sek">DATA DAN OFFLINE</h2>
    <section class="akun-kartu">
      <div class="baris-akun"><div><div class="jb">Antrean offline</div><div class="kecil sub ${n ? 'oranye' : ''}">${n ? `${n} dokumen menunggu sinyal` : 'Tidak ada yang menunggu'}</div></div>${n ? '<button class="teks-biru" data-kirim>Kirim</button>' : ''}</div>
      ${sak('wifi', 'Unggah foto lewat Wi-Fi saja', 'Hemat kuota seluler', st.wifi)}
      <div class="baris-akun"><div><div class="jb">Penyimpanan di HP ini</div><div class="kecil sub" id="simpan">Foto dan data: ...</div></div><button class="teks-biru" data-bersih>Bersihkan</button></div>
      <button class="baris-akun tombol-baris" data-muat><span class="jb">Muat ulang data</span><span class="nilai-akun">Terakhir ${esc(localStorage.getItem('ceklap.muat') || jamID())}</span></button>
    </section>

    </div><div class="g">
    <h2 class="sek">KEAMANAN DAN BANTUAN</h2>
    <section class="akun-kartu">
      <div class="baris-akun"><div><div class="jb">Perangkat ini</div><div class="kecil sub">Tetap masuk sampai Anda keluar</div></div></div>
      <button class="baris-akun tombol-baris" data-hilang><div><div class="jb">Kode akses hilang atau bocor</div><div class="kecil sub">Minta kode baru ke admin proyek</div></div><span class="panah">${PANAH}</span></button>
      <button class="baris-akun tombol-baris" data-bantuan><span class="jb">Bantuan dan panduan</span><span class="panah">${PANAH}</span></button>
      ${info('Versi aplikasi', '0.1 (percobaan)')}
    </section>
    <button class="keluar" data-keluar>Keluar</button>
    </div></div>
  </main>${dock('akun')}`;
  pasangDock();
  const ulang = () => { const y = scrollY; akunLayar(); scrollTo(0, y); };
  $app.querySelectorAll('[data-set]').forEach((sk) => sk.addEventListener('click', () => {
    const k = sk.dataset.set; const baru = sk.getAttribute('aria-checked') !== 'true';
    if (k === 'hemat') { localStorage.setItem('ceklap.hemat', baru ? '1' : '0'); terapkanHemat(); } else pengaturan.ubah(k, baru);
    sk.setAttribute('aria-checked', baru);
  }));
  $app.querySelectorAll('[data-seg]').forEach((b) => b.addEventListener('click', () => { pengaturan.ubah(b.dataset.seg, b.dataset.v); ulang(); }));
  $app.querySelectorAll('[data-tema]').forEach((b) => b.addEventListener('click', () => { pengaturan.ubah('tema', b.dataset.tema); ulang(); }));
  $app.querySelectorAll('[data-gambar]').forEach((b) => b.addEventListener('click', () => padTanda(b.dataset.gambar)));
  $app.querySelector('[data-kirim]')?.addEventListener('click', async () => { await kirimSekarang(); akunLayar(); });
  $app.querySelector('[data-muat]').addEventListener('click', async () => { await api.sinkron(); localStorage.setItem('ceklap.muat', jamID()); toast('Data dimuat ulang'); ulang(); });
  $app.querySelector('[data-bersih]').addEventListener('click', async () => { // hanya cache aplikasi; foto dan antrean tidak disentuh
    for (const k of await caches.keys()) await caches.delete(k);
    toast('Cache dibersihkan. Foto dan antrean aman'); ulang();
  });
  $app.querySelector('[data-hilang]').addEventListener('click', () => {
    const l = lembar(`<h2 class="judul2 tengah">Kode akses hilang atau bocor</h2>
      <p class="isi-pop">Kode tidak bisa dilihat ulang, karena sistem hanya menyimpan sidik jarinya. Minta admin proyek membuat kode baru untuk Anda.</p>
      <p class="isi-pop redup">Begitu kode baru dibuat, kode lama dan semua perangkat yang masih memakainya otomatis keluar.</p>
      <button class="utama sk-simpan" data-ok>Mengerti</button>`, { judul: 'Kode akses hilang atau bocor' });
    l.el.querySelector('[data-ok]').addEventListener('click', () => l.tutup());
  });
  $app.querySelector('[data-bantuan]').addEventListener('click', () => {
    const l = lembar(`<h2 class="judul2 tengah">Bantuan dan panduan</h2>
      <ol class="isi-pop langkah-pop"><li>Mapping: buka denah, ketuk elemen, lalu mulai dokumen.</li><li>Kerjakan: nilai tiap item Diterima atau Diperbaiki, tambah foto bila diwajibkan.</li><li>Kirim ke MK. Tanpa sinyal, dokumen masuk antrean dan terkirim otomatis.</li><li>Tanda tangan dan paraf diatur sekali saja di Akun.</li></ol>
      <p class="isi-pop redup tengah">Ada kendala? Hubungi admin proyek Anda.</p>
      <button class="utama sk-simpan" data-ok>Tutup</button>`, { judul: 'Bantuan dan panduan' });
    l.el.querySelector('[data-ok]').addEventListener('click', () => l.tutup());
  });
  navigator.storage?.estimate?.().then((e) => { const el = document.getElementById('simpan'); if (el) el.textContent = `Foto dan data: ${mb(e.usage || 0)}`; });
  $app.querySelector('[data-keluar]').addEventListener('click', () => { api.keluar(); location.hash = '#/masuk'; });
}
// ---------- Siapkan akun: tanda tangan dan paraf wajib sebelum memakai aplikasi ----------
const SIAP = { ttd: ['TANDA TANGAN', 'Tanda tangan di sini dengan jari', 168], paraf: ['PARAF', 'Paraf di sini', 104] };
function hapusLatar(mentah, tinta) { // tinta 0..1: makin tebal, makin banyak abu ikut jadi tinta
  const { w, h, data } = mentah; const out = new ImageData(w, h); const t0 = 100 - tinta * 80;
  for (let i = 0; i < data.length; i += 4) {
    const gelap = 255 - (data[i] * 0.3 + data[i + 1] * 0.59 + data[i + 2] * 0.11);
    out.data[i + 3] = Math.max(0, Math.min(255, (gelap - t0) * 4.5)); // rgb tetap 0: tinta hitam
  }
  return out;
}
function siapkanLayar() {
  const s = sesi(); const st = { ttd: { cara: 'gambar', png: null, foto: null, tinta: .6 }, paraf: { cara: 'gambar', png: null, foto: null, tinta: .6 } };
  $app.innerHTML = `<main class="layar siapkan">
    <p class="label2 sk-langkah">LANGKAH 1 DARI 1</p><h1 class="sk-judul">Siapkan akun</h1>
    <p class="sk-ket">Tanda tangan dan paraf Anda dipakai pada pengesahan dokumen. Wajib diisi sebelum menandatangani.</p>
    <section id="b-ttd" class="sk-bagian"></section><section id="b-paraf" class="sk-bagian"></section>
    <p class="sk-pernyataan">Dengan menyimpan, Anda menyatakan tanda tangan dan paraf ini milik Anda dan sah dipakai pada dokumen proyek.</p>
    <button class="utama sk-simpan" id="sk-simpan" disabled>Simpan dan lanjut</button></main>`;
  const tombol = document.getElementById('sk-simpan');
  const cek = () => { tombol.disabled = !(st.ttd.png && st.paraf.png); };
  const bagian = (j) => {
    const x = st[j]; const [label, petunjuk, tinggi] = SIAP[j]; const el = document.getElementById('b-' + j);
    const gambar = x.cara === 'gambar'; const tanpaFoto = !gambar && !x.foto;
    const area = gambar ? `<div class="sk-area" style="height:${tinggi}px"><canvas width="684" height="${tinggi * 2}" aria-label="Area ${label.toLowerCase()}"></canvas><span class="sk-pet">${petunjuk}</span></div>`
      : tanpaFoto ? `<button class="sk-area sk-pilih" style="height:${tinggi}px" data-pilih><span class="sk-pet" style="position:static">Pilih foto ${label.toLowerCase()}</span></button>`
      : `<div class="sk-area catur" style="height:${tinggi}px"><canvas></canvas></div>
         <label class="sk-tinta"><b>Tinta</b><small>Tipis</small><input type="range" min="0" max="100" value="${Math.round(x.tinta * 100)}" aria-label="Ketebalan tinta"><small>Tebal</small></label>`;
    const status = gambar ? (x.png ? 'Sudah diisi' : 'Belum diisi') : tanpaFoto ? 'Belum diisi' : 'Latar putih dihapus otomatis';
    el.innerHTML = `<div class="label2" style="margin:0">${label}</div>
      <div class="sk-seg" role="group" aria-label="Cara mengisi ${label.toLowerCase()}"><button aria-pressed="${gambar}" data-c="gambar">Gambar langsung</button><button aria-pressed="${!gambar}" data-c="unggah">Unggah foto</button></div>
      ${area}<input type="file" accept="image/*" hidden>
      <div class="sk-aksi"><span class="kecil">${status}</span>${tanpaFoto ? '' : `<button class="teks-biru" data-ulang>${gambar ? 'Ulangi' : 'Ganti foto'}</button>`}</div>`;
    el.querySelectorAll('[data-c]').forEach((b) => b.addEventListener('click', () => { if (x.cara === b.dataset.c) return; Object.assign(x, { cara: b.dataset.c, png: null, foto: null }); bagian(j); cek(); }));
    const c = el.querySelector('canvas'); const berkas = el.querySelector('input[type=file]');
    if (gambar) {
      const g = c.getContext('2d'); g.lineWidth = 6; g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = '#000';
      const titik = (e) => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) * c.width / r.width, (e.clientY - r.top) * c.height / r.height]; };
      let turun = false;
      c.addEventListener('pointerdown', (e) => { turun = true; try { c.setPointerCapture(e.pointerId); } catch {} g.beginPath(); g.moveTo(...titik(e)); g.lineTo(...titik(e)); g.stroke(); el.querySelector('.sk-pet')?.remove(); });
      c.addEventListener('pointermove', (e) => { if (turun) { g.lineTo(...titik(e)); g.stroke(); } });
      const lepas = () => { if (!turun) return; turun = false; x.png = c.toDataURL('image/png'); el.querySelector('.sk-aksi .kecil').textContent = 'Sudah diisi'; cek(); };
      c.addEventListener('pointerup', lepas); c.addEventListener('pointercancel', lepas);
      el.querySelector('[data-ulang]')?.addEventListener('click', () => { x.png = null; bagian(j); cek(); });
      if (x.png) { const im = new Image(); im.onload = () => { g.drawImage(im, 0, 0); el.querySelector('.sk-pet')?.remove(); }; im.src = x.png; }
    } else {
      el.querySelector('[data-pilih]')?.addEventListener('click', () => berkas.click());
      el.querySelector('[data-ulang]')?.addEventListener('click', () => berkas.click());
      berkas.addEventListener('change', async () => {
        const f = berkas.files[0]; if (!f) return;
        try {
          const bmp = await createImageBitmap(f); const sk = Math.min(1, 684 / bmp.width, tinggi * 2 / bmp.height);
          const w = Math.max(1, Math.round(bmp.width * sk)), h = Math.max(1, Math.round(bmp.height * sk));
          const tmp = document.createElement('canvas'); tmp.width = w; tmp.height = h; const tg = tmp.getContext('2d'); tg.drawImage(bmp, 0, 0, w, h);
          x.foto = { w, h, data: tg.getImageData(0, 0, w, h).data }; bagian(j);
        } catch { toast('Foto tidak bisa dibaca, coba foto lain'); }
      });
      if (x.foto) {
        const gambarUlang = () => { c.width = x.foto.w; c.height = x.foto.h; c.getContext('2d').putImageData(hapusLatar(x.foto, x.tinta), 0, 0); x.png = c.toDataURL('image/png'); cek(); };
        gambarUlang();
        el.querySelector('input[type=range]').addEventListener('input', (e) => { x.tinta = e.target.value / 100; gambarUlang(); });
      }
    }
  };
  bagian('ttd'); bagian('paraf');
  tombol.addEventListener('click', () => {
    if (!(st.ttd.png && st.paraf.png)) return;
    localStorage.setItem(`ceklap.ttd.${s.id}`, st.ttd.png); localStorage.setItem(`ceklap.paraf.${s.id}`, st.paraf.png);
    toast('Akun siap dipakai'); location.hash = '#/utama';
  });
}
function padTanda(jenis) {
  const s = sesi(); const nama = jenis === 'ttd' ? 'Tanda tangan' : 'Paraf'; let ada = false;
  const l = lembar(`
    <h2 class="judul2 tengah">${nama}</h2>
    <canvas class="pad" width="640" height="${jenis === 'ttd' ? 280 : 200}" role="img" aria-label="Area ${nama.toLowerCase()}"></canvas>
    <p class="kecil tengah">${nama} dengan jari di kotak</p>
    <div class="tombol"><button class="sekunder" data-ulang>Ulangi</button><button class="utama" data-simpan>Simpan</button></div>`, { judul: nama });
  const c = l.el.querySelector('canvas'); const g = c.getContext('2d');
  g.lineWidth = 5; g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = '#000';
  const titik = (e) => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) * c.width / r.width, (e.clientY - r.top) * c.height / r.height]; };
  let gambar = false;
  c.addEventListener('pointerdown', (e) => { gambar = true; ada = true; c.setPointerCapture(e.pointerId); g.beginPath(); g.moveTo(...titik(e)); });
  c.addEventListener('pointermove', (e) => { if (gambar) { g.lineTo(...titik(e)); g.stroke(); } });
  c.addEventListener('pointerup', () => { gambar = false; });
  l.el.querySelector('[data-ulang]').addEventListener('click', () => { g.clearRect(0, 0, c.width, c.height); ada = false; });
  l.el.querySelector('[data-simpan]').addEventListener('click', () => {
    if (!ada) { toast(`${nama} masih kosong`); return; }
    localStorage.setItem(`ceklap.${jenis}.${s.id}`, c.toDataURL('image/png')); toast(`${nama} disimpan`); l.tutup(); akunLayar();
  });
}

async function kirimSekarang() {
  if (!api.daring()) { toast('Masih offline, tetap di antrean'); return; }
  const r = await api.sinkron(); toast(r.gagal ? 'Kirim gagal, periksa lagi dokumennya' : r.terkirim ? 'Terkirim ke Inspektor MK' : 'Tidak ada yang perlu dikirim'); rute();
}
const barisInfo = (k, v) => `<div class="info"><span>${esc(k)}</span><span>${esc(v)}</span></div>`;

function tandaTangan(d) {
  const s = sesi();
  const l = lembar(`
    <h2 class="judul2 tengah">Tanda tangan</h2>
    ${barisAbu('Dokumen', esc(d.elemen))}${barisAbu('Sebagai', esc(s.peran))}${barisAbu('Waktu', 'Otomatis')}
    <p class="kecil tengah">Tanda tangan tersimpan di akun Anda ditempel ke dokumen.</p>
    <div class="tombol"><button class="sekunder" data-tutup>Batal</button><button class="utama" data-ok>Tanda tangan</button></div>`, { judul: 'Tanda tangan' });
  l.el.querySelector('[data-ok]').addEventListener('click', async () => {
    const r = await api.tandaTangan(d.id); l.tutup();
    toast(r.ok ? (r.status === 'diterima' ? 'Dokumen diterima' : 'Tanda tangan tercatat') : r.pesan); utama();
  });
}

// ---------- Isi ceklis (PJ) dan Periksa (MK): bentuk sama ----------
async function dokumenLayar(id, modeMK) {
  const d = await api.dokumen(id);
  if (!d) { location.hash = '#/utama'; return; }
  const s = sesi();
  const bisa = modeMK ? d.status === 'menunggu_diperiksa' && s.peran === 'Inspektor MK' : ['draf', 'diperbaiki'].includes(d.status) && s.peran === 'QC PJ';
  const nilaiDari = (x) => (modeMK ? x.mk : x.nilai);
  const catatanDari = (x) => (modeMK ? x.mkCatatan : x.catatan);
  const ringkas = () => {
    const kurang = modeMK ? kekuranganMK(d) : kekurangan(d);
    const belum = kurang.filter((k) => k.teks.includes('belum')).length;
    const siap = bisa && !kurang.length;
    const labelAksi = !bisa ? (modeMK ? 'Hanya Inspektor MK yang bisa memeriksa' : d.status === 'menunggu_diperiksa' ? 'Menunggu diperiksa MK' : 'Dokumen tidak bisa diubah')
      : modeMK ? (siap ? 'Selesai periksa' : belum ? `Selesai periksa  -  ${belum} item belum diperiksa` : `Selesai periksa  -  ${kurang.length} catatan belum diisi`) : (siap ? 'Kirim ke MK' : `Kirim ke MK - ${belum || kurang.length} item belum ${belum ? 'dinilai' : 'lengkap'}`);
    return { kurang, siap, labelAksi };
  };
  const gambar = () => {
    const { kurang, siap, labelAksi } = ringkas();
    const dinilai = d.items.filter((x) => nilaiDari(x)).length;
    const kurangId = new Set(kurang.map((k) => k.itemId));
    $app.innerHTML = `
    <main class="layar isi-layar">
      <div class="atas"><button class="kembali" id="kembali" aria-label="Kembali">${ICON.kembali}</button><h1 class="judul3">${modeMK ? 'Periksa' : 'Isi ceklis'}</h1></div>
      <section class="kepala-kartu">
        <div class="kk-teks"><div class="kecil kap">${esc(d.bidang)} · ${esc(d.gedung)} · ${esc(lantai(d))}</div>
          <h2 class="judul2">${esc(judulElemen(d))}</h2>${bisa && !modeMK ? `<a class="tautan tautan-kecil" href="#/tandai/${encodeURIComponent(d.id)}">Ubah lokasi ›</a>` : ''}${pil({ ...d, dinilai: d.items.filter((x) => x.nilai).length }, adalahMK())}</div>
        <span class="mini besar" aria-hidden="true"></span>
        <div class="stat-ceklis" aria-hidden="true"><span class="t"><small>Diterima</small><b>${d.items.filter((x) => nilaiDari(x) === 'diterima').length}</b></span><span class="p"><small>Diperbaiki</small><b>${d.items.filter((x) => nilaiDari(x) === 'diperbaiki').length}</b></span><span class="b"><small>Belum dinilai</small><b>${d.items.length - dinilai}</b></span></div>
      </section>
      <div class="label2 baris-label"><span>ITEM CEKLIS  -  ${dinilai} DARI ${d.items.length}</span></div>
      ${modeMK && bisa ? '<button class="sekunder penuh" id="setuju">Setuju semua yang sama dengan QC</button>' : ''}
      ${kelompokBagian(d.items).map((g) => `<section class="grup-ik"><h3 class="judul-grup"><span>${esc(judulBagian(g.id))}</span><small>${g.items.filter((q) => nilaiDari(q)).length} dari ${g.items.length}</small></h3><div class="daftar-itemk">${g.items.map((x, ix) => {
        const n = nilaiDari(x); const c = catatanDari(x);
        const sub = modeMK ? `QC PJ: ${x.nilai === 'diperbaiki' ? 'Diperbaiki' : x.nilai === 'diterima' ? 'Diterima' : 'Belum dinilai'}${x.nilai === 'diperbaiki' && x.catatan ? ' - ' + esc(x.catatan) : ''}`
          : (x.wajibFoto ? (bisa ? `<button class="subfoto" data-foto="${x.id}">Wajib foto - ${(x.foto || []).length ? (x.foto.length + ' foto terlampir') : 'belum ada foto'} ›</button>` : `Wajib foto - ${(x.foto || []).length} foto terlampir`) : (n === 'diperbaiki' && c ? 'Catatan: ' + esc(c) : ''));
        return `<div class="itemk ${kurangId.has(x.id) && n ? 'kurang' : ''}" id="${x.id}">
          <div class="ik-kiri"><span class="no-ik" aria-hidden="true">${ix + 1}</span><div class="ik-isi">
          <div class="uraian">${esc(x.teks)}</div>${sub ? `<div class="kecil sub2">${sub}</div>` : ''}${(x.foto || []).length ? `<div class="foto-strip">${x.foto.map((f) => `<button class="thumb" data-fid="${esc(f)}" aria-label="Lihat foto"><img alt="Foto ${esc(x.teks)}" width="48" height="48"></button>`).join('')}</div>` : ''}</div></div>
          <div class="nilai ${n ? 'ada' : ''}" role="group" aria-label="${modeMK ? 'Pemeriksaan' : 'Penilaian'}: ${esc(x.teks)}">
            <button class="t" data-i="${x.id}" data-n="diterima" aria-pressed="${n === 'diterima'}" ${bisa ? '' : 'disabled'}>Diterima</button>
            <button class="p" data-i="${x.id}" data-n="diperbaiki" aria-pressed="${n === 'diperbaiki'}" ${bisa ? '' : 'disabled'}>Diperbaiki</button>
          </div>
          ${n === 'diperbaiki' && modeMK ? `<textarea class="catatan ${modeMK || !c.trim() ? 'salah' : ''}" data-c="${x.id}" placeholder="Catatan: apa yang perlu diperbaiki" aria-label="Catatan perbaikan" ${bisa ? '' : 'disabled'}>${esc(c)}</textarea>` : ''}
        </div>`;
      }).join('')}</div></section>`).join('')}
    </main>
    <div class="aksi"><div class="dalam">
      <button class="utama ${siap ? '' : 'abu-mati'}" id="kirim" ${siap ? '' : 'aria-disabled="true"'}>${labelAksi}</button>
    </div></div>`;
    pasang();
  };
  const simpan = (x, nilai, catatan) => (modeMK ? api.nilaiMK(id, x.id, nilai, catatan) : api.nilai(id, x.id, nilai, catatan));
  const ulang = () => { const y = scrollY; gambar(); scrollTo(0, y); };
  const pasang = () => {
    muatFoto($app);
    $app.querySelectorAll('.thumb').forEach((b) => b.addEventListener('click', () => { const it = d.items.find((i) => i.id === b.closest('.itemk')?.id); if (!modeMK && bisa && it) fotoLihat(d, it, b.dataset.fid, b.querySelector('img').src, ulang); else fotoBesar(b.querySelector('img').src); }));
    document.getElementById('kembali').addEventListener('click', () => { location.hash = '#/utama'; });
    $app.querySelectorAll('.nilai button').forEach((b) => b.addEventListener('click', async () => {
      const x = d.items.find((i) => i.id === b.dataset.i);
      if (!modeMK && b.dataset.n === 'diperbaiki') { perbaikiSheet(d, x, ulang); return; } // desain: catatan lewat lembar "Item diperbaiki"
      const baru = nilaiDari(x) === b.dataset.n ? null : b.dataset.n;
      if (!modeMK && baru === 'diterima' && x.wajibFoto && !(x.foto || []).length) { // item wajib foto: foto dulu, baru Diterima
        fotoSheet(d, x, async () => { x.nilai = 'diterima'; await api.nilai(id, x.id, 'diterima'); ulang(); }); return;
      }
      if (modeMK) x.mk = baru; else x.nilai = baru;
      await simpan(x, baru); ulang();
    }));
    $app.querySelectorAll('.catatan').forEach((t) => t.addEventListener('change', async () => {
      const x = d.items.find((i) => i.id === t.dataset.c);
      if (modeMK) x.mkCatatan = t.value; else x.catatan = t.value;
      await simpan(x, undefined, t.value);
      t.classList.toggle('salah', modeMK || !t.value.trim());
      const { kurang, siap, labelAksi } = ringkas(); const k = document.getElementById('kirim');
      k.textContent = labelAksi; k.classList.toggle('abu-mati', !siap); if (siap) k.removeAttribute('aria-disabled'); else k.setAttribute('aria-disabled', 'true');
      const ids = new Set(kurang.map((q) => q.itemId)); $app.querySelectorAll('.itemk').forEach((e) => e.classList.toggle('kurang', ids.has(e.id) && !!nilaiDari(d.items.find((i) => i.id === e.id))));
    }));
    $app.querySelectorAll('[data-foto]').forEach((b) => b.addEventListener('click', () => fotoSheet(d, d.items.find((i) => i.id === b.dataset.foto), ulang)));
    const st = document.getElementById('setuju');
    if (st) st.addEventListener('click', async () => {
      await api.setujuSemua(id);
      const baru = await api.dokumen(id); d.items = baru.items; ulang();
    });
    document.getElementById('kirim').addEventListener('click', async () => {
      if (!bisa) return;
      const { kurang, siap } = ringkas();
      if (!siap) { // menuju item yang kurang
        const tuju = document.getElementById(kurang[0].itemId); tuju?.scrollIntoView({ block: 'center', behavior: 'smooth' }); toast(kurang[0].teks); return;
      }
      if (modeMK) parafPeriksa(d, async () => { const r = await api.selesaiPeriksa(id); toast(r.ok ? (r.status === 'diperbaiki' ? 'Dikembalikan ke QC PJ' : 'Lolos periksa, masuk pengesahan') : r.pesan); if (r.ok) location.hash = '#/utama'; });
      else { const r = await api.kirimKeMK(id); if (r.ok) { toast(r.antre ? 'Belum terkirim, masuk antrean. Terkirim otomatis saat online' : 'Terkirim ke Inspektor MK'); location.hash = '#/utama'; } else { toast(r.pesan); ulang(); } }
    });
  };
  gambar();
}

const TINDAK = ['Perbaiki dulu', 'Boleh lanjut dengan catatan'];
function perbaikiSheet(d, x, setelah) {
  let tindak = x.tindak || TINDAK[0];
  const l = lembar(`
    <h2 class="judul2 tengah">Item diperbaiki</h2>
    ${barisAbu('Item', esc(x.teks))}
    <label class="abu kolom-catatan"><span>Catatan</span><textarea rows="2" maxlength="300" aria-label="Catatan perbaikan" placeholder="Apa yang perlu diperbaiki">${esc(x.catatan || '')}</textarea></label>
    ${barisAbu('Foto', `${(x.foto || []).length} foto`)}
    <button class="abu baris-pilih" data-tindak><span>Tindak lanjut</span><span id="tl">${esc(tindak)} ›</span></button>
    <p class="kecil tengah" id="pesan-cat">Catatan wajib untuk item Diperbaiki</p>
    <div class="tombol"><button class="sekunder" data-tutup>Batal</button><button class="utama" data-simpan>Simpan</button></div>`, { judul: 'Item diperbaiki' });
  const ta = l.el.querySelector('textarea');
  l.el.querySelector('[data-tindak]').addEventListener('click', () => { tindak = TINDAK[(TINDAK.indexOf(tindak) + 1) % TINDAK.length]; l.el.querySelector('#tl').textContent = `${tindak} ›`; });
  l.el.querySelector('[data-simpan]').addEventListener('click', async () => {
    const c = ta.value.trim();
    if (!c) { ta.focus(); l.el.querySelector('#pesan-cat').classList.add('salah'); toast('Isi catatan dulu'); return; }
    x.nilai = 'diperbaiki'; x.catatan = c; x.tindak = tindak;
    await api.nilai(d.id, x.id, 'diperbaiki', c, tindak); l.tutup(); setelah();
  });
}

function pilihFoto(d, it, kamera, setelah, tutup, ganti) { // ganti = id foto lama yang dibuang setelah yang baru tersimpan
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; if (kamera) inp.capture = 'environment'; // tanpa capture: HP menawarkan galeri
  inp.addEventListener('change', async () => {
    const f = inp.files[0]; if (!f) return;
    try {
      const { blob, lebar, tinggi } = await olahFoto(f, { cap: pengaturan.ambil().capWaktu, mutu: pengaturan.ambil().kualitas, teks: `${d.gedung}, ${lantai(d)}  -  ${it.teks}`, logos: pengaturan.ambil().capLogo ? ['ow', 'mk', 'pj'].map((k) => localStorage.getItem(`ceklap.logo.${k}`) || `aset/image${{ ow: 3, mk: 1, pj: 2 }[k]}.png`) : [] });
      const r = await api.tambahFoto(d.id, it.id, blob, lebar, tinggi);
      if (!r.ok) { toast('Foto tidak bisa disimpan'); return; }
      it.foto = [...(it.foto || []), r.id];
      if (ganti) { await api.hapusFoto(d.id, it.id, ganti); it.foto = it.foto.filter((q) => q !== ganti); }
      tutup(); toast(ganti ? 'Foto diganti' : 'Foto tersimpan'); setelah();
    } catch { toast('Foto gagal diolah, coba lagi'); }
  });
  inp.click();
}
function fotoLihat(d, it, fid, src, setelah) { // lihat besar; saat dokumen masih bisa diedit: ganti atau hapus
  const l = lembar(`<img class="foto-besar" src="${src}" alt="Foto">
    <div class="tombol"><button class="sekunder tarik" data-hapus>Hapus foto</button><button class="utama" data-ganti>Ganti foto</button></div>
    <button class="sekunder penuh" data-tutup>Tutup</button>`, { judul: 'Foto' });
  l.el.querySelector('[data-hapus]').addEventListener('click', async () => { await api.hapusFoto(d.id, it.id, fid); it.foto = it.foto.filter((q) => q !== fid); l.tutup(true); toast('Foto dihapus'); setelah(); });
  l.el.querySelector('[data-ganti]').addEventListener('click', () => {
    const k = lembar(`<h2 class="judul2 tengah">Ganti foto</h2><div class="tombol"><button class="sekunder" data-galeri>Dari galeri</button><button class="utama" data-ambil>Ambil foto</button></div><button class="sekunder penuh" data-tutup>Batal</button>`, { judul: 'Ganti foto' });
    const sel = (kam) => pilihFoto(d, it, kam, setelah, () => { k.tutup(true); l.tutup(true); }, fid);
    k.el.querySelector('[data-ambil]').addEventListener('click', () => sel(true));
    k.el.querySelector('[data-galeri]').addEventListener('click', () => sel(false));
  });
}
function fotoSheet(d, it, setelah) {
  const l = lembar(`
    <h2 class="judul2 tengah">Foto: ${esc(it.teks.split(' ').reduce((s, k) => (`${s} ${k}`.trim().length <= 24 ? `${s} ${k}`.trim() : s), ''))}</h2>
    <div class="abu"><span>Cap waktu</span><button class="saklar" role="switch" data-set="capWaktu" aria-checked="${pengaturan.ambil().capWaktu}" aria-label="Cap waktu"><i></i></button></div>
    <div class="abu"><span>Cap logo</span><button class="saklar" role="switch" data-set="capLogo" aria-checked="${pengaturan.ambil().capLogo}" aria-label="Cap logo pihak"><i></i></button></div>
    ${(it.foto || []).length ? `<div class="foto-edit">${it.foto.map((f) => `<div class="fe"><span class="thumb" data-fid="${esc(f)}"><img alt="Foto terlampir"></span><button class="fe-hapus" data-hapus="${esc(f)}" aria-label="Hapus foto">&times;</button></div>`).join('')}</div><p class="kecil tengah">Salah foto? Ketuk × untuk menghapus, lalu ambil ulang.</p>` : barisAbu('Terlampir', '0 foto')}
    <div class="tombol"><button class="sekunder" data-galeri>Dari galeri</button><button class="utama" data-ambil>Ambil foto</button></div>
    <button class="sekunder penuh" data-tutup>Batal</button>`, { judul: 'Foto' });
  l.el.querySelectorAll('[data-set]').forEach((sk) => sk.addEventListener('click', () => { const v = !pengaturan.ambil()[sk.dataset.set]; pengaturan.ubah(sk.dataset.set, v); sk.setAttribute('aria-checked', v); }));
  muatFoto(l.el);
  l.el.querySelectorAll('[data-hapus]').forEach((b) => b.addEventListener('click', async () => { await api.hapusFoto(d.id, it.id, b.dataset.hapus); it.foto = it.foto.filter((q) => q !== b.dataset.hapus); l.tutup(true); toast('Foto dihapus'); setelah(); fotoSheet(d, it, setelah); }));
  l.el.querySelector('[data-ambil]').addEventListener('click', () => pilihFoto(d, it, true, setelah, () => l.tutup(true)));
  l.el.querySelector('[data-galeri]').addEventListener('click', () => pilihFoto(d, it, false, setelah, () => l.tutup(true)));
}

function parafPeriksa(d, lanjut) {
  const s = sesi(); const valid = d.items.filter((x) => x.mk === 'diterima').length; const tolak = d.items.filter((x) => x.mk === 'diperbaiki').length;
  const l = lembar(`
    <h2 class="judul2 tengah">Paraf pemeriksaan</h2>
    ${barisAbu('Dokumen', esc(d.elemen))}${barisAbu('Hasil', `${valid} valid, ${tolak} tolak`)}${barisAbu('Paraf', esc(s.peran))}${barisAbu('Waktu', 'Otomatis')}
    <p class="kecil tengah">Item ditolak mengembalikan dokumen ke PJ</p>
    <div class="tombol"><button class="sekunder" data-tutup>Batal</button><button class="utama" data-ok>Paraf</button></div>`, { judul: 'Paraf pemeriksaan' });
  l.el.querySelector('[data-ok]').addEventListener('click', () => { l.tutup(); lanjut(); });
}

// ---------- Mulai dokumen baru, Tandai elemen ----------
const PILIHAN = {
  gedung: ['Gedung A'], lantai: ['Lantai 2', 'Lantai 3'],
  pekerjaan: ['Struktur: Kolom', 'Struktur: Balok', 'Struktur: Plat'], inspektor: ['Andi'],
};
let baru = { gedung: 'Gedung A', lantai: 'Lantai 3', pekerjaan: 'Struktur: Kolom', inspektor: 'Andi' };
function mulaiBaru() {
  const baris = [['gedung', 'Gedung'], ['lantai', 'Lantai'], ['pekerjaan', 'Pekerjaan'], ['inspektor', 'Inspektor MK']];
  const l = lembar(`<h2 class="judul2 tengah">Mulai dokumen baru</h2>
    ${baris.map(([k, n]) => `<button class="abu baris-pilih" data-k="${k}"><span>${n}</span><span>${esc(baru[k])} ›</span></button>`).join('')}
    <div class="tombol"><button class="sekunder" data-tutup>Batal</button><button class="utama" data-lanjut>Lanjut ke denah</button></div>`, { judul: 'Mulai dokumen baru' });
  l.el.querySelector('[data-lanjut]').addEventListener('click', () => { l.tutup(); location.hash = '#/tandai'; });
  l.el.querySelectorAll('[data-k]').forEach((b) => b.addEventListener('click', () => {
    const k = b.dataset.k; const n = baris.find((x) => x[0] === k)[1];
    const p = lembar(`<h2 class="judul2 tengah">${n}</h2>${PILIHAN[k].map((o) => `<button class="abu baris-pilih" data-o="${esc(o)}"><span>${esc(o)}</span><span>${baru[k] === o ? '✓' : ''}</span></button>`).join('')}`, { judul: n });
    p.el.querySelectorAll('[data-o]').forEach((c) => c.addEventListener('click', () => { baru[k] = c.dataset.o; mulaiBaru(); }));
  }));
}

const DINDING = '<svg class="dinding" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M4 4H96V96H4Z M4 34H34V4 M70 4V34H96 M4 66H44V96 M66 56H96 M66 56V96" fill="none" stroke="currentColor" stroke-width="1.4" vector-effect="non-scaling-stroke"/></svg>';
const WARNA = (d) => (d.status === 'diterima' ? '#34C759' : d.status === 'diperbaiki' ? '#FF383C' : d.status === 'draf' && !d.dinilai ? '#0071E3' : '#FF8D28');
const tglPendek = (d) => (d.tanggal || '').split(' ').slice(0, 2).join(' ');

// ---------- Penandaan lokasi: titik, garis, poligon (persen 0-100 dari denah) ----------
const geoDari = (d) => d.geo || { tipe: 'titik', pts: [[d.x, d.y]] };
const pusatGeo = (tipe, pts) => (tipe === 'titik' || !pts.length ? (pts[0] || [50, 50]) : tipe === 'garis' ? [(pts[0][0] + pts[pts.length - 1][0]) / 2, (pts[0][1] + pts[pts.length - 1][1]) / 2] : [pts.reduce((a, p) => a + p[0], 0) / pts.length, pts.reduce((a, p) => a + p[1], 0) / pts.length]);
const ABU = '#9A9AA2';
function bentukSvg(tipe, pts, warna, tertutup = true, id = '') {
  if (tipe === 'titik' || pts.length < 2) return '';
  const p = pts.map((q) => q.join(',')).join(' ');
  const tutup = tipe === 'poligon' && tertutup && pts.length >= 3;
  return `<svg class="bentuk" ${id ? `id="${id}" ` : ''}viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${tutup ? `<polygon points="${p}" fill="${warna}33" stroke="${warna}" stroke-width="2.5" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>` : `<polyline points="${p}" fill="none" stroke="${warna}" stroke-width="2.5" vector-effect="non-scaling-stroke" stroke-linecap="round" stroke-linejoin="round"/>`}</svg>`;
}
addEventListener('keydown', (e) => { if (e.key === 'Escape' && location.hash.startsWith('#/tandai')) history.back(); });

async function tandai(ubahId) {
  if (adalahMK()) { location.hash = '#/utama'; return; }
  const semua = await api.daftarDokumen();
  let awal = null;
  if (ubahId) { awal = await api.dokumen(ubahId); if (!awal || !['draf', 'diperbaiki'].includes(awal.status) || sesi().peran !== 'QC PJ') { location.hash = '#/utama'; return; } }
  const gedung = awal ? awal.gedung : baru.gedung, ltPendek = awal ? lantai(awal) : baru.lantai.replace('Lantai ', 'Lt ');
  const [jenis] = (awal ? awal.elemen : baru.pekerjaan.replace('Struktur: ', '')).split(' ');
  const g0 = awal ? geoDari(awal) : { tipe: 'titik', pts: [[50, 50]] };
  let alat = g0.tipe, pts = g0.pts.map((p) => [...p]), tertutup = alat === 'poligon';
  const riw = [], ulang = [];
  const foto = () => JSON.stringify([alat, pts, tertutup]);
  const pulih = (s) => { [alat, pts, tertutup] = JSON.parse(s); };
  const simpanLangkah = () => { riw.push(foto()); ulang.length = 0; };
  const sah = () => alat === 'titik' || (alat === 'garis' && pts.length === 2) || (alat === 'poligon' && tertutup && pts.length >= 3);
  const lain = semua.filter((d) => d.id !== ubahId && d.gedung === gedung && d.lokasi.startsWith(ltPendek + ','));
  $app.innerHTML = `<main class="layar tandai">
    <div class="atas"><button class="kembali" id="kembali" aria-label="Kembali">${ICON.kembali}</button>
      <div><div class="kecil kap">Struktur · ${esc(gedung)} · ${esc(ltPendek.replace('Lt ', 'Lantai '))}</div><h1 class="judul3">${awal ? 'Ubah lokasi' : 'Tandai elemen'}</h1></div></div>
    <div class="seg besar" role="group" aria-label="Bentuk tanda">${['titik', 'garis', 'poligon'].map((t) => `<button data-alat="${t}">${t[0].toUpperCase() + t.slice(1)}</button>`).join('')}</div>
    <p class="kecil" id="petunjuk"></p>
    <section class="sek-denah"><div class="alat-denah"><button data-penuh aria-label="Layar penuh">${IKON_PENUH}</button></div>
    <div class="denah" id="denah" role="application" aria-label="Denah, ketuk untuk menandai">${DINDING}
      ${lain.map((d) => { const g = geoDari(d); return g.tipe === 'titik' ? `<i class="kecil-t" style="left:${d.x}%;top:${d.y}%;background:${ABU}"></i>` : bentukSvg(g.tipe, g.pts, ABU); }).join('')}
      <div id="lap"></div></div></section>
    <div class="info-bentuk" id="info" aria-live="polite"></div>
    <div class="baris-alat"><button class="sekunder" id="urung">Urungkan</button><button class="sekunder" id="ulangi">Ulangi</button><button class="sekunder" id="tutupb">Tutup bentuk</button></div>
  </main>
  <div class="aksi"><div class="dalam"><button class="utama" id="tandai">${awal ? 'Simpan lokasi' : 'Tandai di sini'}</button></div></div>`;
  document.getElementById('kembali').addEventListener('click', () => { location.hash = awal ? '#/dokumen/' + ubahId : '#/utama'; });
  const den = document.getElementById('denah'), lap = document.getElementById('lap');
  const pc = () => pusatGeo(alat, pts), r1 = (v) => Math.round(v * 10) / 10;
  const segarkan = () => {
    document.querySelectorAll('[data-alat]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.alat === alat)));
    document.getElementById('petunjuk').textContent = alat === 'titik' ? `Ketuk denah di tempat ${jenis.toLowerCase()} yang akan diperiksa. Seret untuk menggeser.` : alat === 'garis' ? 'Ketuk dua ujung garis. Seret ujung untuk menggeser.' : 'Ketuk denah untuk tambah sudut, seret sudut untuk geser, lalu Tutup bentuk (minimal 3 sudut).';
    lap.innerHTML = bentukSvg(alat, pts, '#0071E3', tertutup, 'bentuk-sekarang') + pts.map((p, i) => `<i class="${alat === 'titik' ? 'silang' : 'sudut'}" data-i="${i}" style="left:${p[0]}%;top:${p[1]}%"></i>`).join('');
    const [cx, cy] = pc();
    document.getElementById('info').innerHTML = (alat === 'titik' ? '' : `<span>${alat === 'garis' ? 'Jumlah titik' : 'Jumlah sudut'}</span><b>${pts.length}</b>`) + `<span>Titik pusat</span><b>${Math.round(cx)}%, ${Math.round(cy)}%</b>`;
    document.getElementById('urung').disabled = !riw.length; document.getElementById('ulangi').disabled = !ulang.length;
    const tb = document.getElementById('tutupb'); tb.hidden = alat !== 'poligon'; tb.disabled = tertutup || pts.length < 3;
    const t = document.getElementById('tandai'); t.disabled = !sah(); t.classList.toggle('abu-mati', !sah());
  };
  document.querySelectorAll('[data-alat]').forEach((b) => b.addEventListener('click', () => {
    if (b.dataset.alat === alat) return;
    simpanLangkah(); const [cx, cy] = pc(); alat = b.dataset.alat; pts = alat === 'titik' ? [[r1(cx), r1(cy)]] : []; tertutup = false; segarkan();
  }));
  const dari = (e) => { const r = den.getBoundingClientRect(); return [r1(Math.max(0, Math.min(100, ((e.clientX - r.left) / r.width) * 100))), r1(Math.max(0, Math.min(100, ((e.clientY - r.top) / r.height) * 100)))]; };
  let seret = -1, sudahGeser = false;
  den.addEventListener('pointerdown', (e) => { const h = e.target.closest('[data-i]'); if (!h) return; seret = +h.dataset.i; sudahGeser = false; den.setPointerCapture(e.pointerId); e.preventDefault(); });
  den.addEventListener('pointermove', (e) => {
    if (seret < 0) return; if (!sudahGeser) { simpanLangkah(); sudahGeser = true; }
    pts[seret] = dari(e); const h = lap.querySelector(`[data-i="${seret}"]`); h.style.left = pts[seret][0] + '%'; h.style.top = pts[seret][1] + '%';
    document.getElementById('bentuk-sekarang')?.remove(); lap.insertAdjacentHTML('afterbegin', bentukSvg(alat, pts, '#0071E3', tertutup, 'bentuk-sekarang'));
  });
  const lepas = () => { if (seret >= 0) { seret = -1; if (sudahGeser) { segarkan(); den.dataset.baruSeret = '1'; setTimeout(() => delete den.dataset.baruSeret, 0); } } };
  den.addEventListener('pointerup', lepas); den.addEventListener('pointercancel', lepas);
  den.addEventListener('click', (e) => {
    if (den.dataset.baruSeret || e.target.closest('[data-i]')) return;
    const p = dari(e); simpanLangkah();
    if (alat === 'titik') pts = [p];
    else if (alat === 'garis') { if (pts.length < 2) pts.push(p); else { const j = Math.hypot(p[0] - pts[0][0], p[1] - pts[0][1]) <= Math.hypot(p[0] - pts[1][0], p[1] - pts[1][1]) ? 0 : 1; pts[j] = p; } }
    else if (!tertutup) pts.push(p); else { riw.pop(); return; }
    segarkan();
  });
  document.getElementById('urung').addEventListener('click', () => { if (!riw.length) return; ulang.push(foto()); pulih(riw.pop()); segarkan(); });
  document.getElementById('ulangi').addEventListener('click', () => { if (!ulang.length) return; riw.push(foto()); pulih(ulang.pop()); segarkan(); });
  document.getElementById('tutupb').addEventListener('click', () => { if (pts.length < 3) return; simpanLangkah(); tertutup = true; segarkan(); });
  document.querySelector('[data-penuh]').addEventListener('click', () => { const s = document.querySelector('.sek-denah'); const p = !s.classList.contains('denah-penuh'); s.classList.toggle('denah-penuh', p); document.documentElement.classList.toggle('denah-kunci', p); });
  document.getElementById('tandai').addEventListener('click', async () => {
    if (!sah()) return;
    const [cx, cy] = pc(); const x = r1(cx), y = r1(cy), geo = { tipe: alat, pts };
    const r = awal ? await api.ubahLokasi(ubahId, { x, y, geo }) : await api.buatDokumen({ gedung, lantai: baru.lantai, jenis, x, y, geo });
    if (r.ok) { toast(awal ? 'Lokasi diubah' : 'Dokumen dibuat'); location.hash = '#/dokumen/' + (awal ? ubahId : r.id); } else toast(r.pesan);
  });
  segarkan();
}

// ---------- Mapping ----------
let dipilih = null;
const PETA = { lantai: 'Lantai 3', kerja: 'Semua', zoom: 1, penuh: false };
const IKON_PENUH = svg('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>', 20);
const IKON_TUTUP_PENUH = svg('<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>', 20);
const KERJA = ['Semua', 'Kolom', 'Balok', 'Plat'];
function pilihSatu(judul, opsi, nilai, ubah) {
  const l = lembar(`<h2 class="judul2 tengah">${esc(judul)}</h2>${opsi.map((o) => `<button class="abu baris-pilih" data-o="${esc(o)}"><span>${esc(o)}</span><span>${nilai === o ? '✓' : ''}</span></button>`).join('')}`, { judul });
  l.el.querySelectorAll('[data-o]').forEach((b) => b.addEventListener('click', () => { l.tutup(true); ubah(b.dataset.o); }));
}
async function mapping() {
  const s = sesi(); const semuaData = await api.daftarDokumen();
  const awalLt = PETA.lantai.replace('Lantai ', 'Lt ') + ',';
  const semua = semuaData.filter((d) => d.lokasi.startsWith(awalLt) && (PETA.kerja === 'Semua' || d.elemen.startsWith(PETA.kerja)));
  const belum = semua.reduce((n, d) => n + d.total - d.dinilai, 0);
  if (!semua.some((d) => d.id === dipilih)) dipilih = semua[0]?.id;
  const sel = semua.find((d) => d.id === dipilih);
  const hit = (f) => semua.filter(f).length;
  const lamaDenah = $app.querySelector('.denah'); const gulirLama = lamaDenah ? [lamaDenah.scrollLeft, lamaDenah.scrollTop] : [0, 0];
  $app.innerHTML = `<main class="layar kerja mapping">
    <div class="kepala"><div><div class="kecil">${esc(s.proyek)} - ${semua.length} ELEMEN, ${belum} BELUM DICEKLIS</div><h1 class="judul">Mapping</h1></div>
      <button class="avatar" id="akun" aria-label="Akun ${esc(s.nama)}, ketuk untuk keluar">${esc(s.nama.slice(0, 2).toUpperCase())}</button></div>
    <div class="tiga"><button class="cari" data-pilih="gedung"><span class="kecil">Gedung</span><b>Gedung A ›</b></button><button class="cari" data-pilih="lantai"><span class="kecil">Lantai</span><b>${esc(PETA.lantai)} ›</b></button><button class="cari" data-pilih="bidang"><span class="kecil">Bidang</span><b>Struktur ›</b></button></div>
    <button class="baris-kerja" data-pilih="kerja"><span>Pekerjaan</span><span><b>${esc(PETA.kerja)}</b> (${semua.length}) ›</span></button>
    <section class="kartu-isi sek-denah${PETA.penuh ? ' denah-penuh' : ''}">
      <div class="alat-denah" role="group" aria-label="Kontrol denah"><button data-z="+" aria-label="Perbesar denah"${PETA.zoom >= 3 ? ' disabled' : ''}>+</button><button data-z="-" aria-label="Perkecil denah"${PETA.zoom <= 1 ? ' disabled' : ''}>&minus;</button><button data-penuh aria-label="${PETA.penuh ? 'Keluar layar penuh' : 'Layar penuh'}">${PETA.penuh ? IKON_TUTUP_PENUH : IKON_PENUH}</button></div>
      <div class="denah" role="group" aria-label="Denah Gedung A lantai 3"><div class="denah-isi" style="width:${PETA.zoom * 100}%;height:${PETA.zoom * 100}%">${DINDING}
        ${semua.map((d) => { const g = geoDari(d); return bentukSvg(g.tipe, g.pts, WARNA(d)); }).join('')}
        ${semua.map((d) => `<button class="titik ${d.id === dipilih ? 'pilih' : ''}" style="left:${d.x}%;top:${d.y}%" data-id="${esc(d.id)}" aria-label="${esc(d.elemen)}, ${esc(d.lokasi)}, ${esc(statusTeks(d))}"><i style="background:${WARNA(d)}"></i><span class="tgl">${esc(tglPendek(d))}</span></button>`).join('')}</div></div>
      <div class="legenda"><span><i style="background:#34C759"></i>Diterima ${hit((d) => d.status === 'diterima')}</span><span><i style="background:#FF8D28"></i>Berjalan ${hit((d) => WARNA(d) === '#FF8D28')}</span><span><i style="background:#0071E3"></i>Draf ${hit((d) => WARNA(d) === '#0071E3')}</span><span><i style="background:#FF383C"></i>Diperbaiki ${hit((d) => d.status === 'diperbaiki')}</span></div>
    </section>
    ${sel ? `<section class="kartu-isi"><div class="label2" style="margin:0 0 8px">ELEMEN DIPILIH - ${esc(sel.elemen.split(' ')[0].toUpperCase())}</div><div class="baris1"><b class="judul2" style="margin:0">${esc(sel.lokasi)}</b>${pil(sel, adalahMK())}</div>
      <div class="kecil" style="margin:8px 0 12px">${esc(sel.elemen)} · ${esc(sel.pekerjaan)} · ${esc(sel.pengirim || '-')}, ${esc(sel.diubah)}</div>
      <button class="utama" id="buka">Buka dokumen</button></section>` : ''}
    <aside id="panel-detail" class="panel-detail" aria-label="Detail dokumen"></aside>
  </main>${dock('mapping')}`;
  pasangDock();
  const dn = $app.querySelector('.denah'); if (dn) { dn.scrollLeft = gulirLama[0]; dn.scrollTop = gulirLama[1]; }
  $app.querySelectorAll('[data-z]').forEach((b) => b.addEventListener('click', () => { PETA.zoom = Math.max(1, Math.min(3, PETA.zoom + (b.dataset.z === '+' ? 0.5 : -0.5))); mapping(); }));
  $app.querySelector('[data-penuh]').addEventListener('click', () => { PETA.penuh = !PETA.penuh; document.documentElement.classList.toggle('denah-kunci', PETA.penuh); mapping(); });
  $app.querySelectorAll('.titik').forEach((b) => b.addEventListener('click', () => { dipilih = b.dataset.id; if (lebar()) panelDok = b.dataset.id; mapping(); }));
  $app.querySelectorAll('[data-pilih]').forEach((b) => b.addEventListener('click', () => {
    const k = b.dataset.pilih;
    if (k === 'lantai') pilihSatu('Lantai', ['Lantai 2', 'Lantai 3'], PETA.lantai, (v) => { PETA.lantai = v; mapping(); });
    else if (k === 'kerja') pilihSatu('Pekerjaan', KERJA, PETA.kerja, (v) => { PETA.kerja = v; mapping(); });
    else pilihSatu(k === 'gedung' ? 'Gedung' : 'Bidang', [k === 'gedung' ? 'Gedung A' : 'Struktur'], k === 'gedung' ? 'Gedung A' : 'Struktur', () => {});
  }));
  document.getElementById('buka')?.addEventListener('click', () => detail(sel.id));
  if (lebar() && panelDok && semua.some((d) => d.id === panelDok)) detail(panelDok); else if (panelDok) tutupPanel(); // desktop: detail muncul hanya setelah titik diklik
  document.getElementById('akun').addEventListener('click', () => { location.hash = '#/akun'; });
}

// ---------- Rekap ----------
const BLN_ID = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const R = { gedung: 'Semua gedung', status: 'Semua', tampil: 10, isi: 'Rekap per bidang', sertakan: 'Daftar dokumen' };
const umurHari = (d) => { const [t, b, th] = (d.tanggal || '').split(' '); const k = BLN_ID.indexOf(b); if (k < 0) return 0; return Math.max(0, Math.floor((Date.now() - new Date(Number(th), k, Number(t)).getTime()) / 864e5)); };
async function rekap() {
  const s = sesi(); const semuaData = await api.daftarDokumen();
  const semua = R.gedung === 'Semua gedung' ? semuaData : semuaData.filter((d) => d.gedung === R.gedung);
  const hit = (f) => semua.filter(f).length;
  const tunggu = {}; semua.forEach((d) => { if (d.giliran) { const t = (tunggu[d.giliran] ||= { n: 0, tua: 0 }); t.n++; t.tua = Math.max(t.tua, umurHari(d)); } });
  const urutPeran = ['Inspektor MK', 'QE MK', 'TA MK', 'PPK', 'QC PJ'];
  const baris = [...urutPeran.filter((p) => tunggu[p]), ...Object.keys(tunggu).filter((p) => !urutPeran.includes(p))];
  const dokPer = {}; semua.forEach((d) => { (dokPer[d.bidang] ||= []).push(d); });
  const hari = Array.from({ length: 14 }, (_, k) => { const t = new Date(); t.setHours(0, 0, 0, 0); t.setDate(t.getDate() - (13 - k)); return t; });
  const perHari = hari.map((t) => semua.filter((d) => d.selesai && new Date(d.selesai).toDateString() === t.toDateString()).length);
  const maks = Math.max(1, ...perHari);
  const daftar = semua.filter((d) => R.status === 'Semua' || statusTeks(d) === R.status);
  const tampil = R.tampil === 0 ? daftar : daftar.slice(0, R.tampil);
  const angka = (t, n, w) => `<div class="stat"><span style="color:${w}">${t}</span><b>${n}</b></div>`;
  $app.innerHTML = `<main class="layar kerja rekap">
    <div class="kepala"><div><div class="kecil">${esc(s.proyek)} - SEMUA BIDANG</div><h1 class="judul">Rekap</h1></div>
      <button class="avatar" id="akun" aria-label="Akun ${esc(s.nama)}">${esc(s.nama.slice(0, 2).toUpperCase())}</button></div>
    <div class="tiga dua"><button class="cari" data-pilih="gedung"><span class="kecil">Gedung</span><b>${esc(R.gedung)} ›</b></button><button class="cari" data-pilih="periode"><span class="kecil">Periode</span><b>Desember 2026 ›</b></button><button class="utama unduh" id="unduh">Unduh Excel</button></div>
    <div class="statgrid">${angka('Diterima', hit((d) => d.status === 'diterima'), 'var(--hijau)')}${angka('Berjalan', hit((d) => ['draf', 'pengesahan', 'menunggu_kirim'].includes(d.status)), 'var(--oranye)')}${angka('Perlu diperbaiki', hit((d) => d.status === 'diperbaiki'), 'var(--merah)')}${angka('Menunggu MK', hit((d) => d.status === 'menunggu_diperiksa'), 'var(--biru-teks)')}</div>
    <section class="kartu-isi"><div class="label2">MENUNGGU SIAPA</div>
      ${baris.length ? baris.map((p, k) => `<div class="baris-rekap"><b>${esc(p)}</b><span class="${k === 0 && tunggu[p].tua >= 3 ? 'merah' : ''}">${tunggu[p].n} dokumen  -  terlama ${tunggu[p].tua} hari</span></div>`).join('') : '<p class="kecil">Tidak ada dokumen yang menunggu.</p>'}</section>
    <section class="kartu-isi"><div class="label2">KEMAJUAN PER BIDANG</div>
      ${Object.entries(dokPer).map(([b, ds]) => { const t = ds.reduce((n, d) => n + d.total, 0), v = ds.reduce((n, d) => n + d.dinilai, 0); const pr = t ? Math.round((v / t) * 100) : 0;
        return `<div class="bidang"><div class="baris-rekap"><b>${esc(b)}</b><span>${pr}%  -  ${v} dari ${t}</span></div><div class="lajur"><i style="width:${pr}%"></i></div></div>`; }).join('')}</section>
    <section class="kartu-isi"><div class="label2">DITERIMA PER HARI, 14 HARI TERAKHIR</div>
      <div class="batang" role="img" aria-label="Diterima per hari, 14 hari terakhir. Hari ini: ${perHari[13]}">${perHari.map((n, k) => `<i class="${k === 13 ? 'kini' : ''}" style="height:${Math.max(8, Math.round((n / maks) * 80))}px" title="${n}"></i>`).join('')}</div>
      <div class="baris-rekap sumbu"><span>${hari[0].getDate()} ${BLN_ID[hari[0].getMonth()]}</span><b>Hari ini: ${perHari[13]}</b></div></section>
    <section class="daftar-dok"><div class="baris-rekap kepala-daftar"><div class="label2" style="margin:0">DAFTAR DOKUMEN</div><button class="teks-biru" data-pilih="status">Status: ${esc(R.status)}</button></div>
      ${tampil.map((d) => `<button class="kartu" data-id="${esc(d.id)}"><span class="mini" aria-hidden="true"></span><span class="isi">
        <span class="baris1"><span class="lokasi">${esc(d.lokasi)}</span>${pil(d, adalahMK())}</span>
        <div class="sub">${esc(d.elemen)} · ${esc(d.pekerjaan)}</div><div class="kecil">${esc(d.gedung)} · ${esc(d.bidang)} · ${esc(d.tanggal.split(' ').slice(0, 2).join(' '))}</div>
        <div class="progres"><span class="bar"><i style="width:${(d.dinilai / d.total) * 100}%"></i></span>${d.dinilai}/${d.total}</div></span></button>`).join('') || '<p class="kosong">Tidak ada dokumen dengan status ini.</p>'}
      <div class="tampilkan">Tampilkan ${[10, 20, 50, 0].map((n) => `<button data-tampil="${n}" aria-pressed="${R.tampil === n}">${n || 'Semua'}</button>`).join('<span aria-hidden="true">-</span>')}</div></section>
  </main>${dock('rekap')}`;
  pasangDock();
  document.getElementById('akun').addEventListener('click', () => { location.hash = '#/akun'; });
  $app.querySelectorAll('[data-pilih]').forEach((b) => b.addEventListener('click', () => {
    const k = b.dataset.pilih;
    if (k === 'gedung') pilihSatu('Gedung', ['Semua gedung', ...new Set(semuaData.map((d) => d.gedung))], R.gedung, (v) => { R.gedung = v; rekap(); });
    else if (k === 'periode') pilihSatu('Periode', ['Desember 2026'], 'Desember 2026', () => {});
    else pilihSatu('Status', ['Semua', ...new Set(semua.map(statusTeks))], R.status, (v) => { R.status = v; R.tampil = 10; rekap(); });
  }));
  $app.querySelectorAll('[data-tampil]').forEach((b) => b.addEventListener('click', () => { R.tampil = Number(b.dataset.tampil); rekap(); }));
  $app.querySelectorAll('.kartu').forEach((b) => b.addEventListener('click', () => detail(b.dataset.id)));
  document.getElementById('unduh').addEventListener('click', () => unduhExcel(semuaData, dokPer, tunggu));
}
// Berkas .xlsx asli dibuat di perangkat dengan SheetJS (lib/xlsx.full.min.js), tanpa server.
function unduhExcel(semuaData, dokPer, tunggu) {
  const baris = [['Isi', 'Rekap per bidang', 'Daftar dokumen'], ['Gedung', 'Semua gedung', ...new Set(semuaData.map((d) => d.gedung))], ['Sertakan', 'Daftar dokumen', 'Ringkasan saja']];
  const pilih = [['isi', 'Isi'], ['gedung', 'Gedung'], ['periode', 'Periode'], ['sertakan', 'Sertakan']];
  const l = lembar(`<h2 class="judul2 tengah">Unduh Excel</h2>
    ${pilih.map(([k, n]) => `<button class="abu baris-pilih" data-k="${k}"><span>${n}</span><span>${esc(k === 'periode' ? 'Desember 2026' : k === 'gedung' ? R.gedung : R[k])} ›</span></button>`).join('')}
    <p class="kecil tengah">Berkas dibuat di perangkat ini</p>
    <div class="tombol"><button class="sekunder" data-reset>Atur ulang</button><button class="utama" data-ok>Selesai</button></div>`, { judul: 'Unduh Excel' });
  l.el.querySelector('[data-reset]').addEventListener('click', () => { R.isi = 'Rekap per bidang'; R.sertakan = 'Daftar dokumen'; R.gedung = 'Semua gedung'; l.tutup(true); unduhExcel(semuaData, dokPer, tunggu); });
  l.el.querySelectorAll('[data-k]').forEach((b) => b.addEventListener('click', () => {
    const k = b.dataset.k; const opsi = { isi: baris[0].slice(1), gedung: baris[1].slice(1), periode: ['Desember 2026'], sertakan: baris[2].slice(1) }[k];
    pilihSatu(pilih.find((x) => x[0] === k)[1], opsi, k === 'periode' ? 'Desember 2026' : k === 'gedung' ? R.gedung : R[k], (v) => { if (k !== 'periode') R[k] = v; unduhExcel(semuaData, dokPer, tunggu); });
  }));
  l.el.querySelector('[data-ok]').addEventListener('click', async () => {
    const data = R.gedung === 'Semua gedung' ? semuaData : semuaData.filter((d) => d.gedung === R.gedung);
    try {
      if (!window.XLSX) await new Promise((res, rej) => { const e = document.createElement('script'); e.src = 'lib/xlsx.full.min.js'; e.onload = () => (window.XLSX ? res() : rej(new Error('xlsx'))); e.onerror = () => rej(new Error('xlsx')); document.head.appendChild(e); });
      const X = window.XLSX; const wb = X.utils.book_new();
      if (R.isi === 'Rekap per bidang') {
        const per = {}; data.forEach((d) => { (per[d.bidang] ||= []).push(d); });
        const rows = [['Bidang', 'Item dinilai', 'Total item', 'Persen']];
        Object.entries(per).forEach(([b, ds]) => { const t = ds.reduce((n, d) => n + d.total, 0), v = ds.reduce((n, d) => n + d.dinilai, 0); rows.push([b, v, t, t ? v / t : 0]); });
        const ws = X.utils.aoa_to_sheet(rows); ws['!cols'] = [{ wch: 18 }, { wch: 13 }, { wch: 11 }, { wch: 9 }]; for (let r = 2; r <= rows.length; r++) if (ws['D' + r]) ws['D' + r].z = '0%';
        X.utils.book_append_sheet(wb, ws, 'Rekap per bidang');
      }
      if (R.isi === 'Daftar dokumen' || R.sertakan === 'Daftar dokumen') {
        const rows = [['Nomor', 'Lokasi', 'Elemen', 'Pekerjaan', 'Gedung', 'Bidang', 'Tanggal', 'Status', 'Dinilai', 'Total'], ...data.map((d) => [d.nomor, d.lokasi, d.elemen, d.pekerjaan, d.gedung, d.bidang, d.tanggal, statusTeks(d), d.dinilai, d.total])];
        const ws = X.utils.aoa_to_sheet(rows); ws['!cols'] = [12, 22, 14, 16, 12, 12, 13, 16, 9, 8].map((wch) => ({ wch }));
        X.utils.book_append_sheet(wb, ws, 'Daftar dokumen');
      }
      const nama = 'rekap-desember-2026.xlsx';
      const url = URL.createObjectURL(new Blob([X.write(wb, { type: 'array', bookType: 'xlsx' })], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }));
      const a = document.createElement('a'); a.href = url; a.download = nama; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
      l.tutup(); toast(`${nama} siap diunduh`);
    } catch { toast('Excel gagal dibuat, coba lagi'); }
  });
}

// ---------- Pilih proyek (Super Admin), bingkai 11816 ----------
let cariProyek = '';
async function proyekLayar() {
  const daftar = await api.proyek(); const q = cariProyek.trim().toLowerCase();
  const lihat = daftar.filter((p) => !q || p.nama.toLowerCase().includes(q));
  $app.innerHTML = `<main class="layar proyek">
    <div class="atas-proyek"><div><div class="kecil kap">MODE SUPER ADMIN</div><h1 class="judul">Pilih proyek</h1></div><button class="keluar-pil" id="keluar">Keluar</button></div>
    <label class="cari-proyek"><input id="cari-p" type="search" placeholder="Cari nama proyek" value="${esc(cariProyek)}" autocomplete="off" aria-label="Cari nama proyek"></label>
    <div class="daftar-proyek">${lihat.map((p) => `<button class="kartu-proyek ${p.aktif ? '' : 'nonaktif'}" data-p="${esc(p.id)}" aria-disabled="${!p.aktif}">
      <span class="logo-p ${p.warna}">${esc(p.singkat)}</span><span class="isi-p"><b>${esc(p.nama)}</b><span>${p.aktif ? `${p.dokumen} dokumen  -  ${p.admin} admin` : 'Selesai  -  diarsipkan'}</span></span>
      <span class="status-p ${p.aktif ? 'aktif' : ''}">${p.aktif ? 'Aktif' : 'Nonaktif'}</span></button>`).join('') || '<p class="kosong">Tidak ada proyek dengan nama itu.</p>'}</div>
  </main>`;
  document.getElementById('keluar').addEventListener('click', () => { api.keluar(); location.hash = '#/masuk'; });
  const cp = document.getElementById('cari-p');
  cp.addEventListener('input', () => { cariProyek = cp.value; const pos = cp.selectionStart; proyekLayar().then(() => { const c = document.getElementById('cari-p'); c.focus(); c.setSelectionRange(pos, pos); }); });
  $app.querySelectorAll('.kartu-proyek').forEach((b) => b.addEventListener('click', async () => {
    const p = daftar.find((x) => x.id === b.dataset.p);
    if (!p.aktif) { toast('Proyek sudah selesai dan diarsipkan'); return; }
    await api.pilihProyek(p.id); location.hash = '#/utama';
  }));
}

// ---------- Kelola (Admin), bingkai 3595 dan sheet 7971, 3790, 3843 ----------
const BARIS_KELOLA = (judul, sub, aksi, warna) => `<button class="baris-kelola" data-k="${aksi}"><span class="tk"><b>${judul}</b><span class="${warna || ''}">${sub}</span></span><span class="panah">${PANAH}</span></button>`;
async function kelolaLayar() {
  const s = sesi(); const gd = await api.lokasi(); const doks = await api.daftarDokumen();
  const lantaiN = gd.reduce((n, g) => n + g.lantai.length, 0); const denahN = gd.reduce((n, g) => n + g.lantai.filter((l) => l.d).length, 0); const tanpa = lantaiN - denahN;
  const akunTtd = ['u_rina', 'u_andi', 'u_som', 'u_qe', 'u_ta', 'u_ppk'].filter((id) => !localStorage.getItem(`ceklap.ttd.${id}`) || !localStorage.getItem(`ceklap.paraf.${id}`)).length;
  const tindakan = [tanpa ? [`${tanpa} lantai belum punya denah`, 'Unggah', 'denah', 'oranye'] : null, akunTtd ? [`${akunTtd} akun belum atur TTD`, 'Lihat', 'pengguna', 'oranye'] : null].filter(Boolean);
  const grup = (judul, baris) => `<section class="kartu-isi grup-kelola"><div class="label2">${judul}</div>${baris.join('')}</section>`;
  $app.innerHTML = `<main class="layar kerja kelola">
    <div class="kepala"><div><div class="kecil">${esc(s.proyek)} - ADMIN</div><h1 class="judul">Kelola</h1></div>
      <button class="avatar gelap" id="akun" aria-label="Akun ${esc(s.nama)}">${esc(s.nama.slice(0, 2).toUpperCase())}</button></div>
    <aside id="panel-detail" class="panel-detail" aria-label="Pengaturan"></aside>
    ${tindakan.length ? `<section class="kartu-isi grup-kelola"><div class="label2">PERLU TINDAKAN</div>${tindakan.map(([t, a, k, w]) => `<div class="baris-tindak"><b class="${w}">${t}</b><button class="teks-biru" data-k="${k}">${a}</button></div>`).join('')}</section>` : ''}
    ${grup('LOKASI', [BARIS_KELOLA('Gedung dan lantai', `${gd.length} gedung, ${lantaiN} lantai`, 'gedung'), BARIS_KELOLA('Denah', `${denahN} denah${tanpa ? `, ${tanpa} lantai belum ada` : ''}`, 'denah', tanpa ? 'oranye' : ''), BARIS_KELOLA('Bidang dan paket kerja', '5 bidang, 3 paket', 'bidang')])}
    ${grup('CEKLIS', [BARIS_KELOLA('Template ceklis', '14 template, 38 item wajib foto', 'template'), BARIS_KELOLA('Daftar isian', 'Supplier beton, merek, satuan', 'isian'), BARIS_KELOLA('Impor elemen', 'Kode elemen per lantai dari Excel', 'impor')])}
    ${grup('ORANG', [BARIS_KELOLA('Pengguna dan peran', `6 akun${akunTtd ? `, ${akunTtd} belum atur TTD` : ''}`, 'pengguna', akunTtd ? 'oranye' : ''), BARIS_KELOLA('Peran dan izin', '6 peran, alur pengesahan', 'peran'), BARIS_KELOLA('Ganti Inspektor', 'Dokumen yang Inspektornya berhalangan', 'ganti')])}
    ${grup('DATA', [BARIS_KELOLA('Arsip dokumen', `${doks.filter((d) => d.status === 'diterima').length} dokumen diterima`, 'arsip'), BARIS_KELOLA('Dokumen dihapus', '3 dokumen, bisa dipulihkan', 'hapus'), BARIS_KELOLA('Unduh PDF massal', 'Per gedung atau pekerjaan', 'pdf'), BARIS_KELOLA('Riwayat perubahan', 'Siapa mengubah apa dan kapan', 'riwayat'), BARIS_KELOLA('Pengaturan proyek', 'Logo, penomoran, zona waktu', 'proyek')])}
  </main>${dock('utama')}`;
  pasangDock();
  document.getElementById('akun').addEventListener('click', () => { location.hash = '#/akun'; });
  $app.querySelectorAll('[data-k]').forEach((b) => b.addEventListener('click', () => {
    const k = b.dataset.k;
    bukaKelola(k);
  }));
  if (lebar() && kPanel) bukaKelola(K_AKTIF);
}
let kPanel = false;
let K_AKTIF = 'gedung';
const tutupKelola = () => { kPanel = false; $app.querySelector('.ada-panel')?.classList.remove('ada-panel'); const p = document.getElementById('panel-detail'); if (p) p.innerHTML = ''; $app.querySelectorAll('.baris-kelola.aktif').forEach((b) => b.classList.remove('aktif')); };
addEventListener('keydown', (e) => { if (e.key === 'Escape' && !document.querySelector('.latar') && kPanel) tutupKelola(); });
const sasaran = (html, judul) => { if (lebar()) { kPanel = true; $app.querySelector('main')?.classList.add('ada-panel'); const el = document.getElementById('panel-detail'); el.innerHTML = `<button class="tutup-panel" data-tp aria-label="Tutup panel">&times;</button>${html}`; el.querySelector('[data-tp]').addEventListener('click', tutupKelola); return { el, tutup() {} }; } return lembar(html, { judul }); };
function bukaKelola(k) {
  if (k === 'gedung' || k === 'denah') K_AKTIF = 'gedung'; else if (['pengguna', 'template', 'peran', 'proyek'].includes(k)) K_AKTIF = k; else { toast('Bagian ini belum ada di versi percobaan'); return; }
  $app.querySelectorAll('.baris-kelola').forEach((b) => b.classList.toggle('aktif', lebar() && b.dataset.k === K_AKTIF));
  if (K_AKTIF === 'gedung') gedungSheet(); else if (K_AKTIF === 'pengguna') penggunaView(); else if (K_AKTIF === 'peran') peranView(); else if (K_AKTIF === 'proyek') proyekView(); else templatView();
}
// shortcut: izin dan alur tersimpan di perangkat ini dan BELUM dipakai aplikasi (alur tanda tangan masih LANGKAH tetap); pasang ke GAS saat server hidup.
const simpanL = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const bacaL = (k, awal) => { try { return JSON.parse(localStorage.getItem(k)) || awal; } catch { return awal; } };
const IZIN = ['Membuat dokumen', 'Mengisi ceklis', 'Mengirim ke MK', 'Memeriksa item', 'Menandatangani', 'Memperbaiki dokumen', 'Memberi izin cor', 'Menambah foto cor', 'Menyelesaikan pengesahan', 'Mengunduh PDF', 'Membatalkan dokumen', 'Melihat semua dokumen'];
const izinAwal = (p) => Object.fromEntries(IZIN.map((i) => [i, p === 'QC PJ' ? ['Membuat dokumen', 'Mengisi ceklis', 'Mengirim ke MK', 'Menandatangani', 'Memperbaiki dokumen', 'Menambah foto cor', 'Mengunduh PDF', 'Melihat semua dokumen'].includes(i) : ['Memeriksa item', 'Menandatangani', 'Mengunduh PDF', 'Melihat semua dokumen'].includes(i)]));
let SEG_PERAN = 'peran'; let PERAN_PILIH = 'QC PJ';
const segPeran = () => `<div class="seg besar" role="group" aria-label="Bagian"><button data-sp="peran" aria-pressed="${SEG_PERAN === 'peran'}">Peran dan izin</button><button data-sp="alur" aria-pressed="${SEG_PERAN === 'alur'}">Alur pengesahan</button></div>`;
async function peranView() { // bingkai 12035 dan 12126
  const pg = await api.daftarPengguna();
  const l = sasaran(SEG_PERAN === 'peran' ? peranHtml(pg) : alurHtml(pg), 'Peran dan izin');
  l.el.querySelectorAll('[data-sp]').forEach((b) => b.addEventListener('click', () => { SEG_PERAN = b.dataset.sp; peranView(); }));
  if (SEG_PERAN === 'peran') peranPasang(l.el, pg); else alurPasang(l.el, pg);
}
function peranHtml(pg) {
  const semua = bacaL('ceklap.izin', {}); const ini = semua[PERAN_PILIH] || izinAwal(PERAN_PILIH); const n = pg.filter((u) => u.peran === PERAN_PILIH).length;
  return `<h2 class="judul2">Peran dan izin</h2>${segPeran()}
    <button class="abu baris-pilih" data-pp><span>Ubah peran</span><span><b>${esc(PERAN_PILIH)}</b> ›</span></button><div class="label2">YANG BOLEH DILAKUKAN</div>
    ${IZIN.map((i) => `<div class="abu baris-pilih"><span class="t">${i}</span><button class="saklar" role="switch" data-iz="${esc(i)}" aria-checked="${!!ini[i]}" aria-label="${i}"><i></i></button></div>`).join('')}
    <div class="peringatan biru"><span>Peran ini dipakai ${n} pengguna. Mengubah izin langsung berlaku untuk mereka.</span></div>
    <div class="tombol gd-bawah"><button class="sekunder" data-batal>Batal</button><button class="utama" data-simpan>Simpan</button></div>`;
}
function peranPasang(el, pg) {
  const semua = bacaL('ceklap.izin', {}); const ini = { ...(semua[PERAN_PILIH] || izinAwal(PERAN_PILIH)) };
  el.querySelector('[data-pp]').addEventListener('click', () => pilihSatu('Ubah peran', PERAN_LIST, PERAN_PILIH, (v) => { PERAN_PILIH = v; peranView(); }));
  el.querySelectorAll('[data-iz]').forEach((b) => b.addEventListener('click', () => { ini[b.dataset.iz] = !ini[b.dataset.iz]; b.setAttribute('aria-checked', ini[b.dataset.iz]); }));
  el.querySelector('[data-batal]').addEventListener('click', () => peranView());
  el.querySelector('[data-simpan]').addEventListener('click', () => { semua[PERAN_PILIH] = ini; simpanL('ceklap.izin', semua); toast(`Izin ${PERAN_PILIH} disimpan`); });
}
const ALUR_AWAL = { Struktur: ['QC PJ', 'SOM', 'QE MK', 'TA MK', 'PPK'], Arsitektur: ['QC PJ', 'SOM', 'QE MK', 'PPK'], MEEP: ['QC PJ', 'SOM', 'QE MK', 'PPK'], Lansekap: ['QC PJ', 'SOM', 'PPK'], Infrastruktur: ['QC PJ', 'SOM', 'QE MK', 'TA MK', 'PPK'] };
let ALUR_BIDANG = 'Struktur'; let ALUR_KERJA = null;
function alurHtml(pg) {
  const semua = bacaL('ceklap.alur', ALUR_AWAL); ALUR_KERJA = ALUR_KERJA && ALUR_KERJA.bidang === ALUR_BIDANG ? ALUR_KERJA : { bidang: ALUR_BIDANG, langkah: [...(semua[ALUR_BIDANG] || ALUR_AWAL[ALUR_BIDANG])] };
  const kosong = ALUR_KERJA.langkah.filter((p) => !pg.some((u) => u.peran === p && u.aktif));
  const L = ALUR_KERJA.langkah;
  return `<h2 class="judul2">Alur pengesahan</h2>${segPeran()}
    <button class="abu baris-pilih" data-pb><span>Bidang</span><span><b>${esc(ALUR_BIDANG)}</b> ›</span></button><div class="label2">URUTAN TANDA TANGAN</div>
    ${L.map((p, i) => `<div class="abu baris-pilih"><span class="t"><span class="no-lg">${i + 1}</span> ${esc(p)}</span><span class="ikon-grup"><button data-g="${i}" data-a="-1" aria-label="Naik" ${i === 0 ? 'disabled' : ''}>↑</button><button data-g="${i}" data-a="1" aria-label="Turun" ${i === L.length - 1 ? 'disabled' : ''}>↓</button><button data-g="${i}" data-a="x" class="hapus" aria-label="Hapus langkah ${esc(p)}">×</button></span></div>`).join('')}
    <button class="sekunder penuh" data-tl>Tambah langkah</button>
    ${kosong.length ? `<div class="peringatan"><span>${kosong.join(', ')} belum punya pengguna aktif. Tambahkan pengguna sebelum alur ini dipakai.</span></div>` : ''}
    <div class="tombol gd-bawah"><button class="sekunder" data-batal>Batal</button><button class="utama" data-simpan ${kosong.length ? 'aria-disabled="true"' : ''}>Simpan</button></div>
    ${kosong.length ? '<p class="kecil">Simpan ditolak sampai setiap langkah punya peran yang boleh menandatangani dan punya pengguna aktif.</p>' : ''}`;
}
function alurPasang(el, pg) {
  const L = ALUR_KERJA.langkah;
  el.querySelector('[data-pb]').addEventListener('click', () => pilihSatu('Bidang', BIDANG_LIST, ALUR_BIDANG, (v) => { ALUR_BIDANG = v; peranView(); }));
  el.querySelectorAll('[data-g]').forEach((b) => b.addEventListener('click', () => { const i = Number(b.dataset.g); if (b.dataset.a === 'x') L.splice(i, 1); else { const j = i + Number(b.dataset.a); [L[i], L[j]] = [L[j], L[i]]; } peranView(); }));
  el.querySelector('[data-tl]').addEventListener('click', () => pilihSatu('Tambah langkah', PERAN_LIST.filter((p) => !L.includes(p)), '', (v) => { L.push(v); peranView(); }));
  el.querySelector('[data-batal]').addEventListener('click', () => { ALUR_KERJA = null; peranView(); });
  el.querySelector('[data-simpan]').addEventListener('click', () => {
    if (!L.length) { toast('Alur butuh minimal satu langkah'); return; }
    const kosong = L.filter((p) => !pg.some((u) => u.peran === p && u.aktif)); if (kosong.length) { toast(`${kosong[0]} belum punya pengguna aktif`); return; }
    const semua = bacaL('ceklap.alur', ALUR_AWAL); semua[ALUR_BIDANG] = [...L]; simpanL('ceklap.alur', semua); toast('Alur disimpan (belum dipakai di tanda tangan)');
  });
}
function proyekView() { // bingkai 12224
  const p = bacaL('ceklap.proyek', { awalan: 'MA-PK', zona: 'WITA (UTC+8)' });
  const logo = (k, nama, huruf, warna) => { const g = localStorage.getItem(`ceklap.logo.${k}`); return `<div class="kartu-logo"><span class="logo-p ${warna}">${g ? `<img src="${g}" alt="Logo ${nama}">` : huruf}</span><b>${nama}</b><button class="sekunder" data-logo="${k}">Ganti logo</button></div>`; };
  const l = sasaran(`<h2 class="judul2">Pengaturan proyek</h2>
    <div class="abu baris-pilih"><span class="t">Nama proyek<br><small>Diatur super admin</small></span><b>Gedung Kantor A</b></div>
    <div class="label2">LOGO KOP DAN CAP FOTO</div><p class="kecil">Tiga logo ini dipakai di kop setiap PDF dan di pojok setiap foto bersama tanggal dan jam. Gambar PNG atau JPG, maksimal 1 MB.</p>
    <div class="tiga-logo">${logo('pj', 'Penyedia Jasa', 'PJ', 'biru')}${logo('mk', 'Manajemen Konstruksi', 'MK', 'oranye')}${logo('ow', 'Owner', 'OW', '')}</div><input type="file" id="f-logo" accept="image/png,image/jpeg" hidden>
    <label class="abu kolom-nama"><span>Awalan nomor dokumen<br><small>Contoh hasil: <span id="cth">${esc(p.awalan)}-0001</span></small></span><input id="pr-awalan" value="${esc(p.awalan)}" maxlength="12" autocomplete="off"></label>
    <div class="abu baris-pilih"><span class="t">Nama berkas PDF<br><small>MA-PK-0012_v1_K12_GdA-Lt3.pdf</small></span><b>Atur ›</b></div>
    <div class="abu baris-pilih"><span class="t">Nama berkas foto<br><small>MA-PK-0012_K12_01.jpg</small></span><b>Atur ›</b></div>
    <button class="abu baris-pilih" data-zona><span>Zona waktu</span><span><b>${esc(p.zona)}</b> ›</span></button>
    <div class="tombol gd-bawah"><button class="sekunder" data-batal>Batal</button><button class="utama" data-simpan>Simpan</button></div>`, 'Pengaturan proyek');
  const aw = l.el.querySelector('#pr-awalan'); aw.addEventListener('input', () => { l.el.querySelector('#cth').textContent = `${aw.value}-0001`; });
  let logoId = '';
  const f = l.el.querySelector('#f-logo');
  l.el.querySelectorAll('[data-logo]').forEach((b) => b.addEventListener('click', () => { logoId = b.dataset.logo; f.click(); }));
  f.addEventListener('change', () => { const a = f.files[0]; if (!a) return; if (a.size > 1048576) { toast('Logo lebih dari 1 MB'); return; } const r = new FileReader(); r.onload = () => { localStorage.setItem(`ceklap.logo.${logoId}`, r.result); proyekView(); }; r.readAsDataURL(a); });
  l.el.querySelector('[data-zona]').addEventListener('click', () => pilihSatu('Zona waktu', ['WIB (UTC+7)', 'WITA (UTC+8)', 'WIT (UTC+9)'], p.zona, (v) => { p.zona = v; p.awalan = aw.value; simpanL('ceklap.proyek', p); proyekView(); }));
  l.el.querySelector('[data-batal]').addEventListener('click', () => proyekView());
  l.el.querySelector('[data-simpan]').addEventListener('click', () => { const a = aw.value.trim().toUpperCase(); if (!a) { toast('Awalan belum diisi'); return; } p.awalan = a; simpanL('ceklap.proyek', p); toast('Pengaturan disimpan'); });
}
const PERAN_LIST = ['QC PJ', 'SOM', 'Inspektor MK', 'QE MK', 'TA MK', 'PPK']; const BIDANG_LIST = ['Struktur', 'Arsitektur', 'MEEP', 'Lansekap', 'Infrastruktur'];
let cariPgn = '';
async function penggunaView() { // bingkai 7582
  const daftar = (await api.daftarPengguna()).filter((u) => !cariPgn.trim() || `${u.nama} ${u.peran}`.toLowerCase().includes(cariPgn.trim().toLowerCase()));
  const l = sasaran(`<h2 class="judul2">Pengguna dan peran</h2>
    <label class="cari-proyek"><input id="p-cari" type="search" placeholder="Cari nama atau peran" value="${esc(cariPgn)}" aria-label="Cari nama atau peran" autocomplete="off"></label>
    <div class="daftar-pgn">${daftar.map((u) => `<div class="baris-pgn ${u.aktif ? '' : 'nonaktif'}"><span class="logo-p ${u.ttd ? 'biru' : 'oranye'}">${esc(u.nama.slice(0, 2).toUpperCase())}</span><span class="isi-p"><b>${esc(u.nama)}</b><span>${esc(u.peran)}${u.bidang.length ? '  -  ' + esc(u.bidang.join(', ')) : '  -  Semua bidang'}${u.aktif ? '' : '  -  nonaktif'}</span></span>${u.ttd ? '' : '<span class="oranye-t">TTD belum diatur</span>'}<button class="teks-biru" data-u="${esc(u.id)}" aria-label="Ubah ${esc(u.nama)}">Ubah</button></div>`).join('') || '<p class="kosong">Tidak ada pengguna.</p>'}</div>
    <div class="tombol gd-bawah"><button class="utama" data-baru>Tambah pengguna</button></div>`, 'Pengguna dan peran');
  const c = l.el.querySelector('#p-cari'); c.addEventListener('input', () => { cariPgn = c.value; const p = c.selectionStart; penggunaView().then(() => { const n = document.getElementById('p-cari'); n.focus(); n.setSelectionRange(p, p); }); });
  l.el.querySelectorAll('[data-u]').forEach((b) => b.addEventListener('click', () => ubahPenggunaSheet(daftar.find((u) => u.id === b.dataset.u))));
  l.el.querySelector('[data-baru]').addEventListener('click', () => ubahPenggunaSheet(null));
}
function ubahPenggunaSheet(u) { // bingkai 8184
  const m = { nama: u?.nama || '', peran: u?.peran || 'QC PJ', bidang: [...(u?.bidang || [])], aktif: u ? u.aktif : true };
  const l = lembar(`<h2 class="judul2 tengah">${u ? 'Ubah pengguna' : 'Tambah pengguna'}</h2>
    <label class="abu kolom-nama"><span>Nama</span><input id="u-nama" value="${esc(m.nama)}" maxlength="40" autocomplete="off"></label>
    <button class="abu baris-pilih" data-peran><span>Peran</span><span id="u-peran">${esc(m.peran)} ›</span></button>
    <div class="label2">BIDANG YANG DIKERJAKAN</div>
    <div class="grup-cek">${BIDANG_LIST.map((b) => `<label class="cek"><span>${b}</span><input type="checkbox" data-b="${b}" ${m.bidang.includes(b) ? 'checked' : ''}></label>`).join('')}</div>
    <div class="abu baris-pilih"><span class="t">Akun aktif</span><button class="saklar" role="switch" data-aktif aria-checked="${m.aktif}" aria-label="Akun aktif"><i></i></button></div>
    ${u ? `<div class="abu baris-pilih"><span class="t">Tanda tangan dan paraf<br><small>${u.ttd ? 'Sudah diatur' : 'Belum diatur'}</small></span></div>
    <div class="abu baris-pilih"><span class="t">Kode akses<br><small>Tidak bisa dilihat lagi</small></span><button class="teks-biru" data-kode>Buat baru</button></div>` : '<p class="kecil tengah">Kode akses dibuat setelah disimpan dan tampil sekali.</p>'}
    <div class="tombol"><button class="sekunder" data-tutup>Batal</button><button class="utama" data-simpan>Simpan</button></div>`, { judul: 'Ubah pengguna' });
  l.el.querySelector('[data-peran]').addEventListener('click', () => pilihSatu('Peran', PERAN_LIST, m.peran, (v) => { m.peran = v; l.el.querySelector('#u-peran').textContent = `${v} ›`; }));
  l.el.querySelectorAll('[data-b]').forEach((c) => c.addEventListener('change', () => { m.bidang = [...l.el.querySelectorAll('[data-b]:checked')].map((x) => x.dataset.b); }));
  const sk = l.el.querySelector('[data-aktif]'); sk.addEventListener('click', () => { m.aktif = !m.aktif; sk.setAttribute('aria-checked', m.aktif); });
  l.el.querySelector('[data-kode]')?.addEventListener('click', () => {
    const k = lembar(`<h2 class="judul2 tengah">Buat kode akses baru?</h2><p class="isi-pop tengah" style="font-size:15px">Kode lama langsung tidak berlaku. Perangkat ${esc(u.nama)} yang sedang masuk tetap masuk sampai keluar.</p>
      <div class="tombol"><button class="sekunder" data-tutup>Batal</button><button class="utama" data-ya>Buat kode baru</button></div>`, { judul: 'Kode akses baru' });
    k.el.querySelector('[data-ya]').addEventListener('click', async () => { const r = await api.kodeBaru(u.id); k.tutup(true); l.tutup(true); kodeSheet(r.kode); });
  });
  l.el.querySelector('[data-simpan]').addEventListener('click', async () => {
    const r = await api.simpanPengguna(u?.id || '', { nama: l.el.querySelector('#u-nama').value, peran: m.peran, bidang: m.bidang, aktif: m.aktif });
    if (!r.ok) { toast(r.pesan); return; }
    l.tutup(true); penggunaView(); if (r.kode) kodeSheet(r.kode); else toast('Pengguna disimpan');
  });
}
function kodeSheet(kode) { // bingkai 12016
  const l = lembar(`<h2 class="judul2 tengah">Kode akses baru</h2><div class="kode-besar" id="kode-b">${esc(kode)}</div>
    <div class="peringatan"><b>Hanya tampil sekali</b><span>Salin dan berikan ke pengguna sekarang. Setelah ditutup, kode tidak bisa dilihat lagi.</span></div>
    <div class="tombol"><button class="sekunder" data-salin>Salin kode</button>${navigator.share ? '<button class="sekunder" data-bagi>Bagikan</button>' : ''}</div>
    <button class="utama penuh" data-tutup>Selesai</button>`, { judul: 'Kode akses baru' });
  l.el.querySelector('[data-salin]').addEventListener('click', async () => { try { await navigator.clipboard.writeText(kode); toast('Kode disalin'); } catch { toast('Gagal menyalin, catat kode secara manual'); } });
  l.el.querySelector('[data-bagi]')?.addEventListener('click', () => navigator.share({ text: `Kode akses CekLap: ${kode}` }).catch(() => {}));
}
let TPL = null;
async function templatView() { // bingkai 7734
  TPL = TPL || await api.templat();
  const l = sasaran(`<h2 class="judul2">Template ceklis</h2>
    <button class="abu baris-pilih" data-pek><span>Pekerjaan</span><span><b>Struktur: Kolom</b> ›</span></button>
    <p class="kecil">Versi ${TPL.versi}, berlaku sejak ${esc(TPL.sejak)}. Dokumen lama tetap memakai versinya.</p>
    <div class="label2">ISIAN TAMBAHAN DI KEPALA FORM</div>
    ${TPL.kepala.map((k, ki) => `<div class="abu baris-pilih"><button class="t kepala-nama" data-kn="${ki}">${esc(k.label)} ›</button><button class="saklar" role="switch" data-ka="${ki}" aria-checked="${k.aktif}" aria-label="Tampilkan ${esc(k.label)} di form"><i></i></button></div>`).join('') || '<p class="kecil">Tidak ada isian tambahan.</p>'}
    <button class="sekunder penuh" data-kt>Tambah isian kepala</button>
    <p class="kecil">No. Dokumen, Tanggal, Gedung, Lantai, Area dan Pekerjaan selalu ada. Isian tambahan (misalnya Supplier Beton) khusus form ini: matikan atau ganti namanya untuk form bidang lain.</p>
    ${TPL.grup.map((g, gi) => `<div class="label2">${esc(g.judul)}</div>${g.items.map((x, ii) => `<div class="abu baris-pilih"><span class="t">${esc(x.teks)}</span><button class="saklar" role="switch" data-t="${gi}.${ii}" aria-checked="${x.foto}" aria-label="Wajib foto: ${esc(x.teks)}"><i></i></button></div>`).join('')}`).join('')}
    <p class="kecil">Saklar hijau = item wajib foto.</p>
    <div class="tombol gd-bawah"><button class="sekunder" data-tambah>Tambah item</button><button class="utama" data-simpan>Simpan versi ${TPL.versi + 1}</button></div>`, 'Template ceklis');
  l.el.querySelector('[data-pek]').addEventListener('click', () => toast('Baru satu template contoh'));
  l.el.querySelectorAll('[data-ka]').forEach((b) => b.addEventListener('click', () => { const k = TPL.kepala[+b.dataset.ka]; k.aktif = !k.aktif; b.setAttribute('aria-checked', k.aktif); }));
  const kepalaSheet = (ki) => { const k = ki == null ? { label: '', aktif: true } : TPL.kepala[ki];
    const q = lembar(`<h2 class="judul2 tengah">${ki == null ? 'Tambah isian kepala' : 'Ubah isian kepala'}</h2><label class="abu kolom-nama"><span>Nama isian</span><input id="k-nama" maxlength="30" autocomplete="off" value="${esc(k.label)}"></label>
      <div class="tombol"><button class="sekunder" data-tutup>Batal</button><button class="utama" data-ok>Simpan</button></div>${ki == null ? '' : '<button class="sekunder penuh tarik" data-hapus>Hapus isian</button>'}`, { judul: 'Isian kepala' });
    q.el.querySelector('[data-ok]').addEventListener('click', () => { const v = q.el.querySelector('#k-nama').value.trim(); if (!v) { toast('Nama belum diisi'); return; } if (ki == null) TPL.kepala.push({ id: 'k' + Date.now().toString(36), label: v, aktif: true }); else k.label = v; q.tutup(true); templatView(); });
    q.el.querySelector('[data-hapus]')?.addEventListener('click', () => { TPL.kepala.splice(ki, 1); q.tutup(true); templatView(); }); };
  l.el.querySelectorAll('[data-kn]').forEach((b) => b.addEventListener('click', () => kepalaSheet(+b.dataset.kn)));
  l.el.querySelector('[data-kt]').addEventListener('click', () => kepalaSheet(null));
  l.el.querySelectorAll('[data-t]').forEach((b) => b.addEventListener('click', () => { const [g, i] = b.dataset.t.split('.').map(Number); TPL.grup[g].items[i].foto = !TPL.grup[g].items[i].foto; b.setAttribute('aria-checked', TPL.grup[g].items[i].foto); }));
  l.el.querySelector('[data-tambah]').addEventListener('click', () => {
    const k = lembar(`<h2 class="judul2 tengah">Tambah item ceklis</h2><label class="abu kolom-nama"><span>Teks</span><input id="i-teks" maxlength="80" autocomplete="off"></label>
      <div class="tombol"><button class="sekunder" data-tutup>Batal</button><button class="utama" data-ok>Tambah</button></div>`, { judul: 'Tambah item' });
    k.el.querySelector('[data-ok]').addEventListener('click', () => { const t = k.el.querySelector('#i-teks').value.trim(); if (!t) { toast('Teks belum diisi'); return; } TPL.grup[TPL.grup.length - 1].items.push({ teks: t, foto: false }); k.tutup(true); templatView(); });
  });
  l.el.querySelector('[data-simpan]').addEventListener('click', async () => { const r = await api.simpanTemplat(TPL); toast(`Versi ${r.versi} disimpan`); templatView(); });
}
async function gedungSheet() {
  const gd = await api.lokasi(); const lantaiN = gd.reduce((n, g) => n + g.lantai.length, 0);
  const kartu = (g) => { const d = g.lantai.filter((l) => l.d).length; return `<div class="gd-kartu"><button class="gd-kepala" data-g="${esc(g.nama)}"><span><b>${esc(g.nama)}</b><span>${g.lantai.length} lantai, ${d} denah${g.aktif ? '' : ' - nonaktif'}</span></span><span class="panah">${PANAH}</span></button>
    <div class="gd-chip">${g.lantai.map((l) => `<button class="${l.d ? '' : 'kosong-denah'}" data-g="${esc(g.nama)}" data-l="${esc(l.n)}" aria-label="${esc(g.nama)} ${esc(l.n)}${l.d ? '' : ', belum punya denah'}">${esc(l.n)}</button>`).join('')}</div></div>`; };
  const l = sasaran(`<div class="gd-atas"><h2 class="judul2">Gedung dan lantai</h2><button class="teks-biru" data-tutup>Tutup</button></div>
    <p class="kecil tengah">${gd.length} gedung, ${lantaiN} lantai. Lantai kuning belum punya denah.</p>
    <div class="gd-daftar">${gd.map(kartu).join('')}</div>
    <div class="tombol gd-bawah"><button class="sekunder" data-tl>Tambah lantai</button><button class="utama" data-tg>Tambah gedung</button></div>`, 'Gedung dan lantai');
  if (!lebar()) l.el.querySelector('.lembar').classList.add('tinggi');
  l.el.querySelectorAll('[data-g]').forEach((b) => b.addEventListener('click', () => {
    const g = gd.find((x) => x.nama === b.dataset.g);
    if (b.dataset.l) { const lt_ = g.lantai.find((x) => x.n === b.dataset.l); if (lt_.d) hapusDenahDialog(g, lt_); else toast(`${g.nama} ${lt_.n}: denah diunggah dari komputer`); }
    else ubahGedungSheet(g);
  }));
  l.el.querySelector('[data-tg]').addEventListener('click', () => ubahGedungSheet(null));
  l.el.querySelector('[data-tl]').addEventListener('click', () => pilihSatu('Tambah lantai di', gd.map((g) => g.nama), '', async (nm) => { const g = gd.find((x) => x.nama === nm); await api.simpanGedung(nm, { nama: nm, jumlah: g.lantai.length + 1 }); gedungSheet(); kelolaLayar(); }));
}
function ubahGedungSheet(g) {
  let jumlah = g ? g.lantai.length : 1; let aktif = g ? g.aktif : true; const denah = g ? g.lantai.filter((x) => x.d).length : 0;
  const l = lembar(`<h2 class="judul2 tengah">${g ? 'Ubah gedung' : 'Tambah gedung'}</h2>
    <label class="abu kolom-nama"><span>Nama</span><input id="g-nama" value="${esc(g?.nama || '')}" placeholder="Gedung D" maxlength="30" autocomplete="off"></label>
    <div class="abu"><span>Jumlah lantai</span><span class="stepper"><button data-k="-" aria-label="Kurangi lantai">-</button><b id="g-jml">${jumlah}</b><button data-k="+" aria-label="Tambah lantai">+</button></span></div>
    <div class="abu"><span>Denah</span><span>${denah} dari ${jumlah} ada</span></div>
    <button class="abu baris-pilih" data-aktif><span>Status</span><span id="g-aktif">${aktif ? 'Aktif' : 'Nonaktif'} ›</span></button>
    <p class="kecil tengah">Dokumen lama tidak berubah</p>
    <div class="tombol"><button class="sekunder" data-tutup>Batal</button><button class="utama" data-simpan>Simpan</button></div>`, { judul: 'Ubah gedung' });
  const jml = l.el.querySelector('#g-jml');
  l.el.querySelectorAll('.stepper button').forEach((b) => b.addEventListener('click', () => { jumlah = Math.max(1, Math.min(20, jumlah + (b.dataset.k === '+' ? 1 : -1))); jml.textContent = jumlah; }));
  l.el.querySelector('[data-aktif]').addEventListener('click', () => { aktif = !aktif; l.el.querySelector('#g-aktif').textContent = `${aktif ? 'Aktif' : 'Nonaktif'} ›`; });
  l.el.querySelector('[data-simpan]').addEventListener('click', async () => {
    const r = await api.simpanGedung(g?.nama || '', { nama: l.el.querySelector('#g-nama').value, jumlah, aktif });
    if (!r.ok) { toast(r.pesan); return; }
    l.tutup(true); toast('Gedung disimpan'); gedungSheet(); kelolaLayar();
  });
}
async function hapusDenahDialog(g, lant) {
  const doks = await api.daftarDokumen(); const n = doks.filter((d) => d.gedung === g.nama && lantai(d) === lant.n).length;
  const l = lembar(`<h2 class="judul2 tengah">Hapus denah ${esc(lant.n)}?</h2>
    ${barisAbu('Dokumen terkait', `${n} tanda`)}${barisAbu('Pengaruh', 'Tanda hilang')}${barisAbu('Setelah itu', 'Tak bisa dibatalkan')}
    <div class="tombol"><button class="sekunder" data-tutup>Batal</button><button class="utama bahaya" data-ya>Hapus denah</button></div>`, { judul: 'Hapus denah' });
  l.el.querySelector('[data-ya]').addEventListener('click', async () => { await api.hapusDenah(g.nama, lant.n); l.tutup(true); toast(`Denah ${lant.n} dihapus`); gedungSheet(); kelolaLayar(); });
}

// ---------- Router ----------
async function rute() {
  tutupLembar?.();
  const h = location.hash || '#/';
  if (!sesi()) { if (h !== '#/masuk') location.hash = '#/masuk'; else masuk(); return; }
  if (sesi().peran === 'Super Admin') { if (h !== '#/proyek') location.hash = '#/proyek'; else await proyekLayar(); return; }
  if (h === '#/proyek') { location.hash = '#/utama'; return; }
  const butuhTtd = sesi().peran !== 'Admin';
  if (h === '#/siapkan') { if (!butuhTtd || (gambarAda('ttd', sesi()) && gambarAda('paraf', sesi()))) location.hash = '#/utama'; else siapkanLayar(); return; }
  if (butuhTtd && (!gambarAda('ttd', sesi()) || !gambarAda('paraf', sesi()))) { location.hash = '#/siapkan'; return; }
  let m;
  if ((m = h.match(/^#\/dokumen\/(\w+)$/))) { await dokumenLayar(m[1], false); scrollTo(0, 0); return; }
  if ((m = h.match(/^#\/periksa\/(\w+)$/))) { await dokumenLayar(m[1], true); scrollTo(0, 0); return; }
  if (h === '#/utama') { if (adalahAdmin()) await kelolaLayar(); else await utama(); return; }
  if (h === '#/mapping') { await mapping(); return; }
  if (h === '#/rekap') { await rekap(); return; }
  if (h === '#/akun') { akunLayar(); return; }
  if (h === '#/tandai') { await tandai(); return; }
  if (h.startsWith('#/tandai/')) { await tandai(decodeURIComponent(h.slice(9))); return; }
  location.hash = '#/utama';
}
// Gerak masuk layar hanya saat pindah halaman (bukan tiap data dimuat ulang).
let waktuGeser;
const geser = () => { $app.classList.add('geser'); clearTimeout(waktuGeser); waktuGeser = setTimeout(() => $app.classList.remove('geser'), 450); };
addEventListener('hashchange', () => { PETA.penuh = false; document.documentElement.classList.remove('denah-kunci'); panelDok = null; kPanel = false; dockMini = false; geser(); rute(); });
geser();
async function sinkronLalu() {
  const r = await api.sinkron();
  if (r.terkirim) toast(`${r.terkirim} dokumen terkirim`);
  if (r.gagal) toast('Ada dokumen yang gagal terkirim, periksa lagi');
  if (sesi() && !tutupLembar) rute();
}
addEventListener('online', sinkronLalu);
addEventListener('offline', () => { if (sesi() && !tutupLembar) rute(); });
api.sinkron().then(rute);
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});

// Tanpa cubit-zoom seperti aplikasi asli (iOS mengabaikan meta viewport).
['gesturestart', 'gesturechange', 'gestureend'].forEach((n) => document.addEventListener(n, (e) => e.preventDefault()));

// Bilah judul melayang (pola Defect List): judul besar ikut gulir; setelah lewat, kapsul kecil memuat judul ringkas dan avatar.
{ const bar = document.createElement('div'); bar.className = 'bar-judul'; bar.setAttribute('aria-hidden', 'true');
  bar.innerHTML = '<span class="ht"></span><button class="avatar" tabindex="-1" aria-label="Akun"></button>'; document.body.appendChild(bar);
  bar.querySelector('button').addEventListener('click', () => { location.hash = '#/akun'; });
  const h = () => { const j = document.querySelector('.layar > .kepala .judul'); const av = document.querySelector('.layar > .kepala .avatar');
    const tampil = !!j && !!av && scrollY > 64; bar.classList.toggle('hs', tampil); bar.setAttribute('aria-hidden', String(!tampil)); bar.querySelector('button').tabIndex = tampil ? 0 : -1;
    if (j && av) { bar.querySelector('.ht').textContent = j.textContent; bar.querySelector('button').textContent = av.textContent; } };
  addEventListener('scroll', h, { passive: true }); new MutationObserver(h).observe(document.getElementById('app'), { childList: true }); }
