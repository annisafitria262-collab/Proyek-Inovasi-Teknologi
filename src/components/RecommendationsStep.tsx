import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  ChevronRight,
  FlaskConical,
  HeartHandshake,
  ImagePlus,
  Loader2,
  MessageCircle,
  Moon,
  RotateCcw,
  ScanLine,
  Send,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Sun,
  Trash2,
  XCircle,
} from 'lucide-react';
import { askRoutineQuestion, scanSkincareLabel } from '../services/geminiAdvisor';
import type {
  LabelScanResult,
  RecommendedIngredient,
  RoutineQaMessage,
  SkinAnalysisResult,
} from '../types/skincare';

interface RecommendationsStepProps {
  result: SkinAnalysisResult;
  onSelectIngredient: (rec: RecommendedIngredient) => void;
  onBackToResult: () => void;
  onRestart: () => void;
}

const SAMPLE_INGREDIENTS_TEXT =
  'Aqua, Glycerin, Niacinamide, Salicylic Acid (2%), Retinol, Butylene Glycol, Centella Asiatica Extract, Panthenol, Fragrance, Phenoxyethanol';

function resizeImageToDataUrl(file: File, maxDimension = 1280): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.onload = () => {
      const originalDataUrl = String(reader.result || '');
      const img = new Image();
      img.onerror = () => resolve(originalDataUrl);
      img.onload = () => {
        const { width, height } = img;
        if (width <= maxDimension && height <= maxDimension) {
          resolve(originalDataUrl);
          return;
        }
        const scale = Math.min(maxDimension / width, maxDimension / height);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(width * scale);
        canvas.height = Math.round(height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(originalDataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.src = originalDataUrl;
    };
    reader.readAsDataURL(file);
  });
}

function renderFormattedText(text: string): React.ReactNode {
  const normalized = text.replace(/^(\s*)[*-]\s+/gm, '$1• ');
  const tokens = normalized.split(/(\*\*[^*]+\*\*|\*[^*\n]+\*)/g);

  return tokens.map((token, idx) => {
    if (token.startsWith('**') && token.endsWith('**') && token.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-[#520D29]">
          {token.slice(2, -2)}
        </strong>
      );
    }
    if (token.startsWith('*') && token.endsWith('*') && token.length > 2) {
      return (
        <em key={idx} className="italic">
          {token.slice(1, -1)}
        </em>
      );
    }
    return <React.Fragment key={idx}>{token}</React.Fragment>;
  });
}

export const RecommendationsStep: React.FC<RecommendationsStepProps> = ({
  result,
  onSelectIngredient,
  onBackToResult,
  onRestart,
}) => {
  // --- State Fitur 1: Scan Label Komposisi Botol ---
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [scanMode, setScanMode] = useState<'photo' | 'text'>('photo');
  const [labelPreviewUrl, setLabelPreviewUrl] = useState<string | null>(null);
  const [rawIngredientsInput, setRawIngredientsInput] = useState('');
  const [isScanningLabel, setIsScanningLabel] = useState(false);
  const [labelScanError, setLabelScanError] = useState<string | null>(null);
  const [labelScanResult, setLabelScanResult] = useState<LabelScanResult | null>(null);

  // --- State Fitur 2: Tanya Cepat Rutinitas (Guarded Q&A) ---
  const [qaMessages, setQaMessages] = useState<RoutineQaMessage[]>([]);
  const [qaInput, setQaInput] = useState('');
  const [isAskingQa, setIsAskingQa] = useState(false);
  const [qaError, setQaError] = useState<string | null>(null);

  const quickQuestions: string[] = [
    'Gimana urutan pakainya sebelum makeup atau sunscreen?',
    'Kalau hari ke-3 kulit terasa cekit-cekit, harus berhenti?',
    result.pregnancyFilterActive
      ? 'Kenapa bahan tertentu tidak disarankan saat hamil/menyusui?'
      : 'Boleh langsung pakai semua bahan aktif ini di hari pertama?',
    result.hasDirectConflict
      ? 'Bagaimana jadwal selang-seling yang aman agar tidak bentrok?'
      : 'Berapa lama biasanya hasil pemakaian bahan aktif mulai terlihat?',
  ];

  const handleLabelFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLabelScanError(null);
    setLabelScanResult(null);
    setIsScanningLabel(true);

    try {
      const dataUrl = await resizeImageToDataUrl(file);
      setLabelPreviewUrl(dataUrl);
      const scanRes = await scanSkincareLabel({
        imageDataUrl: dataUrl,
        result,
      });
      setLabelScanResult(scanRes);
    } catch (err) {
      setLabelScanError(
        err instanceof Error ? err.message : 'Gagal memindai foto label komposisi.'
      );
    } finally {
      setIsScanningLabel(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleAnalyzeTextIngredients = async (textOverride?: string) => {
    const textToAnalyze = (textOverride ?? rawIngredientsInput).trim();
    if (!textToAnalyze) {
      setLabelScanError('Tempel daftar komposisi (Ingredients) terlebih dahulu.');
      return;
    }

    setLabelScanError(null);
    setLabelScanResult(null);
    setIsScanningLabel(true);

    try {
      const scanRes = await scanSkincareLabel({
        rawIngredientsText: textToAnalyze,
        result,
      });
      setLabelScanResult(scanRes);
    } catch (err) {
      setLabelScanError(
        err instanceof Error ? err.message : 'Gagal menganalisis teks komposisi.'
      );
    } finally {
      setIsScanningLabel(false);
    }
  };

  const handleResetLabelScan = () => {
    setLabelPreviewUrl(null);
    setRawIngredientsInput('');
    setLabelScanResult(null);
    setLabelScanError(null);
  };

  const handleSendQa = async (presetQuestion?: string) => {
    const questionText = (presetQuestion ?? qaInput).trim();
    if (!questionText || isAskingQa) return;

    const userMsg: RoutineQaMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: questionText,
    };

    const nextHistory = [...qaMessages, userMsg];
    setQaMessages(nextHistory);
    setQaInput('');
    setQaError(null);
    setIsAskingQa(true);

    try {
      const replyText = await askRoutineQuestion({
        question: questionText,
        result,
        history: qaMessages,
      });

      setQaMessages([
        ...nextHistory,
        {
          id: `assistant-${Date.now()}`,
          role: 'assistant',
          text: replyText,
        },
      ]);
    } catch (err) {
      setQaError(
        err instanceof Error ? err.message : 'Gagal mendapatkan jawaban AI. Coba lagi ya.'
      );
    } finally {
      setIsAskingQa(false);
    }
  };

  const getVerdictStyle = (verdict: LabelScanResult['verdict']) => {
    if (verdict === 'cocok') {
      return {
        box: 'bg-[#EEF7F1] border-[#C6E3CF] text-[#174B2E]',
        badge: 'bg-[#1D5E3A] text-white',
        icon: <CheckCircle2 className="h-5 w-5 text-[#1D5E3A] shrink-0"/>,
      };
    }
    if (verdict === 'sebaiknya_hindari') {
      return {
        box: 'bg-[#FEF2F2] border-[#F5C2C7] text-[#7F1D1D]',
        badge: 'bg-[#9F1239] text-white',
        icon: <XCircle className="h-5 w-5 text-[#9F1239] shrink-0"/>,
      };
    }
    return {
      box: 'bg-[#FFF8E6] border-[#F2DFB0] text-[#6E4D08]',
      badge: 'bg-[#9A6700] text-white',
      icon: <AlertTriangle className="h-5 w-5 text-[#9A6700] shrink-0"/>,
    };
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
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
          <ArrowLeft className="h-4 w-4"/>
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
            <HeartHandshake className="h-5 w-5"/>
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
                    <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5"/>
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
                  <Sun className="h-4 w-4 shrink-0"/>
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
                  <Moon className="h-4 w-4 shrink-0 text-[#F5DCE4]"/>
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
              <AlertTriangle className="h-5 w-5 text-[#9F1239] shrink-0 mt-0.5"/>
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
                    <ShieldAlert className="h-4 w-4 text-[#B91C1C] shrink-0 mt-0.5"/>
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

      {/* ===================================================================== */}
      {/* FITUR AI BARU 1: SCAN LABEL KOMPOSISI BOTOL SKINCARE (GEMINI VISION) */}
      {/* ===================================================================== */}
      <section className="rounded-2xl bg-white border border-[#EFE0E5] p-6 sm:p-7 shadow-[0_8px_28px_rgba(107,19,55,0.04)] space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#F4E8EC]">
          <div className="flex items-start gap-3">
            <div className="h-11 w-11 rounded-xl bg-[#FBECEF] text-[#6B1337] flex items-center justify-center shrink-0">
              <ScanLine className="h-5 w-5"/>
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-serif text-xl sm:text-2xl font-semibold text-[#2B1720]">
                  Scan Label Komposisi Produkmu
                </h2>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#6B1337] text-white text-[11px] font-semibold">
                  <Sparkles className="h-3 w-3"/>
                  <span>Gemini Vision</span>
                </span>
              </div>
              <p className="mt-1 text-xs sm:text-sm text-[#5A424D]">
                Unggah foto daftar <em>Ingredients</em> di belakang botol skincare-mu untuk cek
                keamanan, kecocokan kulit {result.skinType.toLowerCase()}, dan potensi bentrok
                secara otomatis.
              </p>
            </div>
          </div>

          <div className="inline-flex rounded-xl bg-[#FDF7F8] border border-[#EFE0E5] p-1 self-start sm:self-auto shrink-0">
            <button
              type="button"
              onClick={() => setScanMode('photo')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                scanMode === 'photo'
                  ? 'bg-[#6B1337] text-white'
                  : 'text-[#6C5560] hover:text-[#6B1337]'
              }`}
            >
              Foto Label
            </button>
            <button
              type="button"
              onClick={() => setScanMode('text')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                scanMode === 'text'
                  ? 'bg-[#6B1337] text-white'
                  : 'text-[#6C5560] hover:text-[#6B1337]'
              }`}
            >
              Tempel Teks
            </button>
          </div>
        </div>

        {/* Input Mode Foto atau Mode Teks */}
        {scanMode === 'photo' ? (
          <div className="space-y-4">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleLabelFileChange}
              className="hidden"
            />

            {!labelPreviewUrl ? (
              <button
                type="button"
                disabled={isScanningLabel}
                onClick={() => fileInputRef.current?.click()}
                className="w-full rounded-2xl border-2 border-dashed border-[#DFC4CE] hover:border-[#6B1337] bg-[#FDF7F8] hover:bg-[#FBECEF]/60 p-6 sm:p-8 transition-colors flex flex-col items-center justify-center text-center gap-2.5 cursor-pointer disabled:opacity-60"
              >
                <div className="h-12 w-12 rounded-2xl bg-white border border-[#EFE0E5] text-[#6B1337] flex items-center justify-center shadow-xs">
                  <ImagePlus className="h-6 w-6"/>
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#2B1720]">
                    Klik untuk unggah atau foto daftar Ingredients botol skincare
                  </p>
                  <p className="mt-1 text-xs text-[#6C5560]">
                    Format JPG/PNG · Pastikan tulisan komposisi terlihat jelas &amp; cukup cahaya
                  </p>
                </div>
              </button>
            ) : (
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 rounded-2xl bg-[#FDF7F8] border border-[#EFE0E5]">
                <img
                  src={labelPreviewUrl}
                  alt="Pratinjau label komposisi"
                  className="h-24 w-24 object-cover rounded-xl border border-[#E5CFD7] shrink-0"
                />
                <div className="flex-1 space-y-1">
                  <p className="text-sm font-semibold text-[#2B1720]">
                    Foto label berhasil diunggah
                  </p>
                  <p className="text-xs text-[#6C5560]">
                    Foto hanya diproses sementara oleh AI dan tidak disimpan (UU PDP).
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={isScanningLabel}
                    onClick={() => fileInputRef.current?.click()}
                    className="px-3.5 py-2 rounded-xl text-xs font-semibold text-[#6B1337] bg-white hover:bg-[#FBECEF] border border-[#E7D4DB] transition-colors cursor-pointer disabled:opacity-50"
                  >
                    Ganti Foto
                  </button>
                  <button
                    type="button"
                    disabled={isScanningLabel}
                    onClick={handleResetLabelScan}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold text-[#6C5560] bg-white hover:bg-[#FEF2F2] hover:text-[#9F1239] border border-[#E7D4DB] transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <Trash2 className="h-3.5 w-3.5"/>
                    <span>Hapus</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            <textarea
              rows={3}
              value={rawIngredientsInput}
              onChange={(e) => setRawIngredientsInput(e.target.value)}
              placeholder="Contoh: Aqua, Glycerin, Niacinamide, Salicylic Acid, Fragrance..."
              className="w-full rounded-xl border border-[#E5CFD7] bg-[#FDF7F8] focus:bg-white focus:border-[#6B1337] focus:outline-none p-3.5 text-sm text-[#2B1720] placeholder:text-[#8E7681]"
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                disabled={isScanningLabel}
                onClick={() => {
                  setRawIngredientsInput(SAMPLE_INGREDIENTS_TEXT);
                  handleAnalyzeTextIngredients(SAMPLE_INGREDIENTS_TEXT);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-[#6B1337] bg-[#FBECEF] hover:bg-[#F5DCE4] transition-colors cursor-pointer disabled:opacity-50"
              >
                <FlaskConical className="h-3.5 w-3.5"/>
                <span>Uji Cepat dengan Contoh Komposisi</span>
              </button>

              <button
                type="button"
                disabled={isScanningLabel || !rawIngredientsInput.trim()}
                onClick={() => handleAnalyzeTextIngredients()}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-white bg-[#6B1337] hover:bg-[#520D29] transition-colors cursor-pointer disabled:opacity-50"
              >
                <ScanLine className="h-4 w-4"/>
                <span>Analisis Komposisi</span>
              </button>
            </div>
          </div>
        )}

        {/* Loading State */}
        {isScanningLabel && (
          <div className="rounded-2xl bg-[#FDF7F8] border border-[#EFE0E5] p-5 flex items-center gap-3 text-sm text-[#6B1337]">
            <Loader2 className="h-5 w-5 animate-spin shrink-0"/>
            <span>
              Gemini Vision sedang membaca daftar <em>ingredients</em> dan mencocokkannya dengan
              profil kulit serta aturan keamananmu...
            </span>
          </div>
        )}

        {/* Error State */}
        {labelScanError && (
          <div className="rounded-xl bg-[#FEF2F2] border border-[#F5C2C7] p-4 text-xs sm:text-sm text-[#881337] flex items-start gap-2.5">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5"/>
            <span>{labelScanError}</span>
          </div>
        )}

        {/* Hasil Analisis Label Komposisi */}
        {labelScanResult && !isScanningLabel && (
          <div className="space-y-4 pt-1">
            {!labelScanResult.isReadable ? (
              <div className="rounded-2xl bg-[#FFF8E6] border border-[#F2DFB0] p-5 flex items-start gap-3">
                <AlertTriangle className="h-5 w-5 text-[#9A6700] shrink-0 mt-0.5"/>
                <div className="space-y-1">
                  <p className="text-sm font-bold text-[#6E4D08]">
                    Tulisan komposisi belum terbaca jelas
                  </p>
                  <p className="text-xs sm:text-sm text-[#6E4D08] leading-relaxed">
                    {labelScanResult.summary}
                  </p>
                </div>
              </div>
            ) : (
              <>
                {(() => {
                  const style = getVerdictStyle(labelScanResult.verdict);
                  return (
                    <div className={`rounded-2xl border p-5 space-y-2.5 ${style.box}`}>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          {style.icon}
                          <h3 className="font-sans text-base font-bold">
                            {labelScanResult.verdictLabel}
                          </h3>
                        </div>
                        <span
                          className={`px-3 py-1 rounded-lg text-xs font-semibold ${style.badge}`}
                        >
                          {labelScanResult.productTypeHint}
                        </span>
                      </div>
                      <p className="text-sm leading-relaxed">{labelScanResult.summary}</p>
                      <p className="text-xs font-medium pt-1">
                        Keamanan Hamil/Menyusui: {labelScanResult.pregnancyNote}
                      </p>
                    </div>
                  );
                })()}

                {/* Daftar Bahan Kunci Terbaca */}
                {labelScanResult.detectedActives.length > 0 && (
                  <div className="space-y-2.5">
                    <h4 className="font-sans text-sm font-semibold text-[#2B1720]">
                      Bahan Kunci yang Terbaca dari Label
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {labelScanResult.detectedActives.map((item, idx) => {
                        const badgeClass =
                          item.status === 'aman'
                            ? 'bg-[#EEF7F1] text-[#1D5E3A]'
                            : item.status === 'hindari'
                              ? 'bg-[#FEF2F2] text-[#9F1239]'
                              : 'bg-[#FFF8E6] text-[#9A6700]';
                        const statusLabel =
                          item.status === 'aman'
                            ? 'Aman'
                            : item.status === 'hindari'
                              ? 'Hindari'
                              : 'Hati-hati';
                        return (
                          <div
                            key={`${item.name}-${idx}`}
                            className="rounded-xl bg-[#FDF7F8] border border-[#EFE0E5] p-3.5 space-y-1.5"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <p className="text-sm font-bold text-[#2B1720]">{item.name}</p>
                                <p className="text-[11px] text-[#6C5560]">{item.role}</p>
                              </div>
                              <span
                                className={`px-2 py-0.5 rounded-md text-[11px] font-semibold shrink-0 ${badgeClass}`}
                              >
                                {statusLabel}
                              </span>
                            </div>
                            <p className="text-xs text-[#4A353F] leading-relaxed">{item.note}</p>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Bentrok dengan Rekomendasi NUVÉRA */}
                {labelScanResult.routineConflicts.length > 0 && (
                  <div className="rounded-xl bg-[#FEF2F2] border border-[#F5C2C7] p-4 space-y-2">
                    <div className="flex items-center gap-2 text-[#881337]">
                      <ShieldAlert className="h-4 w-4 shrink-0"/>
                      <h4 className="font-sans text-xs sm:text-sm font-bold">
                        Catatan Bentrok dengan Rekomendasi NUVÉRA-mu
                      </h4>
                    </div>
                    <ul className="list-disc pl-5 space-y-1 text-xs sm:text-sm text-[#5C1A28]">
                      {labelScanResult.routineConflicts.map((conflict, idx) => (
                        <li key={idx}>{conflict}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Saran Praktis */}
                <div className="rounded-xl bg-[#FBECEF]/60 border border-[#F2D5DF] p-4 flex items-start gap-2.5">
                  <ShieldCheck className="h-4 w-4 text-[#6B1337] shrink-0 mt-0.5"/>
                  <p className="text-xs sm:text-sm text-[#4A2033] leading-relaxed">
                    <strong>Saran NUVÉRA:</strong> {labelScanResult.usageTip}
                  </p>
                </div>
              </>
            )}
          </div>
        )}
      </section>

      {/* ===================================================================== */}
      {/* FITUR AI BARU 2: TANYA CEPAT RUTINITAS (GUARDED Q&A)                  */}
      {/* ===================================================================== */}
      <section className="rounded-2xl bg-white border border-[#EFE0E5] p-6 sm:p-7 shadow-[0_8px_28px_rgba(107,19,55,0.04)] space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#F4E8EC]">
          <div className="flex items-start gap-3">
            <div className="h-11 w-11 rounded-xl bg-[#FBECEF] text-[#6B1337] flex items-center justify-center shrink-0">
              <MessageCircle className="h-5 w-5"/>
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-serif text-xl sm:text-2xl font-semibold text-[#2B1720]">
                  Tanya Cepat Rutinitasmu
                </h2>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FBECEF] text-[#6B1337] text-[11px] font-semibold">
                  <ShieldCheck className="h-3 w-3"/>
                  <span>Guarded AI · Netral Merek</span>
                </span>
              </div>
              <p className="mt-1 text-xs sm:text-sm text-[#5A424D]">
                Punya pertanyaan soal urutan pakai atau adaptasi kulit? AI menjawab khusus
                berdasarkan hasil analisis kulit {result.skinType.toLowerCase()} milikmu tanpa
                mempromosikan merek.
              </p>
            </div>
          </div>
        </div>

        {/* Tombol Pertanyaan Cepat */}
        <div className="flex flex-wrap gap-2">
          {quickQuestions.map((q) => (
            <button
              key={q}
              type="button"
              disabled={isAskingQa}
              onClick={() => handleSendQa(q)}
              className="px-3.5 py-2 rounded-xl text-xs font-medium text-[#6B1337] bg-[#FDF7F8] hover:bg-[#FBECEF] border border-[#EED8E0] transition-colors cursor-pointer text-left disabled:opacity-50"
            >
              {q}
            </button>
          ))}
        </div>

        {/* Area Percakapan */}
        {qaMessages.length > 0 && (
          <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
            {qaMessages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[88%] sm:max-w-[78%] rounded-2xl px-4 py-3 text-xs sm:text-sm leading-relaxed whitespace-pre-line ${
                      isUser
                        ? 'bg-[#6B1337] text-white rounded-br-sm'
                        : 'bg-[#FDF7F8] border border-[#EFE0E5] text-[#2B1720] rounded-bl-sm'
                    }`}
                  >
                    {!isUser && (
                      <p className="text-[11px] font-bold text-[#6B1337] mb-1">
                        Asisten NUVÉRA
                      </p>
                    )}
                    {isUser ? msg.text : renderFormattedText(msg.text)}
                  </div>
                </div>
              );
            })}

            {isAskingQa && (
              <div className="flex justify-start">
                <div className="inline-flex items-center gap-2 rounded-2xl rounded-bl-sm bg-[#FDF7F8] border border-[#EFE0E5] px-4 py-2.5 text-xs text-[#6B1337]">
                  <Loader2 className="h-3.5 w-3.5 animate-spin"/>
                  <span>Menyusun jawaban sesuai rutinitasmu...</span>
                </div>
              </div>
            )}
          </div>
        )}

        {qaError && (
          <div className="rounded-xl bg-[#FEF2F2] border border-[#F5C2C7] p-3 text-xs text-[#881337]">
            {qaError}
          </div>
        )}

        {/* Kolom Input Pertanyaan */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendQa();
          }}
          className="flex flex-col sm:flex-row gap-2.5"
        >
          <input
            type="text"
            value={qaInput}
            onChange={(e) => setQaInput(e.target.value)}
            disabled={isAskingQa}
            placeholder="Tulis pertanyaanmu soal rutinitas di sini... (misal: Boleh pakai sunscreen langsung setelah serum?)"
            className="flex-1 rounded-xl border border-[#E5CFD7] bg-[#FDF7F8] focus:bg-white focus:border-[#6B1337] focus:outline-none px-4 py-3 text-sm text-[#2B1720] placeholder:text-[#8E7681]"
          />
          <button
            type="submit"
            disabled={isAskingQa || !qaInput.trim()}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold text-white bg-[#6B1337] hover:bg-[#520D29] transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
          >
            <Send className="h-4 w-4"/>
            <span>Kirim</span>
          </button>
        </form>
      </section>

      {/* Tombol Navigasi Bawah */}
      <div className="pt-4 border-t border-[#EFE0E5] flex flex-col sm:flex-row items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToResult}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-[#6B1337] bg-white hover:bg-[#FBECEF] border border-[#E7D4DB] rounded-xl transition-colors cursor-pointer whitespace-nowrap"
        >
          <ArrowLeft className="h-4 w-4"/>
          <span>Kembali ke Hasil Analisis</span>
        </button>

        <button
          type="button"
          onClick={onRestart}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#6B1337] hover:bg-[#520D29] rounded-xl transition-colors cursor-pointer whitespace-nowrap"
        >
          <RotateCcw className="h-4 w-4"/>
          <span>Mulai Analisis Ulang</span>
        </button>
      </div>
    </div>
  );
};