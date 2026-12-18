import type { HistoryRecord } from "../types/api";

const STORAGE_KEY = "truthlens_analysis_history_v1";
const MAX_ITEMS = 50;

export function getHistory(): HistoryRecord[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as HistoryRecord[]) : [];
  } catch {
    return [];
  }
}

export function getHistoryItem(analysisId: string): HistoryRecord | undefined {
  return getHistory().find((item) => item.analysisId === analysisId);
}

export function saveHistoryItem(record: HistoryRecord): void {
  try {
    const existing = getHistory().filter((item) => item.analysisId !== record.analysisId);
    const updated = [record, ...existing].slice(0, MAX_ITEMS);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function clearHistory(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function makeTextPreview(text: string, maxLen = 180): string {
  const normalized = text.trim().replace(/\s+/g, " ");
  if (normalized.length <= maxLen) return normalized;
  return `${normalized.slice(0, maxLen).trimEnd()}...`;
}
