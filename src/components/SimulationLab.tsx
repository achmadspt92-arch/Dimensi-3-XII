import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Box,
  Camera,
  ChevronDown,
  ChevronUp,
  Compass,
  Eye,
  EyeOff,
  RotateCcw,
} from 'lucide-react';
import {
  CameraPreset,
  ExploreMode,
  LabeledPoint,
  SimulationConfig,
  SolidType,
} from '../types/geometry';
import { analyzeGeometry, formatNum } from '../three/geometryMath';
import { SpatialViewport } from '../three/SpatialViewport';
import { MathFormula } from './MathFormula';

interface SimulationLabProps {
  config: SimulationConfig;
  onChangeConfig: React.Dispatch<React.SetStateAction<SimulationConfig>>;
  onBackToModule: () => void;
}

type DockTab = 'bangun' | 'analisis' | 'kamera';

const SOLID_OPTIONS: { id: SolidType; label: string }[] = [
  { id: 'kubus', label: 'Kubus ABCD.EFGH' },
  { id: 'balok', label: 'Balok ABCD.EFGH' },
  { id: 'limas', label: 'Limas T.ABCD' },
  { id: 'prisma', label: 'Prisma ABC.DEF' },
];

const MODE_OPTIONS: { id: ExploreMode; label: string; group: 'Jarak' | 'Sudut' }[] = [
  { id: 'jarak-titik-titik', label: 'Titik ke Titik', group: 'Jarak' },
  { id: 'jarak-titik-garis', label: 'Titik ke Garis', group: 'Jarak' },
  { id: 'jarak-titik-bidang', label: 'Titik ke Bidang', group: 'Jarak' },
  { id: 'jarak-garis-garis', label: 'Garis Bersilangan', group: 'Jarak' },
  { id: 'sudut-garis-garis', label: 'Sudut 2 Garis', group: 'Sudut' },
  { id: 'sudut-garis-bidang', label: 'Sudut Garis-Bidang', group: 'Sudut' },
  { id: 'sudut-bidang-bidang', label: 'Sudut 2 Bidang', group: 'Sudut' },
];

const CAMERA_PRESETS: { id: CameraPreset; label: string }[] = [
  { id: 'isometric', label: 'Isometrik' },
  { id: 'front', label: 'Depan' },
  { id: 'side', label: 'Samping' },
  { id: 'top', label: 'Atas' },
  { id: 'focus', label: 'Fokus Segitiga' },
];

export const SimulationLab: React.FC<SimulationLabProps> = ({
  config,
  onChangeConfig,
  onBackToModule,
}) => {
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState<DockTab>('analisis');
  const [selectedVertex, setSelectedVertex] = useState<LabeledPoint | null>(null);
  const [showAuxDetail, setShowAuxDetail] = useState(false);

  const analysis = useMemo(() => analyzeGeometry(config), [config]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'h' || e.key === 'H') {
        if (
          document.activeElement?.tagName !== 'INPUT' &&
          document.activeElement?.tagName !== 'TEXTAREA'
        ) {
          setDockCollapsed((prev) => !prev);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleReset = () => {
    setSelectedVertex(null);
    onChangeConfig({
      solid: 'kubus',
      mode: 'jarak-titik-garis',
      dimensions: { a: 6, p: 8, l: 5, t: 6 },
      paramT: 1,
      faceOpacity: 0.14,
      showAuxPlane: true,
      showLabels: true,
      showGrid: true,
      cameraPreset: 'isometric',
    });
  };

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#0b1120] text-slate-100 select-none">
      {/* Full-Bleed 3D Viewport */}
      <SpatialViewport
        config={config}
        analysis={analysis}
        selectedVertexId={selectedVertex?.id ?? null}
        onSelectVertex={setSelectedVertex}
      />

      {/* Top-Left Minimal Spec & Live Mathematical Readout */}
      <div className="absolute top-4 left-4 z-20 max-w-sm pointer-events-auto">
        <div className="bg-slate-900/95 border border-slate-700/80 rounded-xl p-4 shadow-xl space-y-2.5">
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={onBackToModule}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-400 hover:text-sky-300 transition-colors cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Kembali ke Modul
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-slate-200 transition-colors cursor-pointer whitespace-nowrap"
              title="Reset simulasi"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>

          <div className="border-t border-slate-800 pt-2.5">
            <div className="text-xs text-slate-400 flex items-center gap-2">
              <span>{SOLID_OPTIONS.find((s) => s.id === config.solid)?.label}</span>
              <span aria-hidden="true">·</span>
              <span>{MODE_OPTIONS.find((m) => m.id === config.mode)?.group}</span>
            </div>
            <h1 className="text-base font-semibold text-white mt-0.5 leading-snug">
              {analysis.title}
            </h1>
          </div>

          <div className="flex items-baseline justify-between gap-4 bg-slate-950/90 border border-slate-800 rounded-lg px-3 py-2">
            <div>
              <div className="text-[11px] text-slate-400">Hasil Pengukuran</div>
              <div className="text-xl font-bold font-mono-nums text-sky-400">
                {analysis.resultValueText}
              </div>
            </div>
            <div className="text-right">
              <div className="text-[11px] text-slate-400">Bentuk Eksak</div>
              <div className="text-xs font-mono-nums text-amber-300">
                {analysis.exactRadicalText}
              </div>
            </div>
          </div>

          <div className="bg-slate-950/70 rounded-lg px-3 py-2 text-xs text-slate-200 overflow-x-auto border border-slate-800/80">
            <MathFormula latex={analysis.formulaLatex} className="text-slate-100" />
          </div>

          <div className="pt-0.5">
            <button
              type="button"
              onClick={() => setShowAuxDetail((v) => !v)}
              className="text-xs text-slate-300 hover:text-white underline underline-offset-4 cursor-pointer"
            >
              {showAuxDetail ? 'Sembunyikan penjelasan segitiga pembantu' : `Lihat ${analysis.auxTriangleName}`}
            </button>
            {showAuxDetail && (
              <p className="mt-2 text-xs text-slate-300 leading-relaxed border-t border-slate-800 pt-2">
                {analysis.auxExplanation}
              </p>
            )}
          </div>

          {selectedVertex && (
            <div className="border-t border-slate-800 pt-2 text-xs text-amber-300 flex items-center justify-between gap-2">
              <span>
                Titik {selectedVertex.label}: ({formatNum(selectedVertex.position.x, 1)},{' '}
                {formatNum(selectedVertex.position.y, 1)}, {formatNum(selectedVertex.position.z, 1)})
              </span>
              <button
                type="button"
                onClick={() => setSelectedVertex(null)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                Tutup
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Collapsible Unified Bottom Control Dock */}
      <div
        className={`fixed bottom-5 left-1/2 -translate-x-1/2 z-20 w-[min(940px,94vw)] transition-transform duration-300 ease-out pointer-events-auto ${
          dockCollapsed ? 'translate-y-[calc(100%+20px)]' : 'translate-y-0'
        }`}
      >
        {/* Collapse/Expand Handle attached to top edge of dock */}
        <div className="flex justify-center mb-2">
          <button
            type="button"
            onClick={() => setDockCollapsed((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-slate-900 border border-slate-700 text-xs font-medium text-slate-200 hover:text-white hover:border-slate-500 shadow-lg cursor-pointer transition-colors"
            title="Tekan H untuk sembunyikan/tampilkan kontrol"
          >
            {dockCollapsed ? (
              <>
                <ChevronUp className="w-3.5 h-3.5" />
                Tampilkan Kontrol (H)
              </>
            ) : (
              <>
                <ChevronDown className="w-3.5 h-3.5" />
                Sembunyikan Kontrol (H)
              </>
            )}
          </button>
        </div>

        {/* Dock Body (Solid dark surface, zero backdrop-filter over WebGL) */}
        <div className="bg-slate-900/95 border border-slate-700/90 rounded-2xl shadow-2xl p-4 space-y-3">
          {/* Tab Strip + Quick Toggles */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-2.5">
            <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
              <button
                type="button"
                onClick={() => setActiveTab('bangun')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  activeTab === 'bangun'
                    ? 'bg-gradient-to-r from-indigo-500 to-violet-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Box className="w-3.5 h-3.5" />
                Bangun & Dimensi
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('analisis')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  activeTab === 'analisis'
                    ? 'bg-gradient-to-r from-cyan-500 to-sky-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Compass className="w-3.5 h-3.5" />
                Jarak & Sudut
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('kamera')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  activeTab === 'kamera'
                    ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Camera className="w-3.5 h-3.5" />
                Kamera & Lapisan
              </button>
            </div>

            <div className="flex items-center gap-3 text-xs text-slate-400">
              <span>Seret kanvas: Putar 360°</span>
              <span aria-hidden="true">·</span>
              <span>Gulir: Zoom</span>
              <span aria-hidden="true">·</span>
              <span>Klik titik: Inspeksi</span>
            </div>
          </div>

          {/* Tab 1: Bangun & Dimensi */}
          {activeTab === 'bangun' && (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-1.5">
                {SOLID_OPTIONS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() =>
                      onChangeConfig((prev) => ({
                        ...prev,
                        solid: item.id,
                        cameraPreset: 'isometric',
                      }))
                    }
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                      config.solid === item.id
                        ? 'bg-sky-600/20 border-sky-400 text-sky-300'
                        : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
                {config.solid === 'kubus' && (
                  <label className="block space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-300">Panjang Rusuk (a)</span>
                      <span className="font-mono-nums text-sky-400">
                        {formatNum(config.dimensions.a, 1)} cm
                      </span>
                    </div>
                    <input
                      type="range"
                      min={3}
                      max={9}
                      step={0.5}
                      value={config.dimensions.a}
                      onChange={(e) =>
                        onChangeConfig((prev) => ({
                          ...prev,
                          dimensions: { ...prev.dimensions, a: Number(e.target.value) },
                        }))
                      }
                      className="w-full studio-range"
                    />
                  </label>
                )}

                {config.solid === 'balok' && (
                  <>
                    <label className="block space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-300">Panjang (p)</span>
                        <span className="font-mono-nums text-sky-400">
                          {formatNum(config.dimensions.p, 1)} cm
                        </span>
                      </div>
                      <input
                        type="range"
                        min={4}
                        max={10}
                        step={0.5}
                        value={config.dimensions.p}
                        onChange={(e) =>
                          onChangeConfig((prev) => ({
                            ...prev,
                            dimensions: { ...prev.dimensions, p: Number(e.target.value) },
                          }))
                        }
                        className="w-full studio-range"
                      />
                    </label>
                    <label className="block space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-300">Lebar (l)</span>
                        <span className="font-mono-nums text-sky-400">
                          {formatNum(config.dimensions.l, 1)} cm
                        </span>
                      </div>
                      <input
                        type="range"
                        min={3}
                        max={9}
                        step={0.5}
                        value={config.dimensions.l}
                        onChange={(e) =>
                          onChangeConfig((prev) => ({
                            ...prev,
                            dimensions: { ...prev.dimensions, l: Number(e.target.value) },
                          }))
                        }
                        className="w-full studio-range"
                      />
                    </label>
                    <label className="block space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-300">Tinggi (t)</span>
                        <span className="font-mono-nums text-sky-400">
                          {formatNum(config.dimensions.t, 1)} cm
                        </span>
                      </div>
                      <input
                        type="range"
                        min={3}
                        max={9}
                        step={0.5}
                        value={config.dimensions.t}
                        onChange={(e) =>
                          onChangeConfig((prev) => ({
                            ...prev,
                            dimensions: { ...prev.dimensions, t: Number(e.target.value) },
                          }))
                        }
                        className="w-full studio-range"
                      />
                    </label>
                  </>
                )}

                {(config.solid === 'limas' || config.solid === 'prisma') && (
                  <>
                    <label className="block space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-300">Rusuk Alas (a)</span>
                        <span className="font-mono-nums text-sky-400">
                          {formatNum(config.dimensions.a, 1)} cm
                        </span>
                      </div>
                      <input
                        type="range"
                        min={3}
                        max={9}
                        step={0.5}
                        value={config.dimensions.a}
                        onChange={(e) =>
                          onChangeConfig((prev) => ({
                            ...prev,
                            dimensions: { ...prev.dimensions, a: Number(e.target.value) },
                          }))
                        }
                        className="w-full studio-range"
                      />
                    </label>
                    <label className="block space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-300">Tinggi Bangun (t)</span>
                        <span className="font-mono-nums text-sky-400">
                          {formatNum(config.dimensions.t, 1)} cm
                        </span>
                      </div>
                      <input
                        type="range"
                        min={3}
                        max={9}
                        step={0.5}
                        value={config.dimensions.t}
                        onChange={(e) =>
                          onChangeConfig((prev) => ({
                            ...prev,
                            dimensions: { ...prev.dimensions, t: Number(e.target.value) },
                          }))
                        }
                        className="w-full studio-range"
                      />
                    </label>
                  </>
                )}

                <label className="block space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-300">Transparansi Sisi</span>
                    <span className="font-mono-nums text-sky-400">
                      {Math.round((config.faceOpacity / 0.45) * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={0.45}
                    step={0.02}
                    value={config.faceOpacity}
                    onChange={(e) =>
                      onChangeConfig((prev) => ({
                        ...prev,
                        faceOpacity: Number(e.target.value),
                      }))
                    }
                    className="w-full studio-range"
                  />
                </label>
              </div>
            </div>
          )}

          {/* Tab 2: Jarak & Sudut */}
          {activeTab === 'analisis' && (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-1.5">
                {MODE_OPTIONS.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() =>
                      onChangeConfig((prev) => ({
                        ...prev,
                        mode: m.id,
                        paramT:
                          m.id === 'jarak-titik-bidang'
                            ? 0
                            : m.id === 'jarak-garis-garis'
                              ? 0
                              : 1,
                      }))
                    }
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer whitespace-nowrap ${
                      config.mode === m.id
                        ? m.group === 'Jarak'
                          ? 'bg-gradient-to-r from-cyan-500 to-sky-600 border-cyan-300 text-white shadow-sm'
                          : 'bg-gradient-to-r from-amber-500 to-orange-500 border-amber-300 text-white shadow-sm'
                        : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center pt-1">
                <label className="block space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-300">
                      Manipulasi Titik / Pergeseran Garis (t)
                    </span>
                    <span className="font-mono-nums text-amber-300">
                      t = {formatNum(config.paramT, 2)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.01}
                    value={config.paramT}
                    onChange={(e) =>
                      onChangeConfig((prev) => ({
                        ...prev,
                        paramT: Number(e.target.value),
                      }))
                    }
                    className="w-full studio-range"
                  />
                </label>

                <div className="flex items-center justify-between gap-2 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2">
                  <span className="text-xs text-slate-300 truncate">{analysis.subtitle}</span>
                  <button
                    type="button"
                    onClick={() =>
                      onChangeConfig((prev) => ({
                        ...prev,
                        showAuxPlane: !prev.showAuxPlane,
                      }))
                    }
                    className={`px-2.5 py-1 rounded text-xs font-medium cursor-pointer shrink-0 whitespace-nowrap ${
                      config.showAuxPlane
                        ? 'bg-sky-600 text-white'
                        : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    {config.showAuxPlane ? 'Bidang Bantu: Aktif' : 'Bidang Bantu: Mati'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Tab 3: Kamera & Lapisan */}
          {activeTab === 'kamera' && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-1.5">
                {CAMERA_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() =>
                      onChangeConfig((prev) => ({
                        ...prev,
                        cameraPreset: preset.id,
                      }))
                    }
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                      config.cameraPreset === preset.id
                        ? 'bg-sky-600/20 border-sky-400 text-sky-300'
                        : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    onChangeConfig((prev) => ({ ...prev, showLabels: !prev.showLabels }))
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-950 border border-slate-800 text-slate-200 hover:border-slate-600 cursor-pointer whitespace-nowrap"
                >
                  {config.showLabels ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  Label Titik: {config.showLabels ? 'Ya' : 'Tidak'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onChangeConfig((prev) => ({ ...prev, showGrid: !prev.showGrid }))
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-950 border border-slate-800 text-slate-200 hover:border-slate-600 cursor-pointer whitespace-nowrap"
                >
                  Grid Alas: {config.showGrid ? 'Ya' : 'Tidak'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Floating Re-open Pill when Dock is collapsed */}
      {dockCollapsed && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-20 pointer-events-auto">
          <button
            type="button"
            onClick={() => setDockCollapsed(false)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-slate-900 border border-slate-700 text-xs font-medium text-slate-100 hover:border-sky-400 shadow-xl cursor-pointer transition-colors"
          >
            <ChevronUp className="w-3.5 h-3.5" />
            Tampilkan Kontrol (H)
          </button>
        </div>
      )}
    </div>
  );
};
