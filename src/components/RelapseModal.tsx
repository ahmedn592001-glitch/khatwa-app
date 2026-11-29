import React, { useState } from 'react';
import { X, RotateCcw, AlertTriangle } from 'lucide-react';
import { Habit } from '../types';

interface RelapseModalProps {
  habit: Habit | null;
  currentStreakDays: number;
  onClose: () => void;
  onConfirm: (habitId: string, reason: string) => void;
}

export const RelapseModal: React.FC<RelapseModalProps> = ({
  habit,
  currentStreakDays,
  onClose,
  onConfirm
}) => {
  const [reason, setReason] = useState('');

  if (!habit) return null;

  const quickReasons = ['التوتر والضغط', 'الملل والفراغ', 'الصحبة / البيئة', 'السهر والتعب'];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onConfirm(habit.id, reason.trim() || 'لم يتم تحديد سبب');
    setReason('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-4">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-extrabold text-rose-600 dark:text-rose-400 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5" />
            تسجيل انتكاسة — {habit.name}
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-sm text-slate-600 dark:text-slate-300 mb-4 leading-relaxed">
          لا تقسُ على نفسك. كنت وصلت لـ{' '}
          <span className="font-bold text-brand-600 dark:text-brand-400">
            {currentStreakDays} يوم
          </span>
          . اكتب السبب اللي وصّلك للحظة دي عشان تتعلم منه وتتجنبه المرة الجاية:
        </p>

        <div className="flex flex-wrap gap-2 mb-3">
          {quickReasons.map((r) => (
            <button
              type="button"
              key={r}
              onClick={() => setReason((prev) => (prev ? `${prev}، ${r}` : r))}
              className="px-3 py-1.5 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-brand-100 dark:hover:bg-brand-900/40"
            >
              + {r}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <textarea
            rows={3}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="إيه اللي حصل بالظبط؟ (المكان، الشعور، الوقت...)"
            className="w-full px-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-500 resize-none text-sm"
            required
          />

          <div className="flex gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 rounded-2xl border border-slate-200 dark:border-slate-700 font-bold text-sm"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="flex-1 py-3 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-sm flex items-center justify-center gap-1.5 shadow-lg shadow-rose-600/25"
            >
              <RotateCcw className="w-4 h-4" />
              حفظ والبدء من جديد
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
