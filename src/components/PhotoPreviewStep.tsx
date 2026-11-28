import React from 'react';
import { ArrowRight, CheckCircle2, RefreshCw, SlidersHorizontal } from 'lucide-react';
import { getDemoProfileById } from '../data/demoProfiles';
import type { PhotoCaptureState } from '../types/skincare';
import { DemoFaceIllustration } from './DemoFaceIllustration';

interface PhotoPreviewStepProps {
  photo: PhotoCaptureState;
  onRetake: () => void;
  onToggleLowConfidence: (enabled: boolean) => void;
  onStartAnalysis: () => void;
}

export const PhotoPreviewStep: React.FC<PhotoPreviewStepProps> = ({
  photo,
  onRetake,
  onToggleLowConfidence,
  onStartAnalysis,
}) => {
  const demoProfile = getDemoProfileById(photo.demoProfileId);

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <div className="mb-7">
        <p className="text-xs font-semibold text-[#6B1337]">Langkah 2 dari 3 · Pratinjau Foto</p>
        <h1 className="mt-1.5 font-serif text-3xl sm:text-4xl font-semibold text-[#2B1720] text-balance">
          Pastikan fotomu terlihat jelas
        </h1>
        <p className="mt-2 text-sm sm:text-base text-[#5A424D]">
          Foto diproses sementara sesuai UU PDP dan tidak disimpan. Periksa hasilnya sebelum
          dilanjutkan ke analisis AI.
        </p>
      </div>

      <div className="rounded-2xl bg-white border border-[#EFE0E5] p-6 sm:p-8 space-y-6 shadow-[0_8px_28px_rgba(107,19,55,0.04)]">
        {/* Area Visual Pratinjau */}
        {photo.source === 'demo' && photo.demoProfileId ? (
          <div className="space-y-3">
            <DemoFaceIllustration profileId={photo.demoProfileId} />
            {demoProfile && (
              <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-[#5A424D]">
                <span>
                  Mode Demo Aktif: <strong className="text-[#2B1720]">{demoProfile.name}</strong>
                </span>
                <span>{demoProfile.visualCue}</span>
              </div>
            )}
          </div>
        ) : photo.imageDataUrl ? (
          <div className="relative w-full aspect-[4/3] sm:aspect-[16/11] rounded-2xl overflow-hidden bg-[#2B1720] border border-[#EFE0E5]">
            <img
              src={photo.imageDataUrl}
              alt="Pratinjau foto wajah untuk analisis kulit"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white/95 text-xs font-medium text-[#2B1720] border border-[#EFE0E5]">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#15803D]" />
                <span>Foto siap diproses</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white/95 text-xs font-medium text-[#2B1720] border border-[#EFE0E5]">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#15803D]" />
                <span>Wajah terdeteksi</span>
              </span>
            </div>
          </div>
        ) : null}

        {/* Tombol Foto Ulang & Lanjut Analisis AI */}
        <div className="flex flex-col-reverse sm:flex-row items-center justify-end gap-3 pt-1">
          <button
            type="button"
            onClick={onRetake}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-[#6B1337] bg-white hover:bg-[#FBECEF] border border-[#E7D4DB] rounded-xl transition-colors cursor-pointer whitespace-nowrap"
          >
            <RefreshCw className="h-4 w-4" />
            <span>Foto Ulang</span>
          </button>

          <button
            type="button"
            onClick={onStartAnalysis}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3 text-sm sm:text-base font-semibold text-white bg-[#6B1337] hover:bg-[#520D29] rounded-xl transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>Lanjut Analisis AI</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        {/* Switch Simulasi Kondisi Foto Kurang Jelas (Model Ragu) */}
        <div className="pt-5 border-t border-[#F3E6EA]">
          <div className="rounded-xl bg-[#FDF7F8] border border-[#EFE0E5] px-4 py-3.5 flex items-center justify-between gap-4">
            <div className="flex items-start gap-2.5">
              <SlidersHorizontal className="h-4 w-4 text-[#6B1337] mt-0.5 shrink-0" />
              <div>
                <label
                  htmlFor="simulate-low-confidence"
                  className="text-sm font-medium text-[#2B1720] cursor-pointer"
                >
                  Simulasikan kondisi foto kurang jelas (Model Ragu)
                </label>
                <p className="text-xs text-[#6C5560] mt-0.5">
                  Aktifkan opsi ini saat demo untuk melihat layar klarifikasi ulang ketika
                  pencahayaan foto kurang ideal.
                </p>
              </div>
            </div>

            <button
              id="simulate-low-confidence"
              type="button"
              role="switch"
              aria-checked={photo.simulateLowConfidence}
              onClick={() => onToggleLowConfidence(!photo.simulateLowConfidence)}
              className={`relative inline-flex h-6 w-11 shrink-0 rounded-full transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6B1337] focus-visible:ring-offset-2 ${
                photo.simulateLowConfidence ? 'bg-[#6B1337]' : 'bg-[#DEC9D1]'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow transform transition-transform duration-200 mt-0.5 ${
                  photo.simulateLowConfidence ? 'translate-x-5.5' : 'translate-x-0.5'
                }`}
              />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
