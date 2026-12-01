export type SectionId =
  | 'sampul'
  | 'pendahuluan'
  | 'materi'
  | 'simulasi'
  | 'latihan'
  | 'hots'
  | 'refleksi'
  | 'penutup';

export type SolidType = 'kubus' | 'balok' | 'limas' | 'prisma';

export type ExploreMode =
  | 'jarak-titik-titik'
  | 'jarak-titik-garis'
  | 'jarak-titik-bidang'
  | 'jarak-garis-garis'
  | 'sudut-garis-garis'
  | 'sudut-garis-bidang'
  | 'sudut-bidang-bidang';

export type CameraPreset = 'isometric' | 'front' | 'side' | 'top' | 'focus';

export interface SolidDimensions {
  a: number; // Rusuk kubus / alas limas / sisi prisma
  p: number; // Panjang balok
  l: number; // Lebar balok
  t: number; // Tinggi balok / limas / prisma
}

export interface SimulationConfig {
  solid: SolidType;
  mode: ExploreMode;
  dimensions: SolidDimensions;
  paramT: number; // 0..1 interactive slider for movable point / translation
  faceOpacity: number; // 0..0.45 face translucency
  showAuxPlane: boolean;
  showLabels: boolean;
  showGrid: boolean;
  cameraPreset: CameraPreset;
}

export interface Vec3Tuple {
  x: number;
  y: number;
  z: number;
}

export interface LabeledPoint {
  id: string;
  label: string;
  position: Vec3Tuple;
  role: 'vertex' | 'aux' | 'movable' | 'foot';
  description?: string;
}

export interface SegmentDef {
  from: Vec3Tuple;
  to: Vec3Tuple;
  color: number;
  dashed?: boolean;
  radius?: number;
  label?: string;
}

export interface TrianglePlaneDef {
  vertices: [Vec3Tuple, Vec3Tuple, Vec3Tuple];
  color: number;
  opacity?: number;
}

export interface QuadPlaneDef {
  vertices: [Vec3Tuple, Vec3Tuple, Vec3Tuple, Vec3Tuple];
  color: number;
  opacity?: number;
}

export interface RightAngleMarkerDef {
  vertex: Vec3Tuple;
  dirA: Vec3Tuple;
  dirB: Vec3Tuple;
  size?: number;
}

export interface AngleArcDef {
  vertex: Vec3Tuple;
  dirA: Vec3Tuple;
  dirB: Vec3Tuple;
  radius: number;
  color: number;
  label: string;
}

export interface GeometryAnalysis {
  title: string;
  subtitle: string;
  formulaLatex: string;
  resultValueText: string;
  exactRadicalText: string;
  auxTriangleName: string;
  auxExplanation: string;
  points: LabeledPoint[];
  segments: SegmentDef[];
  triangles: TrianglePlaneDef[];
  quads: QuadPlaneDef[];
  rightAngles: RightAngleMarkerDef[];
  angleArcs: AngleArcDef[];
  focusTarget: Vec3Tuple;
}

export interface QuizQuestion {
  id: string;
  topic: 'Kedudukan' | 'Jarak' | 'Sudut';
  difficulty: 'Dasar' | 'Menengah' | 'Lanjut';
  question: string;
  formulaLatex?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  explanationLatex?: string;
  simPreset?: Partial<SimulationConfig>;
}

export interface HotsStep {
  prompt: string;
  hint: string;
  expectedNumeric: number;
  tolerance: number;
  unit: string;
  solutionLatex: string;
  solutionText: string;
}

export interface HotsCaseStudy {
  id: string;
  title: string;
  contextTag: string;
  scenario: string;
  imageUrl?: string;
  imageAlt?: string;
  steps: HotsStep[];
  simPreset: Partial<SimulationConfig>;
}
