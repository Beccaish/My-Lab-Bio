import { useState } from 'react';
import { CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { CASE_CHALLENGES } from '../data/biomedData';

export function CaseChallenges() {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [activeIndex, setActiveIndex] = useState(0);

  const currentQuestion = CASE_CHALLENGES[activeIndex];
  const selectedOption = answers[currentQuestion.id];
  const hasAnswered = selectedOption !== undefined;
  const isCorrect = selectedOption === currentQuestion.correctIndex;

  const answeredCount = Object.keys(answers).length;
  const correctCount = CASE_CHALLENGES.filter(
    (q) => answers[q.id] === q.correctIndex
  ).length;

  const handleSelectOption = (idx: number) => {
    if (hasAnswered) return;
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: idx }));
  };

  const handleReset = () => {
    setAnswers({});
    setActiveIndex(0);
  };

  return (
    <div className="mx-auto grid max-w-[1160px] grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left Progress Navigator */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-4">
        <div>
          <p className="text-xs font-medium text-slate-500">BioMed Clinical Reasoning</p>
          <h2 className="mt-1 font-display text-lg font-semibold text-slate-900">
            Case Checkpoints
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            Apply equations and feedback loops from the Body Explorer and Physiology Lab.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-600">Completed</span>
            <span className="font-mono font-semibold text-slate-900 tabular-nums">
              {answeredCount} / {CASE_CHALLENGES.length}
            </span>
          </div>
          <div className="mt-1.5 flex items-center justify-between text-xs">
            <span className="text-slate-600">Accuracy</span>
            <span className="font-mono font-semibold text-[#1D63ED] tabular-nums">
              {answeredCount > 0
                ? `${Math.round((correctCount / answeredCount) * 100)}%`
                : '—'}
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          {CASE_CHALLENGES.map((q, idx) => {
            const ans = answers[q.id];
            const done = ans !== undefined;
            const ok = ans === q.correctIndex;
            const active = idx === activeIndex;
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`flex items-center justify-between rounded-xl border px-3 py-2.5 text-left text-xs transition-colors ${
                  active
                    ? 'border-[#1D63ED] bg-blue-50/70 font-semibold text-[#1D63ED]'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <span className="truncate pr-2">
                  0{idx + 1}. {q.topic}
                </span>
                {done &&
                  (ok ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                  ) : (
                    <XCircle className="h-4 w-4 shrink-0 text-rose-600" />
                  ))}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="mt-auto inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset All Questions
        </button>
      </div>

      {/* Main Question Stage */}
      <div className="flex flex-col justify-between gap-5 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-8">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
            <span>{currentQuestion.topic}</span>
            <span className="font-mono tabular-nums">
              Question {activeIndex + 1} of {CASE_CHALLENGES.length}
            </span>
          </div>

          <h3 className="mt-3 font-display text-xl leading-snug font-semibold text-slate-900">
            {currentQuestion.prompt}
          </h3>

          <div className="mt-5 flex flex-col gap-2.5">
            {currentQuestion.options.map((opt, idx) => {
              const isSelected = selectedOption === idx;
              const isRightOption = idx === currentQuestion.correctIndex;

              let styleClass =
                'border-slate-200 bg-white text-slate-800 hover:border-slate-300 hover:bg-slate-50';
              if (hasAnswered) {
                if (isRightOption) {
                  styleClass = 'border-emerald-500 bg-emerald-50 text-emerald-950';
                } else if (isSelected) {
                  styleClass = 'border-rose-500 bg-rose-50 text-rose-950';
                } else {
                  styleClass = 'border-slate-200 bg-slate-50/60 text-slate-500';
                }
              }

              return (
                <button
                  key={opt}
                  type="button"
                  disabled={hasAnswered}
                  onClick={() => handleSelectOption(idx)}
                  className={`flex items-start gap-3 rounded-xl border p-4 text-left text-sm transition-colors ${styleClass}`}
                >
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-current/25 font-mono text-xs font-semibold">
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span className="leading-relaxed">{opt}</span>
                </button>
              );
            })}
          </div>

          {hasAnswered && (
            <div
              className={`mt-5 rounded-xl border p-4 ${
                isCorrect
                  ? 'border-emerald-200 bg-emerald-50/70 text-emerald-950'
                  : 'border-amber-200 bg-amber-50/70 text-amber-950'
              }`}
            >
              <p className="text-xs font-semibold">
                {isCorrect ? '● Correct Mechanism' : '▲ Review Physiological Mechanism'}
              </p>
              <p className="mt-1.5 text-sm leading-relaxed">{currentQuestion.explanation}</p>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-slate-100 pt-4">
          <button
            type="button"
            disabled={activeIndex === 0}
            onClick={() => setActiveIndex((i) => Math.max(0, i - 1))}
            className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-700 disabled:opacity-40 hover:bg-slate-50"
          >
            Previous
          </button>
          <button
            type="button"
            disabled={activeIndex === CASE_CHALLENGES.length - 1}
            onClick={() =>
              setActiveIndex((i) => Math.min(CASE_CHALLENGES.length - 1, i + 1))
            }
            className="rounded-lg bg-[#1D63ED] px-4 py-2 text-xs font-medium text-white disabled:opacity-40 hover:bg-blue-700"
          >
            Next Question
          </button>
        </div>
      </div>
    </div>
  );
}
