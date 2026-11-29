export interface RelapseEntry {
  id: string;
  date: string; // ISO string
  streakDays: number;
  reason: string;
}

export interface Habit {
  id: string;
  name: string;
  icon: string;
  startDate: string; // ISO string
  motivation: string;
  bestStreakDays: number;
  relapses: RelapseEntry[];
  createdAt: string;
}

export interface ChallengeMilestone {
  days: number;
  title: string;
  badgeName: string;
  description: string;
  colorClass: string;
  emoji: string;
  isMajor?: boolean;
}

export type QuoteCategory = 'motivation' | 'tip' | 'emergency';

export interface QuoteItem {
  id: string;
  text: string;
  category: QuoteCategory;
  author?: string;
}

export type NotificationIntervalHours = 0 | 3 | 6 | 12 | 24;

export interface AppSettings {
  theme: 'light' | 'dark';
  notificationsEnabled: boolean;
  notificationIntervalHours: NotificationIntervalHours;
}

export type TabType = 'home' | 'badges' | 'library' | 'settings';
