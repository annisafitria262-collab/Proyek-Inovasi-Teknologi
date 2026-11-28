import React from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ChevronRight,
  HeartHandshake,
  Moon,
  RotateCcw,
  ShieldAlert,
  Sun,
} from 'lucide-react';
import type { RecommendedIngredient, SkinAnalysisResult } from '../types/skincare';

interface RecommendationsStepProps {
  result: SkinAnalysisResult;
  onSelectIngredient: (rec: RecommendedIngredient) => void;
  onBackToResult: () => void;
  onRestart: () => void;
}

export const RecommendationsStep: React.FC<RecommendationsStepProps> = ({
  result,
  onSelectIngredient,
  onBackToResult,
  onRestart,
}) => {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-7">
      {/* Header Judul */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#6B1337]">
            Kulit {result.skinType} · Rekomendasi Netral Merek
          </p>
          <h1 className="mt-1.5 font-serif text-3xl sm:text-4xl font-semibold text-[#2B1720] text-balance">
            Bahan aktif untukmu
          </h1>
          <p className="mt-2 text-sm sm:text-base text-[#5A424D]">
            Cari produk yang mengandung bahan berikut, merek apa pun.
          </p>
        </div>

        <button
          type="button"
          onClick={onBackToResult}
          className="inline-flex items-center gap-1.5 self-start sm:self-auto px-4 py-2 text-sm font-medium text-[#6B1337] bg-white hover:bg-[#FBECEF] border border-[#EFE0E5] rounded-xl transition-colors cursor-pointer whitespace-nowrap"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Kembali ke Hasil Analisis</span>
        </button>
      </div>

      {/* Banner Filter Keamanan Ibu Hamil / Menyusui */}
      {result.pregnancyFilterActive && (
        <div
          role="status"
          className="rounded-2xl bg-[#EEF7F1] border border-[#C6E3CF] p-5 flex items-start gap-3.5"
        >
          <div className="h-10 w-10 rounded-xl bg-[#D9EFE0] text-[#1D5E3A] flex items-center justify-center shrink-0 mt-0.5">
            <HeartHandshake className="h-5 w-5" />
          </div>
          <div className="space-y-1">
            <h2 className="font-sans text-sm sm:text-base font-bold text-[#174B2E]">
              Filter Keamanan Ibu Hamil/Menyusui Aktif ({result.specialConditionLabel})
            </h2>
            <p className="text-sm text-[#24593B] leading-relaxed">
              {result.replacedIngredientsNote}
            </p>
          </div>
        </div>
      )}

      {/* Tata Letak 2 Kolom Desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        {/* Kolom Kiri: Daftar 3–4 Kartu Bahan Aktif */}
        <section className="lg:col-span-7 space-y-4" aria-label="Daftar Rekomendasi Bahan Aktif">
          {result.recommendations.map((rec) => {
            const isPrimary = rec.priority === 'Utama';
            return (
              <article
                key={rec.ingredient.id}
                onClick={() => onSelectIngredient(rec)}
                className="group rounded-2xl bg-white border border-[#EFE0E5] hover:border-[#C996A8] p-5 sm:p-6 transition-all duration-150 hover:-translate-y-0.5 shadow-[0_6px_22px_rgba(107,19,55,0.03)] cursor-pointer"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs text-[#6C5560]">{rec.ingredient.category}</p>
                    <h2 className="mt-1 font-serif text-xl sm:text-2xl font-semibold text-[#2B1720] group-hover:text-[#6B1337] transition-colors">
                      {rec.ingredient.name}
                    </h2>
                  </div>

                  <span
                    className={`px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 ${
                      isPrimary
                        ? 'bg-[#6B1337] text-white'
                        : 'bg-[#FBECEF] text-[#6B1337]'
                    }`}
                  >
                    {rec.priority}
                  </span>
                </div>

                <p className="mt-3 text-sm text-[#4A353F] leading-relaxed">
                  {rec.customNote || rec.ingredient.summary}
                </p>

                <div className="mt-4 pt-4 border-t border-[#F4E8EC] flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs font-medium text-[#6C5560] tabular-nums">
                    {rec.ingredient.frequencyLabel}
                  </span>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectIngredient(rec);
                    }}
                    className="inline-flex items-center gap-1 text-sm font-semibold text-[#6B1337] hover:text-[#520D29] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <span>Lihat Detail &amp; Cara Pakai</span>
                    <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </section>

        {/* Kolom Kanan: Jadwal Pemakaian & Peringatan Bahan Bentrok */}
        <aside className="lg:col-span-5 space-y-6">
          {/* 1. Jadwal Pemakaian */}
          <section className="rounded-2xl bg-white border border-[#EFE0E5] p-5 sm:p-6 space-y-4">
            <div>
              <h2 className="font-serif text-xl font-semibold text-[#2B1720]">
                Jadwal Pemakaian
              </h2>
              <p className="mt-1 text-xs text-[#6C5560]">
                Urutan rutinitas pagi dan malam menyesuaikan bahan aktif di sebelah kiri.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {/* Kartu Pagi (Soft Pink, Teks Marun) */}
              <div className="rounded-2xl bg-[#FBECEF] border border-[#F2D5DF] p-4 text-[#6B1337] flex flex-col">
                <div className="flex items-center gap-2 font-semibold text-sm pb-2.5 border-b border-[#EAC3D1]">
                  <Sun className="h-4 w-4 shrink-0" />
                  <span>Pagi</span>
                </div>
                <ul className="mt-3 space-y-2.5 text-xs sm:text-sm">
                  {result.schedule.morning.map((item, idx) => (
                    <li key={`${item.label}-${idx}`} className="leading-snug">
                      <p className="font-semibold text-[#520D29]">{item.label}</p>
                      <p className="text-xs text-[#7D3A56] mt-0.5">{item.detail}</p>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Kartu Malam (Deep Burgundy, Teks Putih) */}
              <div className="rounded-2xl bg-[#6B1337] p-4 text-white flex flex-col">
                <div className="flex items-center gap-2 font-semibold text-sm pb-2.5 border-b border-white/15">
                  <Moon className="h-4 w-4 shrink-0 text-[#F5DCE4]" />
                  <span>Malam</span>
                </div>
                <ul className="mt-3 space-y-2.5 text-xs sm:text-sm">
                  {result.schedule.evening.map((item, idx) => (
                    <li key={`${item.label}-${idx}`} className="leading-snug">
                      <p className="font-semibold text-white">{item.label}</p>
                      <p className="text-xs text-[#F5DCE4]/90 mt-0.5">{item.detail}</p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          {/* 2. Peringatan Bahan Bentrok (Hindari Dulu) */}
          <section className="rounded-2xl bg-[#FEF2F2] border border-[#F5C2C7] p-5 sm:p-6 space-y-4">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="h-5 w-5 text-[#9F1239] shrink-0 mt-0.5" />
              <div>
                <h2 className="font-serif text-xl font-semibold text-[#7F1D1D]">
                  Peringatan Bahan Bentrok (Hindari Dulu)
                </h2>
                <p className="mt-1 text-xs text-[#881337]">
                  {result.hasDirectConflict
                    ? 'Terdeteksi kombinasi yang perlu diwaspadai dari bahan yang sedang kamu pakai.'
                    : 'Kamu belum memakai bahan aktif berisiko bentrok. Tetap perhatikan panduan umum berikut:'}
                </p>
              </div>
            </div>

            <div className="space-y-3">
              {result.conflictAlerts.map((alert) => (
                <div
                  key={alert.id}
                  className="rounded-xl bg-white/90 border border-[#F7D0D5] p-4 space-y-1.5"
                >
                  <div className="flex items-start gap-2">
                    <ShieldAlert className="h-4 w-4 text-[#B91C1C] shrink-0 mt-0.5" />
                    <h3 className="font-sans text-sm font-bold text-[#7F1D1D]">
                      {alert.title}
                    </h3>
                  </div>
                  <p className="text-xs sm:text-sm text-[#5C1A28] leading-relaxed">
                    {alert.explanation}
                  </p>
                  <p className="text-xs font-medium text-[#881337] pt-1">
                    Solusi aman: {alert.actionTip}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </aside>
      </div>

      {/* Tombol Navigasi Bawah */}
      <div className="pt-4 border-t border-[#EFE0E5] flex flex-col sm:flex-row items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToResult}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-[#6B1337] bg-white hover:bg-[#FBECEF] border border-[#E7D4DB] rounded-xl transition-colors cursor-pointer whitespace-nowrap"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Kembali ke Hasil Analisis</span>
        </button>

        <button
          type="button"
          onClick={onRestart}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#6B1337] hover:bg-[#520D29] rounded-xl transition-colors cursor-pointer whitespace-nowrap"
        >
          <RotateCcw className="h-4 w-4" />
          <span>Mulai Analisis Ulang</span>
        </button>
      </div>
    </div>
  );
};
