import React from 'react';
import { History, Home } from 'lucide-react';
import type { AppStep } from '../types/skincare';
import { NuveraLogo } from './NuveraLogo';

interface NavbarProps {
  currentStep: AppStep;
  customLogoUrl?: string | null;
  onUploadCustomLogo?: (dataUrl: string) => void;
  onResetCustomLogo?: () => void;
  onGoHome: () => void;
  onStartAnalysis: () => void;
  historyCount: number;
  onOpenHistory: () => void;
}

function getStepNumber(step: AppStep): 1 | 2 | 3 | null {
  switch (step) {
    case 'questionnaire':
      return 1;
    case 'photo':
    case 'preview':
    case 'analyzing':
    case 'clarification':
      return 2;
    case 'result':
    case 'recommendations':
      return 3;
    default:
      return null;
  }
}

export const Navbar: React.FC<NavbarProps> = ({
  currentStep,
  customLogoUrl,
  onGoHome,
  onStartAnalysis,
  historyCount,
  onOpenHistory,
}) => {
  const activeStepNum = getStepNumber(currentStep);

  return (
    <header className="sticky top-0 z-40 bg-[#FDF7F8]/95 backdrop-blur-md border-b border-[#EFE0E5]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zona 1: Logo NUVÉRA */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onGoHome}
            className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6B1337] focus-visible:ring-offset-2 rounded-lg py-1 cursor-pointer"
            aria-label="Kembali ke Beranda NUVÉRA"
          >
            <NuveraLogo customLogoUrl={customLogoUrl} size="md" />
          </button>
        </div>

        {/* Zona 2: Navigasi Beranda atau Indikator Langkah 1-3 */}
        <div className="flex items-center justify-center min-w-0">
          {activeStepNum ? (
            <div
              className="flex items-center gap-3 sm:gap-4"
              aria-label={`Langkah ${activeStepNum} dari 3`}
            >
              <span className="text-xs sm:text-sm font-medium text-[#6B1337] whitespace-nowrap shrink-0 tabular-nums">
                Langkah {activeStepNum} dari 3
              </span>
              <div className="hidden sm:flex items-center gap-1.5 w-36">
                {[1, 2, 3].map((step) => (
                  <span
                    key={step}
                    className={`h-1.5 flex-1 rounded-full transition-colors duration-200 ${
                      step <= activeStepNum ? 'bg-[#6B1337]' : 'bg-[#EFE0E5]'
                    }`}
                  />
                ))}
              </div>
            </div>
          ) : (
            <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#5A424D]">
              <a
                href="#cara-kerja"
                className="hover:text-[#6B1337] transition-colors whitespace-nowrap shrink-0"
              >
                Cara Kerja
              </a>
              <a
                href="#privasi"
                className="hover:text-[#6B1337] transition-colors whitespace-nowrap shrink-0"
              >
                Privasi UU PDP
              </a>
            </nav>
          )}
        </div>

        {/* Zona 3: Riwayat & Aksi Utama / Beranda */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenHistory}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-medium text-[#6B1337] bg-white hover:bg-[#FBECEF] border border-[#EFE0E5] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6B1337] focus-visible:ring-offset-2"
          >
            <History className="h-4 w-4" />
            <span className="hidden sm:inline">Riwayat</span>
            {historyCount > 0 && (
              <span className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full bg-[#FBECEF] text-[#6B1337] text-[11px] font-bold tabular-nums">
                {historyCount}
              </span>
            )}
          </button>

          {currentStep === 'landing' ? (
            <button
              type="button"
              onClick={onStartAnalysis}
              className="px-4 py-2 text-xs sm:text-sm font-medium text-white bg-[#6B1337] hover:bg-[#520D29] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6B1337] focus-visible:ring-offset-2"
            >
              Mulai Analisis
            </button>
          ) : (
            <button
              type="button"
              onClick={onGoHome}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium text-[#6B1337] bg-white hover:bg-[#FBECEF] border border-[#EFE0E5] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6B1337] focus-visible:ring-offset-2"
            >
              <Home className="h-4 w-4" />
              <span>Beranda</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
