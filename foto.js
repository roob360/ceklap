// Olah foto di klien: perkecil, beri cap waktu, jadikan JPEG. Foto asli tidak pernah diunggah.
export const SISI_MAKS = 1600;
export const KUALITAS = 0.7;
export const MUTU = { hemat: [1280, 0.6, 'sisi terpanjang 1280 px, sekitar 150 KB'], standar: [SISI_MAKS, KUALITAS, 'sisi terpanjang 1600 px, sekitar 300 KB'], tinggi: [2048, 0.82, 'sisi terpanjang 2048 px, sekitar 600 KB'] };

export async function olahFoto(berkas, { cap = true, teks = '', mutu = 'standar', logos = [] } = {}) {
  const [sisi, kual] = MUTU[mutu] || MUTU.standar;
  const gb = await createImageBitmap(berkas);
  const skala = Math.min(1, sisi / Math.max(gb.width, gb.height));
  const w = Math.round(gb.width * skala), h = Math.round(gb.height * skala);
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  g.drawImage(gb, 0, 0, w, h);
  gb.close?.();
  if (cap) {
    const t = new Date();
    const p = (n) => String(n).padStart(2, '0');
    const baris = [`${p(t.getDate())}/${p(t.getMonth() + 1)}/${t.getFullYear()}  ${p(t.getHours())}.${p(t.getMinutes())}`, teks].filter(Boolean);
    const fs = Math.max(12, Math.round(Math.min(w, h) / 28));
    g.font = `400 ${fs}px sans-serif`; g.textAlign = 'center'; g.fillStyle = '#fff'; // teks biasa, tanpa tebal dan tanpa bayangan
    baris.reverse().forEach((s, i) => g.fillText(s, w / 2, h - fs * (0.8 + i * 1.3), w - fs * 2));
  }
  if (logos.length === 3) { // sesuai desain: logo OIKN kiri atas; logo MK lalu PJ kanan atas; kecil, transparan, tanpa pita
    const bms = await Promise.all(logos.map(async (u) => { try { return await createImageBitmap(await (await fetch(u)).blob()); } catch { return null; } }));
    const lh = Math.round(Math.min(w, h) / 16), m = Math.round(lh * 0.6);
    const ukuran = (b) => Math.round(b.width / b.height * lh);
    if (bms[0]) g.drawImage(bms[0], m, m, ukuran(bms[0]), lh);
    let x = w - m; [bms[2], bms[1]].forEach((b) => { if (!b) return; x -= ukuran(b); g.drawImage(b, x, m, ukuran(b), lh); x -= m; }); // dari kanan: PJ lalu MK, terbaca MK, PJ
    bms.forEach((b) => b?.close?.());
  }
  const blob = await new Promise((r) => c.toBlob(r, 'image/jpeg', kual));
  return { blob, lebar: w, tinggi: h };
}
