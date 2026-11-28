import React, { useEffect } from 'react';
import {
  AlertTriangle,
  Ban,
  CheckCircle2,
  HeartHandshake,
  Lightbulb,
  X,
} from 'lucide-react';
import type { RecommendedIngredient } from '../types/skincare';

interface IngredientDetailModalProps {
  recommendation: RecommendedIngredient | null;
  onClose: () => void;
}

export const IngredientDetailModal: React.FC<IngredientDetailModalProps> = ({
  recommendation,
  onClose,
}) => {
  useEffect(() => {
    if (!recommendation) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [recommendation, onClose]);

  if (!recommendation) return null;

  const { ingredient, priority } = recommendation;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-end bg-[#2B1720]/45 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ingredient-detail-title"
      onClick={onClose}
    >
      {/* Drawer kanan yang lega di desktop, full-width rapi di mobile */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-xl h-full bg-[#FDF7F8] border-l border-[#EFE0E5] shadow-2xl flex flex-col overflow-hidden"
      >
        {/* Header Drawer */}
        <div className="bg-white border-b border-[#EFE0E5] px-6 py-5 flex items-start justify-between gap-4 shrink-0">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#6C5560]">
              <span className="font-semibold text-[#6B1337]">{priority}</span>
              <span aria-hidden="true">·</span>
              <span>{ingredient.category}</span>
            </div>
            <h2
              id="ingredient-detail-title"
              className="mt-1 font-serif text-2xl sm:text-3xl font-semibold text-[#2B1720]"
            >
              {ingredient.name}
            </h2>
            <p className="mt-1 text-xs text-[#6B1337]">
              Disusun LLM + RAG dari Knowledge Base Tervalidasi
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail bahan aktif"
            className="h-9 w-9 rounded-xl inline-flex items-center justify-center text-[#6C5560] hover:text-[#6B1337] hover:bg-[#FBECEF] transition-colors cursor-pointer shrink-0"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Konten Scrollable */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-5">
          {/* Status keamanan hamil/menyusui */}
          {ingredient.pregnancySafe && (
            <div className="rounded-xl bg-[#EEF7F1] border border-[#C6E3CF] px-4 py-2.5 flex items-center gap-2 text-xs font-medium text-[#1D5E3A]">
              <HeartHandshake className="h-4 w-4 shrink-0" />
              <span>Tergolong bahan lembut &amp; umumnya aman untuk ibu hamil/menyusui.</span>
            </div>
          )}

          {/* 1. Penjelasan fungsi untuk pemula */}
          <section className="rounded-2xl bg-white border border-[#EFE0E5] p-5 space-y-2">
            <h3 className="font-serif text-lg font-semibold text-[#2B1720]">
              Apa fungsinya untuk kulitmu?
            </h3>
            <p className="text-sm text-[#4A353F] leading-relaxed">
              {ingredient.beginnerExplanation}
            </p>
          </section>

          {/* 2. Cara pakai & konsentrasi aman */}
          <section className="rounded-2xl bg-white border border-[#EFE0E5] p-5 space-y-3.5">
            <h3 className="font-serif text-lg font-semibold text-[#2B1720]">
              Cara pakai &amp; konsentrasi aman untuk pemula
            </h3>
            <dl className="divide-y divide-[#F4E8EC] text-sm">
              <div className="py-2.5 grid grid-cols-1 sm:grid-cols-3 gap-1">
                <dt className="text-xs font-medium text-[#6C5560]">Konsentrasi aman</dt>
                <dd className="sm:col-span-2 font-medium text-[#2B1720] tabular-nums">
                  {ingredient.safeConcentration}
                </dd>
              </div>
              <div className="py-2.5 grid grid-cols-1 sm:grid-cols-3 gap-1">
                <dt className="text-xs font-medium text-[#6C5560]">Waktu &amp; frekuensi</dt>
                <dd className="sm:col-span-2 font-medium text-[#2B1720] tabular-nums">
                  {ingredient.frequencyLabel}
                </dd>
              </div>
              <div className="py-2.5 grid grid-cols-1 sm:grid-cols-3 gap-1">
                <dt className="text-xs font-medium text-[#6C5560]">Area oles</dt>
                <dd className="sm:col-span-2 text-[#4A353F]">{ingredient.applicationArea}</dd>
              </div>
              <div className="pt-2.5 grid grid-cols-1 sm:grid-cols-3 gap-1">
                <dt className="text-xs font-medium text-[#6C5560]">Cara aplikasi</dt>
                <dd className="sm:col-span-2 text-[#4A353F] leading-relaxed">
                  {ingredient.applicationNotes}
                </dd>
              </div>
            </dl>
          </section>

          {/* 3. Efek wajar vs Tanda iritasi */}
          <section className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="rounded-2xl bg-white border border-[#EFE0E5] p-4 space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1D5E3A]">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>Efek Wajar</span>
              </div>
              <p className="text-xs sm:text-sm text-[#4A353F] leading-relaxed">
                {ingredient.normalReaction}
              </p>
            </div>

            <div className="rounded-2xl bg-[#FFF8E6] border border-[#F2DFB0] p-4 space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#9A6700]">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>Tanda Iritasi (Hentikan Dulu)</span>
              </div>
              <p className="text-xs sm:text-sm text-[#6E4D08] leading-relaxed">
                {ingredient.irritationSigns}
              </p>
            </div>
          </section>

          {/* 4. Jangan digabung bersamaan dengan... */}
          <section className="rounded-2xl bg-[#FEF2F2] border border-[#F5C2C7] p-5 space-y-3">
            <div className="flex items-center gap-2 text-[#881337]">
              <Ban className="h-4 w-4 shrink-0" />
              <h3 className="font-sans text-sm font-bold">
                Jangan digabung bersamaan dengan...
              </h3>
            </div>
            <ul className="space-y-2">
              {ingredient.avoidCombiningWith.map((item) => (
                <li
                  key={item}
                  className="rounded-xl bg-white/90 border border-[#F7D0D5] px-3.5 py-2 text-xs sm:text-sm text-[#6B122B]"
                >
                  {item}
                </li>
              ))}
            </ul>
          </section>

          {/* 5. Tips memilih produk (Netral Merek) */}
          <section className="rounded-2xl bg-white border border-[#EFE0E5] p-5 space-y-2">
            <div className="flex items-center gap-2 text-[#6B1337]">
              <Lightbulb className="h-4 w-4 shrink-0" />
              <h3 className="font-sans text-sm font-bold">Tips Memilih Produk (Netral Merek)</h3>
            </div>
            <p className="text-sm text-[#4A353F] leading-relaxed">
              {ingredient.brandNeutralTip}
            </p>
          </section>
        </div>

        {/* Footer Drawer */}
        <div className="bg-white border-t border-[#EFE0E5] px-6 py-4 flex justify-end shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2.5 text-sm font-semibold text-white bg-[#6B1337] hover:bg-[#520D29] rounded-xl transition-colors cursor-pointer"
          >
            Mengerti, Tutup Detail
          </button>
        </div>
      </div>
    </div>
  );
};
