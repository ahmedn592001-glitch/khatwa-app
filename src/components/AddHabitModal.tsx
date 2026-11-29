import React, { useState } from 'react';
import { X, PlusCircle, Calendar } from 'lucide-react';
import { PRESET_HABITS } from '../data/constants';
import { toLocalDateTimeInput } from '../utils/time';

interface AddHabitModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (data: { name: string; icon: string; startDate: string; motivation: string }) => void;
}

export const AddHabitModal: React.FC<AddHabitModalProps> = ({ isOpen, onClose, onAdd }) => {
  const [selectedPreset, setSelectedPreset] = useState<string>(PRESET_HABITS[0].name);
  const [customName, setCustomName] = useState('');
  const [startDateInput, setStartDateInput] = useState(toLocalDateTimeInput(new Date()));
  const [motivation, setMotivation] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const isCustom = selectedPreset === 'CUSTOM';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalName = isCustom ? customName.trim() : selectedPreset;
    if (!finalName) {
      setError('من فضلك اكتب اسم العادة التي تريد تركها.');
      return;
    }

    const icon = isCustom
      ? '🎯'
      : PRESET_HABITS.find((p) => p.name === selectedPreset)?.icon || '✨';

    const isoDate = new Date(startDateInput).toISOString();

    onAdd({
      name: finalName,
      icon,
      startDate: isoDate,
      motivation: motivation.trim()
    });

    setCustomName('');
    setMotivation('');
    setError('');
    setStartDateInput(toLocalDateTimeInput(new Date()));
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-4">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <PlusCircle className="w-6 h-6 text-brand-600" />
            إضافة عادة جديدة
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">
              اختر العادة التي تريد الإقلاع عنها
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              {PRESET_HABITS.map((item) => (
                <button
                  type="button"
                  key={item.name}
                  onClick={() => {
                    setSelectedPreset(item.name);
                    setError('');
                  }}
                  className={`flex items-center gap-2 p-3 rounded-2xl border text-right text-sm font-semibold transition-all ${
                    selectedPreset === item.name
                      ? 'border-brand-600 bg-brand-50 dark:bg-brand-900/30 text-brand-700 dark:text-brand-300 ring-2 ring-brand-500/30'
                      : 'border-slate-200 dark:border-slate-800 hover:border-brand-300 dark:hover:border-slate-700'
                  }`}
                >
                  <span className="text-xl">{item.icon}</span>
                  <span className="leading-tight">{item.name}</span>
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  setSelectedPreset('CUSTOM');
                  setError('');
                }}
                className={`col-span-2 flex items-center justify-center gap-2 p-3 rounded-2xl border text-sm font-bold transition-all ${
                  isCustom
                    ? 'border-brand-600 bg-brand-50 dark:bg-brand-900/30 text-brand-700 dark:text-brand-300 ring-2 ring-brand-500/30'
                    : 'border-dashed border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                <span>✏️</span>
                <span>كتابة عادة أخرى</span>
              </button>
            </div>
          </div>

          {isCustom && (
            <div>
              <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                اسم العادة
              </label>
              <input
                type="text"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                placeholder="مثلاً: قضم الأظافر، العصبية الزائدة..."
                className="w-full px-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-brand-600" />
              متى تبدأ (أو بدأت) التحدي؟
            </label>
            <input
              type="datetime-local"
              value={startDateInput}
              onChange={(e) => setStartDateInput(e.target.value)}
              className="w-full px-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              لماذا تريد تركها؟ (اختياري - سنذكّرك به وقت الضعف)
            </label>
            <textarea
              rows={2}
              value={motivation}
              onChange={(e) => setMotivation(e.target.value)}
              placeholder="مثلاً: لصحتي، وتوفير وقتي وفلوسي، ولأكون فخوراً بنفسي..."
              className="w-full px-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500 resize-none"
            />
          </div>

          {error && <p className="text-sm text-rose-600 font-semibold">{error}</p>}

          <button
            type="submit"
            className="w-full py-3.5 rounded-2xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-base shadow-lg shadow-brand-600/25 active:scale-[0.98] transition"
          >
            ابدأ خطوتك الأولى 🚀
          </button>
        </form>
      </div>
    </div>
  );
};
