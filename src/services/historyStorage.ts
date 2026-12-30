import type { SkinAnalysisResult } from '../types/skincare';

export interface AnalysisHistoryItem {
  id: string;
  createdAt: string;
  result: SkinAnalysisResult;
}

const STORAGE_KEY = 'nuvera_analysis_history_v1';
const MAX_HISTORY_ITEMS = 15;

export function loadHistory(): AnalysisHistoryItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is AnalysisHistoryItem =>
        Boolean(item) &&
        typeof item.id === 'string' &&
        typeof item.createdAt === 'string' &&
        Boolean(item.result) &&
        typeof item.result.skinType === 'string'
    );
  } catch {
    return [];
  }
}

function persistHistory(items: AnalysisHistoryItem[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch (error) {
    console.warn('[NUVÉRA] Gagal menyimpan riwayat ke localStorage:', error);
  }
}

export function saveHistoryItem(result: SkinAnalysisResult): AnalysisHistoryItem[] {
  const existing = loadHistory();
  const newItem: AnalysisHistoryItem = {
    id: `hist-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    createdAt: new Date().toISOString(),
    result,
  };
  const updated = [newItem, ...existing].slice(0, MAX_HISTORY_ITEMS);
  persistHistory(updated);
  return updated;
}

export function deleteHistoryItem(id: string): AnalysisHistoryItem[] {
  const updated = loadHistory().filter((item) => item.id !== id);
  persistHistory(updated);
  return updated;
}

export function clearAllHistory(): AnalysisHistoryItem[] {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.warn('[NUVÉRA] Gagal menghapus riwayat:', error);
  }
  return [];
}
