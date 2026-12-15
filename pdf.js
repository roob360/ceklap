// PDF checklist dibuat langsung dengan jsPDF (tanpa dialog cetak). Ukuran kolom dan baris mengikuti
// Form-Checklist-Struktur-Atas-MAPK-DRAF-v4.xlsx: lembar Checklist (A..O), Dokumentasi A dan B; ditambah satu halaman denah lokasi.
const PX = [61, 77, 96, 96, 96, 96, 96, 96, 96, 96, 96, 96, 96, 96, 96]; // lebar kolom A..O dalam piksel Excel
const TOT = PX.reduce((a, b) => a + b, 0);
const M = 10.16; // margin 0,4 inci seperti xlsx
const CW = 210 - 2 * M;
const COL = PX.map((p) => (p / TOT) * CW);
const PT = CW / (TOT * 0.75); // mm per pt Excel pada lembar Checklist
const FS = 6; // 11 pt xlsx setelah diskala muat halaman, dalam Helvetica
const LH = 1.2;

const colX = (c) => M + COL.slice(0, c).reduce((a, b) => a + b, 0);
const colW = (a, b) => COL.slice(a, b + 1).reduce((x, y) => x + y, 0);

export async function muatGambar(url) { // -> {data, w, h, fmt} PNG atau JPEG siap addImage
  if (!url) return null;
  try {
    const b = await (await fetch(url)).blob(); const bm = await createImageBitmap(b);
    const c = document.createElement('canvas'); c.width = bm.width; c.height = bm.height; const g = c.getContext('2d'); g.drawImage(bm, 0, 0);
    const png = b.type === 'image/png' || b.type === 'image/svg+xml';
    return { data: c.toDataURL(png ? 'image/png' : 'image/jpeg', 0.85), w: bm.width, h: bm.height, fmt: png ? 'PNG' : 'JPEG' };
  } catch { return null; }
}
async function potongCover(url, rasio) { // foto dipotong ke rasio sel (object-fit: cover), JPEG
  if (!url) return null;
  try {
    const b = await (await fetch(url)).blob(); if (b.type === 'image/svg+xml') return null; const bm = await createImageBitmap(b);
    let sw = bm.width, sh = bm.height; if (sw / sh > rasio) sw = sh * rasio; else sh = sw / rasio;
    const c = document.createElement('canvas'); c.width = Math.min(1000, Math.round(sw)); c.height = Math.round(c.width / rasio);
    c.getContext('2d').drawImage(bm, (bm.width - sw) / 2, (bm.height - sh) / 2, sw, sh, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', 0.8);
  } catch { return null; }
}

function ruang(doc, txt, w, size, bold) { doc.setFont('helvetica', bold ? 'bold' : 'normal'); doc.setFontSize(size); return doc.splitTextToSize(String(txt ?? ''), w - 1.6); }
function sel(doc, x, y, w, h, txt, o = {}) {
  const size = o.s || FS;
  doc.setDrawColor(0); doc.setLineWidth(0.15);
  if (o.fill) { doc.setFillColor(...o.fill); doc.rect(x, y, w, h, 'FD'); } else doc.rect(x, y, w, h, 'S');
  if (txt === '' || txt == null) return;
  const baris = ruang(doc, txt, w, size, o.b); const lh = size * 0.3528 * LH;
  const tinggi = baris.length * lh;
  let ty = o.atas ? y + 0.8 + lh * 0.8 : y + (h - tinggi) / 2 + lh * 0.8;
  doc.setTextColor(0);
  baris.forEach((t) => {
    if (o.rata === 'c') doc.text(t, x + w / 2, ty, { align: 'center' }); else doc.text(t, x + 0.8, ty);
    ty += lh;
  });
}
function tinggiBaris(doc, base, txt, w, size, bold) { const n = ruang(doc, txt, w, size || FS, bold).length; return Math.max(base, n * (size || FS) * 0.3528 * LH + 1.4); }
function taruhGambar(doc, g, x, y, w, h, margin = 0.6) { // muat di dalam kotak, di tengah
  if (!g) return;
  const bw = w - 2 * margin, bh = h - 2 * margin; const r = Math.min(bw / g.w, bh / g.h);
  const iw = g.w * r, ih = g.h * r; doc.addImage(g.data, g.fmt, x + (w - iw) / 2, y + (h - ih) / 2, iw, ih);
}
function centang(doc, x, y, w, h) {
  const cx = x + w / 2, cy = y + h / 2; doc.setDrawColor(0); doc.setLineWidth(0.25);
  doc.line(cx - 1.1, cy + 0.1, cx - 0.35, cy + 0.9); doc.line(cx - 0.35, cy + 0.9, cx + 1.2, cy - 0.9); doc.setLineWidth(0.15);
}
// o: { d, judulBidang, paket, logos:{ow,mk,pj}, grup:[{judul,items:[x]}], hasil, slots:[{nama,peran,gbr,paraf,tgl}], fotoA:[[url,teks]], fotoCor:[url|null], denah:[{x,y,ini,label}], dibuat, pencetak }
export async function buatPdf(o, jsPDF) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const d = o.d; const nFotoA = Math.max(1, Math.ceil(o.fotoA.length / 8)); const total = 3 + nFotoA;
  const abu = [217, 217, 217];
  let y = M;
  const baris = (pt, fn) => { const h = pt * PT; fn(y, h); y += h; return h; };

  // ----- Halaman 1: checklist -----
  baris(20, (yy, h) => { [['PEMBERI TUGAS', 0, 4], ['KONSULTAN MK', 5, 9], ['PENYEDIA JASA DESIGN AND BUILD', 10, 14]].forEach(([t, a, b]) => sel(doc, colX(a), yy, colW(a, b), h, t, { b: true, rata: 'c' })); });
  await (async () => { const h = 52 * PT; const yy = y; for (const [k, a, b] of [['ow', 0, 4], ['mk', 5, 9], ['pj', 10, 14]]) { sel(doc, colX(a), yy, colW(a, b), h, ''); taruhGambar(doc, o.logos[k], colX(a), yy, colW(a, b), h, 1.2); } y += h; })();
  { const hp = tinggiBaris(doc, 34 * PT, o.paket, CW, FS, true); sel(doc, M, y, CW, hp, o.paket, { b: true, rata: 'c' }); y += hp; }
  baris(24, (yy, h) => sel(doc, M, yy, CW, h, `CHECKLIST PEKERJAAN ${o.judulBidang}`, { b: true, rata: 'c', s: 7 }));
  const isian = [['No. Dokumen', d.nomor], ['Tanggal', d.tanggal || ''], ['Gedung', d.gedung], ['Lantai', o.lantai], ['Area / Kode Elemen', d.elemen], ...(o.kepalaExtra || []).map((k) => [k.label, k.nilai])];
  for (let i = 0; i < isian.length; i += 2) { // dua isian per baris; isian terakhir yang sendirian melebar
    const [a1, b1] = isian[i], pasang = isian[i + 1];
    baris(20, (yy, h) => { sel(doc, colX(0), yy, colW(0, 2), h, a1, { b: true }); if (pasang) { sel(doc, colX(3), yy, colW(3, 7), h, b1); sel(doc, colX(8), yy, colW(8, 10), h, pasang[0], { b: true }); sel(doc, colX(11), yy, colW(11, 14), h, pasang[1]); } else sel(doc, colX(3), yy, colW(3, 14), h, b1); });
  }
  baris(20, (yy, h) => { sel(doc, colX(0), yy, colW(0, 2), h, 'Pekerjaan', { b: true }); sel(doc, colX(3), yy, colW(3, 14), h, d.pekerjaan); });
  // kepala tabel dua baris
  { const h1 = 30 * PT, h2 = 18 * PT, yy = y;
    sel(doc, colX(0), yy, colW(0, 0), h1 + h2, 'No', { b: true, rata: 'c', fill: abu });
    sel(doc, colX(1), yy, colW(1, 6), h1 + h2, 'Kriteria', { b: true, rata: 'c', fill: abu });
    sel(doc, colX(7), yy, colW(7, 8), h1, 'PJ', { b: true, rata: 'c', fill: abu });
    sel(doc, colX(9), yy, colW(9, 10), h1, 'MK', { b: true, rata: 'c', fill: abu });
    sel(doc, colX(11), yy, colW(11, 14), h1 + h2, 'Catatan', { b: true, rata: 'c', fill: abu });
    ['Diterima', 'Diperbaiki', 'Diterima', 'Diperbaiki'].forEach((t, i) => sel(doc, colX(7 + i), yy + h1, colW(7 + i, 7 + i), h2, t, { b: true, rata: 'c', s: 4.8, fill: abu }));
    y += h1 + h2; }
  for (const g of o.grup) {
    baris(21, (yy, h) => sel(doc, M, yy, CW, h, g.judul, { b: true }));
    let no = 0;
    for (const x of g.items) {
      no++; const cat = [x.catatan, x.mkCatatan].filter(Boolean).join(' / ');
      const h = Math.max(tinggiBaris(doc, 21 * PT, x.teks, colW(1, 6), FS), tinggiBaris(doc, 21 * PT, cat, colW(11, 14), FS)); const yy = y;
      sel(doc, colX(0), yy, colW(0, 0), h, String(no), { rata: 'c' }); sel(doc, colX(1), yy, colW(1, 6), h, x.teks);
      [[x.nilai, 'diterima'], [x.nilai, 'diperbaiki'], [x.mk, 'diterima'], [x.mk, 'diperbaiki']].forEach(([v, w], i) => { sel(doc, colX(7 + i), yy, colW(7 + i, 7 + i), h, ''); if (v === w) centang(doc, colX(7 + i), yy, colW(7 + i, 7 + i), h); });
      sel(doc, colX(11), yy, colW(11, 14), h, cat); y += h;
    }
  }
  baris(22, (yy, h) => { sel(doc, M, yy, CW, h, ''); doc.setFont('helvetica', 'bold'); doc.setFontSize(FS); doc.text('Hasil Pemeriksaan', M + 0.8, yy + h / 2 + 0.8); const w = doc.getTextWidth('Hasil Pemeriksaan '); doc.setFont('helvetica', 'normal'); doc.text(`:  ${o.hasil}`, M + 0.8 + w, yy + h / 2 + 0.8); });
  baris(49.5, (yy, h) => { [[0, 5, 'Dibuat oleh:\nPenyedia Jasa Design and Build'], [6, 11, 'Diperiksa dan Disetujui oleh:\nManajemen Konstruksi'], [12, 14, 'Diketahui oleh:\nOtorita Ibu Kota Nusantara\nDeputi Bidang Sarana dan Prasarana']].forEach(([a, b, t]) => sel(doc, colX(a), yy, colW(a, b), h, t, { rata: 'c', atas: true })); });
  const SPAN = [[0, 2], [3, 5], [6, 8], [9, 11], [12, 14]];
  { const h = 58 * PT, yy = y; SPAN.forEach(([a, b], i) => { sel(doc, colX(a), yy, colW(a, b), h, ''); taruhGambar(doc, o.slots[i].gbr, colX(a), yy, colW(a, b), h, 1.2); if (i === 2 && o.slots[i].paraf) { const p = o.slots[i].paraf; const pw = Math.min(8, p.w / p.h * 4.5); doc.addImage(p.data, p.fmt, colX(a) + colW(a, b) - pw - 0.8, yy + h - 4.5 - 0.6, pw, 4.5); } }); y += h; }
  baris(18, (yy, h) => SPAN.forEach(([a, b], i) => sel(doc, colX(a), yy, colW(a, b), h, `(${o.slots[i].nama || '.........................'})`, { rata: 'c' })));
  baris(32, (yy, h) => SPAN.forEach(([a, b], i) => sel(doc, colX(a), yy, colW(a, b), h, o.slots[i].peran, { rata: 'c', b: true })));
  baris(18, (yy, h) => SPAN.forEach(([a, b], i) => sel(doc, colX(a), yy, colW(a, b), h, `Tanggal : ${o.slots[i].tgl || ''}`)));


  // ----- Lembar dokumentasi: dua kolom sama lebar, foto 328 x 181 pt, keterangan 34 pt -----
  const LW = CW, LX = M, C2 = LW / 2, S2 = C2 / 328, KS = 0.27, HF = 181 * S2, HC = 6, STEP = HF + HC; // margin sama dengan lembar checklist; foto 328:181, keterangan 6 mm
  const kepalaDok = (judul) => {
    let yy = M; const r = (pt, fn) => { const h = pt * KS; fn(yy, h); yy += h; };
    r(24, (a, h) => sel(doc, LX, a, LW, h, 'LAMPIRAN DOKUMENTASI', { b: true, rata: 'c', s: 7.5 }));
    { const hp = tinggiBaris(doc, 32.1 * KS, o.paket2, LW, 6.5, true); sel(doc, LX, yy, LW, hp, o.paket2, { b: true, rata: 'c', s: 6.5 }); yy += hp; }
    [['No. Dokumen :', d.nomor], ['Tanggal :', d.tanggal || ''], ['Area / Kode Elemen :', d.elemen], ['Pekerjaan :', d.pekerjaan]].forEach(([a, b]) => r(18, (q, h) => { sel(doc, LX, q, C2, h, a, { b: true, s: 6.5 }); sel(doc, LX + C2, q, C2, h, b, { s: 6.5 }); }));
    r(20.1, (q, h) => sel(doc, LX, q, LW, h, judul, { b: true, s: 6.5 }));
    return yy;
  };
  const fotoSel = async (x, yy, url, cap) => {
    const hf = HF, hc = HC; sel(doc, x, yy, C2, hf, '');
    const jpg = await potongCover(url, 328 / 181);
    if (jpg) doc.addImage(jpg, 'JPEG', x + 0.15, yy + 0.15, C2 - 0.3, hf - 0.3); 
    sel(doc, x, yy + hf, C2, hc, cap, { atas: true, s: 6.5 });
  };

  // ----- Halaman 2: denah lokasi. Denah sumber seukuran A3 landscape dikecilkan ke lebar A4; di bawahnya detail area sekitar elemen diperbesar -----
  doc.addPage(); { let yy = kepalaDok(`DENAH LOKASI : ${d.gedung}, ${o.lantai}`);
    const bx = LX, bw = LW;
    const ini = o.denah.find((t) => t.ini) || { x: 50, y: 50 };
    const gambar = (ix, iy, iw, ih, zoom, judul) => { // zoom 1 = seluruh denah; >1 = potongan di sekitar elemen
      sel(doc, ix, iy - 5, iw, ih + 5, ''); doc.setFont('helvetica', 'bold'); doc.setFontSize(6.5); doc.setTextColor(0); doc.text(judul, ix + 1, iy - 1.6);
      doc.saveGraphicsState(); doc.rect(ix, iy, iw, ih, null); doc.clip(); doc.discardPath();
      const cx = zoom === 1 ? 50 : Math.min(Math.max(ini.x, 50 / zoom), 100 - 50 / zoom), cy = zoom === 1 ? 50 : Math.min(Math.max(ini.y, 50 / zoom), 100 - 50 / zoom);
      const P = (a2, b2) => [ix + iw / 2 + (a2 - cx) * zoom * iw / 100, iy + ih / 2 + (b2 - cy) * zoom * ih / 100];
      doc.setDrawColor(90); doc.setLineWidth(0.35);
      const [rx, ry] = P(4, 4); doc.rect(rx, ry, 92 * zoom * iw / 100, 92 * zoom * ih / 100, 'S');
      [[[4, 34], [34, 34], [34, 4]], [[70, 4], [70, 34], [96, 34]], [[4, 66], [44, 66], [44, 96]], [[66, 56], [96, 56]], [[66, 56], [66, 96]]].forEach((ps) => { for (let i = 0; i < ps.length - 1; i++) doc.line(...P(...ps[i]), ...P(...ps[i + 1])); });
      doc.setLineWidth(0.15);
      const bentuk = (t, w) => { const g = t.geo; if (!g || g.tipe === 'titik' || g.pts.length < 2) return false; const L = g.pts.map((p) => P(p[0], p[1])); doc.setDrawColor(w); doc.setLineWidth(w ? 0.3 : 0.6);
        if (g.tipe === 'poligon' && L.length >= 3) doc.lines(L.slice(1).map((p, i) => [p[0] - L[i][0], p[1] - L[i][1]]), L[0][0], L[0][1], [1, 1], 'S', true); else for (let i = 0; i < L.length - 1; i++) doc.line(...L[i], ...L[i + 1]); return true; };
      o.denah.filter((t) => !t.ini).forEach((t) => { if (bentuk(t, 150)) return; const [px, py] = P(t.x, t.y); doc.setFillColor(150); doc.circle(px, py, 1.1, 'F'); });
      o.denah.filter((t) => t.ini).forEach((t) => { const adaBentuk = bentuk(t, 0); const [px, py] = P(t.x, t.y); doc.setDrawColor(0); doc.setFillColor(0); if (!adaBentuk) { doc.circle(px, py, 1.7, 'F'); doc.setLineWidth(0.4); doc.circle(px, py, 3.2, 'S'); }
        doc.setFont('helvetica', 'bold'); doc.setFontSize(7); const tw = doc.getTextWidth(t.label) + 3; doc.setFillColor(255); doc.setLineWidth(0.2); doc.rect(px - tw / 2, py + 4.6, tw, 4.6, 'FD'); doc.text(t.label, px, py + 7.8, { align: 'center' }); });
      doc.restoreGraphicsState(); doc.setDrawColor(0); doc.setLineWidth(0.15); doc.rect(ix, iy, iw, ih, 'S');
    };
    const h1 = bw * 297 / 420; gambar(bx, yy + 5, bw, h1, 1, 'Seluruh denah lantai (A3 diperkecil ke A4)'); yy += 5 + h1; // kotak sejajar tepi tabel kop, tanpa jarak
    const h2 = 82; gambar(bx, yy + 5, bw, h2, 3, 'Detail area sekitar elemen (diperbesar 3x)'); yy += 5 + h2;
    const hk = 8; sel(doc, bx, yy, bw, hk, ''); doc.setFont('helvetica', 'normal'); doc.setFontSize(6.5);
    doc.setFillColor(0); doc.circle(bx + 4, yy + hk / 2, 1.5, 'F'); doc.text(`Elemen yang diperiksa : ${d.elemen}, ${d.lokasi}`, bx + 7.5, yy + hk / 2 + 0.8);
    doc.setFillColor(150); doc.circle(bx + bw / 2 + 4, yy + hk / 2, 1.1, 'F'); doc.text('Elemen lain pada lantai ini', bx + bw / 2 + 7, yy + hk / 2 + 0.8); }

  // ----- Lampiran A: 8 foto per halaman -----
  for (let h = 0; h < nFotoA; h++) {
    doc.addPage(); let yy = kepalaDok('A. PERSIAPAN (Bagian A sampai D)');
    const fs = o.fotoA.slice(h * 8, h * 8 + 8);
    for (let k = 0; k < 8; k += 2) { for (let j = 0; j < 2; j++) { const f = fs[k + j]; if (!f && !(h === 0 && k + j === 0)) { await fotoSel(LX + j * C2, yy, null, `Foto ${h * 8 + k + j + 1} :`); continue; } await fotoSel(LX + j * C2, yy, f && f[0], `Foto ${h * 8 + k + j + 1} :${f ? ' ' + f[1] : ''}`); } yy += STEP; }

  }
  // ----- Lampiran B: pelaksanaan pengecoran (4 slot tetap) -----
  doc.addPage(); { let yy = kepalaDok('B. PELAKSANAAN PENGECORAN');
    const SLOT = ['Penuangan beton', 'Pemadatan beton (vibrator)', 'Slump test', 'Pengambilan benda uji'];
    for (let k = 0; k < 4; k += 2) { for (let j = 0; j < 2; j++) await fotoSel(LX + j * C2, yy, o.fotoCor[k + j] || null, `${SLOT[k + j]} :`); yy += STEP; }
 }
  return doc.output('arraybuffer');
}
