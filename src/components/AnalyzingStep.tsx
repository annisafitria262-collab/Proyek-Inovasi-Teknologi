import React, { useEffect, useState } from 'react';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { NuveraLogo } from './NuveraLogo';

interface AnalyzingStepProps {
  customLogoUrl: string | null;
  onComplete: () => void;
}

const ANALYSIS_STAGES = [
  'Model Vision (CNN) mendeteksi jenis & kondisi kulit...',
  'Menggabungkan hasil foto dengan jawaban kuesioner...',
  'Mengecek keamanan, filter ibu hamil & bahan bentrok di Knowledge Base...',
  'LLM + RAG menyusun penjelasan bahan aktif untukmu...',
];

export const AnalyzingStep: React.FC<AnalyzingStepProps> = ({
  customLogoUrl,
  onComplete,
}) => {
  const [activeStage, setActiveStage] = useState(0);
  const [progress, setProgress] = useState(14);

  useEffect(() => {
    const timers: number[] = [];

    timers.push(
      window.setTimeout(() => {
        setActiveStage(1);
        setProgress(42);
      }, 650)
    );
    timers.push(
      window.setTimeout(() => {
        setActiveStage(2);
        setProgress(70);
      }, 1350)
    );
    timers.push(
      window.setTimeout(() => {
        setActiveStage(3);
        setProgress(92);
      }, 2050)
    );
    timers.push(
      window.setTimeout(() => {
        setProgress(100);
        onComplete();
      }, 2800)
    );

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [onComplete]);

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <div className="rounded-2xl bg-white border border-[#EFE0E5] p-6 sm:p-10 text-center shadow-[0_12px_36px_rgba(107,19,55,0.05)]">
        <div className="mx-auto h-16 w-16 rounded-2xl bg-[#FBECEF] border border-[#F5DCE4] flex items-center justify-center">
          <NuveraLogo customLogoUrl={customLogoUrl} size="md" showWordmark={false} />
        </div>

        <h1 className="mt-5 font-serif text-2xl sm:text-3xl font-semibold text-[#2B1720]">
          Menganalisis kulitmu...
        </h1>
        <p className="mt-2 text-sm text-[#6C5560]">
          Sistem AI NUVÉRA sedang mencocokkan kondisi kulit dan aturan keamanan bahan aktif secara
          sementara.
        </p>

        {/* Progress bar halus */}
        <div className="mt-6 max-w-md mx-auto">
          <div className="flex items-center justify-between text-xs text-[#6C5560] mb-2 tabular-nums">
            <span>Memproses analisis</span>
            <span className="font-semibold text-[#6B1337]">{progress}%</span>
          </div>
          <div className="h-2 w-full rounded-full bg-[#F5DCE4] overflow-hidden">
            <div
              className="h-full bg-[#6B1337] rounded-full transition-all duration-500 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* 4 Tahap Berurutan */}
        <ol className="mt-8 space-y-3 text-left max-w-lg mx-auto">
          {ANALYSIS_STAGES.map((stage, index) => {
            const isCompleted = index < activeStage;
            const isCurrent = index === activeStage;
            return (
              <li
                key={stage}
                className={`flex items-start gap-3 rounded-xl px-4 py-3 border transition-colors duration-200 ${
                  isCurrent
                    ? 'bg-[#FDF7F8] border-[#DFB9C7] text-[#2B1720]'
                    : isCompleted
                    ? 'bg-white border-[#EFE0E5] text-[#5A424D]'
                    : 'bg-white border-transparent text-[#9E8892]'
                }`}
              >
                <span className="mt-0.5 shrink-0">
                  {isCompleted ? (
                    <CheckCircle2 className="h-4 w-4 text-[#6B1337]" />
                  ) : isCurrent ? (
                    <Loader2 className="h-4 w-4 text-[#6B1337] animate-spin" />
                  ) : (
                    <span className="inline-flex h-4 w-4 items-center justify-center rounded-full border border-[#DFC9D1] text-[10px] tabular-nums">
                      {index + 1}
                    </span>
                  )}
                </span>
                <span className={`text-sm leading-snug ${isCurrent ? 'font-medium' : ''}`}>
                  {stage}
                </span>
              </li>
            );
          })}
        </ol>

        <div className="mt-7">
          <button
            type="button"
            onClick={onComplete}
            className="text-xs font-medium text-[#6C5560] hover:text-[#6B1337] underline underline-offset-4 transition-colors cursor-pointer"
          >
            Lewati animasi
          </button>
        </div>
      </div>
    </div>
  );
};
