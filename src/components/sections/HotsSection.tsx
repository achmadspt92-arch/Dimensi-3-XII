import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, HelpCircle, Move3d, XCircle } from 'lucide-react';
import { HOTS_CASE_STUDIES } from '../../data/learningContent';
import { SectionId, SimulationConfig } from '../../types/geometry';
import { MathFormula } from '../MathFormula';

interface HotsSectionProps {
  onNavigate: (section: SectionId) => void;
  onOpenSimPreset: (preset: Partial<SimulationConfig>) => void;
}

export const HotsSection: React.FC<HotsSectionProps> = ({
  onNavigate,
  onOpenSimPreset,
}) => {
  const [activeCaseIdx, setActiveCaseIdx] = useState(0);
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState<Record<string, 'correct' | 'wrong'>>({});
  const [shownHints, setShownHints] = useState<Record<string, boolean>>({});
  const [shownSolutions, setShownSolutions] = useState<Record<string, boolean>>({});
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const activeCase = HOTS_CASE_STUDIES[activeCaseIdx];

  const handleCheckStep = (key: string, expected: number, tolerance: number) => {
    const raw = (inputs[key] ?? '').replace(',', '.').trim();
    const num = Number(raw);
    if (!raw || Number.isNaN(num)) {
      setChecked((prev) => ({ ...prev, [key]: 'wrong' }));
      return;
    }
    const isOk = Math.abs(num - expected) <= tolerance;
    setChecked((prev) => ({ ...prev, [key]: isOk ? 'correct' : 'wrong' }));
    if (isOk) {
      setShownSolutions((prev) => ({ ...prev, [key]: true }));
    }
  };

  return (
    <section className="max-w-6xl mx-auto px-6 py-12 space-y-10">
      <div className="max-w-3xl space-y-3">
        <div className="text-xs font-medium text-sky-700">Bagian 06 · Studi Kasus & Soal HOTS</div>
        <h2 className="text-3xl font-bold text-slate-900 tracking-tight text-balance">
          Pemecahan Masalah Kontekstual Berpikir Tingkat Tinggi
        </h2>
        <p className="text-base text-slate-600 leading-relaxed">
          Analisis skenario rekayasa nyata secara bertahap. Gunakan model 3D untuk memverifikasi visualisasi bidang pembantu sebelum memasukkan hasil perhitunganmu.
        </p>
      </div>

      {/* Case Selector Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {HOTS_CASE_STUDIES.map((cs, idx) => (
          <button
            key={cs.id}
            type="button"
            onClick={() => setActiveCaseIdx(idx)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer whitespace-nowrap ${
              activeCaseIdx === idx
                ? 'bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 text-white border-transparent shadow-md shadow-indigo-500/25'
                : 'bg-white text-slate-700 border-slate-200 hover:border-indigo-400'
            }`}
          >
            Kasus 0{idx + 1} · {cs.contextTag}
          </button>
        ))}
      </div>

      {/* Active Case Study Workspace */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch border-b border-slate-200">
          {activeCase.imageUrl && (
            <div className="lg:col-span-5 relative min-h-[240px] bg-slate-900">
              {!failedImages[activeCase.id] ? (
                <img
                  src={activeCase.imageUrl}
                  alt={activeCase.imageAlt ?? activeCase.title}
                  referrerPolicy="no-referrer"
                  onError={() =>
                    setFailedImages((prev) => ({ ...prev, [activeCase.id]: true }))
                  }
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center p-6 text-center text-slate-300 text-sm bg-slate-800">
                  {activeCase.title}
                </div>
              )}
            </div>
          )}

          <div
            className={`${
              activeCase.imageUrl ? 'lg:col-span-7' : 'lg:col-span-12'
            } p-6 sm:p-8 flex flex-col justify-between space-y-5`}
          >
            <div className="space-y-3">
              <div className="text-xs text-slate-500">{activeCase.contextTag}</div>
              <h3 className="text-2xl font-bold text-slate-900">{activeCase.title}</h3>
              <p className="text-sm text-slate-700 leading-relaxed">{activeCase.scenario}</p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200">
              <span className="text-xs text-slate-500">
                Gunakan angka desimal dengan tanda koma atau titik (contoh: 3,46 atau 3.46)
              </span>
              <button
                type="button"
                onClick={() => onOpenSimPreset(activeCase.simPreset)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-white text-xs font-semibold shadow-md shadow-amber-500/25 cursor-pointer transition-all whitespace-nowrap"
              >
                <Move3d className="w-3.5 h-3.5" />
                Uji Kasus Ini di Simulasi 3D
              </button>
            </div>
          </div>
        </div>

        {/* Guided Steps */}
        <div className="p-6 sm:p-8 space-y-6">
          {activeCase.steps.map((step, sIdx) => {
            const key = `${activeCase.id}-${sIdx}`;
            const status = checked[key];
            const showHint = shownHints[key];
            const showSol = shownSolutions[key];

            return (
              <div
                key={key}
                className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-4"
              >
                <p className="text-sm font-medium text-slate-900 leading-relaxed">{step.prompt}</p>

                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      inputMode="decimal"
                      value={inputs[key] ?? ''}
                      onChange={(e) =>
                        setInputs((prev) => ({ ...prev, [key]: e.target.value }))
                      }
                      placeholder="Masukkan angka..."
                      className="w-40 px-3 py-2 rounded-lg bg-white border border-slate-300 text-sm font-mono-nums text-slate-900 focus:outline-none focus:border-sky-600"
                    />
                    <span className="text-sm font-mono-nums text-slate-600">{step.unit}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      handleCheckStep(key, step.expectedNumeric, step.tolerance)
                    }
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-semibold shadow-sm cursor-pointer transition-all whitespace-nowrap"
                  >
                    Periksa Jawaban
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setShownHints((prev) => ({ ...prev, [key]: !prev[key] }))
                    }
                    className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-amber-50 border border-amber-300 hover:bg-amber-100 text-xs font-semibold text-amber-900 cursor-pointer whitespace-nowrap transition-colors"
                  >
                    <HelpCircle className="w-3.5 h-3.5 text-amber-600" />
                    {showHint ? 'Tutup Petunjuk' : 'Petunjuk'}
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setShownSolutions((prev) => ({ ...prev, [key]: !prev[key] }))
                    }
                    className="text-xs font-medium text-sky-700 hover:text-sky-900 underline underline-offset-4 cursor-pointer whitespace-nowrap"
                  >
                    {showSol ? 'Sembunyikan Pembahasan' : 'Lihat Pembahasan'}
                  </button>
                </div>

                {status === 'correct' && (
                  <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Tepat! Analisis perhitunganmu sudah sesuai.</span>
                  </div>
                )}

                {status === 'wrong' && (
                  <div className="flex items-center gap-2 text-xs font-semibold text-rose-700">
                    <XCircle className="w-4 h-4" />
                    <span>
                      Belum tepat. Periksa kembali pembulatan atau cek petunjuk segitiga pembantu.
                    </span>
                  </div>
                )}

                {showHint && (
                  <div className="text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded-lg px-4 py-2.5">
                    <strong>Petunjuk:</strong> {step.hint}
                  </div>
                )}

                {showSol && (
                  <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-2">
                    <div className="text-xs font-semibold text-slate-700">Pembahasan:</div>
                    <MathFormula latex={step.solutionLatex} block className="text-sm" />
                    <p className="text-xs text-slate-600 leading-relaxed">{step.solutionText}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => onNavigate('refleksi')}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-600 via-sky-600 to-cyan-500 hover:from-indigo-500 hover:via-sky-500 hover:to-cyan-400 text-white text-sm font-semibold shadow-lg shadow-sky-500/25 transition-all cursor-pointer whitespace-nowrap"
        >
          Lanjut ke Refleksi Pembelajaran
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </section>
  );
};
