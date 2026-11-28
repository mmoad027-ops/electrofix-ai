import AsyncStorage from '@react-native-async-storage/async-storage';
import type { HistoryItem } from '../types';

const HISTORY_KEY = 'silk_analysis_history_v1';
const MAX_ITEMS = 40;

export async function loadHistory(): Promise<HistoryItem[]> {
  try {
    const raw = await AsyncStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as HistoryItem[]) : [];
  } catch {
    return [];
  }
}

export async function persistHistory(items: HistoryItem[]): Promise<void> {
  try {
    await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(items.slice(0, MAX_ITEMS)));
  } catch {
    // تجاهل فشل الحفظ؛ التطبيق يبقى صالحًا للاستخدام المؤقت
  }
}

export async function addHistoryItem(item: HistoryItem): Promise<HistoryItem[]> {
  const items = await loadHistory();
  const next = [item, ...items].slice(0, MAX_ITEMS);
  await persistHistory(next);
  return next;
}

export async function removeHistoryItem(id: string): Promise<HistoryItem[]> {
  const items = await loadHistory();
  const next = items.filter((item) => item.id !== id);
  await persistHistory(next);
  return next;
}

export async function clearAllHistory(): Promise<void> {
  await persistHistory([]);
}
