import React, { useMemo, useState } from 'react';
import { X, ShieldAlert, RefreshCw, Wind } from 'lucide-react';
import { Habit } from '../types';
import { QUOTES_LIBRARY } from '../data/constants';

interface EmergencyModalProps {
  habit: Habit | null;
  onClose: () => void;
}

export const EmergencyModal: React.FC<EmergencyModalProps> = ({ habit, onClose }) => {
  const emergencyQuotes = useMemo(
    () => QUOTES_LIBRARY.filter((q) => q.category === 'emergency' || q.category === 'motivation'),
    []
  );
  const [quoteIdx, setQuoteIdx] = useState(() =>
    Math.floor(Math.random() * emergencyQuotes.length)
  );

  if (!habit) return null;

  const currentQuote = emergencyQuotes[quoteIdx % emergencyQuotes.length];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-2xl border border-brand-200 dark:border-slate-800 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-extrabold text-brand-600 dark:text-brand-400 flex items-center gap-2">
            <ShieldAlert className="w-6 h-6" />
            لحظة ضعف — تنفّس واهدأ
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Breathing Circle */}
        <div className="flex flex-col items-center justify-center py-5">
          <div className="w-32 h-32 rounded-full bg-gradient-to-tr from-brand-600 to-cyan-400 flex flex-col items-center justify-center text-white shadow-xl shadow-brand-500/30 animate-breathe">
            <Wind className="w-7 h-7 mb-1" />
            <span className="text-xs font-bold">شهيق ... زفير</span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-4 text-center">
            خذ نفساً بطيئاً مع اتساع الدائرة، وأخرجه ببطء مع انكماشها. الرغبة مؤقتة وستمر!
          </p>
        </div>

        {/* Quote Box */}
        <div className="bg-brand-50 dark:bg-brand-950/50 border border-brand-200 dark:border-brand-900 rounded-2xl p-4 mb-4">
          <p className="text-sm font-bold text-slate-800 dark:text-slate-100 leading-relaxed text-center">
            "{currentQuote.text}"
          </p>
          <button
            onClick={() => setQuoteIdx((i) => i + 1)}
            className="mt-3 mx-auto flex items-center gap-1.5 text-xs font-bold text-brand-600 dark:text-brand-400 hover:underline"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            اقتباس آخر
          </button>
        </div>

        {/* User's own motivation */}
        {habit.motivation && (
          <div className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 rounded-2xl p-3.5 mb-4">
            <p className="text-xs font-bold text-emerald-700 dark:text-emerald-400 mb-1">
              تذكّر سببك الحقيقي لترك ({habit.name}):
            </p>
            <p className="text-sm text-slate-700 dark:text-slate-200">{habit.motivation}</p>
          </div>
        )}

        {/* Recent relapse reasons reminder */}
        {habit.relapses.length > 0 && (
          <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 rounded-2xl p-3.5 mb-4">
            <p className="text-xs font-bold text-amber-700 dark:text-amber-400 mb-1.5">
              دروس من محاولاتك السابقة:
            </p>
            <ul className="space-y-1 text-xs text-slate-700 dark:text-slate-300 list-disc pr-4">
              {habit.relapses.slice(0, 3).map((r) => (
                <li key={r.id}>{r.reason}</li>
              ))}
            </ul>
          </div>
        )}

        <button
          onClick={onClose}
          className="w-full py-3.5 rounded-2xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-sm shadow-lg shadow-brand-600/25"
        >
          أنا أقوى من اللحظة دي 💪
        </button>
      </div>
    </div>
  );
};
