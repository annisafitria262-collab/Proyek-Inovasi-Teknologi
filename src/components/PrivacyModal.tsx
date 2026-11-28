import React, { useState } from 'react';
import { AlertTriangle, ShieldCheck, X } from 'lucide-react';

interface PrivacyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAccept: () => void;
}

export const PrivacyModal: React.FC<PrivacyModalProps> = ({
  isOpen,
  onClose,
  onAccept,
}) => {
  const [agreed, setAgreed] = useState(false);

  if (!isOpen) return null;

  const handleConfirm = () => {
    if (!agreed) return;
    onAccept();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2B1720]/45 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="privacy-modal-title"
    >
      <div className="relative w-full max-w-lg rounded-2xl bg-white border border-[#EFE0E5] p-6 sm:p-8 shadow-xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup modal privasi"
          className="absolute top-5 right-5 h-9 w-9 rounded-xl inline-flex items-center justify-center text-[#6C5560] hover:text-[#6B1337] hover:bg-[#FBECEF] transition-colors cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>

        <p className="text-xs font-medium text-[#6B1337] mb-1.5">
          Persetujuan Privasi · UU PDP
        </p>
        <h2
          id="privacy-modal-title"
          className="font-serif text-2xl sm:text-3xl font-semibold text-[#2B1720] leading-tight text-balance"
        >
          Privasi &amp; Keamanan Datamu
        </h2>
        <p className="mt-2 text-sm text-[#6C5560] leading-relaxed">
          Sebelum memulai analisis kulit, pahami dua komitmen utama NUVÉRA untuk melindungi data dan kesehatan kulitmu.
        </p>

        <div className="mt-6 space-y-4">
          {/* Poin 1: UU PDP */}
          <div className="rounded-2xl bg-[#FDF7F8] border border-[#EFE0E5] p-4 flex items-start gap-3.5">
            <div className="h-9 w-9 rounded-xl bg-[#FBECEF] text-[#6B1337] flex items-center justify-center shrink-0 mt-0.5">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-sans text-sm font-semibold text-[#2B1720]">
                1. Privasi Terjaga (Sesuai UU PDP)
              </h3>
              <p className="mt-1 text-sm text-[#5A424D] leading-relaxed">
                Foto wajahmu hanya diproses sementara selama sesi analisis berlangsung dan <strong>tidak disimpan</strong> di server maupun dibagikan tanpa izin pengguna.
              </p>
            </div>
          </div>

          {/* Poin 2: Bukan Diagnosis Medis */}
          <div className="rounded-2xl bg-[#FFF8E6] border border-[#F2DFB0] p-4 flex items-start gap-3.5">
            <div className="h-9 w-9 rounded-xl bg-[#FDEFC8] text-[#9A6700] flex items-center justify-center shrink-0 mt-0.5">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-sans text-sm font-semibold text-[#5C3D00]">
                2. Edukasi Bahan Aktif, Bukan Diagnosis Medis
              </h3>
              <p className="mt-1 text-sm text-[#6E4D08] leading-relaxed">
                Hasil analisis NUVÉRA merupakan perkiraan edukatif berbasis Knowledge Base dan bukan pengganti pemeriksaan dokter spesialis kulit (Sp.KK / Sp.DVE).
              </p>
            </div>
          </div>
        </div>

        {/* Checkbox wajib */}
        <label className="mt-6 flex items-start gap-3 p-3.5 rounded-xl border border-[#EFE0E5] hover:border-[#D9B8C4] bg-white cursor-pointer transition-colors">
          <input
            type="checkbox"
            checked={agreed}
            onChange={(e) => setAgreed(e.target.checked)}
            className="mt-0.5 h-5 w-5 rounded border-[#C9A4B2] accent-[#6B1337] cursor-pointer shrink-0"
          />
          <span className="text-sm text-[#2B1720] leading-snug">
            Saya memahami dan menyetujui kebijakan privasi ini
          </span>
        </label>

        <div className="mt-6 flex flex-col-reverse sm:flex-row items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-5 py-2.5 text-sm font-medium text-[#5A424D] hover:text-[#2B1720] hover:bg-[#FBECEF] rounded-xl transition-colors cursor-pointer"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={!agreed}
            className={`w-full sm:w-auto px-6 py-2.5 text-sm font-semibold rounded-xl transition-all whitespace-nowrap ${
              agreed
                ? 'bg-[#6B1337] hover:bg-[#520D29] text-white cursor-pointer'
                : 'bg-[#E5D2D9] text-[#947783] cursor-not-allowed'
            }`}
          >
            Setuju &amp; Lanjutkan
          </button>
        </div>
      </div>
    </div>
  );
};
