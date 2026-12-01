import React, { useState } from 'react';
import { ArrowRight, Compass, Move3d } from 'lucide-react';
import { LEARNING_OBJECTIVES } from '../../data/learningContent';
import { SectionId, SimulationConfig } from '../../types/geometry';

interface IntroSectionProps {
  onNavigate: (section: SectionId) => void;
  onOpenSimPreset: (preset: Partial<SimulationConfig>) => void;
}

export const IntroSection: React.FC<IntroSectionProps> = ({
  onNavigate,
  onOpenSimPreset,
}) => {
  const [imgError, setImgError] = useState(false);

  return (
    <section className="max-w-6xl mx-auto px-6 py-12 space-y-12">
      {/* Header */}
      <div className="max-w-3xl space-y-3">
        <div className="text-xs font-medium text-sky-700">Bagian 02 · Pendahuluan</div>
        <h2 className="text-3xl font-bold text-slate-900 tracking-tight text-balance">
          Tujuan Pembelajaran & Apersepsi Kontekstual
        </h2>
        <p className="text-base text-slate-600 leading-relaxed">
          Sebelum mempelajari perhitungan jarak dan sudut pada bangun ruang, mari pahami target capaian pembelajaran serta bagaimana konsep Dimensi Tiga digunakan dalam rekayasa struktur di sekitar kita.
        </p>
      </div>

      {/* Tujuan Pembelajaran */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h3 className="text-xl font-semibold text-slate-900">Tujuan Pembelajaran</h3>
            <p className="text-sm text-slate-500 mt-0.5">
              Kompetensi yang diharapkan setelah menyelesaikan modul interaktif ini
            </p>
          </div>
          <span className="text-xs font-mono-nums text-slate-500">4 Indikator</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {LEARNING_OBJECTIVES.map((obj, idx) => (
            <div
              key={idx}
              className="flex items-start gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200/80"
            >
              <span className="font-mono-nums text-sm font-bold text-sky-700 shrink-0 mt-0.5">
                0{idx + 1}.
              </span>
              <p className="text-sm text-slate-700 leading-relaxed">{obj}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Apersepsi */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-6 relative min-h-[260px] bg-slate-900">
            {!imgError ? (
              <img
                src="/src/assets/images/apersepsi_pyramid_architecture_1796134391427.jpg"
                alt="Struktur atap kaca berbentuk limas pada atrium museum modern"
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-slate-800 to-slate-900 text-slate-200">
                <Compass className="w-10 h-10 text-sky-400 mb-3" />
                <div className="text-sm font-semibold">Struktur Atap Limas Kaca Atrium</div>
                <div className="text-xs text-slate-400 mt-1">
                  Ilustrasi geometri ruang pada konstruksi arsitektur
                </div>
              </div>
            )}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-transparent p-5">
              <div className="text-xs text-slate-200">
                Atrium Kaca Berbentuk Limas · Penerapan Jarak & Sudut Dihedral
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="text-xs font-medium text-amber-700">Apersepsi · Mengapa Belajar Dimensi Tiga?</div>
              <h3 className="text-2xl font-bold text-slate-900 leading-snug">
                Dari Rangka Atap Museum hingga Posisi Kabel Penyangga di Ruang 3D
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Pernahkah kalian memperhatikan atap kaca berbentuk limas di museum atau stasiun modern? Insinyur tidak cukup hanya menghitung panjang batang baja pada bidang datar. Mereka harus menentukan:
              </p>
              <ul className="space-y-2 text-sm text-slate-700">
                <li className="flex items-start gap-2.5">
                  <span className="font-mono-nums text-sky-700 font-semibold">1.</span>
                  <span>
                    <strong>Jarak terpendek</strong> lampu gantung dari puncak atau pusat ruangan ke bidang miring atap agar pencahayaan merata.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-mono-nums text-sky-700 font-semibold">2.</span>
                  <span>
                    <strong>Sudut kemiringan (sudut dihedral)</strong> antara bidang atap dan bidang horizontal agar air hujan mengalir lancar dan sambungan baja presisi.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-mono-nums text-sky-700 font-semibold">3.</span>
                  <span>
                    <strong>Jarak dua batang bersilangan</strong> agar pipa instalasi tidak saling bertabrakan di langit-langit.
                  </span>
                </li>
              </ul>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-slate-200">
              <button
                type="button"
                onClick={() => onNavigate('materi')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 via-sky-600 to-cyan-500 hover:from-indigo-500 hover:via-sky-500 hover:to-cyan-400 text-white text-sm font-semibold shadow-md shadow-sky-500/25 transition-all cursor-pointer whitespace-nowrap"
              >
                Lanjut ke Uraian Materi
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() =>
                  onOpenSimPreset({
                    solid: 'limas',
                    mode: 'sudut-bidang-bidang',
                    dimensions: { a: 6, p: 8, l: 5, t: 5 },
                    paramT: 0.5,
                  })
                }
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-white text-sm font-semibold shadow-md shadow-amber-500/25 transition-all cursor-pointer whitespace-nowrap"
              >
                <Move3d className="w-4 h-4" />
                Amati Model Limas 3D
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
