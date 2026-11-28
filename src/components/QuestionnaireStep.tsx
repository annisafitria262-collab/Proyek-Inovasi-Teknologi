import React, { useState } from 'react';
import { ArrowRight, Check, Info } from 'lucide-react';
import {
  CURRENT_ACTIVE_OPTIONS,
  SENSITIVITY_OPTIONS,
  SKIN_CONCERN_OPTIONS,
  SPECIAL_CONDITION_OPTIONS,
} from '../data/knowledgeBase';
import type {
  CurrentActive,
  QuestionnaireData,
  SensitivityLevel,
  SkinConcern,
  SpecialCondition,
} from '../types/skincare';

interface QuestionnaireStepProps {
  data: QuestionnaireData;
  onChange: (next: QuestionnaireData) => void;
  onNext: () => void;
}

export const QuestionnaireStep: React.FC<QuestionnaireStepProps> = ({
  data,
  onChange,
  onNext,
}) => {
  const [validationError, setValidationError] = useState<string | null>(null);

  const toggleConcern = (concern: SkinConcern) => {
    const exists = data.concerns.includes(concern);
    const nextConcerns = exists
      ? data.concerns.filter((c) => c !== concern)
      : [...data.concerns, concern];
    onChange({ ...data, concerns: nextConcerns });
    setValidationError(null);
  };

  const selectSensitivity = (level: SensitivityLevel) => {
    onChange({ ...data, sensitivity: level });
    setValidationError(null);
  };

  const selectSpecialCondition = (condition: SpecialCondition) => {
    onChange({ ...data, specialCondition: condition });
    setValidationError(null);
  };

  const toggleCurrentActive = (active: CurrentActive) => {
    if (active === 'Belum pakai bahan aktif') {
      const alreadySelected = data.currentActives.includes('Belum pakai bahan aktif');
      onChange({
        ...data,
        currentActives: alreadySelected ? [] : ['Belum pakai bahan aktif'],
      });
      setValidationError(null);
      return;
    }

    const withoutNone = data.currentActives.filter(
      (item) => item !== 'Belum pakai bahan aktif'
    );
    const exists = withoutNone.includes(active);
    const nextActives = exists
      ? withoutNone.filter((item) => item !== active)
      : [...withoutNone, active];

    onChange({ ...data, currentActives: nextActives });
    setValidationError(null);
  };

  const isComplete =
    data.concerns.length > 0 &&
    data.sensitivity !== null &&
    data.specialCondition !== null &&
    data.currentActives.length > 0;

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (data.concerns.length === 0) {
      setValidationError('Pilih minimal satu keluhan kulit yang paling kamu rasakan saat ini.');
      return;
    }
    if (!data.sensitivity) {
      setValidationError('Pilih tingkat sensitivitas kulitmu terlebih dahulu.');
      return;
    }
    if (!data.specialCondition) {
      setValidationError('Pilih status kondisi khusus (hamil/menyusui) untuk filter keamanan.');
      return;
    }
    if (data.currentActives.length === 0) {
      setValidationError(
        'Pilih bahan aktif yang sedang dipakai saat ini, atau pilih "Belum pakai bahan aktif".'
      );
      return;
    }
    onNext();
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <div className="mb-7">
        <p className="text-xs font-semibold text-[#6B1337]">Langkah 1 dari 3 · Kuesioner Singkat</p>
        <h1 className="mt-1.5 font-serif text-3xl sm:text-4xl font-semibold text-[#2B1720] text-balance">
          Kenali kondisimu dulu
        </h1>
        <p className="mt-2 text-sm sm:text-base text-[#5A424D]">
          Isi 4 pertanyaan singkat di bawah ini agar hasil deteksi foto wajah dan cek keamanan bahan
          aktif lebih sesuai dengan kebutuhan kulitmu.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl bg-white border border-[#EFE0E5] p-6 sm:p-8 space-y-8 shadow-[0_8px_28px_rgba(107,19,55,0.04)]"
      >
        {/* Bagian 1: Keluhan kulit */}
        <fieldset className="space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <legend className="text-base font-semibold text-[#2B1720]">
              1. Keluhan kulit saat ini <span className="text-[#6B1337]">*</span>
            </legend>
            <span className="text-xs text-[#6C5560]">Bisa pilih lebih dari satu</span>
          </div>

          <div className="flex flex-wrap gap-2.5">
            {SKIN_CONCERN_OPTIONS.map((concern) => {
              const selected = data.concerns.includes(concern);
              const isSevere = concern === 'Jerawat besar & nyeri';
              return (
                <button
                  key={concern}
                  type="button"
                  onClick={() => toggleConcern(concern)}
                  aria-pressed={selected}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium border transition-all duration-150 cursor-pointer ${
                    selected
                      ? isSevere
                        ? 'bg-[#881337] border-[#881337] text-white'
                        : 'bg-[#6B1337] border-[#6B1337] text-white'
                      : 'bg-[#FDF7F8] border-[#E7D4DB] text-[#3B242E] hover:border-[#6B1337] hover:bg-[#FBECEF]'
                  }`}
                >
                  {selected && <Check className="h-4 w-4 shrink-0" />}
                  <span>{concern}</span>
                </button>
              );
            })}
          </div>
        </fieldset>

        <hr className="border-[#F3E6EA]" />

        {/* Bagian 2: Sensitivitas */}
        <fieldset className="space-y-3">
          <legend className="text-base font-semibold text-[#2B1720]">
            2. Apakah kulitmu tergolong sensitif? <span className="text-[#6B1337]">*</span>
          </legend>
          <p className="text-xs sm:text-sm text-[#6C5560]">
            Kulit sensitif biasanya mudah perih, panas, atau memerah saat mencoba produk baru.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {SENSITIVITY_OPTIONS.map((option) => {
              const selected = data.sensitivity === option;
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => selectSensitivity(option)}
                  aria-pressed={selected}
                  className={`px-4 py-3 rounded-xl text-sm font-medium border text-center transition-all duration-150 cursor-pointer ${
                    selected
                      ? 'bg-[#6B1337] border-[#6B1337] text-white'
                      : 'bg-[#FDF7F8] border-[#E7D4DB] text-[#3B242E] hover:border-[#6B1337] hover:bg-[#FBECEF]'
                  }`}
                >
                  {option}
                </button>
              );
            })}
          </div>
        </fieldset>

        <hr className="border-[#F3E6EA]" />

        {/* Bagian 3: Kondisi khusus hamil / menyusui */}
        <fieldset className="space-y-3">
          <legend className="text-base font-semibold text-[#2B1720]">
            3. Kondisi khusus — Apakah sedang hamil atau menyusui?{' '}
            <span className="text-[#6B1337]">*</span>
          </legend>
          <p className="text-xs sm:text-sm text-[#6C5560]">
            Mengaktifkan filter keamanan otomatis untuk menyaring Retinoid &amp; Salicylic Acid (BHA).
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {SPECIAL_CONDITION_OPTIONS.map((option) => {
              const selected = data.specialCondition === option;
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => selectSpecialCondition(option)}
                  aria-pressed={selected}
                  className={`px-4 py-3 rounded-xl text-sm font-medium border text-center transition-all duration-150 cursor-pointer ${
                    selected
                      ? 'bg-[#6B1337] border-[#6B1337] text-white'
                      : 'bg-[#FDF7F8] border-[#E7D4DB] text-[#3B242E] hover:border-[#6B1337] hover:bg-[#FBECEF]'
                  }`}
                >
                  {option}
                </button>
              );
            })}
          </div>
        </fieldset>

        <hr className="border-[#F3E6EA]" />

        {/* Bagian 4: Bahan aktif sedang dipakai */}
        <fieldset className="space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <legend className="text-base font-semibold text-[#2B1720]">
              4. Bahan aktif / produk skincare yang sedang dipakai saat ini{' '}
              <span className="text-[#6B1337]">*</span>
            </legend>
            <span className="text-xs text-[#6C5560]">Untuk cek potensi bahan bentrok</span>
          </div>

          <div className="flex flex-wrap gap-2.5">
            {CURRENT_ACTIVE_OPTIONS.map((active) => {
              const selected = data.currentActives.includes(active);
              return (
                <button
                  key={active}
                  type="button"
                  onClick={() => toggleCurrentActive(active)}
                  aria-pressed={selected}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium border transition-all duration-150 cursor-pointer ${
                    selected
                      ? 'bg-[#6B1337] border-[#6B1337] text-white'
                      : 'bg-[#FDF7F8] border-[#E7D4DB] text-[#3B242E] hover:border-[#6B1337] hover:bg-[#FBECEF]'
                  }`}
                >
                  {selected && <Check className="h-4 w-4 shrink-0" />}
                  <span>{active}</span>
                </button>
              );
            })}
          </div>
        </fieldset>

        {/* Pesan validasi bila belum lengkap */}
        {validationError && (
          <div
            role="alert"
            className="rounded-xl bg-[#FEF2F2] border border-[#F5C6CB] px-4 py-3 flex items-start gap-2.5 text-sm text-[#881337]"
          >
            <Info className="h-4 w-4 mt-0.5 shrink-0" />
            <span>{validationError}</span>
          </div>
        )}

        <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-xs text-[#6C5560]">
            {isComplete
              ? 'Semua bagian sudah terisi. Kamu siap lanjut ke langkah foto wajah.'
              : 'Lengkapi keempat bagian di atas untuk melanjutkan.'}
          </p>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 px-7 py-3.5 text-sm sm:text-base font-semibold text-white bg-[#6B1337] hover:bg-[#520D29] rounded-xl transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>Lanjut ke Foto Wajah</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </form>
    </div>
  );
};
