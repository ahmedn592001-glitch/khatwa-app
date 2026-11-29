import React from 'react';
import { X, History, Trash2, Trophy } from 'lucide-react';
import { Habit } from '../types';
import { formatArabicDate } from '../utils/time';

interface HabitHistoryModalProps {
  habit: Habit | null;
  onClose: () => void;
  onDelete: (habitId: string) => void;
}

export const HabitHistoryModal: React.FC<HabitHistoryModalProps> = ({
  habit,
  onClose,
  onDelete
}) => {
  if (!habit) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-4">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl max-h-[85vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-extrabold flex items-center gap-2">
            <History className="w-5 h-5 text-brand-600" />
            سجل ({habit.name})
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-5">
          <div className="p-3.5 rounded-2xl bg-brand-50 dark:bg-brand-950/40 border border-brand-100 dark:border-brand-900">
            <div className="flex items-center gap-1.5 text-xs text-brand-700 dark:text-brand-300 font-bold mb-1">
              <Trophy className="w-4 h-4" />
              أطول مدة صمود
            </div>
            <div className="text-xl font-extrabold text-brand-700 dark:text-brand-300">
              {habit.bestStreakDays} يوم
            </div>
          </div>
          <div className="p-3.5 rounded-2xl bg-slate-100 dark:bg-slate-800/70">
            <div className="text-xs text-slate-500 dark:text-slate-400 font-bold mb-1">
              عدد الانتكاسات المسجلة
            </div>
            <div className="text-xl font-extrabold text-slate-800 dark:text-white">
              {habit.relapses.length}
            </div>
          </div>
        </div>

        {habit.motivation && (
          <div className="mb-5 p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800">
            <p className="text-xs font-bold text-slate-500 mb-1">دافعك الشخصي:</p>
            <p className="text-sm text-slate-800 dark:text-slate-200">{habit.motivation}</p>
          </div>
        )}

        <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300 mb-3">
          سجل الانتكاسات والأسباب
        </h3>

        {habit.relapses.length === 0 ? (
          <div className="text-center py-8 px-4 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/40">
            <p className="text-sm font-bold text-emerald-700 dark:text-emerald-400">
              سجلك نظيف تماماً! استمر يا بطل 🌟
            </p>
          </div>
        ) : (
          <div className="space-y-3 mb-5">
            {habit.relapses.map((entry) => (
              <div
                key={entry.id}
                className="p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40"
              >
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-1.5">
                  <span>{formatArabicDate(entry.date)}</span>
                  <span className="font-bold text-brand-600 dark:text-brand-400">
                    وصلت لـ {entry.streakDays} يوم
                  </span>
                </div>
                <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                  <span className="font-bold text-rose-600 dark:text-rose-400">السبب: </span>
                  {entry.reason}
                </p>
              </div>
            ))}
          </div>
        )}

        <button
          onClick={() => {
            if (window.confirm(`هل أنت متأكد من حذف عادة "${habit.name}" نهائياً؟`)) {
              onDelete(habit.id);
              onClose();
            }
          }}
          className="mt-4 w-full py-3 rounded-2xl border border-rose-200 dark:border-rose-900/60 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 font-bold text-sm flex items-center justify-center gap-2"
        >
          <Trash2 className="w-4 h-4" />
          حذف هذه العادة
        </button>
      </div>
    </div>
  );
};
