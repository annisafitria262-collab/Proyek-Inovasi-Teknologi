import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AnalysisResultStep } from './components/AnalysisResultStep';
import { AnalyzingStep } from './components/AnalyzingStep';
import { ClarificationStep } from './components/ClarificationStep';
import { HistoryModal } from './components/HistoryModal';
import { IngredientDetailModal } from './components/IngredientDetailModal';
import { LandingPage } from './components/LandingPage';
import { Navbar } from './components/Navbar';
import { PhotoCaptureStep } from './components/PhotoCaptureStep';
import { PhotoPreviewStep } from './components/PhotoPreviewStep';
import { PrivacyModal } from './components/PrivacyModal';
import { QuestionnaireStep } from './components/QuestionnaireStep';
import { RecommendationsStep } from './components/RecommendationsStep';
import { runHybridSkinAnalysis } from './services/geminiAdvisor';
import {
  clearAllHistory,
  deleteHistoryItem,
  loadHistory,
  saveHistoryItem,
  type AnalysisHistoryItem,
} from './services/historyStorage';
import type {
  AppStep,
  DemoProfileId,
  PhotoCaptureState,
  QuestionnaireData,
  RecommendedIngredient,
  SkinAnalysisResult,
} from './types/skincare';

const INITIAL_QUESTIONNAIRE: QuestionnaireData = {
  concerns: [],
  sensitivity: null,
  specialCondition: null,
  currentActives: [],
};

const INITIAL_PHOTO: PhotoCaptureState = {
  source: null,
  imageDataUrl: null,
  demoProfileId: null,
  simulateLowConfidence: false,
};

export default function App() {
  const [currentStep, setCurrentStep] = useState<AppStep>('landing');
  const [privacyModalOpen, setPrivacyModalOpen] = useState(false);
  const [historyModalOpen, setHistoryModalOpen] = useState(false);
  const [customLogoUrl, setCustomLogoUrl] = useState<string | null>(null);

  const [questionnaire, setQuestionnaire] = useState<QuestionnaireData>(INITIAL_QUESTIONNAIRE);
  const [photo, setPhoto] = useState<PhotoCaptureState>(INITIAL_PHOTO);
  const [analysisResult, setAnalysisResult] = useState<SkinAnalysisResult | null>(null);
  const [activeResultKey, setActiveResultKey] = useState<string>('initial');
  const [selectedIngredient, setSelectedIngredient] = useState<RecommendedIngredient | null>(null);
  const [historyItems, setHistoryItems] = useState<AnalysisHistoryItem[]>(() => loadHistory());

  // Ref untuk menjalankan Gemini API secara paralel saat animasi loading berjalan
  const pendingAnalysisRef = useRef<Promise<SkinAnalysisResult> | null>(null);
  const hasClarifiedRef = useRef(false);
  const isResolvingRef = useRef(false);
  const requestIdRef = useRef(0);

  // Scroll halus ke atas setiap kali berpindah halaman/langkah
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentStep]);

  const resetAsyncAnalysisState = () => {
    requestIdRef.current += 1;
    pendingAnalysisRef.current = null;
    hasClarifiedRef.current = false;
    isResolvingRef.current = false;
  };

  const handleOpenPrivacyModal = () => {
    setPrivacyModalOpen(true);
  };

  const handleAcceptPrivacy = () => {
    setPrivacyModalOpen(false);
    setCurrentStep('questionnaire');
  };

  const handleGoHome = () => {
    resetAsyncAnalysisState();
    setPrivacyModalOpen(false);
    setHistoryModalOpen(false);
    setSelectedIngredient(null);
    setCurrentStep('landing');
  };

  const handleRestartFullAnalysis = () => {
    // Hapus data foto sementara dari memori sesuai komitmen UU PDP
    resetAsyncAnalysisState();
    setQuestionnaire(INITIAL_QUESTIONNAIRE);
    setPhoto(INITIAL_PHOTO);
    setAnalysisResult(null);
    setSelectedIngredient(null);
    setCurrentStep('questionnaire');
  };

  const handleCaptureImage = (source: 'camera' | 'upload', imageDataUrl: string) => {
    setPhoto((prev) => ({
      ...prev,
      source,
      imageDataUrl,
      demoProfileId: null,
    }));
    setCurrentStep('preview');
  };

  const handleSelectDemoProfile = (profileId: DemoProfileId) => {
    setPhoto((prev) => ({
      ...prev,
      source: 'demo',
      imageDataUrl: null,
      demoProfileId: profileId,
    }));
    setCurrentStep('preview');
  };

  const handleRetakePhoto = () => {
    resetAsyncAnalysisState();
    setPhoto((prev) => ({
      ...prev,
      source: null,
      imageDataUrl: null,
      demoProfileId: null,
    }));
    setCurrentStep('photo');
  };

  const handleStartAnalyzing = () => {
    resetAsyncAnalysisState();

    // Mulai panggil Gemini API di latar belakang bila tidak masuk skenario klarifikasi
    if (!photo.simulateLowConfidence) {
      pendingAnalysisRef.current = runHybridSkinAnalysis({
        questionnaire,
        photo,
        clarificationAnswer: null,
      });
    }

    setCurrentStep('analyzing');
  };

  const handleAnalysisTimerComplete = useCallback(async () => {
    if (isResolvingRef.current) return;
    isResolvingRef.current = true;
    const activeRequestId = requestIdRef.current;

    if (photo.simulateLowConfidence && !hasClarifiedRef.current) {
      isResolvingRef.current = false;
      setCurrentStep('clarification');
      return;
    }

    try {
      const computed = pendingAnalysisRef.current
        ? await pendingAnalysisRef.current
        : await runHybridSkinAnalysis({
            questionnaire,
            photo,
            clarificationAnswer: null,
          });

      if (requestIdRef.current !== activeRequestId) return;

      pendingAnalysisRef.current = null;
      const updatedHistory = saveHistoryItem(computed);
      setHistoryItems(updatedHistory);
      setActiveResultKey(updatedHistory[0]?.id ?? `res-${Date.now()}`);
      setAnalysisResult(computed);
      setCurrentStep('result');
    } finally {
      if (requestIdRef.current === activeRequestId) {
        isResolvingRef.current = false;
      }
    }
  }, [photo, questionnaire]);

  const handleConfirmClarification = (answer: 'ya' | 'tidak') => {
    requestIdRef.current += 1;
    hasClarifiedRef.current = true;
    isResolvingRef.current = false;
    pendingAnalysisRef.current = runHybridSkinAnalysis({
      questionnaire,
      photo,
      clarificationAnswer: answer,
    });
    setCurrentStep('analyzing');
  };

  const handleSelectHistoryItem = (
    item: AnalysisHistoryItem,
    targetStep: 'result' | 'recommendations'
  ) => {
    resetAsyncAnalysisState();
    setSelectedIngredient(null);
    setAnalysisResult(item.result);
    setActiveResultKey(item.id);
    setHistoryModalOpen(false);
    setCurrentStep(targetStep);
  };

  const handleDeleteHistoryItem = (id: string) => {
    setHistoryItems(deleteHistoryItem(id));
  };

  const handleClearAllHistory = () => {
    setHistoryItems(clearAllHistory());
  };

  return (
    <div className="min-h-screen bg-[#FDF7F8] text-[#2B1720] flex flex-col">
      <Navbar
        currentStep={currentStep}
        customLogoUrl={customLogoUrl}
        onUploadCustomLogo={setCustomLogoUrl}
        onResetCustomLogo={() => setCustomLogoUrl(null)}
        onGoHome={handleGoHome}
        onStartAnalysis={handleOpenPrivacyModal}
        historyCount={historyItems.length}
        onOpenHistory={() => setHistoryModalOpen(true)}
      />

      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={`${currentStep}-${activeResultKey}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          >
            {currentStep === 'landing' && (
              <LandingPage
                customLogoUrl={customLogoUrl}
                onStartClick={handleOpenPrivacyModal}
              />
            )}

            {currentStep === 'questionnaire' && (
              <QuestionnaireStep
                data={questionnaire}
                onChange={setQuestionnaire}
                onNext={() => setCurrentStep('photo')}
              />
            )}

            {currentStep === 'photo' && (
              <PhotoCaptureStep
                onBack={() => setCurrentStep('questionnaire')}
                onCaptureImage={handleCaptureImage}
                onSelectDemoProfile={handleSelectDemoProfile}
              />
            )}

            {currentStep === 'preview' && (
              <PhotoPreviewStep
                photo={photo}
                onRetake={handleRetakePhoto}
                onToggleLowConfidence={(enabled) =>
                  setPhoto((prev) => ({ ...prev, simulateLowConfidence: enabled }))
                }
                onStartAnalysis={handleStartAnalyzing}
              />
            )}

            {currentStep === 'analyzing' && (
              <AnalyzingStep
                customLogoUrl={customLogoUrl}
                onComplete={handleAnalysisTimerComplete}
              />
            )}

            {currentStep === 'clarification' && (
              <ClarificationStep
                onRetakePhoto={handleRetakePhoto}
                onConfirm={handleConfirmClarification}
              />
            )}

            {currentStep === 'result' && analysisResult && (
              <AnalysisResultStep
                result={analysisResult}
                onViewRecommendations={() => setCurrentStep('recommendations')}
              />
            )}

            {currentStep === 'recommendations' && analysisResult && (
              <RecommendationsStep
                result={analysisResult}
                onSelectIngredient={(rec) => setSelectedIngredient(rec)}
                onBackToResult={() => setCurrentStep('result')}
                onRestart={handleRestartFullAnalysis}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Modal Persetujuan Privasi (UU PDP) */}
      <PrivacyModal
        isOpen={privacyModalOpen}
        onClose={() => setPrivacyModalOpen(false)}
        onAccept={handleAcceptPrivacy}
      />

      {/* Modal Riwayat Analisis Lokal */}
      <HistoryModal
        isOpen={historyModalOpen}
        items={historyItems}
        onClose={() => setHistoryModalOpen(false)}
        onSelectItem={handleSelectHistoryItem}
        onDeleteItem={handleDeleteHistoryItem}
        onClearAll={handleClearAllHistory}
      />

      {/* Drawer / Modal Detail Bahan Aktif (Edukasi LLM + RAG) */}
      <IngredientDetailModal
        recommendation={selectedIngredient}
        onClose={() => setSelectedIngredient(null)}
      />
    </div>
  );
}
