// Lapisan data tiruan (localStorage). Layar hanya memanggil `api.*`; nanti isinya diganti fetch ke GAS.
// shortcut: kode akses dicocokkan polos di klien, hanya untuk tiruan; versi GAS membandingkan hash HMAC di server.
const KEY = 'ceklap.db.v5';
const BLN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const p2 = (n) => String(n).padStart(2, '0');
export const sekarang = () => { const t = new Date(); return `${t.getDate()} ${BLN[t.getMonth()]} ${p2(t.getHours())}.${p2(t.getMinutes())}`; };
const delay = (v) => new Promise((r) => setTimeout(() => r(structuredClone(v)), 120));

// shortcut: perubahan Admin disimpan di perangkat ini dan kode akses polos; di GAS: simpan HMAC-hash saja, kode tampil sekali.
const P_KEY = 'ceklap.pgn';
const bacaP = () => { try { return JSON.parse(localStorage.getItem(P_KEY)) || {}; } catch { return {}; } };
const semuaPengguna = () => { const o = bacaP(); return [...PENGGUNA.map((u) => ({ ...u, ...(o[u.id] || {}) })), ...Object.values(o).filter((u) => u.baru)]; };
const HURUF = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const kodeAcak = () => { const b = crypto.getRandomValues(new Uint8Array(12)); const t = [...b].map((x) => HURUF[x % HURUF.length]).join(''); return `K7MQ-${t.slice(0, 4)}-${t.slice(4, 8)}-${t.slice(8)}`; };
const PIHAK = { 'QC PJ': 'penyedia_jasa', SOM: 'penyedia_jasa', PPK: 'owner' };
const TPL_KEY = 'ceklap.templat';
const TPL_AWAL = { versi: 4, sejak: '15 Des', kepala: [{ id: 'supplier', label: 'Supplier Beton', aktif: true }], grup: [
  { judul: "A  PERSIAPAN", items: [{ teks: "Izin kerja sudah terbit dan masih berlaku", foto: false }, { teks: "APD dan pengaman area kerja (pembatas, tepi lantai, akses) lengkap dan layak", foto: true }, { teks: "Jumlah dan keahlian tenaga kerja sesuai kebutuhan pekerjaan", foto: false }] },
  { judul: "B  PEMBESIAN", items: [{ teks: "Mutu dan jenis baja tulangan sesuai gambar kerja", foto: false }, { teks: "Diameter tulangan sesuai gambar kerja", foto: true }, { teks: "Jumlah tulangan sesuai gambar kerja", foto: false }, { teks: "Jarak antar tulangan sesuai gambar kerja", foto: false }, { teks: "Jarak dan bentuk sengkang sesuai gambar kerja", foto: false }, { teks: "Pengikatan tulangan kuat dan tidak bergeser", foto: false }, { teks: "Letak dan panjang sambungan tulangan sesuai gambar kerja", foto: false }, { teks: "Beton decking terpasang cukup dan sesuai tebal selimut beton", foto: true }, { teks: "Stek untuk elemen di atasnya terpasang sesuai gambar kerja (posisi, panjang, jumlah)", foto: true }] },
  { judul: "C  BEKISTING", items: [{ teks: "Bahan bekisting layak pakai (tidak rusak, bengkok, atau bocor)", foto: false }, { teks: "Perancah dan penyangga terpasang kokoh sesuai rencana", foto: false }, { teks: "Dimensi bekisting sesuai gambar kerja", foto: true }, { teks: "Elevasi dan posisi bekisting sesuai gambar kerja", foto: false }, { teks: "Sambungan bekisting rapat, adukan tidak bocor", foto: false }, { teks: "Waterstop terpasang pada sambungan yang disyaratkan", foto: false }, { teks: "Posisi dan tinggi drop lantai sesuai gambar kerja", foto: false }, { teks: "Form oil sudah dioleskan merata dan tidak mengenai tulangan", foto: false }] },
  { judul: "D  PERSIAPAN PENGECORAN", items: [{ teks: "Area cor bersih dari kotoran, sisa kawat, dan air tergenang", foto: true }, { teks: "Bond agent sudah diaplikasikan pada sambungan beton lama dan baru", foto: false }, { teks: "Sparing MEP dan arsitektur terpasang sesuai gambar", foto: false }, { teks: "Vibrator tersedia, berfungsi, dan ada cadangan", foto: false }, { teks: "Peralatan slump test dan cetakan benda uji tersedia", foto: false }, { teks: "Jalan kerja dan akses pompa serta truk mixer aman", foto: false }, { teks: "Penerangan area cor memadai", foto: false }, { teks: "Terpal penutup tersedia untuk antisipasi hujan", foto: false }, { teks: "Bahan dan metode perawatan beton (curing) siap", foto: false }] }] };
const PENGGUNA = [
  { id: 'u_rina', nama: 'Rina', peran: 'QC PJ', pihak: 'penyedia_jasa', kode: 'K7MQ-H4XN-93TD-W8RB' },
  { id: 'u_andi', nama: 'Andi', peran: 'Inspektor MK', pihak: 'mk', kode: 'K7MQ-P2VC-8WRH-5NJT' },
  { id: 'u_som', nama: 'Budi', peran: 'SOM', pihak: 'penyedia_jasa', kode: 'K7MQ-S3TN-6YKD-4FHA' },
  { id: 'u_qe', nama: 'Dewi', peran: 'QE MK', pihak: 'mk', kode: 'K7MQ-Q8ZB-2MXE-9CUG' },
  { id: 'u_ta', nama: 'Hadi', peran: 'TA MK', pihak: 'mk', kode: 'K7MQ-T5GR-7JPW-3DVN' },
  { id: 'u_super', nama: 'Super Admin', peran: 'Super Admin', pihak: 'mk', kode: 'K7MQ-S9PR-3XWB-6HNC' },
  { id: 'u_admin', nama: 'Admin', peran: 'Admin', pihak: 'mk', kode: 'K7MQ-A4DM-N9XT-2KWE' },
  { id: 'u_ppk', nama: 'Sari', peran: 'PPK', pihak: 'owner', kode: 'K7MQ-R9HW-4ESA-6BKY' },
];

const BAGIAN = [
  { id: 'A', judul: "A. Persiapan" },
  { id: 'B', judul: "B. Pembesian" },
  { id: 'C', judul: "C. Bekisting" },
  { id: 'D', judul: "D. Persiapan Pengecoran" },
];
const TEKS = [
  ['A', "Izin kerja sudah terbit dan masih berlaku"],
  ['A', "APD dan pengaman area kerja (pembatas, tepi lantai, akses) lengkap dan layak", true],
  ['A', "Jumlah dan keahlian tenaga kerja sesuai kebutuhan pekerjaan"],
  ['B', "Mutu dan jenis baja tulangan sesuai gambar kerja"],
  ['B', "Diameter tulangan sesuai gambar kerja", true],
  ['B', "Jumlah tulangan sesuai gambar kerja"],
  ['B', "Jarak antar tulangan sesuai gambar kerja"],
  ['B', "Jarak dan bentuk sengkang sesuai gambar kerja"],
  ['B', "Pengikatan tulangan kuat dan tidak bergeser"],
  ['B', "Letak dan panjang sambungan tulangan sesuai gambar kerja"],
  ['B', "Beton decking terpasang cukup dan sesuai tebal selimut beton", true],
  ['B', "Stek untuk elemen di atasnya terpasang sesuai gambar kerja (posisi, panjang, jumlah)", true],
  ['C', "Bahan bekisting layak pakai (tidak rusak, bengkok, atau bocor)"],
  ['C', "Perancah dan penyangga terpasang kokoh sesuai rencana"],
  ['C', "Dimensi bekisting sesuai gambar kerja", true],
  ['C', "Elevasi dan posisi bekisting sesuai gambar kerja"],
  ['C', "Sambungan bekisting rapat, adukan tidak bocor"],
  ['C', "Waterstop terpasang pada sambungan yang disyaratkan"],
  ['C', "Posisi dan tinggi drop lantai sesuai gambar kerja"],
  ['C', "Form oil sudah dioleskan merata dan tidak mengenai tulangan"],
  ['D', "Area cor bersih dari kotoran, sisa kawat, dan air tergenang", true],
  ['D', "Bond agent sudah diaplikasikan pada sambungan beton lama dan baru"],
  ['D', "Sparing MEP dan arsitektur terpasang sesuai gambar"],
  ['D', "Vibrator tersedia, berfungsi, dan ada cadangan"],
  ['D', "Peralatan slump test dan cetakan benda uji tersedia"],
  ['D', "Jalan kerja dan akses pompa serta truk mixer aman"],
  ['D', "Penerangan area cor memadai"],
  ['D', "Terpal penutup tersedia untuk antisipasi hujan"],
  ['D', "Bahan dan metode perawatan beton (curing) siap"],
];
// Urutan pengesahan; di GAS ini dibaca dari tabel LangkahPengesahan.
export const LANGKAH = ['QC PJ', 'SOM', 'QE MK', 'TA MK', 'PPK'];
const item = (i) => ({ id: 'i' + i, bagian: TEKS[i][0], teks: TEKS[i][1], wajibFoto: !!TEKS[i][2], nilai: null, catatan: '', mk: null, mkCatatan: '', foto: [] });
const items = (nilai) => TEKS.map((_, i) => {
  const x = { ...item(i), ...(nilai[i] || {}) };
  if (x.wajibFoto && x.nilai) x.foto = ['f_contoh']; // data contoh: foto sudah terlampir
  return x;
});
const ok = { nilai: 'diterima' };

function seed() {
  return {
    dokumen: [
      { id: 'd1', x: 30, y: 24, nomor: 'MA-PK-0012', versi: 1, lokasi: 'Lt 3, As B-C / 3-4', elemen: 'Kolom K12', pekerjaan: 'Pembesian', gedung: 'Gedung A',
        bidang: 'Struktur', tanggal: '10 Des 2026', dimulai: 'Rina (QC PJ), 12 Des 08.42', pengirim: 'Rina', status: 'diperbaiki', diubah: '08.42', items: items({ 0: ok, 1: ok, 2: ok, 3: ok, 4: { nilai: 'diperbaiki', catatan: 'Jarak tulangan 175, gambar 150' }, 5: ok, 6: ok, 7: ok, 8: ok, 9: ok, 10: ok, 11: ok }) },
      { id: 'd2', x: 68, y: 38, nomor: 'MA-PK-0013', versi: 1, lokasi: 'Lt 3, As C-D / 2-3', elemen: 'Balok B4', pekerjaan: 'Pembesian', gedung: 'Gedung A',
        bidang: 'Struktur', tanggal: '10 Des 2026', dimulai: 'Rina (QC PJ), 12 Des 08.42', pengirim: 'Rina', status: 'draf', diubah: 'tunggu foto', items: items({ 0: ok, 1: ok, 2: ok, 3: ok, 4: ok, 5: ok, 6: ok, 7: ok, 8: ok }) },
      { id: 'd3', x: 62, y: 78, nomor: 'MA-PK-0014', versi: 1, lokasi: 'Lt 2, As A-B / 1-2', elemen: 'Plat P2', pekerjaan: 'Pembesian', gedung: 'Gedung A',
        bidang: 'Struktur', tanggal: '10 Des 2026', dimulai: 'Rina (QC PJ), 12 Des 08.42', pengirim: 'Rina', status: 'draf', diubah: 'kemarin', items: items({ 0: ok, 1: ok, 2: ok }) },
      { id: 'd4', x: 28, y: 68, nomor: 'MA-PK-0011', versi: 1, lokasi: 'Lt 3, As A-B / 3-4', elemen: 'Kolom K11', pekerjaan: 'Pembesian', gedung: 'Gedung A',
        bidang: 'Struktur', tanggal: '10 Des 2026', dimulai: 'Rina (QC PJ), 12 Des 08.42', pengirim: 'Rina', status: 'menunggu_diperiksa', diubah: '07.15', ttd: [], items: items({ ...Object.fromEntries(TEKS.map((_, i) => [i, ok])) }) },
    ],
  };
}

function load() {
  try { const d = JSON.parse(localStorage.getItem(KEY)); if (d && d.dokumen) return d; } catch { /* data rusak, mulai ulang */ }
  const d = seed(); save(d); return d;
}
const save = (d) => localStorage.setItem(KEY, JSON.stringify(d));
const ringkas = (d) => ({
  id: d.id, nomor: d.nomor, versi: d.versi, lokasi: d.lokasi, elemen: d.elemen, pekerjaan: d.pekerjaan, gedung: d.gedung,
  bidang: d.bidang, status: d.status, diubah: d.diubah,
  dinilai: d.items.filter((x) => x.nilai).length, total: d.items.length,
  x: d.x, y: d.y, geo: d.geo, tanggal: d.tanggal, pengirim: d.pengirim, giliran: giliran(d), ttd: (d.ttd || []).length,
  selesai: d.status === 'diterima' ? ((d.ttd || [])[(d.ttd || []).length - 1] || {}).waktu || null : null,
});
// Peran yang sedang ditunggu dokumen ini.
function giliran(d) {
  if (['draf', 'diperbaiki', 'menunggu_kirim'].includes(d.status)) return 'QC PJ';
  if (d.status === 'menunggu_diperiksa') return 'Inspektor MK';
  if (d.status === 'pengesahan') return LANGKAH[(d.ttd || []).length];
  return null;
}

// Daftar yang kurang sebelum boleh kirim; dipakai layar dan server yang sama (server wajib memeriksa ulang).
export function kekurangan(d) {
  const k = [];
  d.items.forEach((x, n) => {
    if (!x.nilai) k.push({ itemId: x.id, teks: `Item ${n + 1} belum dinilai` });
    else if (x.nilai === 'diperbaiki' && !x.catatan.trim()) k.push({ itemId: x.id, teks: `Item ${n + 1} Diperbaiki perlu catatan` });
    else if (x.nilai === 'diterima' && x.wajibFoto && !(x.foto || []).length) k.push({ itemId: x.id, teks: `Item ${n + 1} wajib foto` });
  });
  return k;
}

export function kekuranganMK(d) {
  const k = [];
  d.items.forEach((x, n) => {
    if (!x.mk) k.push({ itemId: x.id, teks: `Item ${n + 1} belum diperiksa` });
    else if (x.mk === 'diperbaiki' && !x.mkCatatan.trim()) k.push({ itemId: x.id, teks: `Item ${n + 1} Diperbaiki perlu catatan` });
  });
  return k;
}

// Antrean kirim: dokumen yang dikirim tanpa sinyal menunggu di sini, id dokumen sebagai kunci (aman diulang).
const daring = () => navigator.onLine && !localStorage.getItem('ceklap.offline'); // kunci ceklap.offline hanya untuk uji
const antrean = () => { try { return JSON.parse(localStorage.getItem('ceklap.antrean')) || []; } catch { return []; } };
const simpanAntrean = (a) => localStorage.setItem('ceklap.antrean', JSON.stringify(a));
function terapkanKirim(d) {
  d.items.forEach((x) => { x.mk = null; x.mkCatatan = ''; });
  d.status = 'menunggu_diperiksa'; d.diubah = 'baru saja';
}

export const BAGIAN_ITEM = BAGIAN;

// ---- Lokasi: gedung, lantai, denah (dikelola Admin). shortcut: di localStorage perangkat; pindah ke GAS/Sheet saat tersambung.
const L_KEY = 'ceklap.lokasi';
const lt = (n, d = true) => ({ n, d });
const LOKASI_AWAL = [
  { nama: 'Gedung A', aktif: true, lantai: [lt('B1'), lt('Lt 1'), lt('Lt 2'), lt('Lt 3'), lt('Lt 4'), lt('Atap')] },
  { nama: 'Gedung B', aktif: true, lantai: [lt('Lt 1'), lt('Lt 2'), lt('Lt 3'), lt('Lt 4', false)] },
  { nama: 'Gedung C', aktif: true, lantai: [lt('Lt 1'), lt('Lt 2', false)] },
];
const bacaLokasi = () => { try { return JSON.parse(localStorage.getItem(L_KEY)) || structuredClone(LOKASI_AWAL); } catch { return structuredClone(LOKASI_AWAL); } };
const tulisLokasi = (g) => localStorage.setItem(L_KEY, JSON.stringify(g));
const namaLantai = (i) => ['Lt 1', 'Lt 2', 'Lt 3', 'Lt 4', 'Lt 5', 'Lt 6', 'Lt 7', 'Lt 8', 'Lt 9', 'Lt 10'][i] || `Lt ${i + 1}`;


export const api = {
  async masuk(kode) {
    const k = String(kode || '').toUpperCase().replace(/\s/g, '');
    const p = semuaPengguna().find((u) => u.kode === k && u.aktif !== false);
    if (!p) return delay({ ok: false });
    const sesi = { id: p.id, nama: p.nama, peran: p.peran, pihak: p.pihak, proyek: p.peran === 'Super Admin' ? null : 'MA-PK' };
    localStorage.setItem('ceklap.sesi', JSON.stringify(sesi));
    return delay({ ok: true, sesi });
  },
  sesi() { try { return JSON.parse(localStorage.getItem('ceklap.sesi')); } catch { return null; } }, // tanpa batas waktu; admin mencabut akses (GAS memeriksa tiap panggilan)
  keluar() { localStorage.removeItem('ceklap.sesi'); },
  async proyek() { // shortcut: daftar proyek tiruan; data dokumen tiruan hanya satu proyek (MA-PK)
    return delay([
      { id: 'MA-PK', singkat: 'GA', nama: 'Gedung Kantor A', dokumen: 12, admin: 2, aktif: true, warna: 'biru' },
      { id: 'JA-KW', singkat: 'JR', nama: 'Jalan Akses Kawasan', dokumen: 5, admin: 1, aktif: true, warna: 'oranye' },
      { id: 'PB-T1', singkat: 'PB', nama: 'Pasar Baru Tahap 1', dokumen: 0, admin: 0, aktif: false, warna: 'abu' },
    ]);
  },
  async pilihProyek(id) { // Super Admin masuk ke proyek sebagai Admin
    const s = api.sesi(); if (!s || s.peran !== 'Super Admin' && !s.superAdmin) return delay({ ok: false });
    localStorage.setItem('ceklap.sesi', JSON.stringify({ ...s, peran: 'Admin', superAdmin: true, proyek: id })); return delay({ ok: true });
  },
  keluarProyek() { const s = api.sesi(); if (s?.superAdmin) localStorage.setItem('ceklap.sesi', JSON.stringify({ ...s, peran: 'Super Admin', superAdmin: false, proyek: null })); },
  async tarikKembali(id) { // QC PJ menarik dokumen yang sudah dikirim selama MK belum mulai menilai
    const db = load(); const d = db.dokumen.find((q) => q.id === id);
    if (!d || api.sesi()?.peran !== 'QC PJ') return delay({ ok: false, pesan: 'Tidak bisa ditarik' });
    if (d.status !== 'menunggu_diperiksa') return delay({ ok: false, pesan: 'Dokumen sudah tidak menunggu pemeriksaan' });
    if (d.items.some((x) => x.mk)) return delay({ ok: false, pesan: 'MK sudah mulai memeriksa, minta MK mengembalikan' });
    d.status = 'draf'; d.diubah = 'ditarik kembali'; save(db); return delay({ ok: true });
  },
  async fotoUrl(id) { // blob dari IndexedDB; foto contoh tanpa berkas memakai gambar pengganti
    const blob = await new Promise((res) => { const q = indexedDB.open('ceklap.foto', 1); q.onupgradeneeded = () => q.result.createObjectStore('foto', { keyPath: 'id' }); q.onerror = () => res(null);
      q.onsuccess = () => { try { const g = q.result.transaction('foto').objectStore('foto').get(id); g.onsuccess = () => res(g.result?.blob || null); g.onerror = () => res(null); } catch { res(null); } }; });
    if (blob) return URL.createObjectURL(blob);
    return 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160"><rect width="160" height="160" fill="#E4E4E8"/><path d="M40 112l28-34 22 26 14-16 16 24z" fill="#B8B8BE"/><circle cx="58" cy="54" r="10" fill="#B8B8BE"/></svg>');
  },
  async daftarPengguna() {
    return delay(semuaPengguna().filter((u) => !['Admin', 'Super Admin'].includes(u.peran)).map((u) => ({ id: u.id, nama: u.nama, peran: u.peran, bidang: u.bidang || [], aktif: u.aktif !== false, ttd: !!localStorage.getItem(`ceklap.ttd.${u.id}`) && !!localStorage.getItem(`ceklap.paraf.${u.id}`) })));
  },
  async simpanPengguna(id, { nama, peran, bidang, aktif }) { // id kosong = pengguna baru; mengembalikan kode hanya untuk pengguna baru
    const n = String(nama || '').trim(); if (!n) return delay({ ok: false, pesan: 'Nama belum diisi' });
    const o = bacaP(); const kode = id ? undefined : kodeAcak(); const uid = id || `u_${Date.now().toString(36)}`;
    o[uid] = { ...(o[uid] || {}), id: uid, nama: n, peran, pihak: PIHAK[peran] || 'mk', bidang, aktif, ...(id ? {} : { baru: true, kode }) };
    localStorage.setItem(P_KEY, JSON.stringify(o)); return delay({ ok: true, kode });
  },
  async kodeBaru(id) { const o = bacaP(); const dasar = PENGGUNA.find((u) => u.id === id) || {}; const kode = kodeAcak(); o[id] = { ...dasar, ...(o[id] || {}), kode }; localStorage.setItem(P_KEY, JSON.stringify(o)); return delay({ ok: true, kode }); },
  async templat() { let t; try { t = JSON.parse(localStorage.getItem(TPL_KEY)); } catch { /* bawaan */ } t = t || structuredClone(TPL_AWAL); t.kepala = t.kepala || structuredClone(TPL_AWAL.kepala); return delay(t); },
  async simpanTemplat(t) { t.versi += 1; t.sejak = `${new Date().getDate()} ${['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'][new Date().getMonth()]}`; localStorage.setItem(TPL_KEY, JSON.stringify(t)); return delay({ ok: true, versi: t.versi }); },
  async lokasi() { return delay(bacaLokasi()); },
  async simpanGedung(lama, { nama, jumlah, aktif }) { // lama = nama gedung saat ini; kosong = gedung baru
    const g = bacaLokasi(); const n = String(nama || '').trim();
    if (!n) return delay({ ok: false, pesan: 'Nama gedung belum diisi' });
    if (g.some((x) => x.nama.toLowerCase() === n.toLowerCase() && x.nama !== lama)) return delay({ ok: false, pesan: 'Nama gedung sudah dipakai' });
    let e = g.find((x) => x.nama === lama);
    if (!e) { e = { nama: n, aktif: true, lantai: [] }; g.push(e); }
    e.nama = n; if (aktif !== undefined) e.aktif = aktif;
    const j = Math.max(1, Math.min(20, Number(jumlah) || e.lantai.length || 1));
    while (e.lantai.length < j) e.lantai.push(lt(namaLantai(e.lantai.filter((x) => /^Lt /.test(x.n)).length), false));
    if (e.lantai.length > j) e.lantai.length = j; // dokumen lama tidak berubah; hanya daftar lantai
    tulisLokasi(g); return delay({ ok: true });
  },
  async hapusDenah(gedung, lantai) {
    const g = bacaLokasi(); const l = g.find((x) => x.nama === gedung)?.lantai.find((x) => x.n === lantai);
    if (!l) return delay({ ok: false, pesan: 'Lantai tidak ditemukan' });
    l.d = false; tulisLokasi(g); return delay({ ok: true });
  },
  async daftarDokumen() { return delay(load().dokumen.map(ringkas)); },
  async dokumen(id) { const d = load().dokumen.find((x) => x.id === id); return delay(d || null); },
  async nilai(id, itemId, nilai, catatan, tindak) {
    const db = load(); const d = db.dokumen.find((x) => x.id === id);
    if (!d || !['draf', 'diperbaiki'].includes(d.status)) return delay({ ok: false });
    const it = d.items.find((x) => x.id === itemId); if (!it) return delay({ ok: false });
    if (nilai !== undefined) it.nilai = nilai;
    if (catatan !== undefined) it.catatan = catatan;
    if (tindak !== undefined) it.tindak = tindak;
    save(db); return delay({ ok: true });
  },
  async kirimKeMK(id) {
    const db = load(); const d = db.dokumen.find((x) => x.id === id);
    if (!d) return delay({ ok: false, pesan: 'Dokumen tidak ditemukan' });
    if (!['draf', 'diperbaiki'].includes(d.status)) return delay({ ok: false, pesan: 'Dokumen sudah dikirim' });
    const k = kekurangan(d); if (k.length) return delay({ ok: false, pesan: k[0].teks });
    d.pengirim = api.sesi()?.nama || d.pengirim;
    if (!daring()) { // simpan dulu, kirim otomatis saat online
      d.status = 'menunggu_kirim'; d.diubah = 'masuk antrean';
      const a = antrean(); if (!a.includes(id)) a.push(id); simpanAntrean(a); save(db); return delay({ ok: true, antre: true });
    }
    terapkanKirim(d); save(db); return delay({ ok: true });
  },
  daring,
  jumlahAntrean: () => antrean().length,
  async sinkron() { // dipanggil saat online dan saat aplikasi dibuka; server memeriksa ulang syarat kirim
    if (!daring()) return delay({ terkirim: 0, gagal: 0, sisa: antrean().length });
    const db = load(); let terkirim = 0, gagal = 0;
    for (const id of antrean()) {
      const d = db.dokumen.find((x) => x.id === id);
      if (!d || d.status !== 'menunggu_kirim') continue; // sudah terkirim atau dibatalkan: lewati, jangan ganda
      if (kekurangan(d).length) { d.status = 'draf'; d.diubah = 'kirim gagal, periksa lagi'; gagal++; continue; }
      terapkanKirim(d); terkirim++;
    }
    simpanAntrean([]); save(db); return delay({ terkirim, gagal, sisa: 0 });
  },
  async tambahFoto(id, itemId, blob, lebar, tinggi) { // blob di IndexedDB, hanya id-nya di dokumen
    const db = load(); const d = db.dokumen.find((x) => x.id === id);
    if (!d || !d.items || !(['draf', 'diperbaiki'].includes(d.status))) return delay({ ok: false });
    const it = d.items.find((x) => x.id === itemId); if (!it) return delay({ ok: false });
    const fid = 'f_' + Math.random().toString(36).slice(2, 10);
    await new Promise((res, rej) => { const q = indexedDB.open('ceklap.foto', 1); q.onupgradeneeded = () => q.result.createObjectStore('foto', { keyPath: 'id' });
      q.onsuccess = () => { const t = q.result.transaction('foto', 'readwrite'); t.objectStore('foto').put({ id: fid, dokumen: id, item: itemId, blob, lebar, tinggi, waktu: Date.now() }); t.oncomplete = () => res(); t.onerror = () => rej(t.error); }; q.onerror = () => rej(q.error); });
    it.foto = [...(it.foto || []), fid]; save(db); return delay({ ok: true, id: fid });
  },
  async hapusFoto(id, itemId, fid) { // lepas dari item lalu buang blob; hanya saat draf/diperbaiki
    const db = load(); const d = db.dokumen.find((q) => q.id === id);
    if (!d || !(['draf', 'diperbaiki'].includes(d.status))) return delay({ ok: false });
    const it = d.items.find((q) => q.id === itemId); if (!it) return delay({ ok: false });
    it.foto = (it.foto || []).filter((f) => f !== fid); save(db);
    await new Promise((res) => { const q = indexedDB.open('ceklap.foto', 1); q.onupgradeneeded = () => q.result.createObjectStore('foto', { keyPath: 'id' });
      q.onsuccess = () => { const t = q.result.transaction('foto', 'readwrite'); t.objectStore('foto').delete(fid); t.oncomplete = () => res(); t.onerror = () => res(); }; q.onerror = () => res(); });
    return delay({ ok: true });
  },
  async buatDokumen({ gedung, lantai, jenis, x, y, geo }) { // hanya QC PJ
    const db = load(); const s = api.sesi();
    if (!s || s.peran !== 'QC PJ') return delay({ ok: false, pesan: 'Hanya QC PJ yang bisa membuat dokumen' });
    if (!gedung || !lantai || !jenis || !(x >= 0 && x <= 100 && y >= 0 && y <= 100)) return delay({ ok: false, pesan: 'Data dokumen belum lengkap' });
    const awalan = { Kolom: 'K', Balok: 'B', Plat: 'P' }[jenis] || 'E';
    const urutElemen = db.dokumen.filter((d) => d.elemen.startsWith(jenis)).length + 12;
    const nomor = db.dokumen.reduce((m, d) => Math.max(m, +d.nomor.slice(-4)), 0) + 1;
    const huruf = (v) => 'ABCD'[Math.min(3, Math.floor(v / 25))]; const angka = (v) => Math.min(4, Math.floor(v / 25) + 1);
    const d = { id: 'd' + Date.now().toString(36), x, y, geo, nomor: `MA-PK-${String(nomor).padStart(4, '0')}`, versi: 1,
      lokasi: `${lantai.replace('Lantai ', 'Lt ')}, As ${huruf(x)}-${'BCDD'[Math.floor(x / 25)]} / ${angka(y)}-${Math.min(5, angka(y) + 1)}`,
      elemen: `${jenis} ${awalan}${urutElemen}`, pekerjaan: 'Pembesian', gedung, bidang: 'Struktur', tanggal: sekarang().split(' ').slice(0, 2).join(' ') + ' ' + new Date().getFullYear(),
      dimulai: `${s.nama} (${s.peran}), ${sekarang()}`, pengirim: s.nama, status: 'draf', diubah: 'baru saja', ttd: [], items: items({}) };
    db.dokumen.unshift(d); save(db); return delay({ ok: true, id: d.id });
  },
  async ubahLokasi(id, { x, y, geo }) { // hanya QC PJ, saat draf atau diperbaiki
    const db = load(); const d = db.dokumen.find((q) => q.id === id);
    if (!d || api.sesi()?.peran !== 'QC PJ') return delay({ ok: false, pesan: 'Hanya QC PJ yang bisa mengubah lokasi' });
    if (d.status !== 'draf' && d.status !== 'diperbaiki') return delay({ ok: false, pesan: 'Lokasi terkunci setelah dikirim ke MK' });
    if (![x, y].every((v) => v >= 0 && v <= 100)) return delay({ ok: false, pesan: 'Lokasi tidak sah' });
    d.x = x; d.y = y; d.geo = geo; save(db); return delay({ ok: true });
  },
  async nilaiMK(id, itemId, nilai, catatan) {
    const db = load(); const d = db.dokumen.find((x) => x.id === id);
    if (!d || d.status !== 'menunggu_diperiksa' || api.sesi()?.peran !== 'Inspektor MK') return delay({ ok: false });
    const it = d.items.find((x) => x.id === itemId); if (!it) return delay({ ok: false });
    if (nilai !== undefined) it.mk = nilai;
    if (catatan !== undefined) it.mkCatatan = catatan;
    save(db); return delay({ ok: true });
  },
  async setujuSemua(id) { // hanya yang QC-nya Diterima dan MK belum menilai
    const db = load(); const d = db.dokumen.find((x) => x.id === id);
    if (!d || d.status !== 'menunggu_diperiksa' || api.sesi()?.peran !== 'Inspektor MK') return delay({ ok: false });
    d.items.forEach((x) => { if (x.nilai === 'diterima' && !x.mk) x.mk = 'diterima'; });
    save(db); return delay({ ok: true });
  },
  async selesaiPeriksa(id) {
    const db = load(); const d = db.dokumen.find((x) => x.id === id);
    if (!d || d.status !== 'menunggu_diperiksa' || api.sesi()?.peran !== 'Inspektor MK') return delay({ ok: false, pesan: 'Tidak bisa diselesaikan' });
    const k = kekuranganMK(d); if (k.length) return delay({ ok: false, pesan: k[0].teks });
    const salah = d.items.filter((x) => x.mk === 'diperbaiki');
    if (salah.length) { // kembali ke QC PJ dengan catatan MK pada item
      salah.forEach((x) => { x.nilai = 'diperbaiki'; x.catatan = x.mkCatatan; });
      d.status = 'diperbaiki';
    } else { d.status = 'pengesahan'; d.ttd = []; }
    d.items.forEach((x) => { x.mk = x.mk && salah.length ? null : x.mk; });
    d.verifikasi = `${api.sesi().nama} (${api.sesi().peran}), ${sekarang()}`;
    d.diubah = 'baru saja'; save(db); return delay({ ok: true, status: d.status });
  },
  async tolakDokumen(id) { // MK mengembalikan seluruh dokumen ke QC PJ
    const db = load(); const d = db.dokumen.find((x) => x.id === id);
    if (!d || d.status !== 'menunggu_diperiksa' || api.sesi()?.peran !== 'Inspektor MK') return delay({ ok: false, pesan: 'Tidak bisa dikembalikan' });
    d.status = 'diperbaiki'; d.diubah = 'dikembalikan MK'; d.items.forEach((x) => { x.mk = null; x.mkCatatan = ''; });
    save(db); return delay({ ok: true });
  },
  async tandaTangan(id) {
    const db = load(); const d = db.dokumen.find((x) => x.id === id); const s = api.sesi();
    if (!d || d.status !== 'pengesahan' || !s || s.peran !== LANGKAH[d.ttd.length]) return delay({ ok: false, pesan: 'Belum giliran Anda' });
    d.ttd.push({ peran: s.peran, pengguna: s.id, nama: s.nama, waktu: new Date().toISOString() });
    if (d.ttd.length === LANGKAH.length) d.status = 'diterima';
    d.diubah = 'baru saja'; save(db); return delay({ ok: true, status: d.status });
  },
  reset() { localStorage.removeItem(KEY); },
};
