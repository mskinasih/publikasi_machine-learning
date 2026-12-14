import { useEffect, useState } from 'react';
import { CheckCircle2, HelpCircle, RotateCcw, XCircle } from 'lucide-react';

export interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

interface QuizProps {
  moduleSlug: string;
  moduleOrder: number;
  questions: QuizQuestion[];
}

const STORAGE_KEY = 'mlhub_completed_modules';

export default function Quiz({ moduleSlug, moduleOrder, questions }: QuizProps) {
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [alreadyCompleted, setAlreadyCompleted] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const list = JSON.parse(raw);
        if (Array.isArray(list) && list.includes(moduleSlug)) {
          setAlreadyCompleted(true);
        }
      }
    } catch (_) {}
  }, [moduleSlug]);

  const answeredCount = Object.keys(answers).length;
  const allAnswered = answeredCount === questions.length;

  const correctCount = questions.reduce((acc, q, idx) => {
    return acc + (answers[idx] === q.correctIndex ? 1 : 0);
  }, 0);

  const passed = submitted && correctCount >= Math.ceil(questions.length * 0.66);

  const handleSelect = (qIndex: number, optIndex: number) => {
    if (submitted) return;
    setAnswers((prev: Record<number, number>) => ({ ...prev, [qIndex]: optIndex }));
  };

  const handleSubmit = () => {
    if (!allAnswered) return;
    setSubmitted(true);

    const isPassed =
      questions.reduce((acc, q, idx) => acc + (answers[idx] === q.correctIndex ? 1 : 0), 0) >=
      Math.ceil(questions.length * 0.66);

    if (isPassed) {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        const existing: string[] = raw ? JSON.parse(raw) : [];
        if (!existing.includes(moduleSlug)) {
          const updated = [...existing, moduleSlug];
          localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        }
        setAlreadyCompleted(true);
        window.dispatchEvent(new CustomEvent('mlhub-progress-updated'));
      } catch (_) {}
    }
  };

  const handleReset = () => {
    setAnswers({});
    setSubmitted(false);
  };

  return (
    <section
      id="kuis-pemahaman"
      aria-labelledby="quiz-heading"
      className="mt-10 scroll-mt-24 rounded-2xl border border-[#E2E8F0] bg-[#F1F5F9] p-6 dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] pb-4 dark:border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#D1FAE5] text-[#065F46] dark:bg-emerald-950/70 dark:text-emerald-400">
            <HelpCircle className="h-[18px] w-[18px]" />
          </div>
          <h2 id="quiz-heading" className="font-heading text-[22px] font-bold tracking-[-0.25px] text-[#0F172A] dark:text-white">
            Kuis Pemahaman Singkat
          </h2>
        </div>

        <div className="flex items-center gap-2">
          {alreadyCompleted && (
            <span className="inline-flex items-center gap-1 rounded-md bg-[#D1FAE5] px-2.5 py-1 font-mono text-xs font-medium text-[#047857] dark:bg-emerald-950/70 dark:text-emerald-400">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Selesai
            </span>
          )}
          <span className="rounded-md border border-[#E2E8F0] bg-white px-2.5 py-1 font-mono text-xs font-medium text-[#0F172A] dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200">
            {questions.length} Soal
          </span>
        </div>
      </div>

      <div className="mt-6 space-y-6">
        {questions.map((q, qIdx) => {
          const selected = answers[qIdx];
          const isCorrect = selected === q.correctIndex;

          return (
            <div
              key={qIdx}
              className="rounded-xl border border-[#E2E8F0] bg-white p-5 dark:border-slate-800 dark:bg-slate-950"
            >
              <p className="font-heading text-sm font-semibold text-slate-900 sm:text-base dark:text-white">
                <span className="mr-2 font-mono text-[#4F46E5] dark:text-indigo-400">
                  0{qIdx + 1}.
                </span>
                {q.question}
              </p>

              <div className="mt-4 space-y-2.5">
                {q.options.map((opt, optIdx) => {
                  const isChosen = selected === optIdx;
                  const isRightOption = optIdx === q.correctIndex;

                  let cardStyle =
                    'border-slate-200 bg-white hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-600';

                  if (submitted) {
                    if (isRightOption) {
                      cardStyle =
                        'border-[#10B981] bg-emerald-50/80 dark:border-emerald-600 dark:bg-emerald-950/40';
                    } else if (isChosen && !isRightOption) {
                      cardStyle =
                        'border-rose-400 bg-rose-50/80 dark:border-rose-700 dark:bg-rose-950/40';
                    } else {
                      cardStyle = 'border-slate-200 bg-slate-50/60 opacity-75 dark:border-slate-800 dark:bg-slate-900/50';
                    }
                  } else if (isChosen) {
                    cardStyle =
                      'border-[#4F46E5] bg-indigo-50/70 ring-1 ring-[#4F46E5] dark:border-indigo-500 dark:bg-indigo-950/40 dark:ring-indigo-500';
                  }

                  return (
                    <label
                      key={optIdx}
                      className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 text-sm transition ${cardStyle} ${
                        submitted ? 'cursor-default' : ''
                      }`}
                    >
                      <input
                        type="radio"
                        name={`quiz-q-${qIdx}`}
                        value={optIdx}
                        checked={isChosen}
                        disabled={submitted}
                        onChange={() => handleSelect(qIdx, optIdx)}
                        className="mt-0.5 h-4 w-4 accent-[#4F46E5]"
                      />
                      <span className="flex-1 text-slate-700 dark:text-slate-200">{opt}</span>
                      {submitted && isRightOption && (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#10B981]" />
                      )}
                      {submitted && isChosen && !isRightOption && (
                        <XCircle className="h-4 w-4 shrink-0 text-rose-500" />
                      )}
                    </label>
                  );
                })}
              </div>

              {submitted && (
                <div
                  className={`mt-4 rounded-lg border px-4 py-3 text-xs leading-relaxed ${
                    isCorrect
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200'
                      : 'border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200'
                  }`}
                >
                  <span className="font-semibold">Penjelasan: </span>
                  {q.explanation}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Action Bar & Result Banner */}
      <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {!submitted ? (
          <button
            type="button"
            onClick={handleSubmit}
            disabled={!allAnswered}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#4F46E5] px-6 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Cek Jawaban ({answeredCount}/{questions.length})
          </button>
        ) : (
          <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div
              className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold ${
                passed
                  ? 'border-emerald-200 bg-emerald-50 text-[#10B981] dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-400'
                  : 'border-rose-200 bg-rose-50 text-rose-600 dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-400'
              }`}
            >
              {passed ? (
                <CheckCircle2 className="h-4 w-4 shrink-0" />
              ) : (
                <XCircle className="h-4 w-4 shrink-0" />
              )}
              <span>
                Skor Anda: {correctCount}/{questions.length} —{' '}
                {passed ? 'Lulus! Modul ditandai selesai.' : 'Belum lulus, silakan coba lagi.'}
              </span>
            </div>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Ulangi Kuis</span>
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

