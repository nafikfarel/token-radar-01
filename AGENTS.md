# Instruksi repo entri

Repo ini satu entri bounty make.fun. Tulis kode sendiri; jangan menyalin dari entri atau repo orang lain. Tidak ada akses jaringan dari kode entri. Jangan menyimpan kunci atau token di sini.

Hal yang harus ada di repo (kamu yang menulisnya):
- README.md memakai template `how_to_submit.readme_template` dari RULES.txt. Owner GitHub `nafikfarel`, nama repo `token-radar-01`.
- `.makefun/owner.json` berisi `{"wallet": "4cPZtK4FSFL81JJ1ka4FEznumDwo4F3hTcpZhH9rkpTE"}`.
- `.gitignore` untuk output dan profil Chrome sementara.
Jangan jalankan git commit (sandbox tidak bisa menulis .git); pengguna yang commit.

Cara menulis berkas (penting agar penulisan kode tercatat di log sesi):
- Buat dan ubah SEMUA berkas kode, README, dan dashboard dengan alat `apply_patch` (Add File / Update File), satu berkas per patch bila bisa.
- Jangan menulis berkas lewat skrip, fungsi penulis buatan sendiri, `Set-Content`, `Out-File`, `[IO.File]::WriteAllText`, atau perintah shell lain. Perintah shell hanya untuk menjalankan, menguji, dan screenshot.
- Perbaikan kecil juga lewat `apply_patch`, bukan penggantian teks lewat skrip.

Penjelasan kerja (dihitung sebagai bukti proses oleh make.fun):
- Sebelum tiap tahap (membaca aturan, merancang model, menulis tiap bagian kode, menguji, screenshot, memperbaiki), tulis 1–2 kalimat teks biasa: apa yang akan kamu lakukan dan mengapa. Setelah hasil uji keluar, tulis juga apa yang kamu simpulkan dan ubah.
- Targetnya sedikitnya 8 pesan teks selama sesi, bukan hanya panggilan alat berturut-turut. Isinya harus penjelasan nyata, bukan basa-basi.
