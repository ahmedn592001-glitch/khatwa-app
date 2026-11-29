import { MILESTONES } from '../data/constants';
import { ChallengeMilestone } from '../types';

export interface ElapsedTime {
  totalMs: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isFuture: boolean;
}

export function getElapsedTime(startDateIso: string, nowMs: number = Date.now()): ElapsedTime {
  const startMs = new Date(startDateIso).getTime();
  const diff = nowMs - startMs;

  if (diff < 0) {
    return {
      totalMs: 0,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      isFuture: true
    };
  }

  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return { totalMs: diff, days, hours, minutes, seconds, isFuture: false };
}

export function getCurrentChallenge(elapsedDays: number): {
  currentTarget: ChallengeMilestone | null;
  progressPercent: number;
  completedAll: boolean;
} {
  for (let i = 0; i < MILESTONES.length; i++) {
    const m = MILESTONES[i];
    if (elapsedDays < m.days) {
      const prevDays = i === 0 ? 0 : MILESTONES[i - 1].days;
      const span = m.days - prevDays;
      const progressInSpan = Math.max(0, elapsedDays - prevDays);
      const percent = Math.min(100, Math.round((progressInSpan / span) * 100));
      return {
        currentTarget: m,
        progressPercent: percent,
        completedAll: false
      };
    }
  }

  return {
    currentTarget: MILESTONES[MILESTONES.length - 1],
    progressPercent: 100,
    completedAll: true
  };
}

export function formatArabicDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('ar-EG', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function toLocalDateTimeInput(date: Date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}
