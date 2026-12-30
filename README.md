# NUVÉRA — AI Skincare Advisor

> *Know Your Skin, Know Your Ingredients.*

**NUVÉRA** adalah aplikasi web *AI Skincare Advisor* yang netral terhadap merek (*brand-neutral*) untuk membantu pemula mengenali kondisi kulit, memilih bahan aktif yang tepat, menyusun jadwal pemakaian pagi/malam, mendeteksi potensi bahan bentrok, serta memindai label komposisi (*ingredients*) produk *skincare*.

Aplikasi ini dibangun menggunakan arsitektur **Hybrid AI**: seluruh keputusan keamanan (filter ibu hamil/menyusui, deteksi bahan bentrok, dan saran rujuk dokter kulit) dikunci oleh aturan lokal dan *Knowledge Base*, sedangkan model multimodal **Google Gemini (`gemini-3.5-flash-lite`)** berperan melakukan pengamatan visual foto, pembacaan label komposisi, penyusunan penjelasan personal, dan tanya-jawab rutinitas tanpa mempromosikan merek apa pun.

---

## Fitur Utama

* **Persetujuan Privasi (UU PDP):** Edukasi privasi di awal yang menegaskan bahwa foto wajah hanya diproses sementara dan hasil analisis bersifat edukatif (bukan diagnosis medis).
* **Analisis Kulit 3 Langkah:** Kuesioner keluhan, sensitivitas, kondisi khusus (hamil/menyusui), dan bahan aktif yang sedang dipakai, digabungkan dengan input foto (webcam, unggah file, atau profil demo).
* **Catatan Pengamatan Visual AI (*Gemini Vision*):** Membaca pencahayaan dan kondisi visual ringan dari foto wajah asli, dilengkapi alur klarifikasi tambahan apabila foto kurang jelas.
* **Rekomendasi Netral Merek & *Guardrail* Keamanan:** Daftar bahan aktif beserta detail cara pakai, jadwal pagi/malam, peringatan bahan bentrok, filter otomatis bahan berbahaya bagi ibu hamil/menyusui, serta kotak saran rujuk ke dokter spesialis kulit (Sp.KK / Sp.DVE).
* **Scan Label Komposisi (*Ingredients*):** Memindai foto daftar komposisi di belakang botol *skincare* (atau mode tempel teks) untuk menilai kecocokan kulit, keamanan hamil/menyusui, dan bentrok dengan rutinitas.
* **Tanya Cepat Rutinitas (*Guarded Q&A*):** Kolom tanya-jawab interaktif yang terkunci pada profil kulit pengguna dan menolak permintaan rekomendasi merek tertentu.
* **Riwayat Analisis Lokal (`localStorage`):** Menyimpan hasil analisis secara lokal di browser perangkat pengguna **tanpa menyimpan foto wajah**, lengkap dengan tombol buka ulang dan hapus riwayat.

---

## Teknologi yang Digunakan

* **Frontend:** React, TypeScript, Vite
* **Styling & UI:** Tailwind CSS, Lucide React, Motion
* **AI / LLM:** Google Gemini API (`@google/genai`) — model `gemini-3.5-flash-lite`
* **Penyimpanan Lokal:** Web `localStorage`

---

## Cara Menjalankan di Komputer Lokal

### Prasyarat
* **Node.js** versi 18 atau lebih baru (sudah termasuk `npm`)
* Browser modern (Google Chrome / Microsoft Edge)
* **Gemini API Key** gratis dari [Google AI Studio](https://aistudio.google.com/apikey)

### Langkah Instalasi (Cukup 1 Kali di Awal)

1. **Clone repositori ini** (atau ekstrak file `.zip` proyek):
   ```bash
   git clone https://github.com/annisafitria262-collab/Proyek-Inovasi-Teknologi.git
   cd Proyek-Inovasi-Teknologi
   ```

2. **Instal dependensi** *(cukup dijalankan 1 kali di awal)*:
   ```bash
   npm install
   ```

3. **Konfigurasi API Key Gemini:**
   Buat file baru bernama `.env.local` di folder utama proyek (sejajar dengan `package.json`, mengacu pada `.env.example`), lalu isi dengan API key milikmu:
   ```env
   VITE_GEMINI_API_KEY=MASUKKAN_API_KEY_GEMINI_DI_SINI
   ```
   > *Catatan: Jika `.env.local` belum diisi, aplikasi tetap dapat dijalankan dalam mode simulasi lokal (fallback). Namun, fitur Gemini Vision, Scan Label Komposisi, dan Tanya Cepat Rutinitas membutuhkan API key yang aktif.*

### Menjalankan Aplikasi (Pemakaian Harian)

Setelah langkah instalasi di atas selesai, setiap kali ingin membuka aplikasi cukup jalankan:

```bash
npm run dev
```

Lalu buka **`http://localhost:3000/`** di browser.  
Untuk menghentikan server lokal, tekan `Ctrl + C` di terminal. Untuk mengecek validasi TypeScript, jalankan `npm run lint`.

---

## Skenario Pengujian Cepat

1. **Alur Utama (Gemini Vision, Scan Label, & Guarded Q&A):**
   Pilih keluhan di kuesioner → pilih *Retinol / Retinoid* pada bahan yang sedang dipakai → unggah foto wajah asli → cek kotak *Catatan Pengamatan Visual AI* → lanjut ke halaman Rekomendasi → uji *Scan Label Komposisi* (foto botol atau tab *Tempel Teks* → *Uji Cepat*) → uji *Tanya Cepat Rutinitas* (termasuk mencoba meminta rekomendasi merek untuk menguji *guardrail* netral merek).
2. **Alur Keamanan Khusus:**
   Pilih *Jerawat besar & nyeri* dan *Sedang Hamil* di kuesioner, lalu aktifkan opsi *Simulasikan kondisi foto kurang jelas (Model Ragu)* di layar pratinjau untuk melihat layar klarifikasi, kotak *Saran Rujuk Dokter Kulit*, serta *Filter Keamanan Ibu Hamil/Menyusui*.
3. **Riwayat Lokal:**
   Klik tombol **Riwayat** di kanan atas Navbar setelah menyelesaikan analisis (tetap tersimpan meski halaman di-*refresh* tanpa menyimpan foto wajah).

---

## Struktur Folder Utama

```text
├── .env.example                    # Template variabel API key
├── index.html                      # Entry HTML
├── package.json                    # Daftar dependensi & skrip npm
└── src/
    ├── App.tsx                     # Alur utama & state aplikasi
    ├── components/                 # Komponen halaman, modal privasi, detail bahan & riwayat
    ├── data/
    │   └── knowledgeBase.ts        # Basis pengetahuan bahan aktif & profil demo
    ├── services/
    │   ├── skinAnalysisEngine.ts   # Mesin aturan lokal (filter hamil & cek bentrok)
    │   ├── geminiAdvisor.ts        # Integrasi Gemini 3.5 Flash-Lite + auto-retry error 503
    │   └── historyStorage.ts       # Penyimpanan & hapus riwayat di localStorage
    └── types/
        └── skincare.ts             # Definisi tipe data TypeScript
```

---

## Tim Pengembang

Tugas Besar Mata Kuliah **Inovasi Teknologi** — D3 Sistem Informasi, Fakultas Ilmu Terapan, Universitas Telkom.

* Annisa Fitria Nurislam (607012400084)
* Athaya Shafiyah Novalinda (607012400116)
* Ketut Qorry Khairsmayani (607012400015)
* Dea Deswita (607012400042)
