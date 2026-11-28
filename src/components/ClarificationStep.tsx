import React, { useState } from 'react';
import { AlertTriangle, ArrowRight, Check, RefreshCw } from 'lucide-react';

interface ClarificationStepProps {
  onRetakePhoto: () => void;
  onConfirm: (answer: 'ya' | 'tidak') => void;
}

export const ClarificationStep: React.FC<ClarificationStepProps> = ({
  onRetakePhoto,
  onConfirm,
}) => {
  const [answer, setAnswer] = useState<'ya' | 'tidak' | null>(null);

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <div className="rounded-2xl bg-white border border-[#EFE0E5] p-6 sm:p-8 space-y-6 shadow-[0_12px_36px_rgba(107,19,55,0.05)]">
        {/* Kotak pemberitahuan model ragu */}
        <div className="rounded-xl bg-[#FFF8E6] border border-[#F2DFB0] p-4 flex items-start gap-3">
          <AlertTriangle className="h-5 w-5 text-[#9A6700] shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-[#5C3D00]">
              Pencahayaan foto kurang jelas — Model membutuhkan 1 konfirmasi singkat
            </p>
            <p className="mt-1 text-xs sm:text-sm text-[#6E4D08] leading-relaxed">
              Hasil pembacaan foto belum 100% yakin karena cahaya agak redup atau bayangan di area
              wajah. Jawab satu pertanyaan singkat di bawah ini agar rekomendasi bahan aktif tetap
              tepat.
            </p>
          </div>
        </div>

        <div>
          <p className="text-xs font-semibold text-[#6B1337]">Klarifikasi Ulang</p>
          <h1 className="mt-1 font-serif text-2xl sm:text-3xl font-semibold text-[#2B1720] text-balance">
            Bantu kami memastikan kondisi kulitmu
          </h1>
        </div>

        {/* Pertanyaan Konfirmasi */}
        <div className="rounded-2xl bg-[#FDF7F8] border border-[#EFE0E5] p-5 space-y-4">
          <p className="text-base font-semibold text-[#2B1720] leading-snug">
            Apakah area dahi dan hidungmu terasa cepat berminyak di siang hari?
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setAnswer('ya')}
              aria-pressed={answer === 'ya'}
              className={`flex items-center justify-between px-4 py-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                answer === 'ya'
                  ? 'bg-[#6B1337] border-[#6B1337] text-white'
                  : 'bg-white border-[#E7D4DB] text-[#2B1720] hover:border-[#6B1337] hover:bg-[#FBECEF]'
              }`}
            >
              <div>
                <p className="text-sm font-semibold">Ya, cepat berminyak</p>
                <p
                  className={`text-xs mt-0.5 ${
                    answer === 'ya' ? 'text-[#F5DCE4]' : 'text-[#6C5560]'
                  }`}
                >
                  Terutama di zona T (dahi &amp; hidung)
                </p>
              </div>
              {answer === 'ya' && <Check className="h-4 w-4 shrink-0" />}
            </button>

            <button
              type="button"
              onClick={() => setAnswer('tidak')}
              aria-pressed={answer === 'tidak'}
              className={`flex items-center justify-between px-4 py-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                answer === 'tidak'
                  ? 'bg-[#6B1337] border-[#6B1337] text-white'
                  : 'bg-white border-[#E7D4DB] text-[#2B1720] hover:border-[#6B1337] hover:bg-[#FBECEF]'
              }`}
            >
              <div>
                <p className="text-sm font-semibold">Tidak terlalu berminyak</p>
                <p
                  className={`text-xs mt-0.5 ${
                    answer === 'tidak' ? 'text-[#F5DCE4]' : 'text-[#6C5560]'
                  }`}
                >
                  Cenderung normal, kering, atau tertarik
                </p>
              </div>
              {answer === 'tidak' && <Check className="h-4 w-4 shrink-0" />}
            </button>
          </div>
        </div>

        {/* Tombol Aksi */}
        <div className="flex flex-col-reverse sm:flex-row items-center justify-between gap-3 pt-1">
          <button
            type="button"
            onClick={onRetakePhoto}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-[#6B1337] bg-white hover:bg-[#FBECEF] border border-[#E7D4DB] rounded-xl transition-colors cursor-pointer whitespace-nowrap"
          >
            <RefreshCw className="h-4 w-4" />
            <span>Foto Ulang</span>
          </button>

          <button
            type="button"
            disabled={!answer}
            onClick={() => answer && onConfirm(answer)}
            className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3 text-sm sm:text-base font-semibold rounded-xl transition-colors whitespace-nowrap ${
              answer
                ? 'bg-[#6B1337] hover:bg-[#520D29] text-white cursor-pointer'
                : 'bg-[#E5D2D9] text-[#947783] cursor-not-allowed'
            }`}
          >
            <span>Konfirmasi &amp; Lihat Hasil</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
