export type AppStep =
  | 'landing'
  | 'questionnaire'
  | 'photo'
  | 'preview'
  | 'analyzing'
  | 'clarification'
  | 'result'
  | 'recommendations';

export type SkinConcern =
  | 'Jerawat ringan'
  | 'Komedo di zona T'
  | 'Kemerahan / iritasi'
  | 'Bekas jerawat / flek'
  | 'Kulit kusam'
  | 'Jerawat besar & nyeri';

export type SensitivityLevel = 'Ya, sensitif' | 'Tidak' | 'Kurang yakin';

export type SpecialCondition = 'Tidak' | 'Sedang Hamil' | 'Menyusui';

export type CurrentActive =
  | 'Retinol / Retinoid'
  | 'AHA / BHA (Exfoliating)'
  | 'Vitamin C'
  | 'Benzoyl Peroxide'
  | 'Niacinamide'
  | 'Belum pakai bahan aktif';

export type SkinType = 'Kombinasi' | 'Berminyak' | 'Kering' | 'Sensitif';

export type DemoProfileId = 'kombinasi' | 'berminyak' | 'sensitif';

export interface QuestionnaireData {
  concerns: SkinConcern[];
  sensitivity: SensitivityLevel | null;
  specialCondition: SpecialCondition | null;
  currentActives: CurrentActive[];
}

export interface PhotoCaptureState {
  source: 'camera' | 'upload' | 'demo' | null;
  imageDataUrl: string | null;
  demoProfileId: DemoProfileId | null;
  simulateLowConfidence: boolean;
}

export interface DemoProfile {
  id: DemoProfileId;
  name: string;
  skinTypeHint: SkinType;
  tagline: string;
  visualCue: string;
  detectedHighlights: string[];
  recommendedConcerns: SkinConcern[];
}

export interface IngredientRecord {
  id: string;
  name: string;
  shortName: string;
  category: string;
  pregnancySafe: boolean;
  summary: string;
  beginnerExplanation: string;
  frequencyLabel: string;
  timeOfDay: 'pagi' | 'malam' | 'pagi_malam';
  safeConcentration: string;
  applicationArea: string;
  applicationNotes: string;
  normalReaction: string;
  irritationSigns: string;
  avoidCombiningWith: string[];
  brandNeutralTip: string;
}

export interface RecommendedIngredient {
  ingredient: IngredientRecord;
  priority: 'Utama' | 'Pendukung';
  customNote: string;
}

export interface ConflictAlert {
  id: string;
  title: string;
  existingActive: string;
  conflictingWith: string;
  explanation: string;
  actionTip: string;
  severity: 'high' | 'medium';
}

export interface RoutineSchedule {
  morning: { label: string; detail: string; isActive?: boolean }[];
  evening: { label: string; detail: string; isActive?: boolean }[];
}

export interface VisualObservation {
  isLiveVision: boolean;
  lightingNote: string;
  highlights: string[];
  summary: string;
}

export interface ScannedActiveItem {
  name: string;
  role: string;
  status: 'aman' | 'hati_hati' | 'hindari';
  note: string;
}

export interface LabelScanResult {
  isReadable: boolean;
  productTypeHint: string;
  verdict: 'cocok' | 'perlu_hati_hati' | 'sebaiknya_hindari';
  verdictLabel: string;
  summary: string;
  pregnancyNote: string;
  detectedActives: ScannedActiveItem[];
  routineConflicts: string[];
  usageTip: string;
}

export interface RoutineQaMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}

export interface SkinAnalysisResult {
  skinType: SkinType;
  confidenceLabel: string;
  skinTypeExplanation: string;
  sourceNote: string;
  detectedConcerns: SkinConcern[];
  requiresDoctorReferral: boolean;
  pregnancyFilterActive: boolean;
  specialConditionLabel: SpecialCondition;
  replacedIngredientsNote: string | null;
  recommendations: RecommendedIngredient[];
  schedule: RoutineSchedule;
  conflictAlerts: ConflictAlert[];
  hasDirectConflict: boolean;
  visualObservation?: VisualObservation | null;
}