import React, { useEffect, useMemo, useState } from 'react';
import {
  Plus,
  Moon,
  Sun,
  Award,
  BookOpen,
  Settings as SettingsIcon,
  Home,
  ShieldAlert,
  RotateCcw,
  History,
  Bell,
  Copy,
  Check,
  Sparkles,
  Lock,
  CheckCircle2,
  Download
} from 'lucide-react';
import { AppSettings, Habit, NotificationIntervalHours, QuoteCategory, TabType } from './types';
import { MILESTONES, QUOTES_LIBRARY } from './data/constants';
import { getCurrentChallenge, getElapsedTime } from './utils/time';
import { sendTestNotification, syncNotifications } from './utils/notifications';
import { AddHabitModal } from './components/AddHabitModal';
import { RelapseModal } from './components/RelapseModal';
import { EmergencyModal } from './components/EmergencyModal';
import { HabitHistoryModal } from './components/HabitHistoryModal';

const HABITS_STORAGE_KEY = 'khatwa_habits_v1';
const SETTINGS_STORAGE_KEY = 'khatwa_settings_v1';

const DEFAULT_SETTINGS: AppSettings = {
  theme: 'dark',
  notificationsEnabled: false,
  notificationIntervalHours: 6
};

export default function App() {
  const [habits, setHabits] = useState<Habit[]>(() => {
    try {
      const saved = localStorage.getItem(HABITS_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [settings, setSettings] = useState<AppSettings>(() => {
    try {
      const saved = localStorage.getItem(SETTINGS_STORAGE_KEY);
      return saved ? { ...DEFAULT_SETTINGS, ...JSON.parse(saved) } : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  const [activeTab, setActiveTab] = useState<TabType>('home');
  const [now, setNow] = useState<number>(Date.now());
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [relapseHabit, setRelapseHabit] = useState<Habit | null>(null);
  const [emergencyHabit, setEmergencyHabit] = useState<Habit | null>(null);
  const [historyHabit, setHistoryHabit] = useState<Habit | null>(null);

  const [selectedBadgeHabitId, setSelectedBadgeHabitId] = useState<string>('all');
  const [libraryFilter, setLibraryFilter] = useState<'all' | QuoteCategory>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [dailyQuoteIdx, setDailyQuoteIdx] = useState<number>(() =>
    Math.floor(Math.random() * QUOTES_LIBRARY.length)
  );

  // Live ticker every second
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Persist habits
  useEffect(() => {
    localStorage.setItem(HABITS_STORAGE_KEY, JSON.stringify(habits));
  }, [habits]);

  // Persist settings & apply theme
  useEffect(() => {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [settings]);

  // Update bestStreakDays automatically when current streak surpasses it
  useEffect(() => {
    let changed = false;
    const updated = habits.map((h) => {
      const elapsed = getElapsedTime(h.startDate, now);
      if (elapsed.days > h.bestStreakDays) {
        changed = true;
        return { ...h, bestStreakDays: elapsed.days };
      }
      return h;
    });
    if (changed) {
      setHabits(updated);
    }
  }, [now, habits]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  const handleAddHabit = (data: {
    name: string;
    icon: string;
    startDate: string;
    motivation: string;
  }) => {
    const elapsed = getElapsedTime(data.startDate, Date.now());
    const newHabit: Habit = {
      id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      name: data.name,
      icon: data.icon,
      startDate: data.startDate,
      motivation: data.motivation,
      bestStreakDays: elapsed.days,
      relapses: [],
      createdAt: new Date().toISOString()
    };
    setHabits((prev) => [newHabit, ...prev]);
    showToast(`تمت إضافة "${data.name}" بنجاح. بالتوفيق في التحدي!`);
  };

  const handleRelapseConfirm = (habitId: string, reason: string) => {
    setHabits((prev) =>
      prev.map((h) => {
        if (h.id !== habitId) return h;
        const elapsed = getElapsedTime(h.startDate, Date.now());
        const newEntry = {
          id: `${Date.now()}`,
          date: new Date().toISOString(),
          streakDays: elapsed.days,
          reason
        };
        return {
          ...h,
          bestStreakDays: Math.max(h.bestStreakDays, elapsed.days),
          startDate: new Date().toISOString(),
          relapses: [newEntry, ...h.relapses]
        };
      })
    );
    showToast('تم حفظ السبب وبدء صفحة جديدة. المهم إنك مكمل 💪');
  };

  const handleDeleteHabit = (habitId: string) => {
    setHabits((prev) => prev.filter((h) => h.id !== habitId));
    showToast('تم حذف العادة.');
  };

  const handleNotificationChange = async (
    enabled: boolean,
    intervalHours: NotificationIntervalHours
  ) => {
    setSettings((prev) => ({
      ...prev,
      notificationsEnabled: enabled,
      notificationIntervalHours: intervalHours
    }));
    const res = await syncNotifications(enabled, intervalHours);
    showToast(res.message);
  };

  const handleExportBackup = () => {
    const payload = JSON.stringify({ habits, settings, exportedAt: new Date().toISOString() }, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `khatwa-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('تم تحميل نسخة احتياطية من بياناتك.');
  };

  const filteredQuotes = useMemo(() => {
    if (libraryFilter === 'all') return QUOTES_LIBRARY;
    return QUOTES_LIBRARY.filter((q) => q.category === libraryFilter);
  }, [libraryFilter]);

  const badgeReferenceDays = useMemo(() => {
    if (habits.length === 0) return 0;
    if (selectedBadgeHabitId === 'all') {
      return Math.max(
        ...habits.map((h) => Math.max(h.bestStreakDays, getElapsedTime(h.startDate, now).days))
      );
    }
    const found = habits.find((h) => h.id === selectedBadgeHabitId);
    if (!found) return 0;
    return Math.max(found.bestStreakDays, getElapsedTime(found.startDate, now).days);
  }, [habits, selectedBadgeHabitId, now]);

  const dailyQuote = QUOTES_LIBRARY[dailyQuoteIdx % QUOTES_LIBRARY.length];

  return (
    <div className="min-h-screen flex flex-col max-w-lg mx-auto bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 pb-24">
      {/* Top Header */}
      <header className="sticky top-0 z-30 safe-top bg-white/85 dark:bg-slate-950/85 backdrop-blur-md border-b border-slate-200/70 dark:border-slate-800/80 px-4 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-brand-700 to-brand-500 flex items-center justify-center text-white font-extrabold text-lg shadow-md shadow-brand-600/25">
            خ
          </div>
          <div>
            <h1 className="text-lg font-extrabold leading-none tracking-tight">خطوة</h1>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              رحلة التحرر تبدأ بقرار
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() =>
              setSettings((s) => ({ ...s, theme: s.theme === 'dark' ? 'light' : 'dark' }))
            }
            className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 transition"
            aria-label="تبديل المظهر"
          >
            {settings.theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <button
            onClick={() => setIsAddOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold shadow-md shadow-brand-600/25 active:scale-95 transition"
          >
            <Plus className="w-4 h-4" />
            عادة جديدة
          </button>
        </div>
      </header>

      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 w-[90%] max-w-md bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-4 py-3 rounded-2xl shadow-xl text-xs font-bold text-center">
          {toastMsg}
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 px-4 pt-4 space-y-4">
        {/* ================= HOME TAB ================= */}
        {activeTab === 'home' && (
          <>
            {/* Daily Quote Card */}
            <div
              onClick={() => setDailyQuoteIdx((i) => i + 1)}
              className="cursor-pointer p-4 rounded-3xl bg-gradient-to-l from-brand-700 via-brand-600 to-blue-500 text-white shadow-lg shadow-brand-600/20"
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[11px] font-bold bg-white/20 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                  <Sparkles className="w-3 h-3" />
                  دفعة اليوم
                </span>
                <span className="text-[10px] opacity-80">اضغط لاقتباس آخر</span>
              </div>
              <p className="text-sm font-bold leading-relaxed">"{dailyQuote.text}"</p>
            </div>

            {habits.length === 0 ? (
              <div className="text-center py-14 px-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm">
                <div className="w-16 h-16 mx-auto mb-4 rounded-3xl bg-brand-50 dark:bg-brand-950 flex items-center justify-center text-3xl">
                  🚀
                </div>
                <h2 className="text-lg font-extrabold mb-2">ابدأ أول خطوة اليوم</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400 mb-6 leading-relaxed">
                  اختر العادة اللي حابب تتخلص منها، وحدد وقت البداية، وخلّي التطبيق يتابع معاك
                  التحديات من 3 أيام لحد إنجاز الـ 90 يوم.
                </p>
                <button
                  onClick={() => setIsAddOpen(true)}
                  className="px-6 py-3 rounded-2xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-sm shadow-lg shadow-brand-600/25"
                >
                  + أضف أول عادة
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {habits.map((habit) => {
                  const elapsed = getElapsedTime(habit.startDate, now);
                  const { currentTarget, progressPercent, completedAll } = getCurrentChallenge(
                    elapsed.days
                  );

                  return (
                    <div
                      key={habit.id}
                      className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4"
                    >
                      {/* Habit Top Row */}
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-2xl bg-brand-50 dark:bg-brand-950/60 flex items-center justify-center text-2xl">
                            {habit.icon}
                          </div>
                          <div>
                            <h3 className="font-extrabold text-base leading-tight">{habit.name}</h3>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                              {elapsed.isFuture
                                ? 'يبدأ التحدي قريباً ⏳'
                                : completedAll
                                  ? '👑 بطل إنجاز الـ 90 يوم!'
                                  : `التحدي الحالي: ${currentTarget?.title}`}
                            </p>
                          </div>
                        </div>
                        <button
                          onClick={() => setHistoryHabit(habit)}
                          className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-brand-600"
                          title="السجل والتفاصيل"
                        >
                          <History className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Live Counter Grid */}
                      <div className="grid grid-cols-4 gap-2 text-center">
                        {[
                          { label: 'يوم', value: elapsed.days },
                          { label: 'ساعة', value: elapsed.hours },
                          { label: 'دقيقة', value: elapsed.minutes },
                          { label: 'ثانية', value: elapsed.seconds }
                        ].map((unit) => (
                          <div
                            key={unit.label}
                            className="py-2.5 px-1 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-100 dark:border-slate-800"
                          >
                            <div className="text-xl font-extrabold text-brand-600 dark:text-brand-400 tabular-nums">
                              {String(unit.value).padStart(2, '0')}
                            </div>
                            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                              {unit.label}
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Challenge Progress */}
                      <div>
                        <div className="flex items-center justify-between text-xs font-bold mb-1.5">
                          <span className="text-slate-600 dark:text-slate-300">
                            {completedAll
                              ? 'تخطّيت جميع التحديات بنجاح!'
                              : `الوسام القادم: ${currentTarget?.emoji} ${currentTarget?.badgeName}`}
                          </span>
                          <span className="text-brand-600 dark:text-brand-400">
                            {progressPercent}%
                          </span>
                        </div>
                        <div className="h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-gradient-to-l from-brand-500 to-cyan-400 transition-all duration-500"
                            style={{ width: `${progressPercent}%` }}
                          />
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="grid grid-cols-2 gap-2.5 pt-1">
                        <button
                          onClick={() => setEmergencyHabit(habit)}
                          className="py-2.5 px-3 rounded-2xl bg-brand-50 dark:bg-brand-950/60 hover:bg-brand-100 dark:hover:bg-brand-900/60 text-brand-700 dark:text-brand-300 font-bold text-xs flex items-center justify-center gap-1.5 transition"
                        >
                          <ShieldAlert className="w-4 h-4" />
                          لحظة ضعف 🆘
                        </button>
                        <button
                          onClick={() => setRelapseHabit(habit)}
                          className="py-2.5 px-3 rounded-2xl bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-900/50 text-rose-600 dark:text-rose-400 font-bold text-xs flex items-center justify-center gap-1.5 transition"
                        >
                          <RotateCcw className="w-4 h-4" />
                          سجّل انتكاسة
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}

        {/* ================= BADGES TAB ================= */}
        {activeTab === 'badges' && (
          <div className="space-y-4">
            <div className="p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
              <h2 className="text-lg font-extrabold mb-1 flex items-center gap-2">
                <Award className="w-5 h-5 text-brand-600" />
                أوسمة التحديات
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">
                كل مرحلة تتجاوزها تفتح وساماً جديداً حتى تصل لإنجاز الـ 90 يوماً الأكبر.
              </p>

              {habits.length > 0 && (
                <select
                  value={selectedBadgeHabitId}
                  onChange={(e) => setSelectedBadgeHabitId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-100 dark:bg-slate-800 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-brand-500"
                >
                  <option value="all">أعلى إنجاز بين كل العادات ({badgeReferenceDays} يوم)</option>
                  {habits.map((h) => (
                    <option key={h.id} value={h.id}>
                      {h.icon} {h.name}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div className="grid grid-cols-1 gap-3">
              {MILESTONES.map((m) => {
                const unlocked = badgeReferenceDays >= m.days;
                const progress = Math.min(100, Math.round((badgeReferenceDays / m.days) * 100));

                return (
                  <div
                    key={m.days}
                    className={`p-4 rounded-3xl border transition-all ${
                      unlocked
                        ? 'bg-white dark:bg-slate-900 border-brand-300 dark:border-brand-700 shadow-md'
                        : 'bg-white/60 dark:bg-slate-900/50 border-slate-200 dark:border-slate-800 opacity-80'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <div
                        className={`w-14 h-14 shrink-0 rounded-2xl flex items-center justify-center text-2xl shadow-inner ${
                          unlocked
                            ? `bg-gradient-to-tr ${m.colorClass} text-white shadow-lg`
                            : 'bg-slate-200 dark:bg-slate-800 grayscale'
                        }`}
                      >
                        {unlocked ? m.emoji : <Lock className="w-6 h-6 text-slate-400" />}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="font-extrabold text-sm truncate">
                            {m.badgeName} {m.isMajor ? '⭐' : ''}
                          </h3>
                          {unlocked ? (
                            <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400 shrink-0">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              مكتمل
                            </span>
                          ) : (
                            <span className="text-[11px] font-bold text-slate-500 shrink-0">
                              {m.days} يوم
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                          {m.description}
                        </p>
                        {!unlocked && (
                          <div className="mt-2.5 flex items-center gap-2">
                            <div className="flex-1 h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                              <div
                                className="h-full bg-brand-600 rounded-full"
                                style={{ width: `${progress}%` }}
                              />
                            </div>
                            <span className="text-[10px] font-bold text-slate-500">
                              {progress}%
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ================= LIBRARY TAB ================= */}
        {activeTab === 'library' && (
          <div className="space-y-4">
            <div className="p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
              <h2 className="text-lg font-extrabold mb-1 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-brand-600" />
                مكتبة الاقتباسات والنصائح
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">
                تعمل بدون إنترنت وتغذي إشعارات التطبيق اليومية تلقائياً.
              </p>

              <div className="flex gap-2 overflow-x-auto pb-1">
                {[
                  { id: 'all', label: 'الكل' },
                  { id: 'motivation', label: 'تحفيز' },
                  { id: 'tip', label: 'نصائح عملية' },
                  { id: 'emergency', label: 'وقت الضعف' }
                ].map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setLibraryFilter(cat.id as 'all' | QuoteCategory)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition ${
                      libraryFilter === cat.id
                        ? 'bg-brand-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              {filteredQuotes.map((q) => (
                <div
                  key={q.id}
                  className="p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 flex items-start justify-between gap-3"
                >
                  <div className="space-y-1.5">
                    <span className="inline-block text-[10px] font-bold px-2 py-0.5 rounded-full bg-brand-50 dark:bg-brand-950 text-brand-600 dark:text-brand-400">
                      {q.category === 'motivation'
                        ? 'تحفيز'
                        : q.category === 'tip'
                          ? 'نصيحة عملية'
                          : 'وقت الضعف'}
                    </span>
                    <p className="text-sm font-semibold leading-relaxed text-slate-800 dark:text-slate-100">
                      {q.text}
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      navigator.clipboard?.writeText(q.text);
                      setCopiedId(q.id);
                      setTimeout(() => setCopiedId(null), 1500);
                    }}
                    className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-brand-600 shrink-0"
                    title="نسخ"
                  >
                    {copiedId === q.id ? (
                      <Check className="w-4 h-4 text-emerald-500" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================= SETTINGS TAB ================= */}
        {activeTab === 'settings' && (
          <div className="space-y-4">
            {/* Notifications Section */}
            <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="p-2.5 rounded-2xl bg-brand-50 dark:bg-brand-950 text-brand-600">
                    <Bell className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-sm">إشعارات التحفيز والنصائح</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      تصلك تلقائياً من المكتبة المدمجة
                    </p>
                  </div>
                </div>

                <button
                  onClick={() =>
                    handleNotificationChange(
                      !settings.notificationsEnabled,
                      settings.notificationIntervalHours || 6
                    )
                  }
                  className={`w-12 h-7 rounded-full transition-colors p-1 ${
                    settings.notificationsEnabled ? 'bg-brand-600' : 'bg-slate-300 dark:bg-slate-700'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                      settings.notificationsEnabled ? '-translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {settings.notificationsEnabled && (
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-3">
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
                    تكرار الإشعارات:
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { hours: 3 as NotificationIntervalHours, label: 'كل 3 ساعات' },
                      { hours: 6 as NotificationIntervalHours, label: 'كل 6 ساعات' },
                      { hours: 12 as NotificationIntervalHours, label: 'كل 12 ساعة' },
                      { hours: 24 as NotificationIntervalHours, label: 'مرة يومياً' }
                    ].map((opt) => (
                      <button
                        key={opt.hours}
                        onClick={() => handleNotificationChange(true, opt.hours)}
                        className={`py-2.5 px-3 rounded-2xl text-xs font-bold border transition ${
                          settings.notificationIntervalHours === opt.hours
                            ? 'border-brand-600 bg-brand-50 dark:bg-brand-950/60 text-brand-700 dark:text-brand-300'
                            : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <button
                onClick={async () => {
                  const msg = await sendTestNotification();
                  showToast(msg);
                }}
                className="w-full py-2.5 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold transition"
              >
                تجربة إشعار الآن 🔔
              </button>
            </div>

            {/* Appearance & Data */}
            <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 space-y-3">
              <h3 className="font-extrabold text-sm mb-2">المظهر والبيانات</h3>

              <button
                onClick={() =>
                  setSettings((s) => ({ ...s, theme: s.theme === 'dark' ? 'light' : 'dark' }))
                }
                className="w-full flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 text-sm font-bold"
              >
                <span>الوضع الحالي</span>
                <span className="text-brand-600 dark:text-brand-400">
                  {settings.theme === 'dark' ? 'داكن 🌙' : 'فاتح ☀️'}
                </span>
              </button>

              <button
                onClick={handleExportBackup}
                className="w-full flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 text-sm font-bold"
              >
                <span>تصدير نسخة احتياطية (JSON)</span>
                <Download className="w-4 h-4 text-brand-600" />
              </button>
            </div>

            <div className="text-center text-xs text-slate-400 pt-2">
              تطبيق خطوة — الإصدار 1.0.0
            </div>
          </div>
        )}
      </main>

      {/* Bottom Navigation Bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 safe-bottom bg-white/90 dark:bg-slate-950/90 backdrop-blur-lg border-t border-slate-200 dark:border-slate-800">
        <div className="max-w-lg mx-auto grid grid-cols-4 px-2 py-2">
          {[
            { id: 'home', label: 'الرئيسية', icon: Home },
            { id: 'badges', label: 'الأوسمة', icon: Award },
            { id: 'library', label: 'المكتبة', icon: BookOpen },
            { id: 'settings', label: 'الإعدادات', icon: SettingsIcon }
          ].map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as TabType)}
                className={`flex flex-col items-center justify-center py-1.5 rounded-2xl transition ${
                  active
                    ? 'text-brand-600 dark:text-brand-400 font-extrabold'
                    : 'text-slate-500 dark:text-slate-400 font-semibold'
                }`}
              >
                <Icon className={`w-5 h-5 mb-0.5 ${active ? 'scale-110' : ''} transition-transform`} />
                <span className="text-[11px]">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Modals */}
      <AddHabitModal
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        onAdd={handleAddHabit}
      />

      <RelapseModal
        habit={relapseHabit}
        currentStreakDays={
          relapseHabit ? getElapsedTime(relapseHabit.startDate, now).days : 0
        }
        onClose={() => setRelapseHabit(null)}
        onConfirm={handleRelapseConfirm}
      />

      <EmergencyModal habit={emergencyHabit} onClose={() => setEmergencyHabit(null)} />

      <HabitHistoryModal
        habit={historyHabit}
        onClose={() => setHistoryHabit(null)}
        onDelete={handleDeleteHabit}
      />
    </div>
  );
}
