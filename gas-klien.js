// Klien GAS: menggantikan api.js bila URL diisi (localStorage 'ceklap.gas'). Belum dipasang di app.js.
// shortcut: hanya 6 aksi pertama GAS; bentuk data server belum disamakan dengan api.js, samakan saat GAS sudah hidup.
const TOKEN = 'ceklap.token';
const url = () => localStorage.getItem('ceklap.gas');

export async function panggil(aksi, data = {}, ambil = fetch) {
  if (!url()) throw new Error('URL GAS belum diisi');
  // text/plain menghindari preflight CORS yang tidak dijawab GAS
  const r = await ambil(url(), { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ aksi, token: localStorage.getItem(TOKEN), ...data }) });
  if (!r.ok) throw new Error('Server ' + r.status);
  const j = await r.json();
  if (j.sesiBerakhir) { localStorage.removeItem(TOKEN); localStorage.removeItem('ceklap.sesi'); }
  return j;
}

export const gas = {
  async masuk(kode, ambil) {
    const j = await panggil('masuk', { kode }, ambil);
    if (j.ok) { localStorage.setItem(TOKEN, j.token); localStorage.setItem('ceklap.sesi', JSON.stringify(j.sesi)); }
    return j;
  },
  keluar() { localStorage.removeItem(TOKEN); localStorage.removeItem('ceklap.sesi'); },
  daftarDokumen: (ambil) => panggil('daftarDokumen', {}, ambil),
  dokumen: (id, ambil) => panggil('dokumen', { id }, ambil),
  nilai: (id, itemId, nilai, catatan, ambil) => panggil('nilai', { id, itemId, nilai, catatan }, ambil),
  kirimKeMK: (id, ambil) => panggil('kirimKeMK', { id }, ambil),
};
