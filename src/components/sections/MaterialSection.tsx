import React, { useState } from 'react';
import { ArrowRight, Move3d } from 'lucide-react';
import { CONCEPT_MAP_NODES, WORKED_EXAMPLES } from '../../data/learningContent';
import { SectionId, SimulationConfig } from '../../types/geometry';
import { MathFormula } from '../MathFormula';

interface MaterialSectionProps {
  onNavigate: (section: SectionId) => void;
  onOpenSimPreset: (preset: Partial<SimulationConfig>) => void;
}

type MaterialTab = 'kedudukan' | 'jarak' | 'sudut';

export const MaterialSection: React.FC<MaterialSectionProps> = ({
  onNavigate,
  onOpenSimPreset,
}) => {
  const [selectedNodeId, setSelectedNodeId] = useState<string>('jarak');
  const [activeTab, setActiveTab] = useState<MaterialTab>('jarak');
  const [exampleFilter, setExampleFilter] = useState<'Semua' | 'Jarak' | 'Sudut'>('Semua');

  const selectedNode =
    CONCEPT_MAP_NODES.find((n) => n.id === selectedNodeId) ?? CONCEPT_MAP_NODES[0];

  const filteredExamples =
    exampleFilter === 'Semua'
      ? WORKED_EXAMPLES
      : WORKED_EXAMPLES.filter((ex) => ex.category === exampleFilter);

  return (
    <section className="max-w-6xl mx-auto px-6 py-12 space-y-12">
      {/* Header */}
      <div className="max-w-3xl space-y-3">
        <div className="text-xs font-medium text-sky-700">Bagian 03 · Uraian Materi</div>
        <h2 className="text-3xl font-bold text-slate-900 tracking-tight text-balance">
          Alur Peta Konsep, Ringkasan Materi & Contoh Soal
        </h2>
        <p className="text-base text-slate-600 leading-relaxed">
          Pelajari alur berpikir geometri ruang secara terstruktur. Klik setiap simpul pada peta konsep untuk menelusuri intisari rumus, atau buka contoh soal langsung di ruang 3D.
        </p>
      </div>

      {/* 1. Alur Peta Konsep Interaktif */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h3 className="text-xl font-semibold text-slate-900">Alur Peta Konsep</h3>
            <p className="text-sm text-slate-500 mt-0.5">
              Klik kotak konsep untuk melihat ringkasan dan tautan simulasi 3D
            </p>
          </div>
          <span className="text-xs text-slate-500">Hierarki Topik Dimensi Tiga</span>
        </div>

        {/* Visual Flow Diagram */}
        <div className="space-y-6">
          {/* Root Node */}
          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => setSelectedNodeId('root')}
              className={`px-6 py-3 rounded-xl border text-sm font-semibold transition-colors cursor-pointer ${
                selectedNodeId === 'root'
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-slate-50 text-slate-900 border-slate-300 hover:border-sky-500'
              }`}
            >
              Dimensi Tiga (Geometri Ruang)
            </button>
          </div>

          {/* Connecting lines indicator */}
          <div className="hidden sm:grid grid-cols-3 max-w-3xl mx-auto h-5">
            <div className="border-t-2 border-l-2 border-slate-300 rounded-tl-lg ml-1/2" />
            <div className="border-t-2 border-slate-300 flex justify-center">
              <div className="w-0.5 h-full bg-slate-300" />
            </div>
            <div className="border-t-2 border-r-2 border-slate-300 rounded-tr-lg mr-1/2" />
          </div>

          {/* 3 Main Branches */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-3">
              <button
                type="button"
                onClick={() => {
                  setSelectedNodeId('kedudukan');
                  setActiveTab('kedudukan');
                }}
                className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                  selectedNodeId === 'kedudukan'
                    ? 'bg-sky-50 border-sky-600 text-slate-900'
                    : 'bg-white border-slate-200 hover:border-slate-400 text-slate-800'
                }`}
              >
                <div className="text-xs font-medium text-sky-700">Cabang 1</div>
                <div className="text-sm font-semibold mt-0.5">Kedudukan Titik, Garis & Bidang</div>
              </button>
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600">
                Sejajar · Berpotongan · Bersilangan · Menembus
              </div>
            </div>

            <div className="space-y-3">
              <button
                type="button"
                onClick={() => {
                  setSelectedNodeId('jarak');
                  setActiveTab('jarak');
                }}
                className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                  selectedNodeId === 'jarak'
                    ? 'bg-sky-50 border-sky-600 text-slate-900'
                    : 'bg-white border-slate-200 hover:border-slate-400 text-slate-800'
                }`}
              >
                <div className="text-xs font-medium text-sky-700">Cabang 2</div>
                <div className="text-sm font-semibold mt-0.5">Jarak dalam Ruang</div>
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedNodeId('jarak-detail');
                  setActiveTab('jarak');
                }}
                className={`w-full text-left p-3.5 rounded-xl border text-xs transition-colors cursor-pointer ${
                  selectedNodeId === 'jarak-detail'
                    ? 'bg-sky-50 border-sky-600 text-slate-900'
                    : 'bg-slate-50 border-slate-200 hover:border-slate-400 text-slate-600'
                }`}
              >
                Proyeksi Ortogonal · Segitiga Siku-siku & Kesamaan Luas
              </button>
            </div>

            <div className="space-y-3">
              <button
                type="button"
                onClick={() => {
                  setSelectedNodeId('sudut');
                  setActiveTab('sudut');
                }}
                className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                  selectedNodeId === 'sudut'
                    ? 'bg-amber-50 border-amber-600 text-slate-900'
                    : 'bg-white border-slate-200 hover:border-slate-400 text-slate-800'
                }`}
              >
                <div className="text-xs font-medium text-amber-700">Cabang 3</div>
                <div className="text-sm font-semibold mt-0.5">Sudut dalam Ruang</div>
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedNodeId('sudut-detail');
                  setActiveTab('sudut');
                }}
                className={`w-full text-left p-3.5 rounded-xl border text-xs transition-colors cursor-pointer ${
                  selectedNodeId === 'sudut-detail'
                    ? 'bg-amber-50 border-amber-600 text-slate-900'
                    : 'bg-slate-50 border-slate-200 hover:border-slate-400 text-slate-600'
                }`}
              >
                Geser Sejajar · Proyeksi Garis · Sudut Tumpuan Bidang
              </button>
            </div>
          </div>

          {/* Selected Concept Detail Strip */}
          <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="text-sm font-semibold text-slate-900">{selectedNode.title}</div>
              <p className="text-sm text-slate-600 leading-relaxed">{selectedNode.summary}</p>
              {selectedNode.keyFormulaLatex && (
                <div className="pt-1 text-sm">
                  <MathFormula latex={selectedNode.keyFormulaLatex} />
                </div>
              )}
            </div>
            {selectedNode.simPreset && (
              <button
                type="button"
                onClick={() => onOpenSimPreset(selectedNode.simPreset!)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-sky-500 hover:from-indigo-500 hover:to-sky-400 text-white text-xs font-semibold shadow-md shadow-sky-500/20 cursor-pointer shrink-0 whitespace-nowrap transition-all"
              >
                <Move3d className="w-3.5 h-3.5" />
                Visualisasi 3D
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 2. Ringkasan Materi Terstruktur */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <h3 className="text-xl font-semibold text-slate-900">Ringkasan Materi Inti</h3>
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {(
              [
                { id: 'kedudukan', label: 'Kedudukan' },
                { id: 'jarak', label: 'Jarak Ruang' },
                { id: 'sudut', label: 'Sudut Ruang' },
              ] as { id: MaterialTab; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer whitespace-nowrap ${
                  activeTab === tab.id
                    ? tab.id === 'kedudukan'
                      ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm'
                      : tab.id === 'jarak'
                        ? 'bg-gradient-to-r from-sky-600 to-cyan-500 text-white shadow-sm'
                        : 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {activeTab === 'kedudukan' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2 p-4 rounded-xl bg-slate-50 border border-slate-200/80">
              <h4 className="text-sm font-semibold text-slate-900">Titik terhadap Garis & Bidang</h4>
              <p className="text-sm text-slate-600 leading-relaxed">
                Sebuah titik dikatakan <strong>terletak pada</strong> garis/bidang apabila dilalui oleh garis/bidang tersebut, atau <strong>di luar</strong> apabila tidak dilalui.
              </p>
            </div>
            <div className="space-y-2 p-4 rounded-xl bg-slate-50 border border-slate-200/80">
              <h4 className="text-sm font-semibold text-slate-900">Kedudukan Dua Garis</h4>
              <ul className="text-sm text-slate-600 space-y-1.5">
                <li><strong>Berpotongan:</strong> sebidang dan memiliki 1 titik temu.</li>
                <li><strong>Sejajar:</strong> sebidang dan tidak memiliki titik temu.</li>
                <li><strong>Bersilangan:</strong> tidak sebidang dan tidak berpotongan (mis. rusuk AE dan BD pada kubus).</li>
              </ul>
            </div>
            <div className="space-y-2 p-4 rounded-xl bg-slate-50 border border-slate-200/80">
              <h4 className="text-sm font-semibold text-slate-900">Garis & Bidang</h4>
              <ul className="text-sm text-slate-600 space-y-1.5">
                <li><strong>Terletak pada bidang:</strong> minimal 2 titik garis ada di bidang.</li>
                <li><strong>Sejajar bidang:</strong> sejajar dengan minimal satu garis di bidang.</li>
                <li><strong>Menembus bidang:</strong> memotong tepat di 1 titik tembus.</li>
              </ul>
            </div>
          </div>
        )}

        {activeTab === 'jarak' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
                <h4 className="text-sm font-semibold text-slate-900">Prinsip Dasar Jarak</h4>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Jarak antara dua unsur ruang adalah panjang ruas garis <strong>terpendek</strong> yang menghubungkan keduanya, yang selalu diperoleh melalui <strong>proyeksi tegak lurus (ortogonal)</strong>.
                </p>
                <div className="pt-2 text-sm">
                  <MathFormula latex="d(P, Q) = \sqrt{(x_2-x_1)^2 + (y_2-y_1)^2 + (z_2-z_1)^2}" />
                </div>
              </div>

              <div className="p-5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
                <h4 className="text-sm font-semibold text-slate-900">
                  Rumus Praktis Kubus Berusuk <MathFormula latex="a" />
                </h4>
                <div className="grid grid-cols-2 gap-y-2 text-sm text-slate-700 pt-1">
                  <span>Diagonal sisi:</span>
                  <span className="font-mono-nums font-semibold">
                    <MathFormula latex="a\sqrt{2}" />
                  </span>
                  <span>Diagonal ruang:</span>
                  <span className="font-mono-nums font-semibold">
                    <MathFormula latex="a\sqrt{3}" />
                  </span>
                  <span>Titik C ke bidang BDG:</span>
                  <span className="font-mono-nums font-semibold">
                    <MathFormula latex="\frac{1}{3}a\sqrt{3}" />
                  </span>
                  <span>Titik E ke bidang BDG:</span>
                  <span className="font-mono-nums font-semibold">
                    <MathFormula latex="\frac{2}{3}a\sqrt{3}" />
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div className="p-4 rounded-xl border border-slate-200">
                <div className="font-semibold text-slate-900 mb-1">Titik ke Garis</div>
                <p className="text-slate-600 text-xs leading-relaxed">
                  Hubungkan titik ke dua titik ujung garis membentuk segitiga, lalu hitung tinggi segitiga dari titik tersebut.
                </p>
              </div>
              <div className="p-4 rounded-xl border border-slate-200">
                <div className="font-semibold text-slate-900 mb-1">Titik ke Bidang</div>
                <p className="text-slate-600 text-xs leading-relaxed">
                  Buat bidang pembantu yang memuat titik dan tegak lurus bidang tujuan, lalu cari jarak titik ke garis potong kedua bidang.
                </p>
              </div>
              <div className="p-4 rounded-xl border border-slate-200">
                <div className="font-semibold text-slate-900 mb-1">Dua Garis Bersilangan</div>
                <p className="text-slate-600 text-xs leading-relaxed">
                  Buat bidang melalui garis kedua yang sejajar garis pertama, atau gunakan bidang tegak lurus salah satu garis.
                </p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'sudut' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2.5">
              <h4 className="text-sm font-semibold text-slate-900">1. Sudut Dua Garis</h4>
              <p className="text-sm text-slate-600 leading-relaxed">
                Jika dua garis bersilangan, <strong>geser salah satu garis secara sejajar</strong> hingga memotong garis lainnya, lalu gunakan Aturan Cosinus pada segitiga yang terbentuk.
              </p>
              <MathFormula latex="\cos\theta = \frac{b^2 + c^2 - a^2}{2bc}" />
            </div>

            <div className="p-5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2.5">
              <h4 className="text-sm font-semibold text-slate-900">2. Sudut Garis & Bidang</h4>
              <p className="text-sm text-slate-600 leading-relaxed">
                Sudut antara garis <em>g</em> dan bidang α adalah sudut lancip antara garis <em>g</em> dengan <strong>garis proyeksinya</strong> (<em>g′</em>) pada bidang α.
              </p>
              <MathFormula latex="\sin\theta = \frac{\text{jarak ke }\alpha}{\text{panjang segmen}}" />
            </div>

            <div className="p-5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2.5">
              <h4 className="text-sm font-semibold text-slate-900">3. Sudut Dua Bidang</h4>
              <p className="text-sm text-slate-600 leading-relaxed">
                Tentukan garis potong kedua bidang. Pada satu titik tumpuan di garis potong, tarik masing-masing satu garis yang <strong>tegak lurus garis potong</strong> pada tiap bidang.
              </p>
              <MathFormula latex="\theta = \angle(l_1, l_2),\; l_1, l_2 \perp ( \alpha \cap \beta )" />
            </div>
          </div>
        )}
      </div>

      {/* 3. Contoh Soal & Pembahasan */}
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-xl font-semibold text-slate-900">Contoh Soal & Pembahasan</h3>
            <p className="text-sm text-slate-500 mt-0.5">
              Setiap contoh soal terhubung langsung dengan konfigurasi di Laboratorium 3D
            </p>
          </div>
          <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
            {(['Semua', 'Jarak', 'Sudut'] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setExampleFilter(f)}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer whitespace-nowrap ${
                  exampleFilter === f
                    ? 'bg-gradient-to-r from-indigo-600 to-sky-500 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          {filteredExamples.map((ex, idx) => (
            <article
              key={ex.id}
              className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="text-xs text-slate-500 flex items-center gap-2">
                    <span>Contoh 0{idx + 1}</span>
                    <span aria-hidden="true">·</span>
                    <span>{ex.category}</span>
                  </div>
                  <h4 className="text-lg font-semibold text-slate-900">{ex.title}</h4>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenSimPreset(ex.simPreset)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white text-xs font-semibold shadow-sm shadow-emerald-500/20 cursor-pointer transition-all whitespace-nowrap"
                >
                  <Move3d className="w-3.5 h-3.5" />
                  Buka di Simulasi 3D
                </button>
              </div>

              <p className="text-sm text-slate-700 leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-200/70">
                {ex.problem}
              </p>

              <div className="space-y-2">
                <div className="text-xs font-semibold text-slate-700">Langkah Penyelesaian:</div>
                <ol className="space-y-1.5 text-sm text-slate-600">
                  {ex.steps.map((step, sIdx) => (
                    <li key={sIdx} className="flex items-start gap-2.5">
                      <span className="font-mono-nums text-xs font-semibold text-sky-700 mt-1">
                        {sIdx + 1}.
                      </span>
                      <span className="leading-relaxed">{step}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="pt-3 border-t border-slate-200 flex items-center justify-between gap-4">
                <span className="text-xs font-medium text-slate-500">Hasil Akhir:</span>
                <div className="text-sm font-semibold text-slate-900">
                  <MathFormula latex={ex.finalAnswerLatex} />
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="button"
            onClick={() => onNavigate('simulasi')}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-fuchsia-600 via-violet-600 to-indigo-600 hover:from-fuchsia-500 hover:via-violet-500 hover:to-indigo-500 text-white text-sm font-semibold shadow-lg shadow-violet-500/25 transition-all cursor-pointer whitespace-nowrap"
          >
            Lanjut ke Pendalaman Simulasi 3D
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
};
