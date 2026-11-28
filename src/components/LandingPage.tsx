import React from 'react';
import { ArrowRight, CheckCircle2, Lock, ShieldCheck, Sparkles, Sun, Moon } from 'lucide-react';
import { NuveraLogo } from './NuveraLogo';

interface LandingPageProps {
  customLogoUrl: string | null;
  onStartClick: () => void;
}

const HOW_IT_WORKS_STEPS = [
  {
    number: '01',
    title: 'Kuesioner & Foto Wajah',
    description:
      'Jawab 4 pertanyaan singkat mengenai keluhan serta produk yang sedang dipakai, lalu ambil atau unggah foto wajah tanpa makeup.',
  },
  {
    number: '02',
    title: 'AI Deteksi Kondisi Kulit',
    description:
      'Sistem menggabungkan deteksi visual wajah dengan jawaban kuesionermu untuk mengenali jenis kulit dan keluhan secara lebih akurat.',
  },
  {
    number: '03',
    title: 'Bahan Aktif, Jadwal & Cek Bentrok',
    description:
      'Dapatkan 3–5 bahan aktif netral merek yang cocok, panduan jadwal pagi & malam, serta peringatan bahan bentrok dari Knowledge Base.',
  },
];

export const LandingPage: React.FC<LandingPageProps> = ({
  customLogoUrl,
  onStartClick,
}) => {
  return (
    <div className="min-h-[calc(100vh-4rem)] flex flex-col">
      {/* Hero Section */}
      <section className="max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-14 lg:pt-16 lg:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Kolom Kiri: Proposisi Nilai & CTA */}
          <div className="lg:col-span-7 space-y-6">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm font-medium text-[#6B1337]">
              <span>AI Skincare Advisor</span>
              <span aria-hidden="true" className="text-[#C9A4B2]">·</span>
              <span>Netral Merek</span>
              <span aria-hidden="true" className="text-[#C9A4B2]">·</span>
              <span>Tanpa Login</span>
            </div>

            <h1 className="font-serif text-4xl sm:text-5xl lg:text-[3.45rem] font-semibold text-[#2B1720] leading-[1.12] tracking-tight text-balance">
              Dari Coba-Coba, Jadi Tahu Sebelum Membeli
            </h1>

            <p className="text-base sm:text-lg text-[#5A424D] leading-relaxed max-w-xl">
              NUVÉRA adalah penasihat skincare berbasis AI yang sepenuhnya{' '}
              <strong className="font-semibold text-[#2B1720]">netral terhadap merek</strong>.
              Kami membantumu memahami kondisi kulit, memilih 3–5 bahan aktif yang tepat dari
              Knowledge Base terstruktur, menyusun jadwal pagi &amp; malam, serta mencegah bahan bentrok.
            </p>

            <div className="pt-2 flex flex-col sm:flex-row sm:items-center gap-4">
              <button
                type="button"
                onClick={onStartClick}
                className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 text-base font-semibold text-white bg-[#6B1337] hover:bg-[#520D29] rounded-xl transition-all duration-150 cursor-pointer shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6B1337] focus-visible:ring-offset-2 whitespace-nowrap"
              >
                <span>Mulai Analisis Kulit</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <p className="text-xs sm:text-sm text-[#6C5560]">
                Gratis · Tanpa buat akun · Estimasi &lt; 2 menit
              </p>
            </div>
          </div>

          {/* Kolom Kanan: Pratinjau Kartu Hasil NUVÉRA */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl bg-white border border-[#EFE0E5] p-6 sm:p-7 shadow-[0_12px_36px_rgba(107,19,55,0.06)]">
              <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#F3E6EA]">
                <div>
                  <p className="text-xs text-[#6C5560]">Contoh Ringkasan Rekomendasi</p>
                  <p className="font-serif text-2xl font-semibold text-[#2B1720] mt-0.5">
                    Kulit Kombinasi
                  </p>
                </div>
                <span className="text-xs font-medium text-[#6B1337] bg-[#FBECEF] px-3 py-1 rounded-lg whitespace-nowrap">
                  Netral Merek
                </span>
              </div>

              <div className="mt-5 space-y-3">
                <div className="flex items-start justify-between gap-3 py-2.5 border-b border-[#F7EDF0]">
                  <div>
                    <p className="text-sm font-semibold text-[#2B1720]">Salicylic Acid (BHA)</p>
                    <p className="text-xs text-[#6C5560] mt-0.5">
                      Membersihkan sumbatan minyak &amp; komedo zona T
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-[#6B1337] whitespace-nowrap shrink-0">
                    Utama
                  </span>
                </div>

                <div className="flex items-start justify-between gap-3 py-2.5 border-b border-[#F7EDF0]">
                  <div>
                    <p className="text-sm font-semibold text-[#2B1720]">Niacinamide 2%–5%</p>
                    <p className="text-xs text-[#6C5560] mt-0.5">
                      Menyeimbangkan sebum &amp; memperkuat barrier
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-[#6B1337] whitespace-nowrap shrink-0">
                    Utama
                  </span>
                </div>
              </div>

              {/* Pratinjau Jadwal Pagi & Malam */}
              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-[#FBECEF] p-3.5 text-[#6B1337]">
                  <div className="flex items-center gap-1.5 text-xs font-semibold">
                    <Sun className="h-3.5 w-3.5" />
                    <span>Pagi</span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#520D29]">
                    Niacinamide · Pelembap · Sunscreen SPF 30+
                  </p>
                </div>
                <div className="rounded-xl bg-[#6B1337] p-3.5 text-white">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#F5DCE4]">
                    <Moon className="h-3.5 w-3.5" />
                    <span>Malam</span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-white/90">
                    BHA 2–3×/mgg · Niacinamide · Pelembap
                  </p>
                </div>
              </div>

              <div className="mt-4 rounded-xl bg-[#FEF2F2] border border-[#FAD4D4] px-3.5 py-2.5 text-xs text-[#881337]">
                <strong className="font-semibold">Cek Bentrok Otomatis:</strong> Mendeteksi potensi
                iritasi dengan produk yang sedang kamu pakai.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Ringkasan 3 Langkah Cara Kerja */}
      <section
        id="cara-kerja"
        className="max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 border-t border-[#EFE0E5]"
      >
        <div className="max-w-2xl mb-8">
          <p className="text-xs font-semibold text-[#6B1337]">Cara Kerja NUVÉRA</p>
          <h2 className="mt-1.5 font-serif text-2xl sm:text-3xl font-semibold text-[#2B1720] text-balance">
            Tiga langkah terarah untuk mengenal kebutuhan kulitmu
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {HOW_IT_WORKS_STEPS.map((step) => (
            <article
              key={step.number}
              className="rounded-2xl bg-white border border-[#EFE0E5] p-6 sm:p-7 flex flex-col justify-between transition-transform duration-150 hover:-translate-y-0.5"
            >
              <div>
                <div className="inline-flex items-center justify-center h-10 w-10 rounded-xl bg-[#FBECEF] text-[#6B1337] font-serif text-lg font-semibold tabular-nums">
                  {step.number}
                </div>
                <h3 className="mt-5 font-serif text-xl font-semibold text-[#2B1720]">
                  {step.title}
                </h3>
                <p className="mt-2.5 text-sm text-[#5A424D] leading-relaxed">
                  {step.description}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Ringkasan Privasi UU PDP */}
      <section
        id="privasi"
        className="max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12"
      >
        <div className="rounded-2xl bg-white border border-[#EFE0E5] p-6 sm:p-8 lg:p-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-3">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#6B1337]">
                <ShieldCheck className="h-4 w-4" />
                <span>Komitmen Privasi &amp; Keamanan</span>
              </div>
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#2B1720] text-balance">
                Foto wajahmu tidak disimpan tanpa izin sesuai UU PDP
              </h2>
              <p className="text-sm sm:text-base text-[#5A424D] leading-relaxed">
                NUVÉRA dirancang agar pemula skincare bisa belajar dengan tenang tanpa khawatir
                soal privasi data biometrik maupun bias iklan merek tertentu.
              </p>
            </div>

            <div className="lg:col-span-5 space-y-3">
              <div className="flex items-start gap-3 text-sm text-[#2B1720]">
                <Lock className="h-4 w-4 text-[#6B1337] mt-1 shrink-0" />
                <span>
                  Foto hanya diproses sementara selama sesi berjalan dan otomatis terhapus saat
                  analisis diulang atau ditutup.
                </span>
              </div>
              <div className="flex items-start gap-3 text-sm text-[#2B1720]">
                <CheckCircle2 className="h-4 w-4 text-[#6B1337] mt-1 shrink-0" />
                <span>
                  Dilengkapi filter keamanan otomatis untuk ibu hamil/menyusui serta saran rujuk
                  dokter untuk keluhan berat.
                </span>
              </div>
              <div className="flex items-start gap-3 text-sm text-[#2B1720]">
                <Sparkles className="h-4 w-4 text-[#6B1337] mt-1 shrink-0" />
                <span>
                  Bebas promosi brand—fokus pada nama bahan aktif, konsentrasi pemula, dan cara
                  pakai yang aman.
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer Tenang */}
      <footer className="mt-auto border-t border-[#EFE0E5] bg-white/60">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-4">
            <NuveraLogo customLogoUrl={customLogoUrl} size="sm" />
            <span className="hidden sm:inline text-[#D9B8C4]" aria-hidden="true">·</span>
            <p className="text-xs text-[#6C5560]">Know Your Skin, Know Your Ingredients.</p>
          </div>
          <p className="text-xs text-[#6C5560] text-center sm:text-right">
            Edukasi bahan aktif berbasis Knowledge Base · Bukan pengganti diagnosis medis
          </p>
        </div>
      </footer>
    </div>
  );
};
