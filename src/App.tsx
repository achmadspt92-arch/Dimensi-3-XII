import { useState } from 'react';
import { Menu, Move3d, X } from 'lucide-react';
import { SimulationLab } from './components/SimulationLab';
import { ClosingSection } from './components/sections/ClosingSection';
import { CoverSection } from './components/sections/CoverSection';
import { HotsSection } from './components/sections/HotsSection';
import { IntroSection } from './components/sections/IntroSection';
import { MaterialSection } from './components/sections/MaterialSection';
import { QuizSection } from './components/sections/QuizSection';
import { ReflectionSection } from './components/sections/ReflectionSection';
import { SectionId, SimulationConfig } from './types/geometry';

const NAV_ITEMS: {
  id: SectionId;
  label: string;
  activeClass: string;
  idleClass: string;
}[] = [
  {
    id: 'sampul',
    label: 'Sampul',
    activeClass:
      'bg-gradient-to-r from-indigo-600 to-blue-600 text-white border-transparent shadow-lg shadow-indigo-500/35 ring-2 ring-indigo-900/80 ring-offset-2 -translate-y-0.5',
    idleClass:
      'bg-gradient-to-r from-indigo-500 to-blue-500 text-white border-transparent shadow-sm opacity-90 hover:opacity-100 hover:-translate-y-0.5',
  },
  {
    id: 'pendahuluan',
    label: 'Pendahuluan',
    activeClass:
      'bg-gradient-to-r from-sky-500 to-cyan-500 text-white border-transparent shadow-lg shadow-sky-500/35 ring-2 ring-sky-900/80 ring-offset-2 -translate-y-0.5',
    idleClass:
      'bg-gradient-to-r from-sky-500 to-cyan-500 text-white border-transparent shadow-sm opacity-90 hover:opacity-100 hover:-translate-y-0.5',
  },
  {
    id: 'materi',
    label: 'Materi',
    activeClass:
      'bg-gradient-to-r from-emerald-600 to-teal-500 text-white border-transparent shadow-lg shadow-emerald-500/35 ring-2 ring-emerald-900/80 ring-offset-2 -translate-y-0.5',
    idleClass:
      'bg-gradient-to-r from-emerald-500 to-teal-500 text-white border-transparent shadow-sm opacity-90 hover:opacity-100 hover:-translate-y-0.5',
  },
  {
    id: 'latihan',
    label: 'Latihan',
    activeClass:
      'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white border-transparent shadow-lg shadow-violet-500/35 ring-2 ring-violet-900/80 ring-offset-2 -translate-y-0.5',
    idleClass:
      'bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white border-transparent shadow-sm opacity-90 hover:opacity-100 hover:-translate-y-0.5',
  },
  {
    id: 'hots',
    label: 'HOTS',
    activeClass:
      'bg-gradient-to-r from-amber-500 to-orange-600 text-white border-transparent shadow-lg shadow-amber-500/35 ring-2 ring-amber-900/80 ring-offset-2 -translate-y-0.5',
    idleClass:
      'bg-gradient-to-r from-amber-500 to-orange-500 text-white border-transparent shadow-sm opacity-90 hover:opacity-100 hover:-translate-y-0.5',
  },
  {
    id: 'refleksi',
    label: 'Refleksi',
    activeClass:
      'bg-gradient-to-r from-rose-500 to-pink-600 text-white border-transparent shadow-lg shadow-rose-500/35 ring-2 ring-rose-900/80 ring-offset-2 -translate-y-0.5',
    idleClass:
      'bg-gradient-to-r from-rose-500 to-pink-500 text-white border-transparent shadow-sm opacity-90 hover:opacity-100 hover:-translate-y-0.5',
  },
  {
    id: 'penutup',
    label: 'Penutup',
    activeClass:
      'bg-gradient-to-r from-teal-600 to-cyan-600 text-white border-transparent shadow-lg shadow-teal-500/35 ring-2 ring-teal-900/80 ring-offset-2 -translate-y-0.5',
    idleClass:
      'bg-gradient-to-r from-teal-600 to-cyan-600 text-white border-transparent shadow-sm opacity-90 hover:opacity-100 hover:-translate-y-0.5',
  },
];

const DEFAULT_SIM_CONFIG: SimulationConfig = {
  solid: 'kubus',
  mode: 'jarak-titik-garis',
  dimensions: { a: 6, p: 8, l: 5, t: 6 },
  paramT: 1,
  faceOpacity: 0.14,
  showAuxPlane: true,
  showLabels: true,
  showGrid: true,
  cameraPreset: 'isometric',
};

export default function App() {
  const [activeSection, setActiveSection] = useState<SectionId>('sampul');
  const [lastEditorialSection, setLastEditorialSection] = useState<SectionId>('sampul');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [simConfig, setSimConfig] = useState<SimulationConfig>(DEFAULT_SIM_CONFIG);

  const navigateTo = (section: SectionId) => {
    if (section !== 'simulasi') {
      setLastEditorialSection(section);
    }
    setActiveSection(section);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const openSimPreset = (preset: Partial<SimulationConfig>) => {
    setSimConfig((prev) => ({
      ...prev,
      ...preset,
      dimensions: {
        ...prev.dimensions,
        ...(preset.dimensions ?? {}),
      },
      cameraPreset: 'isometric',
    }));
    setActiveSection('simulasi');
    setMobileMenuOpen(false);
  };

  const isSimMode = activeSection === 'simulasi';

  return (
    <div
      className={
        isSimMode
          ? 'h-screen flex flex-col overflow-hidden bg-[#0b1120] text-slate-900'
          : 'min-h-screen flex flex-col bg-slate-50 text-slate-900'
      }
    >
      {/* Top Bar Contract: Always stays at the top across every section including Simulasi 3D */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200 shadow-xs shrink-0 no-print">
        <div className="h-1 w-full bg-gradient-to-r from-indigo-500 via-sky-500 via-emerald-500 via-amber-500 to-rose-500" />
        <div className="max-w-7xl mx-auto px-4 lg:px-6 h-16 flex items-center justify-between gap-3 lg:gap-6">
          {/* Zone 1: Single-line brand wordmark */}
          <button
            type="button"
            onClick={() => navigateTo('sampul')}
            className="text-base lg:text-lg font-bold tracking-tight bg-gradient-to-r from-indigo-700 via-sky-600 to-teal-600 bg-clip-text text-transparent whitespace-nowrap shrink-0 cursor-pointer font-display"
          >
            Dimensi Tiga XII
          </button>

          {/* Zone 2: Colorful single-line nav buttons (visible from md upward) */}
          <nav
            aria-label="Navigasi Modul Pembelajaran"
            className="hidden md:flex items-center gap-1 lg:gap-1.5 overflow-x-auto py-1"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateTo(item.id)}
                  className={`px-2.5 lg:px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive ? item.activeClass : item.idleClass
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action + Mobile Drawer Toggle */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => navigateTo('simulasi')}
              className={`inline-flex items-center gap-1.5 px-3.5 lg:px-4 py-2 text-xs font-semibold text-white rounded-xl transition-all hover:-translate-y-0.5 whitespace-nowrap shrink-0 cursor-pointer ${
                isSimMode
                  ? 'bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 shadow-md shadow-orange-500/30 ring-2 ring-amber-300/60'
                  : 'bg-gradient-to-r from-fuchsia-600 via-indigo-600 to-sky-500 hover:from-fuchsia-500 hover:via-indigo-500 hover:to-sky-400 shadow-md shadow-indigo-500/25'
              }`}
            >
              <Move3d className="w-3.5 h-3.5" />
              Simulasi 3D
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Buka menu navigasi"
              className="md:hidden p-2 rounded-xl border border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Colorful Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3 flex flex-wrap gap-2">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateTo(item.id)}
                  className={`px-3.5 py-2 rounded-xl border text-xs font-semibold cursor-pointer transition-all whitespace-nowrap ${
                    isActive ? item.activeClass : item.idleClass
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className={isSimMode ? 'flex-1 min-h-0 relative' : 'flex-1'}>
        {activeSection === 'sampul' && (
          <CoverSection onNavigate={navigateTo} onOpenSimPreset={openSimPreset} />
        )}
        {activeSection === 'pendahuluan' && (
          <IntroSection onNavigate={navigateTo} onOpenSimPreset={openSimPreset} />
        )}
        {activeSection === 'materi' && (
          <MaterialSection onNavigate={navigateTo} onOpenSimPreset={openSimPreset} />
        )}
        {activeSection === 'simulasi' && (
          <SimulationLab
            config={simConfig}
            onChangeConfig={setSimConfig}
            onBackToModule={() => navigateTo(lastEditorialSection)}
          />
        )}
        {activeSection === 'latihan' && (
          <QuizSection onNavigate={navigateTo} onOpenSimPreset={openSimPreset} />
        )}
        {activeSection === 'hots' && (
          <HotsSection onNavigate={navigateTo} onOpenSimPreset={openSimPreset} />
        )}
        {activeSection === 'refleksi' && <ReflectionSection onNavigate={navigateTo} />}
        {activeSection === 'penutup' && <ClosingSection onNavigate={navigateTo} />}
      </main>

      {/* Quiet Editorial Footer (hidden in full-viewport 3D lab mode) */}
      {!isSimMode && (
        <footer className="border-t border-slate-200 bg-white py-6 px-6 no-print">
          <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
            <div>Matematika Kelas XII SMA · Materi Dimensi Tiga (Jarak & Sudut dalam Ruang)</div>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => navigateTo('materi')}
                className="hover:text-slate-900 cursor-pointer"
              >
                Peta Konsep
              </button>
              <button
                type="button"
                onClick={() => navigateTo('simulasi')}
                className="hover:text-slate-900 cursor-pointer"
              >
                Simulasi 3D
              </button>
              <button
                type="button"
                onClick={() => navigateTo('penutup')}
                className="hover:text-slate-900 cursor-pointer"
              >
                Referensi
              </button>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
}
