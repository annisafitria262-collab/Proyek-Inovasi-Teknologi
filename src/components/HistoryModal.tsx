import React from 'react';
import {
  ArrowRight,
  Clock,
  HeartHandshake,
  History,
  ShieldCheck,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import type { AnalysisHistoryItem } from '../services/historyStorage';

interface HistoryModalProps {
  isOpen: boolean;
  items: AnalysisHistoryItem[];
  onClose: () => void;
  onSelectItem: (item: AnalysisHistoryItem, targetStep: 'result' | 'recommendations') => void;
  onDeleteItem: (id: string) => void;
  onClearAll: () => void;
}

function formatDateTime(isoDate: string): string {
  try {
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(isoDate));
  } catch {
    return isoDate;
  }
}

export const HistoryModal: React.FC<HistoryModalProps> = ({
  isOpen,
  items,
  onClose,
  onSelectItem,
  onDeleteItem,
  onClearAll,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2B1720]/45 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="history-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[85vh] rounded-2xl bg-[#FDF7F8] border border-[#EFE0E5] shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Modal */}
        <div className="px-6 py-5 bg-white border-b border-[#EFE0E5] flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="h-10 w-10 rounded-xl bg-[#FBECEF] text-[#6B1337] flex items-center justify-center shrink-0">
              <History className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="history-modal-title"
                className="font-serif text-xl sm:text-2xl font-semibold text-[#2B1720]"
              >
                Riwayat Analisis Kulit
              </h2>
              <p className="mt-0.5 text-xs sm:text-sm text-[#5A424D]">
                Buka kembali hasil kulit dan daftar bahan aktifmu sebelumnya kapan saja.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup riwayat"
            className="p-2 rounded-xl text-[#6C5560] hover:text-[#6B1337] hover:bg-[#FBECEF] transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Catatan Privasi UU PDP */}
        <div className="px-6 py-3 bg-[#FBECEF]/60 border-b border-[#EFE0E5] flex items-center gap-2.5 text-xs text-[#5A2A3E]">
          <ShieldCheck className="h-4 w-4 text-[#6B1337] shrink-0" />
          <span>
            Disimpan lokal hanya di browser perangkatmu (<strong>tanpa foto wajah</strong>) sesuai
            prinsip privasi UU PDP.
          </span>
        </div>

        {/* Daftar Riwayat */}
        <div className="flex-1 overflow-y-auto p-6 space-y-3.5">
          {items.length === 0 ? (
            <div className="rounded-2xl bg-white border border-dashed border-[#E2CCD4] p-8 text-center space-y-2">
              <div className="mx-auto h-11 w-11 rounded-2xl bg-[#FDF7F8] border border-[#EFE0E5] text-[#8C4A63] flex items-center justify-center">
                <Sparkles className="h-5 w-5" />
              </div>
              <p className="text-sm font-semibold text-[#2B1720]">Belum ada riwayat tersimpan</p>
              <p className="text-xs text-[#6C5560] max-w-sm mx-auto leading-relaxed">
                Setiap kali kamu menyelesaikan analisis kulit, ringkasan jenis kulit dan rekomendasi
                bahan aktifnya akan otomatis tersimpan di sini.
              </p>
            </div>
          ) : (
            items.map((item) => {
              const { result } = item;
              return (
                <article
                  key={item.id}
                  className="rounded-2xl bg-white border border-[#EFE0E5] p-4 sm:p-5 space-y-3 shadow-[0_4px_16px_rgba(107,19,55,0.03)]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-serif text-xl font-semibold text-[#6B1337]">
                          Kulit {result.skinType}
                        </h3>
                        {result.pregnancyFilterActive && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#EEF7F1] text-[#1D5E3A] text-[11px] font-semibold">
                            <HeartHandshake className="h-3 w-3" />
                            <span>{result.specialConditionLabel}</span>
                          </span>
                        )}
                      </div>
                      <p className="inline-flex items-center gap-1.5 text-xs text-[#6C5560]">
                        <Clock className="h-3.5 w-3.5" />
                        <span>{formatDateTime(item.createdAt)}</span>
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onDeleteItem(item.id)}
                      aria-label="Hapus item riwayat ini"
                      className="p-2 rounded-lg text-[#8E7681] hover:text-[#9F1239] hover:bg-[#FEF2F2] transition-colors cursor-pointer shrink-0"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Keluhan */}
                  <div className="flex flex-wrap gap-1.5">
                    {result.detectedConcerns.map((concern) => (
                      <span
                        key={concern}
                        className="px-2.5 py-1 rounded-lg bg-[#FDF7F8] border border-[#EFE0E5] text-[11px] font-medium text-[#3B242E]"
                      >
                        {concern}
                      </span>
                    ))}
                  </div>

                  {/* Bahan Aktif Ringkas */}
                  <p className="text-xs text-[#5A424D] leading-relaxed">
                    <strong className="text-[#2B1720]">Bahan aktif:</strong>{' '}
                    {result.recommendations.map((rec) => rec.ingredient.shortName).join(', ')}
                  </p>

                  {/* Aksi Buka Ulang */}
                  <div className="pt-2 border-t border-[#F4E8EC] flex flex-wrap items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => onSelectItem(item, 'result')}
                      className="px-3.5 py-2 rounded-xl text-xs font-semibold text-[#6B1337] bg-white hover:bg-[#FBECEF] border border-[#E7D4DB] transition-colors cursor-pointer"
                    >
                      Lihat Hasil Analisis
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectItem(item, 'recommendations')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-white bg-[#6B1337] hover:bg-[#520D29] transition-colors cursor-pointer"
                    >
                      <span>Buka Bahan Aktif</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </article>
              );
            })
          )}
        </div>

        {/* Footer Modal */}
        {items.length > 0 && (
          <div className="px-6 py-4 bg-white border-t border-[#EFE0E5] flex items-center justify-between gap-3">
            <p className="text-xs text-[#6C5560]">
              Menampilkan {items.length} riwayat tersimpan
            </p>
            <button
              type="button"
              onClick={onClearAll}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-[#9F1239] bg-[#FEF2F2] hover:bg-[#FCE2E5] border border-[#F5C2C7] transition-colors cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Hapus Semua Riwayat</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
