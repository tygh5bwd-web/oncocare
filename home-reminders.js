/** 今日提醒 — localStorage（不經 Firebase） */

export const REMINDERS_STORAGE_KEY = "oncocare_reminders";

export function getTodayDateString(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** 首頁 header 顯示：2026年5月31日 */
export function formatDisplayDateZh(date = new Date()) {
  const y = date.getFullYear();
  const m = date.getMonth() + 1;
  const d = date.getDate();
  return `${y}年${m}月${d}日`;
}

export function loadReminders() {
  try {
    const raw = localStorage.getItem(REMINDERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveReminders(list) {
  localStorage.setItem(REMINDERS_STORAGE_KEY, JSON.stringify(list));
}

export function createReminder({ date, time, title, note }) {
  return {
    id: `r_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    date,
    time: (time || "09:00").slice(0, 5),
    title: (title || "").trim(),
    note: (note || "").trim(),
    done: false,
    createdAt: Date.now(),
  };
}

export function getTodayReminders(list, today = getTodayDateString()) {
  return list
    .filter((item) => item.date === today)
    .sort((a, b) => String(a.time).localeCompare(String(b.time)));
}

export function formatReminderTime(time) {
  if (!time) return "";
  return String(time).slice(0, 5);
}

export function deleteReminderById(list, id) {
  return list.filter((item) => item.id !== id);
}
