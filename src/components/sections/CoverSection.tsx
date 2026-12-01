import React, { useState } from 'react';
import { ArrowRight, BookOpen, Compass, Move3d, Sparkles } from 'lucide-react';
import { COVER_INFO } from '../../data/learningContent';
import { SectionId, SimulationConfig } from '../../types/geometry';

interface CoverSectionProps {
  onNavigate: (section: SectionId) => void;
  onOpenSimPreset: (preset: Partial<SimulationConfig>) => void;
}

type CoverPreviewMode = 'diagonal' | 'bidang' | 'sudut';

export const CoverSection: React.FC<CoverSectionProps> = ({
  onNavigate,
  onOpenSimPreset,
}) => {
  const [previewMode, setPreviewMode] = useState<CoverPreviewMode>('diagonal');

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-indigo-950 via-slate-900 to-sky-950 text-white border-b border-indigo-900/60">
      {/* Decorative architectural mesh & vibrant ambient color washes */}
      <div
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(125, 211, 252, 0.25) 1px, transparent 1px), linear-gradient(to bottom, rgba(125, 211, 252, 0.25) 1px, transparent 1px)',
          backgroundSize: '36px 36px',
        }}
      />
      <div className="pointer-events-none absolute -top-28 -left-24 w-96 h-96 rounded-full bg-cyan-500/20 blur-3xl" />
      <div className="pointer-events-none absolute top-1/3 -right-24 w-96 h-96 rounded-full bg-fuchsia-500/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-28 left-1/3 w-96 h-96 rounded-full bg-amber-500/15 blur-3xl" />

      <div className="relative max-w-6xl mx-auto px-6 py-12 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left Editorial Identity Column */}
          <div className="lg:col-span-7 flex flex-col justify-between space-y-8">
            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-cyan-300">
                <span>{COVER_INFO.mataPelajaran}</span>
                <span aria-hidden="true">·</span>
                <span className="text-amber-300">Kelas {COVER_INFO.kelas}</span>
                <span aria-hidden="true">·</span>
                <span className="text-emerald-300">{COVER_INFO.jenjang}</span>
              </div>

              <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-white leading-[1.12] text-balance">
                Dimensi Tiga:{' '}
                <span className="bg-gradient-to-r from-cyan-300 via-sky-300 to-amber-300 bg-clip-text text-transparent">
                  Jarak dan Sudut
                </span>{' '}
                dalam Ruang
              </h1>

              <p className="text-base sm:text-lg text-slate-200 leading-relaxed max-w-2xl">
                Media pembelajaran interaktif Matematika SMA yang memadukan pembuktian aljabar geometri dengan manipulasi bangun ruang 3D secara langsung. Putar, geser titik, dan amati proyeksi ortogonal serta sudut dihedral dari segala sudut pandang.
              </p>

              {/* Vibrant Colorful Action Buttons */}
              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate('pendahuluan')}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-500 via-sky-500 to-indigo-600 hover:from-cyan-400 hover:via-sky-400 hover:to-indigo-500 text-white text-sm font-semibold shadow-lg shadow-sky-500/30 transition-all duration-200 hover:-translate-y-0.5 cursor-pointer whitespace-nowrap shrink-0"
                >
                  Mulai Belajar
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onOpenSimPreset({
                      solid: 'kubus',
                      mode: 'jarak-titik-bidang',
                      paramT: 0,
                    })
                  }
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 hover:from-amber-400 hover:via-orange-400 hover:to-rose-400 text-white text-sm font-semibold shadow-lg shadow-orange-500/30 transition-all duration-200 hover:-translate-y-0.5 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Move3d className="w-4 h-4" />
                  Buka Laboratorium 3D
                </button>
              </div>
            </div>

            {/* Colorful Cover Metadata Grid (Mandatory Cover Fields) */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 pt-6 border-t border-white/15">
              <div className="p-3.5 rounded-xl bg-gradient-to-br from-sky-500/45 to-indigo-600/50 border border-sky-300/50 shadow-md">
                <div className="text-xs text-sky-100">Mata Pelajaran</div>
                <div className="text-sm font-bold text-white mt-0.5">Matematika</div>
              </div>
              <div className="p-3.5 rounded-xl bg-gradient-to-br from-fuchsia-500/45 to-violet-600/50 border border-fuchsia-300/50 shadow-md">
                <div className="text-xs text-fuchsia-100">Materi Pokok</div>
                <div className="text-sm font-bold text-white mt-0.5">Dimensi Tiga</div>
              </div>
              <div className="p-3.5 rounded-xl bg-gradient-to-br from-emerald-500/45 to-teal-600/50 border border-emerald-300/50 shadow-md">
                <div className="text-xs text-emerald-100">Kelas</div>
                <div className="text-sm font-bold text-white mt-0.5">XII (Dua Belas)</div>
              </div>
              <div className="p-3.5 rounded-xl bg-gradient-to-br from-amber-500/45 to-orange-600/50 border border-amber-300/50 shadow-md">
                <div className="text-xs text-amber-100">Jenjang</div>
                <div className="text-sm font-bold text-white mt-0.5">SMA / MA</div>
              </div>
            </div>
          </div>

          {/* Right Interactive Isometric Architectural Cube Blueprint */}
          <div className="lg:col-span-5 flex flex-col justify-between bg-slate-900/90 text-slate-100 rounded-2xl border border-cyan-400/30 p-6 shadow-2xl shadow-indigo-950/60">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-800">
              <div className="text-xs font-semibold text-cyan-300">
                Pratinjau Kubus ABCD.EFGH
              </div>
              <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
                <button
                  type="button"
                  onClick={() => setPreviewMode('diagonal')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-all whitespace-nowrap ${
                    previewMode === 'diagonal'
                      ? 'bg-gradient-to-r from-cyan-500 to-sky-600 text-white shadow-sm'
                      : 'text-slate-400 hover:text-cyan-300'
                  }`}
                >
                  Jarak
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewMode('bidang')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-all whitespace-nowrap ${
                    previewMode === 'bidang'
                      ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-sm'
                      : 'text-slate-400 hover:text-emerald-300'
                  }`}
                >
                  Bidang
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewMode('sudut')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-all whitespace-nowrap ${
                    previewMode === 'sudut'
                      ? 'bg-gradient-to-r from-amber-500 to-rose-500 text-white shadow-sm'
                      : 'text-slate-400 hover:text-amber-300'
                  }`}
                >
                  Sudut
                </button>
              </div>
            </div>

            {/* Crisp Interactive Isometric SVG Diagram with Jewel-Toned Geometry */}
            <div className="py-4 flex-1 flex items-center justify-center">
              <svg
                viewBox="0 0 320 270"
                className="w-full max-w-[300px] h-auto"
                role="img"
                aria-label="Diagram isometrik kubus ABCD.EFGH"
              >
                <defs>
                  <linearGradient id="cubeCyanGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.32" />
                    <stop offset="100%" stopColor="#818cf8" stopOpacity="0.12" />
                  </linearGradient>
                  <linearGradient id="cubeEmeraldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#34d399" stopOpacity="0.34" />
                    <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.16" />
                  </linearGradient>
                  <linearGradient id="cubeAmberGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.35" />
                    <stop offset="100%" stopColor="#f43f5e" stopOpacity="0.16" />
                  </linearGradient>
                </defs>

                {/* Back dashed edges */}
                <line x1="130" y1="170" x2="130" y2="60" stroke="#64748b" strokeWidth="1.5" strokeDasharray="4 4" />
                <line x1="130" y1="170" x2="240" y2="170" stroke="#64748b" strokeWidth="1.5" strokeDasharray="4 4" />
                <line x1="130" y1="170" x2="80" y2="220" stroke="#64748b" strokeWidth="1.5" strokeDasharray="4 4" />

                {/* Mode-specific auxiliary planes & lines */}
                {previewMode === 'diagonal' && (
                  <>
                    <polygon points="80,220 240,170 240,60" fill="url(#cubeCyanGrad)" />
                    <line x1="80" y1="220" x2="240" y2="170" stroke="#a78bfa" strokeWidth="1.8" strokeDasharray="4 4" />
                    <line x1="80" y1="220" x2="240" y2="60" stroke="#38bdf8" strokeWidth="3.5" />
                    <circle cx="80" cy="220" r="5" fill="#22d3ee" />
                    <circle cx="240" cy="60" r="5" fill="#f472b6" />
                  </>
                )}

                {previewMode === 'bidang' && (
                  <>
                    <polygon points="190,220 130,170 240,60" fill="url(#cubeEmeraldGrad)" stroke="#34d399" strokeWidth="2" />
                    <line x1="240" y1="170" x2="80" y2="110" stroke="#fbbf24" strokeWidth="1.6" strokeDasharray="4 4" />
                    <line x1="240" y1="170" x2="186" y2="150" stroke="#22d3ee" strokeWidth="3.5" />
                    <circle cx="186" cy="150" r="4.5" fill="#34d399" />
                    <circle cx="240" cy="170" r="4.5" fill="#fbbf24" />
                  </>
                )}

                {previewMode === 'sudut' && (
                  <>
                    <polygon points="190,220 130,170 240,60" fill="url(#cubeAmberGrad)" stroke="#fb923c" strokeWidth="1.8" />
                    <line x1="160" y1="195" x2="240" y2="170" stroke="#fbbf24" strokeWidth="2.8" />
                    <line x1="160" y1="195" x2="240" y2="60" stroke="#38bdf8" strokeWidth="2.8" />
                    <path d="M 185 187 A 28 28 0 0 0 179 164" fill="none" stroke="#f43f5e" strokeWidth="3" />
                    <circle cx="160" cy="195" r="4.5" fill="#fbbf24" />
                  </>
                )}

                {/* Front & Top visible edges */}
                <polygon points="80,110 190,110 240,60 130,60" fill="none" stroke="#e2e8f0" strokeWidth="1.8" />
                <line x1="80" y1="220" x2="190" y2="220" stroke="#e2e8f0" strokeWidth="1.8" />
                <line x1="190" y1="220" x2="240" y2="170" stroke="#e2e8f0" strokeWidth="1.8" />
                <line x1="80" y1="110" x2="80" y2="220" stroke="#e2e8f0" strokeWidth="1.8" />
                <line x1="190" y1="110" x2="190" y2="220" stroke="#e2e8f0" strokeWidth="1.8" />
                <line x1="240" y1="60" x2="240" y2="170" stroke="#e2e8f0" strokeWidth="1.8" />

                {/* Vertex Labels */}
                <text x="66" y="232" fill="#38bdf8" fontSize="12" fontWeight="600" fontFamily="JetBrains Mono">A</text>
                <text x="193" y="235" fill="#34d399" fontSize="12" fontWeight="600" fontFamily="JetBrains Mono">B</text>
                <text x="247" y="175" fill="#fbbf24" fontSize="12" fontWeight="600" fontFamily="JetBrains Mono">C</text>
                <text x="115" y="168" fill="#94a3b8" fontSize="12" fontWeight="600" fontFamily="JetBrains Mono">D</text>
                <text x="65" y="110" fill="#e2e8f0" fontSize="12" fontWeight="600" fontFamily="JetBrains Mono">E</text>
                <text x="194" y="114" fill="#e2e8f0" fontSize="12" fontWeight="600" fontFamily="JetBrains Mono">F</text>
                <text x="247" y="60" fill="#f472b6" fontSize="12" fontWeight="600" fontFamily="JetBrains Mono">G</text>
                <text x="116" y="57" fill="#e2e8f0" fontSize="12" fontWeight="600" fontFamily="JetBrains Mono">H</text>
              </svg>
            </div>

            <div className="pt-4 border-t border-slate-800 flex items-center justify-between gap-3">
              <div className="text-xs text-slate-200">
                {previewMode === 'diagonal' && 'Diagonal Ruang AG = a√3 melalui ΔACG'}
                {previewMode === 'bidang' && 'Jarak Titik C ke Bidang BDG = ⅓ a√3'}
                {previewMode === 'sudut' && 'Sudut Dihedral ∠(BDG, ABCD) = ∠GOC'}
              </div>
              <button
                type="button"
                onClick={() =>
                  onOpenSimPreset({
                    solid: 'kubus',
                    mode:
                      previewMode === 'diagonal'
                        ? 'jarak-titik-titik'
                        : previewMode === 'bidang'
                          ? 'jarak-titik-bidang'
                          : 'sudut-bidang-bidang',
                    paramT: previewMode === 'bidang' ? 0 : 1,
                  })
                }
                className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-xs font-semibold text-white cursor-pointer whitespace-nowrap transition-all"
              >
                Eksplorasi 3D →
              </button>
            </div>
          </div>
        </div>

        {/* Vibrant Color-Coded 4-Card Learning Path Overview Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-12">
          <button
            type="button"
            onClick={() => onNavigate('pendahuluan')}
            className="group text-left p-5 rounded-2xl bg-gradient-to-br from-sky-600/40 to-indigo-700/50 border border-sky-400/50 hover:border-sky-300 shadow-lg transition-all hover:-translate-y-0.5 cursor-pointer"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-sky-200">01 · Pendahuluan</span>
              <Compass className="w-4 h-4 text-sky-200" />
            </div>
            <div className="text-sm font-bold text-white">Tujuan & Apersepsi</div>
            <p className="text-xs text-slate-100/90 mt-1.5 leading-relaxed">
              Pahami target kompetensi dan konteks arsitektur nyata geometri ruang.
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('materi')}
            className="group text-left p-5 rounded-2xl bg-gradient-to-br from-emerald-600/40 to-teal-700/50 border border-emerald-400/50 hover:border-emerald-300 shadow-lg transition-all hover:-translate-y-0.5 cursor-pointer"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-emerald-200">02 · Uraian Materi</span>
              <BookOpen className="w-4 h-4 text-emerald-200" />
            </div>
            <div className="text-sm font-bold text-white">Peta Konsep & Contoh</div>
            <p className="text-xs text-slate-100/90 mt-1.5 leading-relaxed">
              Pelajari rumus jarak, sudut, dan langkah pembuktian segitiga pembantu.
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('simulasi')}
            className="group text-left p-5 rounded-2xl bg-gradient-to-br from-fuchsia-600/40 to-violet-700/50 border border-fuchsia-400/50 hover:border-fuchsia-300 shadow-lg transition-all hover:-translate-y-0.5 cursor-pointer"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-fuchsia-200">03 · Pendalaman 3D</span>
              <Move3d className="w-4 h-4 text-fuchsia-200" />
            </div>
            <div className="text-sm font-bold text-white">Simulasi Interaktif</div>
            <p className="text-xs text-slate-100/90 mt-1.5 leading-relaxed">
              Putar kubus, balok, limas, dan prisma serta geser titik uji secara real-time.
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('latihan')}
            className="group text-left p-5 rounded-2xl bg-gradient-to-br from-amber-600/40 to-rose-700/50 border border-amber-400/50 hover:border-amber-300 shadow-lg transition-all hover:-translate-y-0.5 cursor-pointer"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-amber-200">04 · Evaluasi</span>
              <Sparkles className="w-4 h-4 text-amber-200" />
            </div>
            <div className="text-sm font-bold text-white">Kuis & Kasus HOTS</div>
            <p className="text-xs text-slate-100/90 mt-1.5 leading-relaxed">
              Uji pemahaman lewat soal pilihan ganda, studi kasus HOTS, dan refleksi.
            </p>
          </button>
        </div>
      </div>
    </section>
  );
};
