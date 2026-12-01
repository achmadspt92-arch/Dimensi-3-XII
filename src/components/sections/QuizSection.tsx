import React, { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, Move3d, RotateCcw, XCircle } from 'lucide-react';
import { QUIZ_QUESTIONS } from '../../data/learningContent';
import { SectionId, SimulationConfig } from '../../types/geometry';
import { MathFormula } from '../MathFormula';

interface QuizSectionProps {
  onNavigate: (section: SectionId) => void;
  onOpenSimPreset: (preset: Partial<SimulationConfig>) => void;
}

const STORAGE_KEY = 'dimensi_tiga_quiz_answers_v1';

export const QuizSection: React.FC<QuizSectionProps> = ({
  onNavigate,
  onOpenSimPreset,
}) => {
  const [answers, setAnswers] = useState<Record<string, number>>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });
  const [topicFilter, setTopicFilter] = useState<'Semua' | 'Kedudukan' | 'Jarak' | 'Sudut'>('Semua');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(answers));
    } catch {
      // ignore storage errors
    }
  }, [answers]);

  const filteredQuestions =
    topicFilter === 'Semua'
      ? QUIZ_QUESTIONS
      : QUIZ_QUESTIONS.filter((q) => q.topic === topicFilter);

  const answeredCount = Object.keys(answers).length;
  const correctCount = QUIZ_QUESTIONS.filter((q) => answers[q.id] === q.correctIndex).length;

  const handleSelect = (questionId: string, optionIdx: number) => {
    if (answers[questionId] !== undefined) return; // Lock once answered so student reviews feedback
    setAnswers((prev) => ({ ...prev, [questionId]: optionIdx }));
  };

  const handleResetQuiz = () => {
    setAnswers({});
  };

  return (
    <section className="max-w-6xl mx-auto px-6 py-12 space-y-10">
      {/* Header & Score Summary */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="max-w-2xl space-y-3">
          <div className="text-xs font-medium text-sky-700">Bagian 05 · Latihan Soal</div>
          <h2 className="text-3xl font-bold text-slate-900 tracking-tight text-balance">
            Kuis Uji Pemahaman Dimensi Tiga
          </h2>
          <p className="text-base text-slate-600 leading-relaxed">
            Pilih jawaban yang tepat untuk setiap soal. Pembahasan langkah demi langkah akan langsung terbuka setelah kamu menjawab, lengkap dengan tautan simulasi 3D.
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl px-5 py-4 flex items-center gap-6 shrink-0">
          <div>
            <div className="text-xs text-slate-500">Terjawab</div>
            <div className="text-xl font-bold font-mono-nums text-slate-900">
              {answeredCount} / {QUIZ_QUESTIONS.length}
            </div>
          </div>
          <div className="h-8 w-px bg-slate-200" />
          <div>
            <div className="text-xs text-slate-500">Skor Benar</div>
            <div className="text-xl font-bold font-mono-nums text-sky-700">
              {correctCount} ({Math.round((correctCount / QUIZ_QUESTIONS.length) * 100)}%)
            </div>
          </div>
          <button
            type="button"
            onClick={handleResetQuiz}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-rose-500 to-orange-500 hover:from-rose-400 hover:to-orange-400 text-xs font-semibold text-white shadow-sm cursor-pointer whitespace-nowrap transition-all"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Ulangi
          </button>
        </div>
      </div>

      {/* Topic Filter */}
      <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg w-fit">
        {(['Semua', 'Kedudukan', 'Jarak', 'Sudut'] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTopicFilter(t)}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer whitespace-nowrap ${
              topicFilter === t
                ? t === 'Semua'
                  ? 'bg-gradient-to-r from-indigo-600 to-sky-500 text-white shadow-sm'
                  : t === 'Kedudukan'
                    ? 'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-sm'
                    : t === 'Jarak'
                      ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-sm'
                      : 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Questions List */}
      <div className="space-y-5">
        {filteredQuestions.map((q, idx) => {
          const chosen = answers[q.id];
          const isAnswered = chosen !== undefined;
          const isCorrect = chosen === q.correctIndex;

          return (
            <div
              key={q.id}
              className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs text-slate-500 flex items-center gap-2">
                  <span className="font-mono-nums font-semibold text-slate-800">
                    Soal {idx + 1}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>Topik {q.topic}</span>
                  <span aria-hidden="true">·</span>
                  <span>Level {q.difficulty}</span>
                </div>

                {q.simPreset && (
                  <button
                    type="button"
                    onClick={() => onOpenSimPreset(q.simPreset!)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-xs font-semibold text-white cursor-pointer whitespace-nowrap transition-all"
                  >
                    <Move3d className="w-3.5 h-3.5" />
                    Lihat Model 3D
                  </button>
                )}
              </div>

              <p className="text-base font-medium text-slate-900 leading-relaxed">{q.question}</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {q.options.map((opt, oIdx) => {
                  const isThisChosen = chosen === oIdx;
                  const isThisCorrect = q.correctIndex === oIdx;

                  let styleClass =
                    'bg-slate-50 border-slate-200 text-slate-800 hover:border-sky-400';
                  if (isAnswered) {
                    if (isThisCorrect) {
                      styleClass = 'bg-emerald-50 border-emerald-500 text-emerald-950 font-medium';
                    } else if (isThisChosen && !isThisCorrect) {
                      styleClass = 'bg-rose-50 border-rose-500 text-rose-950';
                    } else {
                      styleClass = 'bg-slate-50 border-slate-200 text-slate-500 opacity-75';
                    }
                  }

                  return (
                    <button
                      key={oIdx}
                      type="button"
                      disabled={isAnswered}
                      onClick={() => handleSelect(q.id, oIdx)}
                      className={`flex items-center justify-between gap-3 text-left px-4 py-3 rounded-xl border text-sm transition-colors ${
                        !isAnswered ? 'cursor-pointer' : 'cursor-default'
                      } ${styleClass}`}
                    >
                      <span>
                        <span className="font-mono-nums font-semibold mr-2">
                          {String.fromCharCode(65 + oIdx)}.
                        </span>
                        {opt}
                      </span>
                      {isAnswered && isThisCorrect && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                      )}
                      {isAnswered && isThisChosen && !isThisCorrect && (
                        <XCircle className="w-4 h-4 text-rose-700 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {isAnswered && (
                <div
                  className={`p-4 rounded-xl border text-sm space-y-2 ${
                    isCorrect
                      ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
                      : 'bg-amber-50/70 border-amber-200 text-slate-900'
                  }`}
                >
                  <div className="font-semibold flex items-center gap-2">
                    {isCorrect ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                        <span>Jawaban Benar</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-4 h-4 text-rose-700" />
                        <span>
                          Belum Tepat — Jawaban benar adalah{' '}
                          {String.fromCharCode(65 + q.correctIndex)}
                        </span>
                      </>
                    )}
                  </div>
                  <p className="text-slate-700 leading-relaxed">{q.explanation}</p>
                  {q.explanationLatex && (
                    <div className="pt-1">
                      <MathFormula latex={q.explanationLatex} />
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => onNavigate('hots')}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 hover:from-amber-400 hover:via-orange-400 hover:to-rose-400 text-white text-sm font-semibold shadow-lg shadow-orange-500/25 transition-all cursor-pointer whitespace-nowrap"
        >
          Lanjut ke Studi Kasus HOTS
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </section>
  );
};
