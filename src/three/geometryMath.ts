import * as THREE from 'three';
import {
  ExploreMode,
  GeometryAnalysis,
  LabeledPoint,
  SimulationConfig,
  SolidDimensions,
  SolidType,
  Vec3Tuple,
} from '../types/geometry';

export interface SolidTopology {
  vertices: Record<string, Vec3Tuple>;
  edges: [string, string][];
  faces: string[][];
  height: number;
  boundingRadius: number;
}

function v(x: number, y: number, z: number): Vec3Tuple {
  return { x, y, z };
}

function toThree(p: Vec3Tuple): THREE.Vector3 {
  return new THREE.Vector3(p.x, p.y, p.z);
}

function fromThree(p: THREE.Vector3): Vec3Tuple {
  return { x: p.x, y: p.y, z: p.z };
}

function lerpVec(a: Vec3Tuple, b: Vec3Tuple, t: number): Vec3Tuple {
  return {
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
    z: a.z + (b.z - a.z) * t,
  };
}

function midpoint(a: Vec3Tuple, b: Vec3Tuple): Vec3Tuple {
  return lerpVec(a, b, 0.5);
}

function dist(a: Vec3Tuple, b: Vec3Tuple): number {
  return Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
}

function sub(a: Vec3Tuple, b: Vec3Tuple): Vec3Tuple {
  return { x: a.x - b.x, y: a.y - b.y, z: a.z - b.z };
}

function add(a: Vec3Tuple, b: Vec3Tuple): Vec3Tuple {
  return { x: a.x + b.x, y: a.y + b.y, z: a.z + b.z };
}

function scale(a: Vec3Tuple, s: number): Vec3Tuple {
  return { x: a.x * s, y: a.y * s, z: a.z * s };
}

function normalize(a: Vec3Tuple): Vec3Tuple {
  const len = Math.hypot(a.x, a.y, a.z);
  if (len < 1e-8) return { x: 0, y: 1, z: 0 };
  return { x: a.x / len, y: a.y / len, z: a.z / len };
}

function dot(a: Vec3Tuple, b: Vec3Tuple): number {
  return a.x * b.x + a.y * b.y + a.z * b.z;
}

function cross(a: Vec3Tuple, b: Vec3Tuple): Vec3Tuple {
  return {
    x: a.y * b.z - a.z * b.y,
    y: a.z * b.x - a.x * b.z,
    z: a.x * b.y - a.y * b.x,
  };
}

function closestPointOnInfiniteLine(p: Vec3Tuple, a: Vec3Tuple, b: Vec3Tuple): Vec3Tuple {
  const ab = sub(b, a);
  const ap = sub(p, a);
  const lenSq = dot(ab, ab);
  if (lenSq < 1e-8) return a;
  const t = dot(ap, ab) / lenSq;
  return add(a, scale(ab, t));
}

function projectPointOnPlane(
  p: Vec3Tuple,
  p0: Vec3Tuple,
  p1: Vec3Tuple,
  p2: Vec3Tuple
): Vec3Tuple {
  const n = normalize(cross(sub(p1, p0), sub(p2, p0)));
  const d = dot(sub(p, p0), n);
  return sub(p, scale(n, d));
}

function closestPointsBetweenLines(
  p1: Vec3Tuple,
  q1: Vec3Tuple,
  p2: Vec3Tuple,
  q2: Vec3Tuple
): { c1: Vec3Tuple; c2: Vec3Tuple; distance: number } {
  const d1 = sub(q1, p1);
  const d2 = sub(q2, p2);
  const r = sub(p1, p2);
  const a = dot(d1, d1);
  const e = dot(d2, d2);
  const f = dot(d2, r);
  const b = dot(d1, d2);
  const c = dot(d1, r);
  const denom = a * e - b * b;

  let s = 0;
  let t = 0;
  if (denom > 1e-8) {
    s = (b * f - c * e) / denom;
    t = (a * f - b * c) / denom;
  } else {
    t = f / e;
  }

  const c1 = add(p1, scale(d1, s));
  const c2 = add(p2, scale(d2, t));
  return { c1, c2, distance: dist(c1, c2) };
}

function angleDegBetweenDirs(u: Vec3Tuple, vDir: Vec3Tuple): number {
  const nu = normalize(u);
  const nv = normalize(vDir);
  const cosVal = THREE.MathUtils.clamp(dot(nu, nv), -1, 1);
  return THREE.MathUtils.radToDeg(Math.acos(cosVal));
}

export function formatNum(n: number, digits = 2): string {
  return n.toFixed(digits).replace('.', ',');
}

/**
 * Generates vertex coordinates grounded at y = 0 (bottom-center pivot).
 */
export function buildSolidTopology(solid: SolidType, dims: SolidDimensions): SolidTopology {
  if (solid === 'kubus') {
    const h = dims.a / 2;
    const vertices: Record<string, Vec3Tuple> = {
      A: v(-h, 0, h),
      B: v(h, 0, h),
      C: v(h, 0, -h),
      D: v(-h, 0, -h),
      E: v(-h, dims.a, h),
      F: v(h, dims.a, h),
      G: v(h, dims.a, -h),
      H: v(-h, dims.a, -h),
    };
    return {
      vertices,
      edges: [
        ['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A'],
        ['E', 'F'], ['F', 'G'], ['G', 'H'], ['H', 'E'],
        ['A', 'E'], ['B', 'F'], ['C', 'G'], ['D', 'H'],
      ],
      faces: [
        ['A', 'B', 'C', 'D'],
        ['E', 'F', 'G', 'H'],
        ['A', 'B', 'F', 'E'],
        ['B', 'C', 'G', 'F'],
        ['C', 'D', 'H', 'G'],
        ['D', 'A', 'E', 'H'],
      ],
      height: dims.a,
      boundingRadius: (dims.a * Math.sqrt(3)) / 2,
    };
  }

  if (solid === 'balok') {
    const hw = dims.p / 2;
    const hd = dims.l / 2;
    const h = dims.t;
    const vertices: Record<string, Vec3Tuple> = {
      A: v(-hw, 0, hd),
      B: v(hw, 0, hd),
      C: v(hw, 0, -hd),
      D: v(-hw, 0, -hd),
      E: v(-hw, h, hd),
      F: v(hw, h, hd),
      G: v(hw, h, -hd),
      H: v(-hw, h, -hd),
    };
    return {
      vertices,
      edges: [
        ['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A'],
        ['E', 'F'], ['F', 'G'], ['G', 'H'], ['H', 'E'],
        ['A', 'E'], ['B', 'F'], ['C', 'G'], ['D', 'H'],
      ],
      faces: [
        ['A', 'B', 'C', 'D'],
        ['E', 'F', 'G', 'H'],
        ['A', 'B', 'F', 'E'],
        ['B', 'C', 'G', 'F'],
        ['C', 'D', 'H', 'G'],
        ['D', 'A', 'E', 'H'],
      ],
      height: h,
      boundingRadius: Math.hypot(dims.p, dims.l, dims.t) / 2,
    };
  }

  if (solid === 'limas') {
    const hBase = dims.a / 2;
    const h = dims.t;
    const vertices: Record<string, Vec3Tuple> = {
      A: v(-hBase, 0, hBase),
      B: v(hBase, 0, hBase),
      C: v(hBase, 0, -hBase),
      D: v(-hBase, 0, -hBase),
      T: v(0, h, 0),
    };
    return {
      vertices,
      edges: [
        ['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A'],
        ['T', 'A'], ['T', 'B'], ['T', 'C'], ['T', 'D'],
      ],
      faces: [
        ['A', 'B', 'C', 'D'],
        ['T', 'A', 'B'],
        ['T', 'B', 'C'],
        ['T', 'C', 'D'],
        ['T', 'D', 'A'],
      ],
      height: h,
      boundingRadius: Math.max(dims.a * 0.75, h * 0.65),
    };
  }

  // Prisma Segitiga Beraturan ABC.DEF
  const side = dims.a;
  const h = dims.t;
  const triHeight = (Math.sqrt(3) / 2) * side;
  const zFront = triHeight / 3;
  const zBack = (-2 * triHeight) / 3;
  const vertices: Record<string, Vec3Tuple> = {
    A: v(-side / 2, 0, zFront),
    B: v(side / 2, 0, zFront),
    C: v(0, 0, zBack),
    D: v(-side / 2, h, zFront),
    E: v(side / 2, h, zFront),
    F: v(0, h, zBack),
  };
  return {
    vertices,
    edges: [
      ['A', 'B'], ['B', 'C'], ['C', 'A'],
      ['D', 'E'], ['E', 'F'], ['F', 'D'],
      ['A', 'D'], ['B', 'E'], ['C', 'F'],
    ],
    faces: [
      ['A', 'B', 'C'],
      ['D', 'E', 'F'],
      ['A', 'B', 'E', 'D'],
      ['B', 'C', 'F', 'E'],
      ['C', 'A', 'D', 'F'],
    ],
    height: h,
    boundingRadius: Math.max(side * 0.7, h * 0.65),
  };
}

export function analyzeGeometry(config: SimulationConfig): GeometryAnalysis {
  const { solid, mode, dimensions: d, paramT } = config;
  const topo = buildSolidTopology(solid, d);
  const V = topo.vertices;
  const t = THREE.MathUtils.clamp(paramT, 0, 1);

  const basePoints: LabeledPoint[] = Object.entries(V).map(([key, pos]) => ({
    id: key,
    label: key,
    position: pos,
    role: 'vertex',
    description: `Titik sudut ${key} (${formatNum(pos.x, 1)}, ${formatNum(pos.y, 1)}, ${formatNum(pos.z, 1)})`,
  }));

  const COLOR_PRIMARY = 0x38bdf8; // Sky cyan for primary distance/ray
  const COLOR_AUX = 0x94a3b8; // Slate dashed for projection lines
  const COLOR_ANGLE = 0xf59e0b; // Amber gold for angles & secondary line
  const COLOR_PLANE = 0x0ea5e9; // Translucent azure for planes

  // =========================================================================
  // KUBUS & BALOK
  // =========================================================================
  if (solid === 'kubus' || solid === 'balok') {
    const w = solid === 'kubus' ? d.a : d.p;
    const l = solid === 'kubus' ? d.a : d.l;
    const h = solid === 'kubus' ? d.a : d.t;
    const isCube = solid === 'kubus';

    if (mode === 'jarak-titik-titik') {
      const P = lerpVec(V.E, V.G, t);
      const val = dist(V.A, P);
      const ep = dist(V.E, P);
      const isEndpointG = t > 0.98;
      const isMid = Math.abs(t - 0.5) < 0.03;

      let exactText = `${formatNum(val)} cm`;
      if (isCube) {
        if (isEndpointG) exactText = `${formatNum(d.a, 1)}√3 ≈ ${formatNum(val)} cm`;
        else if (isMid) exactText = `(${formatNum(d.a, 1)}/2)√6 ≈ ${formatNum(val)} cm`;
        else if (t < 0.02) exactText = `${formatNum(d.a, 1)} cm`;
      }

      return {
        title: 'Jarak Titik A ke Titik P (pada EG)',
        subtitle: `Geser titik P di sepanjang diagonal atas EG (t = ${formatNum(t, 2)})`,
        formulaLatex: `AP = \\sqrt{AE^2 + EP^2} = \\sqrt{${formatNum(h, 1)}^2 + ${formatNum(ep, 2)}^2}`,
        resultValueText: `${formatNum(val)} cm`,
        exactRadicalText: exactText,
        auxTriangleName: 'Segitiga Siku-siku AEP (siku-siku di E)',
        auxExplanation: `Karena rusuk tegak AE tegak lurus bidang EFGH, maka AE ⊥ EP. Panjang AP dihitung dengan Teorema Pythagoras pada ΔAEP.`,
        points: [
          ...basePoints,
          { id: 'P', label: 'P', position: P, role: 'movable', description: `Titik gerak P pada EG` },
        ],
        segments: [
          { from: V.A, to: P, color: COLOR_PRIMARY, radius: 0.045 },
          { from: V.E, to: V.G, color: COLOR_ANGLE, dashed: true, radius: 0.02 },
          { from: V.A, to: V.E, color: COLOR_AUX, radius: 0.025 },
        ],
        triangles: [{ vertices: [V.A, V.E, P], color: COLOR_PLANE, opacity: 0.24 }],
        quads: [],
        rightAngles: [{ vertex: V.E, dirA: sub(V.A, V.E), dirB: sub(V.G, V.E), size: 0.4 }],
        angleArcs: [],
        focusTarget: midpoint(V.A, P),
      };
    }

    if (mode === 'jarak-titik-garis') {
      const P = lerpVec(V.A, V.E, t);
      const foot = closestPointOnInfiniteLine(P, V.B, V.D);
      const val = dist(P, foot);
      const isTopE = t > 0.98;
      let exactText = `${formatNum(val)} cm`;
      if (isCube && isTopE) {
        exactText = `(${formatNum(d.a, 1)}/2)√6 ≈ ${formatNum(val)} cm`;
      } else if (isCube && t < 0.02) {
        exactText = `(${formatNum(d.a, 1)}/2)√2 ≈ ${formatNum(val)} cm`;
      }

      return {
        title: 'Jarak Titik P (pada AE) ke Garis BD',
        subtitle: `Proyeksi ortogonal titik P ke diagonal alas BD (default t=1 di E)`,
        formulaLatex: `d(P, BD) = \\sqrt{PA^2 + AO'^2} = ${formatNum(val)}\\text{ cm}`,
        resultValueText: `${formatNum(val)} cm`,
        exactRadicalText: exactText,
        auxTriangleName: 'Segitiga Siku-siku PAO′',
        auxExplanation: `Jarak titik P ke garis BD adalah panjang ruas garis terpendek PO′ yang tegak lurus BD. Karena PA ⊥ alas, jarak dapat dicari melalui proyeksi titik A ke BD.`,
        points: [
          ...basePoints,
          { id: 'P', label: 'P', position: P, role: 'movable', description: 'Titik P pada rusuk AE' },
          { id: 'O_prime', label: "O'", position: foot, role: 'foot', description: 'Proyeksi tegak lurus pada BD' },
        ],
        segments: [
          { from: P, to: foot, color: COLOR_PRIMARY, radius: 0.045 },
          { from: V.B, to: V.D, color: COLOR_ANGLE, radius: 0.035 },
          { from: V.A, to: foot, color: COLOR_AUX, dashed: true, radius: 0.02 },
        ],
        triangles: [
          { vertices: [P, V.B, V.D], color: COLOR_ANGLE, opacity: 0.14 },
          { vertices: [P, V.A, foot], color: COLOR_PLANE, opacity: 0.25 },
        ],
        quads: [],
        rightAngles: [
          { vertex: foot, dirA: sub(P, foot), dirB: sub(V.B, foot), size: 0.35 },
          { vertex: V.A, dirA: sub(P, V.A), dirB: sub(foot, V.A), size: 0.35 },
        ],
        angleArcs: [],
        focusTarget: midpoint(P, foot),
      };
    }

    if (mode === 'jarak-titik-bidang') {
      const P = lerpVec(V.C, V.E, t);
      const foot = projectPointOnPlane(P, V.B, V.D, V.G);
      const val = dist(P, foot);
      let exactText = `${formatNum(val)} cm`;
      if (isCube) {
        if (t < 0.02) exactText = `(1/3)${formatNum(d.a, 1)}√3 ≈ ${formatNum(val)} cm`;
        else if (t > 0.98) exactText = `(2/3)${formatNum(d.a, 1)}√3 ≈ ${formatNum(val)} cm`;
        else if (Math.abs(t - 1 / 3) < 0.04) exactText = `0 cm (Titik tepat di bidang BDG)`;
      }

      return {
        title: 'Jarak Titik P (pada CE) ke Bidang BDG',
        subtitle: `Diagonal ruang CE tegak lurus bidang BDG; geser t untuk melihat posisi C → E`,
        formulaLatex: `d(P, BDG) = \\frac{|\\vec{BP} \\cdot \\vec{n}|}{|\\vec{n}|} = ${formatNum(val)}\\text{ cm}`,
        resultValueText: `${formatNum(val)} cm`,
        exactRadicalText: exactText,
        auxTriangleName: 'Proyeksi pada Segitiga OCG',
        auxExplanation: `Pada kubus, garis CE menembus bidang BDG secara tegak lurus di titik tembus T (sepertiga jarak dari C ke E). Jarak titik C ke BDG adalah 1/3 diagonal ruang.`,
        points: [
          ...basePoints,
          { id: 'P', label: 'P', position: P, role: 'movable', description: 'Titik P sepanjang CE' },
          { id: 'T_foot', label: 'T', position: foot, role: 'foot', description: 'Proyeksi tegak lurus pada bidang BDG' },
        ],
        segments: [
          { from: P, to: foot, color: COLOR_PRIMARY, radius: 0.05 },
          { from: V.C, to: V.E, color: COLOR_AUX, dashed: true, radius: 0.02 },
          { from: V.B, to: V.D, color: COLOR_ANGLE, radius: 0.025 },
          { from: V.D, to: V.G, color: COLOR_ANGLE, radius: 0.025 },
          { from: V.G, to: V.B, color: COLOR_ANGLE, radius: 0.025 },
        ],
        triangles: [{ vertices: [V.B, V.D, V.G], color: COLOR_ANGLE, opacity: 0.28 }],
        quads: [],
        rightAngles: [{ vertex: foot, dirA: sub(P, foot), dirB: sub(V.G, foot), size: 0.35 }],
        angleArcs: [],
        focusTarget: foot,
      };
    }

    if (mode === 'jarak-garis-garis') {
      const P_on_AE = lerpVec(V.A, V.E, t);
      const { c1, c2, distance } = closestPointsBetweenLines(V.A, V.E, V.B, V.D);
      const segOnAE = P_on_AE;
      const segOnBD = closestPointOnInfiniteLine(P_on_AE, V.B, V.D);
      const currentDist = dist(segOnAE, segOnBD);

      let exactText = `${formatNum(distance)} cm`;
      if (isCube) exactText = `(${formatNum(d.a, 1)}/2)√2 ≈ ${formatNum(distance)} cm`;

      return {
        title: 'Jarak Garis AE dan BD (Bersilangan)',
        subtitle: `Jarak terpendek antara dua garis bersilangan diwakili segmen tegak lurus persekutuan`,
        formulaLatex: `d(AE, BD) = AO = \\frac{${formatNum(w, 1)} \\cdot ${formatNum(l, 1)}}{\\sqrt{${formatNum(w, 1)}^2 + ${formatNum(l, 1)}^2}}`,
        resultValueText: `${formatNum(distance)} cm`,
        exactRadicalText: `${exactText} (segmen uji t: ${formatNum(currentDist)} cm)`,
        auxTriangleName: 'Bidang Proyeksi ABCD (⊥ AE)',
        auxExplanation: `Garis AE tegak lurus bidang alas ABCD tempat garis BD berada. Maka jarak terpendek AE ke BD sama dengan jarak titik tembus A ke garis BD (pada t=0).`,
        points: [
          ...basePoints,
          { id: 'P1', label: 'P₁', position: c1, role: 'foot', description: 'Titik terdekat di AE (A)' },
          { id: 'P2', label: 'P₂', position: c2, role: 'foot', description: 'Titik terdekat di BD' },
          ...(t > 0.03 ? [{ id: 'Puji', label: 'U', position: segOnAE, role: 'movable' as const, description: 'Titik uji sepanjang AE' }] : []),
        ],
        segments: [
          { from: c1, to: c2, color: COLOR_PRIMARY, radius: 0.05 },
          { from: V.A, to: V.E, color: COLOR_ANGLE, radius: 0.035 },
          { from: V.B, to: V.D, color: COLOR_ANGLE, radius: 0.035 },
          ...(t > 0.03 ? [{ from: segOnAE, to: segOnBD, color: COLOR_AUX, dashed: true, radius: 0.025 }] : []),
        ],
        triangles: [{ vertices: [V.A, V.B, V.D], color: COLOR_PLANE, opacity: 0.16 }],
        quads: [],
        rightAngles: [
          { vertex: c1, dirA: sub(V.E, V.A), dirB: sub(c2, c1), size: 0.35 },
          { vertex: c2, dirA: sub(c1, c2), dirB: sub(V.B, c2), size: 0.35 },
        ],
        angleArcs: [],
        focusTarget: midpoint(c1, c2),
      };
    }

    if (mode === 'sudut-garis-garis') {
      // Angle between AC and BG (skew lines): translate BG parallelly toward AH!
      const shiftVec = sub(V.A, V.B);
      const startTranslated = add(V.B, scale(shiftVec, t));
      const endTranslated = add(V.G, scale(shiftVec, t));
      const deg = angleDegBetweenDirs(sub(V.C, V.A), sub(V.G, V.B));

      return {
        title: 'Sudut Antara Garis AC dan BG',
        subtitle: `Geser BG sejajar menuju AH (t = ${formatNum(t, 2)}) hingga berpotongan di titik A`,
        formulaLatex: `\\cos\\theta = \\frac{AC^2 + AH^2 - CH^2}{2 \\cdot AC \\cdot AH} \\Rightarrow \\theta = ${formatNum(deg, 1)}^\\circ`,
        resultValueText: `${formatNum(deg, 1)}°`,
        exactRadicalText: isCube ? '60° (ΔACH sama sisi)' : `${formatNum(deg, 1)}° (Aturan Cosinus pada ΔACH)`,
        auxTriangleName: 'Segitiga ΔACH',
        auxExplanation: `Karena AC dan BG bersilangan, geser BG sejajar ke AH. Sudut antara AC dan BG sama dengan ∠CAH pada ΔACH.`,
        points: basePoints,
        segments: [
          { from: V.A, to: V.C, color: COLOR_PRIMARY, radius: 0.045 },
          { from: V.B, to: V.G, color: COLOR_ANGLE, radius: 0.04 },
          { from: startTranslated, to: endTranslated, color: 0x10b981, radius: 0.04 },
          { from: V.C, to: V.H, color: COLOR_AUX, dashed: true, radius: 0.02 },
        ],
        triangles: t > 0.7 ? [{ vertices: [V.A, V.C, V.H], color: COLOR_PLANE, opacity: 0.22 }] : [],
        quads: [],
        rightAngles: [],
        angleArcs: [
          {
            vertex: V.A,
            dirA: sub(V.C, V.A),
            dirB: sub(V.H, V.A),
            radius: Math.min(w, l, h) * 0.32,
            color: COLOR_ANGLE,
            label: `${formatNum(deg, 1)}°`,
          },
        ],
        focusTarget: V.A,
      };
    }

    if (mode === 'sudut-garis-bidang') {
      // Angle between space diagonal AG and base plane ABCD
      const P = lerpVec(V.A, V.G, t);
      const Pproj = lerpVec(V.A, V.C, t);
      const deg = angleDegBetweenDirs(sub(V.G, V.A), sub(V.C, V.A));
      const acLen = Math.hypot(w, l);

      return {
        title: 'Sudut Garis AG dengan Bidang ABCD',
        subtitle: `Proyeksi garis AG pada alas ABCD adalah diagonal AC`,
        formulaLatex: `\\tan\\theta = \\frac{CG}{AC} = \\frac{${formatNum(h, 1)}}{${formatNum(acLen, 2)}} \\Rightarrow \\theta = ${formatNum(deg, 1)}^\\circ`,
        resultValueText: `${formatNum(deg, 1)}°`,
        exactRadicalText: isCube ? `arctan(1/√2) ≈ ${formatNum(deg, 2)}°` : `${formatNum(deg, 2)}°`,
        auxTriangleName: 'Segitiga Siku-siku ACG (siku-siku di C)',
        auxExplanation: `Untuk mencari sudut antara garis AG dan bidang ABCD, proyeksikan titik G tegak lurus ke alas (menjadi titik C). Sudutnya adalah ∠GAC.`,
        points: [
          ...basePoints,
          ...(t > 0.05 && t < 0.98
            ? [
                { id: 'P', label: 'P', position: P, role: 'movable' as const, description: 'Titik pada AG' },
                { id: 'Pproj', label: "P'", position: Pproj, role: 'foot' as const, description: 'Proyeksi P di bidang alas' },
              ]
            : []),
        ],
        segments: [
          { from: V.A, to: V.G, color: COLOR_PRIMARY, radius: 0.045 },
          { from: V.A, to: V.C, color: COLOR_ANGLE, radius: 0.04 },
          { from: P, to: Pproj, color: COLOR_AUX, dashed: true, radius: 0.025 },
        ],
        triangles: [{ vertices: [V.A, V.C, V.G], color: COLOR_PLANE, opacity: 0.24 }],
        quads: [{ vertices: [V.A, V.B, V.C, V.D], color: 0x64748b, opacity: 0.2 }],
        rightAngles: [{ vertex: V.C, dirA: sub(V.G, V.C), dirB: sub(V.A, V.C), size: 0.4 }],
        angleArcs: [
          {
            vertex: V.A,
            dirA: sub(V.C, V.A),
            dirB: sub(V.G, V.A),
            radius: Math.min(w, l, h) * 0.38,
            color: COLOR_ANGLE,
            label: `${formatNum(deg, 1)}°`,
          },
        ],
        focusTarget: midpoint(V.A, V.C),
      };
    }

    // sudut-bidang-bidang: Dihedral angle between BDG and ABCD
    const O = closestPointOnInfiniteLine(V.C, V.B, V.D);
    const deg = angleDegBetweenDirs(sub(V.C, O), sub(V.G, O));
    const ocLen = dist(O, V.C);

    return {
      title: 'Sudut Bidang BDG dengan Bidang ABCD',
      subtitle: `Garis persekutuan adalah BD; tarik garis tegak lurus BD di O pada kedua bidang`,
      formulaLatex: `\\tan\\theta = \\frac{CG}{OC} = \\frac{${formatNum(h, 1)}}{${formatNum(ocLen, 2)}} \\Rightarrow \\theta = ${formatNum(deg, 1)}^\\circ`,
      resultValueText: `${formatNum(deg, 1)}°`,
      exactRadicalText: isCube ? `arctan(√2) ≈ ${formatNum(deg, 2)}°` : `${formatNum(deg, 2)}°`,
      auxTriangleName: 'Segitiga Siku-siku OCG (siku-siku di C)',
      auxExplanation: `Garis potong bidang BDG dan ABCD adalah BD. Pilih titik O (proyeksi C ke BD). Pada ΔOCG, ∠GOC adalah sudut tumpuan antara kedua bidang.`,
      points: [
        ...basePoints,
        { id: 'O', label: 'O', position: O, role: 'foot', description: 'Titik tumpuan pada garis potong BD' },
      ],
      segments: [
        { from: V.B, to: V.D, color: 0x10b981, radius: 0.045 },
        { from: O, to: V.G, color: COLOR_PRIMARY, radius: 0.04 },
        { from: O, to: V.C, color: COLOR_ANGLE, radius: 0.04 },
        { from: V.C, to: V.G, color: COLOR_AUX, dashed: true, radius: 0.025 },
      ],
      triangles: [
        { vertices: [V.B, V.D, V.G], color: COLOR_PLANE, opacity: 0.26 },
        { vertices: [O, V.C, V.G], color: COLOR_ANGLE, opacity: 0.28 },
      ],
      quads: [{ vertices: [V.A, V.B, V.C, V.D], color: 0x64748b, opacity: 0.16 }],
      rightAngles: [
        { vertex: V.C, dirA: sub(V.G, V.C), dirB: sub(O, V.C), size: 0.35 },
        { vertex: O, dirA: sub(V.C, O), dirB: sub(V.B, O), size: 0.3 },
      ],
      angleArcs: [
        {
          vertex: O,
          dirA: sub(V.C, O),
          dirB: sub(V.G, O),
          radius: Math.min(w, l, h) * (0.25 + 0.15 * t),
          color: COLOR_ANGLE,
          label: `${formatNum(deg, 1)}°`,
        },
      ],
      focusTarget: O,
    };
  }

  // =========================================================================
  // LIMAS SEGIEMPAT BERATURAN T.ABCD
  // =========================================================================
  if (solid === 'limas') {
    const O = v(0, 0, 0);
    const a = d.a;
    const h = d.t;

    if (mode === 'jarak-titik-titik') {
      const P = lerpVec(V.A, V.B, t);
      const val = dist(V.T, P);
      const mp = midpoint(V.A, V.B);
      return {
        title: 'Jarak Puncak T ke Titik P (pada AB)',
        subtitle: `Geser P di sepanjang rusuk alas AB (t = 0,50 adalah apotema sisi tegak)`,
        formulaLatex: `TP = \\sqrt{TO^2 + OP^2} = ${formatNum(val)}\\text{ cm}`,
        resultValueText: `${formatNum(val)} cm`,
        exactRadicalText: `${formatNum(val)} cm (TO = ${formatNum(h, 1)} cm)`,
        auxTriangleName: 'Segitiga Siku-siku TOP (siku-siku di O)',
        auxExplanation: `Titik O adalah pusat alas ABCD sehingga TO ⊥ alas. Jarak T ke titik mana pun pada alas dihitung menggunakan Pythagoras pada ΔTOP.`,
        points: [
          ...basePoints,
          { id: 'O', label: 'O', position: O, role: 'foot', description: 'Pusat alas ABCD' },
          { id: 'P', label: 'P', position: P, role: 'movable', description: 'Titik gerak pada rusuk AB' },
        ],
        segments: [
          { from: V.T, to: P, color: COLOR_PRIMARY, radius: 0.045 },
          { from: V.T, to: O, color: COLOR_AUX, dashed: true, radius: 0.025 },
          { from: O, to: P, color: COLOR_ANGLE, radius: 0.03 },
          { from: V.T, to: mp, color: COLOR_AUX, dashed: true, radius: 0.018 },
        ],
        triangles: [{ vertices: [V.T, O, P], color: COLOR_PLANE, opacity: 0.25 }],
        quads: [],
        rightAngles: [{ vertex: O, dirA: sub(V.T, O), dirB: sub(P, O), size: 0.35 }],
        angleArcs: [],
        focusTarget: midpoint(V.T, P),
      };
    }

    if (mode === 'jarak-titik-garis') {
      const P = lerpVec(V.A, O, t);
      const foot = closestPointOnInfiniteLine(P, V.T, V.C);
      const val = dist(P, foot);
      return {
        title: 'Jarak Titik P (pada AO) ke Rusuk Tegak TC',
        subtitle: `Geser t dari 0 (titik A) menuju 1 (titik O pusat alas)`,
        formulaLatex: `d(P, TC) = ${formatNum(val)}\\text{ cm}`,
        resultValueText: `${formatNum(val)} cm`,
        exactRadicalText: `${formatNum(val)} cm`,
        auxTriangleName: 'Segitiga Bidang Diagonal TAC',
        auxExplanation: `Titik A, O, C, dan T terletak sebidang pada segitiga sama kaki TAC. Proyeksi tegak lurus dari P ke TC jatuh di titik H pada TC.`,
        points: [
          ...basePoints,
          { id: 'O', label: 'O', position: O, role: 'aux', description: 'Pusat alas' },
          { id: 'P', label: 'P', position: P, role: 'movable', description: 'Titik uji sepanjang AO' },
          { id: 'H_foot', label: 'H', position: foot, role: 'foot', description: 'Proyeksi tegak lurus pada TC' },
        ],
        segments: [
          { from: P, to: foot, color: COLOR_PRIMARY, radius: 0.045 },
          { from: V.A, to: V.C, color: COLOR_AUX, dashed: true, radius: 0.02 },
          { from: V.T, to: O, color: COLOR_AUX, dashed: true, radius: 0.02 },
        ],
        triangles: [{ vertices: [V.T, V.A, V.C], color: COLOR_PLANE, opacity: 0.22 }],
        quads: [],
        rightAngles: [{ vertex: foot, dirA: sub(P, foot), dirB: sub(V.C, foot), size: 0.35 }],
        angleArcs: [],
        focusTarget: midpoint(P, foot),
      };
    }

    if (mode === 'jarak-titik-bidang') {
      const P = lerpVec(V.A, O, t);
      const foot = projectPointOnPlane(P, V.T, V.B, V.C);
      const val = dist(P, foot);
      const M = midpoint(V.B, V.C);
      const N = midpoint(V.A, V.D);

      return {
        title: 'Jarak Titik P (pada AO) ke Bidang Sisi TBC',
        subtitle: `Proyeksi dari titik alas ke bidang miring TBC melalui bidang simetri TMN`,
        formulaLatex: `d(O, TBC) = \\frac{OM \\cdot TO}{TM} \\implies d(P, TBC) = ${formatNum(val)}\\text{ cm}`,
        resultValueText: `${formatNum(val)} cm`,
        exactRadicalText: `${formatNum(val)} cm`,
        auxTriangleName: 'Segitiga Simetri TMN',
        auxExplanation: `Bidang TMN membagi limas secara simetris dan tegak lurus rusuk BC. Jarak titik O (atau A) ke bidang TBC sama dengan tinggi pada segitiga TMN.`,
        points: [
          ...basePoints,
          { id: 'O', label: 'O', position: O, role: 'aux', description: 'Pusat alas' },
          { id: 'M', label: 'M', position: M, role: 'aux', description: 'Titik tengah BC' },
          { id: 'P', label: 'P', position: P, role: 'movable', description: 'Titik uji' },
          { id: 'Q', label: 'Q', position: foot, role: 'foot', description: 'Proyeksi pada TBC' },
        ],
        segments: [
          { from: P, to: foot, color: COLOR_PRIMARY, radius: 0.05 },
          { from: V.T, to: M, color: COLOR_ANGLE, radius: 0.03 },
          { from: N, to: M, color: COLOR_AUX, dashed: true, radius: 0.02 },
          { from: V.T, to: O, color: COLOR_AUX, dashed: true, radius: 0.02 },
        ],
        triangles: [
          { vertices: [V.T, V.B, V.C], color: COLOR_ANGLE, opacity: 0.26 },
          { vertices: [V.T, N, M], color: COLOR_PLANE, opacity: 0.22 },
        ],
        quads: [],
        rightAngles: [{ vertex: foot, dirA: sub(P, foot), dirB: sub(V.T, foot), size: 0.35 }],
        angleArcs: [],
        focusTarget: foot,
      };
    }

    if (mode === 'jarak-garis-garis') {
      const { c1, c2, distance } = closestPointsBetweenLines(V.T, V.A, V.B, V.C);
      const P_uji = lerpVec(V.T, V.A, t);
      const P_on_BC = closestPointOnInfiniteLine(P_uji, V.B, V.C);

      return {
        title: 'Jarak Rusuk Tegak TA dan Rusuk Alas BC',
        subtitle: `TA dan BC bersilangan; segmen biru menunjukkan jarak terpendek tegak lurus`,
        formulaLatex: `d(TA, BC) = ${formatNum(distance)}\\text{ cm}`,
        resultValueText: `${formatNum(distance)} cm`,
        exactRadicalText: `${formatNum(distance)} cm (jarak uji t: ${formatNum(dist(P_uji, P_on_BC))} cm)`,
        auxTriangleName: 'Proyeksi Segitiga Tegak Lurus',
        auxExplanation: `Karena TA dan BC bersilangan, segmen P₁P₂ tegak lurus terhadap kedua garis sekaligus dan merupakan lintasan terpendek di ruang.`,
        points: [
          ...basePoints,
          { id: 'P1', label: 'P₁', position: c1, role: 'foot', description: 'Titik terdekat pada TA' },
          { id: 'P2', label: 'P₂', position: c2, role: 'foot', description: 'Titik terdekat pada BC' },
        ],
        segments: [
          { from: c1, to: c2, color: COLOR_PRIMARY, radius: 0.05 },
          { from: V.T, to: V.A, color: COLOR_ANGLE, radius: 0.035 },
          { from: V.B, to: V.C, color: COLOR_ANGLE, radius: 0.035 },
          { from: P_uji, to: P_on_BC, color: COLOR_AUX, dashed: true, radius: 0.02 },
        ],
        triangles: [],
        quads: [],
        rightAngles: [{ vertex: c1, dirA: sub(V.T, c1), dirB: sub(c2, c1), size: 0.32 }],
        angleArcs: [],
        focusTarget: midpoint(c1, c2),
      };
    }

    if (mode === 'sudut-garis-garis') {
      const shift = sub(V.A, V.B);
      const bShift = add(V.B, scale(shift, t));
      const cShift = add(V.C, scale(shift, t));
      const deg = angleDegBetweenDirs(sub(V.T, V.A), sub(V.D, V.A));
      return {
        title: 'Sudut Antara Garis TA dan BC',
        subtitle: `Geser BC sejajar ke AD (t = ${formatNum(t, 2)}) sehingga berpotongan di A`,
        formulaLatex: `\\cos\\theta = \\frac{AD/2}{TA} \\Rightarrow \\theta = ${formatNum(deg, 1)}^\\circ`,
        resultValueText: `${formatNum(deg, 1)}°`,
        exactRadicalText: `${formatNum(deg, 1)}° (pada ΔTAD sama kaki)`,
        auxTriangleName: 'Segitiga TAD',
        auxExplanation: `Garis BC sejajar AD. Oleh karena itu sudut antara TA dan BC sama dengan sudut ∠TAD pada sisi tegak TAD.`,
        points: basePoints,
        segments: [
          { from: V.T, to: V.A, color: COLOR_PRIMARY, radius: 0.045 },
          { from: V.B, to: V.C, color: COLOR_ANGLE, radius: 0.04 },
          { from: bShift, to: cShift, color: 0x10b981, radius: 0.04 },
        ],
        triangles: t > 0.7 ? [{ vertices: [V.T, V.A, V.D], color: COLOR_PLANE, opacity: 0.24 }] : [],
        quads: [],
        rightAngles: [],
        angleArcs: [
          {
            vertex: V.A,
            dirA: sub(V.D, V.A),
            dirB: sub(V.T, V.A),
            radius: a * 0.28,
            color: COLOR_ANGLE,
            label: `${formatNum(deg, 1)}°`,
          },
        ],
        focusTarget: V.A,
      };
    }

    if (mode === 'sudut-garis-bidang') {
      const P = lerpVec(V.A, V.T, t);
      const Pproj = lerpVec(V.A, O, t);
      const deg = angleDegBetweenDirs(sub(V.T, V.A), sub(O, V.A));
      return {
        title: 'Sudut Rusuk TA terhadap Alas ABCD',
        subtitle: `Proyeksi TA pada bidang alas adalah AO`,
        formulaLatex: `\\tan\\theta = \\frac{TO}{AO} = \\frac{${formatNum(h, 1)}}{${formatNum(dist(V.A, O), 2)}} \\Rightarrow \\theta = ${formatNum(deg, 1)}^\\circ`,
        resultValueText: `${formatNum(deg, 1)}°`,
        exactRadicalText: `${formatNum(deg, 2)}°`,
        auxTriangleName: 'Segitiga Siku-siku TOA (siku-siku di O)',
        auxExplanation: `Karena TO ⊥ ABCD, proyeksi titik T di alas adalah O. Maka sudut antara rusuk miring TA dan alas ABCD adalah ∠TAO.`,
        points: [
          ...basePoints,
          { id: 'O', label: 'O', position: O, role: 'foot', description: 'Proyeksi T pada alas' },
        ],
        segments: [
          { from: V.T, to: V.A, color: COLOR_PRIMARY, radius: 0.045 },
          { from: V.A, to: O, color: COLOR_ANGLE, radius: 0.04 },
          { from: V.T, to: O, color: COLOR_AUX, dashed: true, radius: 0.025 },
          { from: P, to: Pproj, color: COLOR_AUX, dashed: true, radius: 0.02 },
        ],
        triangles: [{ vertices: [V.T, O, V.A], color: COLOR_PLANE, opacity: 0.26 }],
        quads: [{ vertices: [V.A, V.B, V.C, V.D], color: 0x64748b, opacity: 0.18 }],
        rightAngles: [{ vertex: O, dirA: sub(V.T, O), dirB: sub(V.A, O), size: 0.35 }],
        angleArcs: [
          {
            vertex: V.A,
            dirA: sub(O, V.A),
            dirB: sub(V.T, V.A),
            radius: a * 0.3,
            color: COLOR_ANGLE,
            label: `${formatNum(deg, 1)}°`,
          },
        ],
        focusTarget: midpoint(V.A, O),
      };
    }

    // sudut-bidang-bidang: TAB vs ABCD
    const M = midpoint(V.A, V.B);
    const deg = angleDegBetweenDirs(sub(O, M), sub(V.T, M));
    return {
      title: 'Sudut Bidang Sisi TAB terhadap Alas ABCD',
      subtitle: `Garis potongnya AB; M adalah titik tengah AB sehingga OM ⊥ AB dan TM ⊥ AB`,
      formulaLatex: `\\tan\\theta = \\frac{TO}{OM} = \\frac{${formatNum(h, 1)}}{${formatNum(a / 2, 2)}} \\Rightarrow \\theta = ${formatNum(deg, 1)}^\\circ`,
      resultValueText: `${formatNum(deg, 1)}°`,
      exactRadicalText: `${formatNum(deg, 2)}°`,
      auxTriangleName: 'Segitiga Siku-siku TOM (siku-siku di O)',
      auxExplanation: `Bidang TAB dan alas ABCD berpotongan di garis AB. Karena ΔTAB sama kaki dan O pusat persegi, garis TM dan OM sama-sama tegak lurus AB di titik M.`,
      points: [
        ...basePoints,
        { id: 'O', label: 'O', position: O, role: 'foot', description: 'Pusat alas' },
        { id: 'M', label: 'M', position: M, role: 'aux', description: 'Titik tengah AB' },
      ],
      segments: [
        { from: V.A, to: V.B, color: 0x10b981, radius: 0.045 },
        { from: V.T, to: M, color: COLOR_PRIMARY, radius: 0.04 },
        { from: O, to: M, color: COLOR_ANGLE, radius: 0.04 },
        { from: V.T, to: O, color: COLOR_AUX, dashed: true, radius: 0.025 },
      ],
      triangles: [
        { vertices: [V.T, V.A, V.B], color: COLOR_PLANE, opacity: 0.25 },
        { vertices: [V.T, O, M], color: COLOR_ANGLE, opacity: 0.28 },
      ],
      quads: [{ vertices: [V.A, V.B, V.C, V.D], color: 0x64748b, opacity: 0.16 }],
      rightAngles: [
        { vertex: O, dirA: sub(V.T, O), dirB: sub(M, O), size: 0.35 },
        { vertex: M, dirA: sub(O, M), dirB: sub(V.B, M), size: 0.3 },
      ],
      angleArcs: [
        {
          vertex: M,
          dirA: sub(O, M),
          dirB: sub(V.T, M),
          radius: a * (0.24 + 0.12 * t),
          color: COLOR_ANGLE,
          label: `${formatNum(deg, 1)}°`,
        },
      ],
      focusTarget: M,
    };
  }

  // =========================================================================
  // PRISMA SEGITIGA BERATURAN ABC.DEF
  // =========================================================================
  const a = d.a;
  const h = d.t;

  if (mode === 'jarak-titik-titik') {
    const P = lerpVec(V.E, V.F, t);
    const val = dist(V.A, P);
    const pProj = lerpVec(V.B, V.C, t);
    return {
      title: 'Jarak Titik A ke Titik P (pada EF)',
      subtitle: `Geser P di sepanjang rusuk atas EF (t = ${formatNum(t, 2)})`,
      formulaLatex: `AP = \\sqrt{AP'^2 + P'P^2} = ${formatNum(val)}\\text{ cm}`,
      resultValueText: `${formatNum(val)} cm`,
      exactRadicalText: `${formatNum(val)} cm`,
      auxTriangleName: "Segitiga Siku-siku AP'P (siku-siku di P')",
      auxExplanation: `Proyeksi titik P pada bidang alas adalah titik P' pada rusuk BC. Karena P'P sejajar rusuk tegak (tinggi = ${formatNum(h, 1)} cm), ΔAP'P siku-siku di P'.`,
      points: [
        ...basePoints,
        { id: 'P', label: 'P', position: P, role: 'movable', description: 'Titik gerak pada EF' },
        { id: 'Pp', label: "P'", position: pProj, role: 'foot', description: 'Proyeksi pada BC' },
      ],
      segments: [
        { from: V.A, to: P, color: COLOR_PRIMARY, radius: 0.045 },
        { from: P, to: pProj, color: COLOR_AUX, dashed: true, radius: 0.025 },
        { from: V.A, to: pProj, color: COLOR_ANGLE, radius: 0.03 },
      ],
      triangles: [{ vertices: [V.A, pProj, P], color: COLOR_PLANE, opacity: 0.25 }],
      quads: [],
      rightAngles: [{ vertex: pProj, dirA: sub(P, pProj), dirB: sub(V.A, pProj), size: 0.35 }],
      angleArcs: [],
      focusTarget: midpoint(V.A, P),
    };
  }

  if (mode === 'jarak-titik-garis') {
    const P = lerpVec(V.A, V.D, t);
    const foot = closestPointOnInfiniteLine(P, V.B, V.C);
    const val = dist(P, foot);
    return {
      title: 'Jarak Titik P (pada AD) ke Garis BC',
      subtitle: `Default t=1 di titik D; proyeksi di alas jatuh di titik tengah BC`,
      formulaLatex: `d(P, BC) = \\sqrt{PA^2 + AM^2} = ${formatNum(val)}\\text{ cm}`,
      resultValueText: `${formatNum(val)} cm`,
      exactRadicalText: `${formatNum(val)} cm`,
      auxTriangleName: 'Segitiga Siku-siku PAM',
      auxExplanation: `Karena alas ABC segitiga sama sisi, garis tinggi alas AM tegak lurus BC dengan panjang (a/2)√3. Gunakan Pythagoras pada ΔPAM untuk memperoleh PM.`,
      points: [
        ...basePoints,
        { id: 'P', label: 'P', position: P, role: 'movable', description: 'Titik uji pada AD' },
        { id: 'M', label: 'M', position: foot, role: 'foot', description: 'Titik tengah BC' },
      ],
      segments: [
        { from: P, to: foot, color: COLOR_PRIMARY, radius: 0.045 },
        { from: V.A, to: foot, color: COLOR_AUX, dashed: true, radius: 0.025 },
        { from: V.B, to: V.C, color: COLOR_ANGLE, radius: 0.035 },
      ],
      triangles: [{ vertices: [P, V.A, foot], color: COLOR_PLANE, opacity: 0.25 }],
      quads: [],
      rightAngles: [
        { vertex: foot, dirA: sub(P, foot), dirB: sub(V.B, foot), size: 0.35 },
        { vertex: V.A, dirA: sub(P, V.A), dirB: sub(foot, V.A), size: 0.32 },
      ],
      angleArcs: [],
      focusTarget: midpoint(P, foot),
    };
  }

  if (mode === 'jarak-titik-bidang') {
    const P = lerpVec(V.D, V.E, t);
    const foot = projectPointOnPlane(P, V.B, V.C, V.F);
    const val = dist(P, foot);
    return {
      title: 'Jarak Titik P (pada DE) ke Bidang BCEF',
      subtitle: `Geser t dari 0 (D) ke 1 (E); jarak maksimum saat t=0 sama dengan tinggi segitiga alas`,
      formulaLatex: `d(D, BCEF) = \\frac{1}{2} a\\sqrt{3} \\implies d(P, BCEF) = ${formatNum(val)}\\text{ cm}`,
      resultValueText: `${formatNum(val)} cm`,
      exactRadicalText: t < 0.02 ? `(${formatNum(a, 1)}/2)√3 ≈ ${formatNum(val)} cm` : `${formatNum(val)} cm`,
      auxTriangleName: 'Bidang Atas DEF (⊥ BCEF)',
      auxExplanation: `Bidang alas dan atas prisma tegak lurus bidang sisi tegak BCEF. Proyeksi titik D pada bidang BCEF adalah titik tengah rusuk EF.`,
      points: [
        ...basePoints,
        { id: 'P', label: 'P', position: P, role: 'movable', description: 'Titik pada DE' },
        { id: 'Q', label: 'Q', position: foot, role: 'foot', description: 'Proyeksi tegak lurus pada BCEF' },
      ],
      segments: [
        { from: P, to: foot, color: COLOR_PRIMARY, radius: 0.05 },
        { from: V.E, to: V.F, color: COLOR_ANGLE, radius: 0.03 },
      ],
      triangles: [],
      quads: [{ vertices: [V.B, V.C, V.F, V.E], color: COLOR_ANGLE, opacity: 0.26 }],
      rightAngles: [{ vertex: foot, dirA: sub(P, foot), dirB: sub(V.F, foot), size: 0.35 }],
      angleArcs: [],
      focusTarget: foot,
    };
  }

  if (mode === 'jarak-garis-garis') {
    const { c1, c2, distance } = closestPointsBetweenLines(V.A, V.D, V.B, V.C);
    const Puji = lerpVec(V.A, V.D, t);
    const Pbc = closestPointOnInfiniteLine(Puji, V.B, V.C);
    return {
      title: 'Jarak Rusuk AD dan Rusuk Alas BC',
      subtitle: `AD tegak lurus alas ABC sehingga jaraknya sama dengan tinggi segitiga alas AM`,
      formulaLatex: `d(AD, BC) = \\frac{1}{2} a\\sqrt{3} = ${formatNum(distance)}\\text{ cm}`,
      resultValueText: `${formatNum(distance)} cm`,
      exactRadicalText: `(${formatNum(a, 1)}/2)√3 ≈ ${formatNum(distance)} cm`,
      auxTriangleName: 'Segitiga Alas ABC',
      auxExplanation: `Garis AD tegak lurus bidang alas ABC tempat BC berada. Maka jarak AD dan BC sama dengan jarak titik A ke garis BC.`,
      points: [
        ...basePoints,
        { id: 'P1', label: 'A', position: c1, role: 'foot', description: 'Titik terdekat di AD' },
        { id: 'M', label: 'M', position: c2, role: 'foot', description: 'Titik tengah BC' },
      ],
      segments: [
        { from: c1, to: c2, color: COLOR_PRIMARY, radius: 0.05 },
        { from: V.A, to: V.D, color: COLOR_ANGLE, radius: 0.035 },
        { from: V.B, to: V.C, color: COLOR_ANGLE, radius: 0.035 },
        ...(t > 0.03 ? [{ from: Puji, to: Pbc, color: COLOR_AUX, dashed: true, radius: 0.02 }] : []),
      ],
      triangles: [{ vertices: [V.A, V.B, V.C], color: COLOR_PLANE, opacity: 0.2 }],
      quads: [],
      rightAngles: [{ vertex: c2, dirA: sub(c1, c2), dirB: sub(V.B, c2), size: 0.32 }],
      angleArcs: [],
      focusTarget: midpoint(c1, c2),
    };
  }

  if (mode === 'sudut-garis-garis') {
    const shift = sub(V.E, V.B);
    const startShift = add(V.B, scale(shift, t));
    const endShift = add(V.C, scale(shift, t));
    const deg = angleDegBetweenDirs(sub(V.E, V.A), sub(V.F, V.E));
    return {
      title: 'Sudut Antara Garis AE dan BC',
      subtitle: `Geser BC sejajar ke EF (t = ${formatNum(t, 2)}) hingga berpotongan di E`,
      formulaLatex: `\\theta = \\angle AEF = ${formatNum(deg, 1)}^\\circ`,
      resultValueText: `${formatNum(deg, 1)}°`,
      exactRadicalText: `${formatNum(deg, 2)}° (pada ΔAEF)`,
      auxTriangleName: 'Segitiga AEF',
      auxExplanation: `Karena BC ∥ EF, sudut antara AE dan BC sama dengan ∠AEF yang dapat dihitung menggunakan Aturan Cosinus pada ΔAEF.`,
      points: basePoints,
      segments: [
        { from: V.A, to: V.E, color: COLOR_PRIMARY, radius: 0.045 },
        { from: V.B, to: V.C, color: COLOR_ANGLE, radius: 0.04 },
        { from: startShift, to: endShift, color: 0x10b981, radius: 0.04 },
        { from: V.A, to: V.F, color: COLOR_AUX, dashed: true, radius: 0.02 },
      ],
      triangles: t > 0.7 ? [{ vertices: [V.A, V.E, V.F], color: COLOR_PLANE, opacity: 0.24 }] : [],
      quads: [],
      rightAngles: [],
      angleArcs: [
        {
          vertex: V.E,
          dirA: sub(V.A, V.E),
          dirB: sub(V.F, V.E),
          radius: a * 0.28,
          color: COLOR_ANGLE,
          label: `${formatNum(deg, 1)}°`,
        },
      ],
      focusTarget: V.E,
    };
  }

  if (mode === 'sudut-garis-bidang') {
    const P = lerpVec(V.A, V.F, t);
    const Pproj = lerpVec(V.A, V.C, t);
    const deg = angleDegBetweenDirs(sub(V.F, V.A), sub(V.C, V.A));
    return {
      title: 'Sudut Garis AF terhadap Alas ABC',
      subtitle: `Proyeksi AF pada bidang alas ABC adalah rusuk AC`,
      formulaLatex: `\\tan\\theta = \\frac{CF}{AC} = \\frac{${formatNum(h, 1)}}{${formatNum(a, 1)}} \\Rightarrow \\theta = ${formatNum(deg, 1)}^\\circ`,
      resultValueText: `${formatNum(deg, 1)}°`,
      exactRadicalText: `${formatNum(deg, 2)}°`,
      auxTriangleName: 'Segitiga Siku-siku ACF (siku-siku di C)',
      auxExplanation: `Rusuk tegak CF ⊥ alas ABC, sehingga proyeksi titik F ke alas adalah C. Sudut antara garis AF dan alas ABC adalah ∠FAC.`,
      points: basePoints,
      segments: [
        { from: V.A, to: V.F, color: COLOR_PRIMARY, radius: 0.045 },
        { from: V.A, to: V.C, color: COLOR_ANGLE, radius: 0.04 },
        { from: P, to: Pproj, color: COLOR_AUX, dashed: true, radius: 0.025 },
      ],
      triangles: [{ vertices: [V.A, V.C, V.F], color: COLOR_PLANE, opacity: 0.25 }],
      quads: [],
      rightAngles: [{ vertex: V.C, dirA: sub(V.F, V.C), dirB: sub(V.A, V.C), size: 0.35 }],
      angleArcs: [
        {
          vertex: V.A,
          dirA: sub(V.C, V.A),
          dirB: sub(V.F, V.A),
          radius: a * 0.3,
          color: COLOR_ANGLE,
          label: `${formatNum(deg, 1)}°`,
        },
      ],
      focusTarget: midpoint(V.A, V.C),
    };
  }

  // sudut-bidang-bidang: Bidang ABF vs Alas ABC
  const M = midpoint(V.A, V.B);
  const cmLen = dist(V.C, M);
  const deg = angleDegBetweenDirs(sub(V.C, M), sub(V.F, M));
  return {
    title: 'Sudut Bidang ABF terhadap Alas ABC',
    subtitle: `Garis potongnya AB; M titik tengah AB sehingga CM ⊥ AB dan FM ⊥ AB`,
    formulaLatex: `\\tan\\theta = \\frac{CF}{CM} = \\frac{${formatNum(h, 1)}}{${formatNum(cmLen, 2)}} \\Rightarrow \\theta = ${formatNum(deg, 1)}^\\circ`,
    resultValueText: `${formatNum(deg, 1)}°`,
    exactRadicalText: `${formatNum(deg, 2)}°`,
    auxTriangleName: 'Segitiga Siku-siku MCF (siku-siku di C)',
    auxExplanation: `Dengan Teorema Tiga Garis Tegak Lurus, CM ⊥ AB dan CF ⊥ alas mengakibatkan FM ⊥ AB. Jadi sudut tumpuan dua bidang adalah ∠FMC.`,
    points: [
      ...basePoints,
      { id: 'M', label: 'M', position: M, role: 'aux', description: 'Titik tengah AB' },
    ],
    segments: [
      { from: V.A, to: V.B, color: 0x10b981, radius: 0.045 },
      { from: V.F, to: M, color: COLOR_PRIMARY, radius: 0.04 },
      { from: V.C, to: M, color: COLOR_ANGLE, radius: 0.04 },
      { from: V.C, to: V.F, color: COLOR_AUX, dashed: true, radius: 0.025 },
    ],
    triangles: [
      { vertices: [V.A, V.B, V.F], color: COLOR_PLANE, opacity: 0.25 },
      { vertices: [M, V.C, V.F], color: COLOR_ANGLE, opacity: 0.28 },
    ],
    quads: [],
    rightAngles: [
      { vertex: V.C, dirA: sub(V.F, V.C), dirB: sub(M, V.C), size: 0.35 },
      { vertex: M, dirA: sub(V.C, M), dirB: sub(V.B, M), size: 0.3 },
    ],
    angleArcs: [
      {
        vertex: M,
        dirA: sub(V.C, M),
        dirB: sub(V.F, M),
        radius: a * (0.24 + 0.12 * t),
        color: COLOR_ANGLE,
        label: `${formatNum(deg, 1)}°`,
      },
    ],
    focusTarget: M,
  };
}

export function vecToThree(p: Vec3Tuple): THREE.Vector3 {
  return toThree(p);
}

export function threeToVec(p: THREE.Vector3): Vec3Tuple {
  return fromThree(p);
}
