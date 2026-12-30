import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Camera,
  CheckCircle2,
  Eye,
  ShieldAlert,
  Sparkles,
  Stethoscope,
} from 'lucide-react';
import type { SkinAnalysisResult } from '../types/skincare';

interface AnalysisResultStepProps {
  result: SkinAnalysisResult;
  onViewRecommendations: () => void;
}

export const AnalysisResultStep: React.FC<AnalysisResultStepProps> = ({
  result,
  onViewRecommendations,
}) => {
  const visualObs = result.visualObservation;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-6">
      <div>
        <p className="text-xs font-semibold text-[#6B1337]">Langkah 3 dari 3 · Hasil Analisis</p>
        <h1 className="mt-1.5 font-serif text-3xl sm:text-4xl font-semibold text-[#2B1720] text-balance">
          Hasil analisis kulitmu
        </h1>
        <p className="mt-2 text-sm sm:text-base text-[#5A424D]">
          Ringkasan berikut dirangkum dari pembacaan foto wajah dan jawaban kuesioner yang baru kamu
          isi.
        </p>
      </div>

      {/* Kartu Utama Jenis Kulit Terdeteksi */}
      <section className="rounded-2xl bg-white border border-[#EFE0E5] p-6 sm:p-8 shadow-[0_8px_28px_rgba(107,19,55,0.04)] space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-6 border-b border-[#F3E6EA]">
          <div className="space-y-2">
            <p className="text-xs font-medium text-[#6C5560]">Jenis kulit terdeteksi</p>
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="font-serif text-4xl sm:text-5xl font-semibold text-[#6B1337] leading-none">
                {result.skinType}
              </h2>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#FBECEF] text-[#6B1337] text-xs font-semibold">
                <CheckCircle2 className="h-3.5 w-3.5"/>
                <span>{result.confidenceLabel}</span>
              </span>
            </div>
          </div>

          <p className="text-xs text-[#6C5560] sm:text-right">{result.sourceNote}</p>
        </div>

        <p className="text-base text-[#2B1720] leading-relaxed">{result.skinTypeExplanation}</p>

        {/* Kartu Pengamatan Visual AI (Gemini Vision) */}
        {visualObs?.isLiveVision ? (
          <div className="rounded-2xl bg-[#FDF7F8] border border-[#EAD4DC] p-5 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-[#6B1337]">
                <div className="h-8 w-8 rounded-lg bg-[#FBECEF] flex items-center justify-center shrink-0">
                  <Eye className="h-4 w-4"/>
                </div>
                <div>
                  <h3 className="font-sans text-sm font-bold text-[#2B1720]">
                    Catatan Pengamatan Visual AI
                  </h3>
                  <p className="text-[11px] text-[#6C5560]">{visualObs.lightingNote}</p>
                </div>
              </div>

              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#6B1337] text-white text-[11px] font-semibold">
                <Sparkles className="h-3 w-3"/>
                <span>Gemini Vision</span>
              </span>
            </div>

            <p className="text-sm text-[#3B242E] leading-relaxed">{visualObs.summary}</p>

            {visualObs.highlights.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-0.5">
                {visualObs.highlights.map((cue, idx) => (
                  <span
                    key={`${cue}-${idx}`}
                    className="inline-flex items-center px-3 py-1 rounded-lg bg-white border border-[#EEDAE1] text-xs font-medium text-[#5A2A3E]"
                  >
                    {cue}
                  </span>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="rounded-xl bg-[#FAF6F7] border border-dashed border-[#E5D3DA] px-4 py-3 flex items-center gap-3 text-xs text-[#6C5560]">
            <Camera className="h-4 w-4 text-[#8C4A63] shrink-0"/>
            <span>
              Mode profil demo aktif. Unggah atau ambil foto wajah asli untuk menampilkan{' '}
              <strong className="text-[#520D29]">Catatan Pengamatan Visual Gemini Vision</strong>{' '}
              secara langsung.
            </span>
          </div>
        )}

        {/* Keluhan yang terdeteksi */}
        <div className="space-y-2.5 pt-1">
          <h3 className="font-sans text-sm font-semibold text-[#2B1720]">
            Keluhan yang terdeteksi
          </h3>
          <div className="flex flex-wrap gap-2">
            {result.detectedConcerns.map((concern) => {
              const isSevere = concern === 'Jerawat besar & nyeri';
              return (
                <span
                  key={concern}
                  className={`inline-flex items-center px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-medium border ${
                    isSevere
                      ? 'bg-[#FEF2F2] border-[#F5C6CB] text-[#881337]'
                      : 'bg-[#FDF7F8] border-[#EFE0E5] text-[#3B242E]'
                  }`}
                >
                  {concern}
                </span>
              );
            })}
          </div>
        </div>
      </section>

      {/* Logika Dinamis: Kotak Saran Rujuk Dokter Kulit jika "Jerawat besar & nyeri" dipilih */}
      {result.requiresDoctorReferral && (
        <section
          role="alert"
          className="rounded-2xl bg-[#FEF2F2] border border-[#F5B8C0] p-5 sm:p-6 flex items-start gap-4"
        >
          <div className="h-10 w-10 rounded-xl bg-[#FCE2E5] text-[#9F1239] flex items-center justify-center shrink-0 mt-0.5">
            <Stethoscope className="h-5 w-5"/>
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-[#881337]">
              <ShieldAlert className="h-4 w-4 shrink-0"/>
              <h3 className="font-sans text-base font-bold">
                Saran Rujuk ke Dokter Kulit (Sp.KK / Sp.DVE)
              </h3>
            </div>
            <p className="text-sm text-[#6B122B] leading-relaxed">
              Kamu menandai keluhan <strong>Jerawat besar &amp; nyeri</strong> (kemungkinan jerawat
              nodul atau kistik). Kondisi ini berada di lapisan kulit lebih dalam sehingga produk
              skincare bebas (OTC) saja sering kali belum cukup dan penggunaan bahan aktif keras
              tanpa pengawasan justru dapat memperparah peradangan atau meninggalkan bekas bopeng.
            </p>
            <p className="text-xs font-medium text-[#881337] pt-1">
              Saran NUVÉRA: Konsultasikan langsung ke dokter spesialis kulit (Sp.KK / Sp.DVE)
              sebelum mencoba bahan aktif berkadar tinggi, sambil menjaga pembersih dan pelembap
              tetap lembut.
            </p>
          </div>
        </section>
      )}

      {/* Kotak Disclaimer Kuning Lembut */}
      <section className="rounded-2xl bg-[#FFF8E6] border border-[#F2DFB0] p-5 flex items-start gap-3.5">
        <AlertTriangle className="h-5 w-5 text-[#9A6700] shrink-0 mt-0.5"/>
        <p className="text-sm text-[#6E4D08] leading-relaxed">
          Hasil ini perkiraan, bukan diagnosis medis. Jika jerawatmu besar dan nyeri, konsultasikan
          ke dokter kulit.
        </p>
      </section>

      {/* CTA Utama */}
      <div className="pt-2 flex justify-end">
        <button
          type="button"
          onClick={onViewRecommendations}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 text-base font-semibold text-white bg-[#6B1337] hover:bg-[#520D29] rounded-xl transition-colors cursor-pointer shadow-sm whitespace-nowrap"
        >
          <span>Lihat Bahan Aktif yang Cocok</span>
          <ArrowRight className="h-4 w-4"/>
        </button>
      </div>
    </div>
  );
};