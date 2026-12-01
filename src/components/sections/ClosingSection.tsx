import React from 'react';
import { BookOpen, GraduationCap, Mail, Move3d } from 'lucide-react';
import { COVER_INFO, REFERENCES_LIST } from '../../data/learningContent';
import { SectionId } from '../../types/geometry';

interface ClosingSectionProps {
  onNavigate: (section: SectionId) => void;
}

export const ClosingSection: React.FC<ClosingSectionProps> = ({ onNavigate }) => {
  return (
    <section className="max-w-5xl mx-auto px-6 py-12 space-y-12">
      <div className="max-w-3xl space-y-3">
        <div className="text-xs font-medium text-sky-700">Bagian 08 · Penutup</div>
        <h2 className="text-3xl font-bold text-slate-900 tracking-tight text-balance">
          Referensi Pustaka & Identitas Pengembang
        </h2>
        <p className="text-base text-slate-600 leading-relaxed">
          Selamat telah menyelesaikan seluruh rangkaian pembelajaran Dimensi Tiga Kelas XII. Berikut adalah daftar sumber rujukan kurikulum serta informasi pengembang media pembelajaran ini.
        </p>
      </div>

      {/* Daftar Referensi */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-5">
        <div className="flex items-center gap-2.5 border-b border-slate-200 pb-4">
          <BookOpen className="w-5 h-5 text-sky-700" />
          <h3 className="text-xl font-semibold text-slate-900">Daftar Referensi</h3>
        </div>

        <ol className="space-y-4">
          {REFERENCES_LIST.map((ref, idx) => (
            <li
              key={idx}
              className="flex items-start gap-4 text-sm text-slate-700 leading-relaxed"
            >
              <span className="font-mono-nums text-xs font-semibold text-sky-700 mt-1 shrink-0">
                [{idx + 1}]
              </span>
              <div>
                <span className="font-semibold text-slate-900">{ref.author}</span> ({ref.year}).{' '}
                <em>{ref.title}</em>. {ref.publisher}
              </div>
            </li>
          ))}
        </ol>
      </div>

      {/* Identitas Pengembang */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex items-center gap-2.5 border-b border-slate-200 pb-4">
          <GraduationCap className="w-5 h-5 text-sky-700" />
          <h3 className="text-xl font-semibold text-slate-900">Identitas Pengembang</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          <div className="md:col-span-7 space-y-4">
            <div className="space-y-1">
              <div className="text-xs text-slate-500">Pengembang & Pendidik</div>
              <div className="text-xl font-bold text-slate-900">
                Tim Pengembang Pembelajaran Matematika SMA
              </div>
              <div className="text-sm text-slate-600">
                Guru Matematika SMA · Spesialis Media Geometri Ruang Interaktif
              </div>
            </div>

            <p className="text-sm text-slate-600 leading-relaxed">
              Aplikasi ini dirancang untuk membantu siswa SMA kelas XII membangun intuisi spasial yang kuat terhadap objek berdimensi tiga, menghubungkan visualisasi 3D secara langsung dengan pembuktian analitis menggunakan Teorema Pythagoras dan trigonometri ruang.
            </p>

            <div className="flex items-center gap-2 text-sm text-slate-700 pt-1">
              <Mail className="w-4 h-4 text-sky-700 shrink-0" />
              <span className="font-mono-nums text-xs sm:text-sm">
                achmadspt92@guru.sma.belajar.id
              </span>
            </div>
          </div>

          <div className="md:col-span-5 bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-3 text-sm">
            <div className="text-xs font-semibold text-slate-700 border-b border-slate-200 pb-2">
              Informasi Modul Pembelajaran
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">Mata Pelajaran</span>
              <span className="font-medium text-slate-900 text-right">Matematika</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">Materi</span>
              <span className="font-medium text-slate-900 text-right">Dimensi Tiga</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">Kelas / Jenjang</span>
              <span className="font-medium text-slate-900 text-right">
                {COVER_INFO.kelas} · {COVER_INFO.jenjang}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">Acuan Kurikulum</span>
              <span className="font-medium text-slate-900 text-right">
                Kurikulum Merdeka / K-13
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Footer Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
        <button
          type="button"
          onClick={() => onNavigate('sampul')}
          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-white text-sm font-semibold shadow-md shadow-amber-500/20 cursor-pointer whitespace-nowrap transition-all"
        >
          Kembali ke Halaman Sampul
        </button>
        <button
          type="button"
          onClick={() => onNavigate('simulasi')}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-600 via-sky-600 to-cyan-500 hover:from-indigo-500 hover:via-sky-500 hover:to-cyan-400 text-white text-sm font-semibold shadow-lg shadow-sky-500/25 cursor-pointer whitespace-nowrap transition-all"
        >
          <Move3d className="w-4 h-4" />
          Buka Laboratorium 3D
        </button>
      </div>
    </section>
  );
};
