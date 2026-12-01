import React, { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, Printer, RotateCcw } from 'lucide-react';
import { SectionId } from '../../types/geometry';

interface ReflectionSectionProps {
  onNavigate: (section: SectionId) => void;
}

interface ReflectionState {
  studentName: string;
  studentClass: string;
  mastery: Record<string, 'paham' | 'cukup' | 'perlu-latihan'>;
  insight3D: string;
  challengingPart: string;
  followUpPlan: string;
  savedAt: string | null;
}

const STORAGE_KEY = 'dimensi_tiga_reflection_v1';

const MASTERY_TOPICS = [
  { id: 'kedudukan', label: 'Menentukan kedudukan titik, garis, dan bidang (sejajar, berpotongan, bersilangan)' },
  { id: 'jarak-titik-garis', label: 'Menghitung jarak titik ke titik dan titik ke garis dengan proyeksi ortogonal' },
  { id: 'jarak-bidang', label: 'Menentukan jarak titik ke bidang (misalnya bidang BDG pada kubus)' },
  { id: 'sudut-garis', label: 'Menentukan sudut antara dua garis bersilangan dengan menggeser sejajar' },
  { id: 'sudut-bidang', label: 'Menentukan sudut antara garis dengan bidang dan sudut antara dua bidang' },
];

const DEFAULT_STATE: ReflectionState = {
  studentName: '',
  studentClass: 'XII IPA / Fase F',
  mastery: {},
  insight3D: '',
  challengingPart: '',
  followUpPlan: '',
  savedAt: null,
};

export const ReflectionSection: React.FC<ReflectionSectionProps> = ({ onNavigate }) => {
  const [state, setState] = useState<ReflectionState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? { ...DEFAULT_STATE, ...JSON.parse(saved) } : DEFAULT_STATE;
    } catch {
      return DEFAULT_STATE;
    }
  });
  const [justSaved, setJustSaved] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
  }, [state]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const now = new Date().toLocaleString('id-ID', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
    setState((prev) => ({ ...prev, savedAt: now }));
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 3000);
  };

  const handleReset = () => {
    setState(DEFAULT_STATE);
    setJustSaved(false);
  };

  return (
    <section className="max-w-5xl mx-auto px-6 py-12 space-y-10">
      <div className="max-w-3xl space-y-3">
        <div className="text-xs font-medium text-sky-700">Bagian 07 · Refleksi Proses Pembelajaran</div>
        <h2 className="text-3xl font-bold text-slate-900 tracking-tight text-balance">
          Evaluasi Diri & Jurnal Pemahaman Ruang 3D
        </h2>
        <p className="text-base text-slate-600 leading-relaxed">
          Luangkan waktu sejenak untuk merefleksikan pengalaman belajarmu hari ini—mulai dari pemahaman konsep, temuan saat memanipulasi model 3D, hingga rencana belajar berikutnya.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-8"
      >
        {/* Identitas Siswa */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pb-6 border-b border-slate-200">
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-slate-700">Nama Lengkap Siswa</span>
            <input
              type="text"
              value={state.studentName}
              onChange={(e) => setState((p) => ({ ...p, studentName: e.target.value }))}
              placeholder="Contoh: Nadia Kusuma"
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-sky-600"
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-slate-700">Kelas / Rombel</span>
            <input
              type="text"
              value={state.studentClass}
              onChange={(e) => setState((p) => ({ ...p, studentClass: e.target.value }))}
              placeholder="Contoh: XII MIPA 2"
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-sky-600"
            />
          </label>
        </div>

        {/* Checklist Penguasaan Materi */}
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h3 className="text-base font-semibold text-slate-900">
              1. Penilaian Diri Penguasaan Konsep
            </h3>
            <span className="text-xs text-slate-500">Pilih tingkat pemahamanmu</span>
          </div>

          <div className="space-y-3">
            {MASTERY_TOPICS.map((topic, idx) => {
              const current = state.mastery[topic.id];
              return (
                <div
                  key={topic.id}
                  className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="text-sm text-slate-800">
                    <span className="font-mono-nums font-semibold text-sky-700 mr-2">
                      0{idx + 1}.
                    </span>
                    {topic.label}
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {(
                      [
                        { val: 'paham', label: 'Sangat Paham' },
                        { val: 'cukup', label: 'Cukup Paham' },
                        { val: 'perlu-latihan', label: 'Perlu Latihan' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.val}
                        type="button"
                        onClick={() =>
                          setState((p) => ({
                            ...p,
                            mastery: { ...p.mastery, [topic.id]: opt.val },
                          }))
                        }
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                          current === opt.val
                            ? opt.val === 'paham'
                              ? 'bg-emerald-600 text-white border-emerald-600'
                              : opt.val === 'cukup'
                                ? 'bg-sky-700 text-white border-sky-700'
                                : 'bg-amber-600 text-white border-amber-600'
                            : 'bg-white text-slate-600 border-slate-300 hover:border-slate-400'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Pertanyaan Reflektif Terbuka */}
        <div className="space-y-5 pt-4 border-t border-slate-200">
          <h3 className="text-base font-semibold text-slate-900">
            2. Catatan Proses Belajar & Eksplorasi 3D
          </h3>

          <label className="block space-y-1.5">
            <span className="text-sm font-medium text-slate-800">
              Apa hal baru yang paling membantu pemahamanmu saat memutar atau menggeser titik di Simulasi 3D?
            </span>
            <textarea
              rows={3}
              value={state.insight3D}
              onChange={(e) => setState((p) => ({ ...p, insight3D: e.target.value }))}
              placeholder="Contoh: Ketika memutar kubus, saya baru sadar mengapa garis CE menembus tegak lurus bidang BDG dan mengapa segitiga pembantu ΔOCG berbentuk siku-siku..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-sky-600"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-sm font-medium text-slate-800">
              Bagian materi mana yang masih terasa menantang bagi kamu?
            </span>
            <textarea
              rows={2}
              value={state.challengingPart}
              onChange={(e) => setState((p) => ({ ...p, challengingPart: e.target.value }))}
              placeholder="Contoh: Menentukan garis potong dan dua garis tegak lurus pada sudut antara dua bidang pada limas..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-sky-600"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-sm font-medium text-slate-800">
              Rencana tindak lanjut agar semakin menguasai Dimensi Tiga:
            </span>
            <textarea
              rows={2}
              value={state.followUpPlan}
              onChange={(e) => setState((p) => ({ ...p, followUpPlan: e.target.value }))}
              placeholder="Contoh: Mencoba ulang simulasi sudut dihedral dan mengerjakan 3 soal HOTS bersama teman kelompok..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-sky-600"
            />
          </label>
        </div>

        {/* Action Row */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-6 border-t border-slate-200 no-print">
          <div className="text-xs text-slate-500">
            {justSaved ? (
              <span className="inline-flex items-center gap-1.5 text-emerald-700 font-semibold">
                <CheckCircle2 className="w-4 h-4" />
                Refleksi berhasil disimpan di perangkat ini
              </span>
            ) : state.savedAt ? (
              <span>Tersimpan terakhir: {state.savedAt}</span>
            ) : (
              <span>Perubahan otomatis tersimpan sementara di browser</span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-50 border border-rose-200 hover:bg-rose-100 text-xs font-semibold text-rose-800 cursor-pointer whitespace-nowrap transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Kosongkan
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-xs font-semibold text-white shadow-sm cursor-pointer whitespace-nowrap transition-all"
            >
              <Printer className="w-3.5 h-3.5" />
              Cetak Refleksi
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-semibold shadow-md shadow-emerald-500/20 cursor-pointer transition-all whitespace-nowrap"
            >
              Simpan Refleksi
            </button>
          </div>
        </div>
      </form>

      <div className="flex justify-end no-print">
        <button
          type="button"
          onClick={() => onNavigate('penutup')}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-600 via-sky-600 to-cyan-500 hover:from-indigo-500 hover:via-sky-500 hover:to-cyan-400 text-white text-sm font-semibold shadow-lg shadow-sky-500/25 transition-all cursor-pointer whitespace-nowrap"
        >
          Lanjut ke Penutup & Referensi
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </section>
  );
};
