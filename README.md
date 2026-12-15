# CekLap PWA (percobaan, data tiruan)

Jalankan: `python -m http.server 8080` di folder ini, buka `http://localhost:8080`.
Kode akses percobaan ada di `api.js` (daftar `PENGGUNA`: QC PJ, Inspektor MK, SOM, QE MK, TA MK, PPK). Data tiruan di localStorage (reset: `api.reset()` di konsol modul) dan foto di IndexedDB `ceklap.foto`.

- `api.js` lapisan data; layar tidak boleh memanggil yang lain. Nanti diganti `fetch` ke GAS, yang wajib memeriksa ulang peran, giliran, dan syarat kirim di server.
- `foto.js` perkecil, cap waktu, JPEG.
- `app.js` layar; `styles.css` gaya; `sw.js` cache cangkang.
- `PETA-DESAIN.md` peta layar ke bingkai FigCraft. Cocokkan sebelum dan sesudah mengubah layar.

Antrean kirim offline: lihat MODEL-DATA.md bagian 11. Uji tanpa sinyal: set `localStorage.ceklap.offline = 1`, hapus untuk kembali online.

Alur yang jalan: Masuk, Kerjakan (QC PJ) atau Periksa (peran lain), Mulai dokumen baru, Tandai elemen, Isi ceklis, foto, Kirim ke MK, Periksa, lima tanda tangan, Diterima, Mapping, Rekap.
