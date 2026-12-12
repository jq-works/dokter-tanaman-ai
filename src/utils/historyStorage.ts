import type { HistoryItem } from "../types/plant";
import { MAX_HISTORY_ITEMS, sanitizeHistoryList, upsertHistoryItem } from "./plantLogic";

export const HISTORY_STORAGE_KEY = "dokter-tanaman-history";

export function loadHistory(): HistoryItem[] {
  try {
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return sanitizeHistoryList(parsed);
  } catch {
    return [];
  }
}

export function saveHistoryList(items: HistoryItem[]): HistoryItem[] {
  const capped = items.slice(0, MAX_HISTORY_ITEMS);
  try {
    window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(capped));
    return capped;
  } catch {
    // Fallback if storage quota is tight: keep only newest 5 items
    const trimmed = capped.slice(0, 5);
    try {
      window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(trimmed));
      return trimmed;
    } catch {
      return capped;
    }
  }
}

export function addHistoryRecord(newItem: HistoryItem): HistoryItem[] {
  const current = loadHistory();
  const next = upsertHistoryItem(current, newItem);
  return saveHistoryList(next);
}

export function updateHistoryCheckedSteps(id: string, checkedSteps: boolean[]): HistoryItem[] {
  const current = loadHistory();
  const next = current.map((item) =>
    item.id === id ? { ...item, checkedSteps } : item
  );
  return saveHistoryList(next);
}

export function clearHistoryStorage(): void {
  try {
    window.localStorage.removeItem(HISTORY_STORAGE_KEY);
  } catch {
    // Ignore storage removal errors
  }
}
