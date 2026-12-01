import { HotsCaseStudy, QuizQuestion, SimulationConfig } from '../types/geometry';

export interface ConceptNode {
  id: string;
  title: string;
  parent?: string;
  summary: string;
  keyFormulaLatex?: string;
  simPreset?: Partial<SimulationConfig>;
}

export interface WorkedExample {
  id: string;
  category: 'Kedudukan' | 'Jarak' | 'Sudut';
  title: string;
  problem: string;
  steps: string[];
  finalAnswerLatex: string;
  simPreset: Partial<SimulationConfig>;
}

export const COVER_INFO = {
  mataPelajaran: 'Matematika (Umum / Wajib)',
  materi: 'Dimensi Tiga: Jarak dan Sudut dalam Ruang',
  kelas: 'XII (Dua Belas)',
  jenjang: 'SMA / MA',
  kurikulum: 'Kurikulum Merdeka & K-13 Terintegrasi',
  estimasiWaktu: '3 × 45 Menit (Eksplorasi Interaktif & Evaluasi)',
};

export const LEARNING_OBJECTIVES: string[] = [
  'Mendeskripsikan kedudukan titik, garis, dan bidang dalam bangun ruang (kubus, balok, limas, dan prisma).',
  'Menentukan jarak antarunsur dalam ruang (titik ke titik, titik ke garis, titik ke bidang, serta dua garis bersilangan) menggunakan proyeksi ortogonal dan Teorema Pythagoras.',
  'Menentukan besar sudut antara dua garis bersilangan, sudut antara garis dan bidang, serta sudut antara dua bidang (sudut dihedral) melalui manipulasi model 3D.',
  'Menyelesaikan masalah kontekstual dan soal bertipe HOTS yang berkaitan dengan jarak dan sudut pada struktur bangun ruang.',
];

export const CONCEPT_MAP_NODES: ConceptNode[] = [
  {
    id: 'root',
    title: 'Dimensi Tiga (Geometri Ruang)',
    summary:
      'Studi tentang relasi posisi, ukuran jarak terpendek, dan besar sudut antarunsur pembentuk bangun ruang berdimensi tiga.',
  },
  {
    id: 'kedudukan',
    title: '1. Kedudukan Unsur Ruang',
    parent: 'root',
    summary:
      'Menentukan apakah titik terletak pada garis/bidang, serta apakah dua garis sejajar, berpotongan, atau bersilangan.',
    keyFormulaLatex: 'g \\parallel h,\\; g \\cap h = \\{P\\},\\; \\text{atau bersilangan}',
    simPreset: { solid: 'kubus', mode: 'jarak-garis-garis', paramT: 0 },
  },
  {
    id: 'jarak',
    title: '2. Jarak dalam Ruang',
    parent: 'root',
    summary:
      'Panjang ruas garis terpendek yang ditarik tegak lurus (proyeksi ortogonal) dari satu unsur ke unsur lainnya.',
    keyFormulaLatex: 'd(P, \\alpha) = |\\vec{PP\'}|, \\quad PP\' \\perp \\alpha',
    simPreset: { solid: 'kubus', mode: 'jarak-titik-bidang', paramT: 0 },
  },
  {
    id: 'sudut',
    title: '3. Sudut dalam Ruang',
    parent: 'root',
    summary:
      'Besar sudut lancip/tumpul yang dibentuk oleh dua garis sebidang, garis dengan proyeksinya pada bidang, atau dua garis tumpuan bidang.',
    keyFormulaLatex: '\\cos\\theta = \\frac{b^2 + c^2 - a^2}{2bc}',
    simPreset: { solid: 'kubus', mode: 'sudut-garis-bidang', paramT: 0.7 },
  },
  {
    id: 'jarak-detail',
    title: 'Strategi Segitiga Siku-siku & Luas',
    parent: 'jarak',
    summary:
      'Bentuk segitiga pembantu pada irisan ruang, lalu selesaikan dengan Pythagoras atau kesamaan luas segitiga (alas × tinggi).',
    keyFormulaLatex: 't = \\frac{a \\cdot b}{c}',
    simPreset: { solid: 'kubus', mode: 'jarak-titik-garis', paramT: 1 },
  },
  {
    id: 'sudut-detail',
    title: 'Proyeksi & Pergeseran Sejajar',
    parent: 'sudut',
    summary:
      'Garis bersilangan digeser sejajar hingga berpotongan; bidang dengan bidang diwakili garis tegak lurus pada garis persekutuan.',
    keyFormulaLatex: '\\tan\\theta = \\frac{\\text{depan}}{\\text{samping}}',
    simPreset: { solid: 'kubus', mode: 'sudut-bidang-bidang', paramT: 0.5 },
  },
];

export const WORKED_EXAMPLES: WorkedExample[] = [
  {
    id: 'ex-1',
    category: 'Jarak',
    title: 'Jarak Titik ke Titik (Diagonal Ruang Kubus)',
    problem:
      'Diketahui kubus ABCD.EFGH dengan panjang rusuk 6 cm. Tentukan jarak dari titik sudut A ke titik sudut G.',
    steps: [
      'Perhatikan segitiga siku-siku ACG (siku-siku di C karena CG tegak lurus bidang alas ABCD).',
      'Hitung panjang diagonal sisi AC pada persegi ABCD: AC = √(AB² + BC²) = √(6² + 6²) = 6√2 cm.',
      'Gunakan Teorema Pythagoras pada ΔACG: AG = √(AC² + CG²) = √((6√2)² + 6²) = √(72 + 36) = √108 = 6√3 cm.',
    ],
    finalAnswerLatex: 'AG = 6\\sqrt{3}\\text{ cm} \\approx 10{,}39\\text{ cm}',
    simPreset: {
      solid: 'kubus',
      mode: 'jarak-titik-titik',
      dimensions: { a: 6, p: 8, l: 5, t: 6 },
      paramT: 1,
    },
  },
  {
    id: 'ex-2',
    category: 'Jarak',
    title: 'Jarak Titik ke Garis pada Kubus',
    problem:
      'Pada kubus ABCD.EFGH dengan rusuk 6 cm, tentukan jarak titik E ke garis diagonal alas BD.',
    steps: [
      'Hubungkan titik E ke B dan D sehingga terbentuk segitiga sama sisi ΔEBD (karena EB = BD = DE = 6√2 cm).',
      'Proyeksi titik E ke garis BD adalah titik tengah BD, sebut O′. Ruas EO′ tegak lurus BD.',
      'Pada ΔEAO′ (siku-siku di A) atau ΔEBO′: AO′ = ½ AC = 3√2 cm dan EA = 6 cm.',
      'Maka EO′ = √(EA² + AO′²) = √(6² + (3√2)²) = √(36 + 18) = √54 = 3√6 cm.',
    ],
    finalAnswerLatex: 'd(E, BD) = 3\\sqrt{6}\\text{ cm} \\approx 7{,}35\\text{ cm}',
    simPreset: {
      solid: 'kubus',
      mode: 'jarak-titik-garis',
      dimensions: { a: 6, p: 8, l: 5, t: 6 },
      paramT: 1,
    },
  },
  {
    id: 'ex-3',
    category: 'Jarak',
    title: 'Jarak Titik ke Bidang BDG',
    problem:
      'Kubus ABCD.EFGH memiliki panjang rusuk 6 cm. Tentukan jarak titik C ke bidang BDG.',
    steps: [
      'Diagonal ruang CE menembus bidang BDG secara tegak lurus di titik T.',
      'Tinjau bidang diagonal ACGE dan titik O (perpotongan AC dan BD). Jarak C ke bidang BDG sama dengan jarak C ke garis OG pada ΔOCG.',
      'Diketahui OC = 3√2 cm, CG = 6 cm, sehingga OG = √((3√2)² + 6²) = 3√6 cm.',
      'Dengan kesamaan luas ΔOCG: d(C, BDG) = (OC · CG) / OG = (3√2 · 6) / (3√6) = 6/√3 = 2√3 cm (= ⅓ CE).',
    ],
    finalAnswerLatex: 'd(C, BDG) = 2\\sqrt{3}\\text{ cm} \\approx 3{,}46\\text{ cm}',
    simPreset: {
      solid: 'kubus',
      mode: 'jarak-titik-bidang',
      dimensions: { a: 6, p: 8, l: 5, t: 6 },
      paramT: 0,
    },
  },
  {
    id: 'ex-4',
    category: 'Sudut',
    title: 'Sudut Antara Dua Garis Bersilangan',
    problem:
      'Pada kubus ABCD.EFGH, tentukan besar sudut yang dibentuk oleh garis AC dan garis BG.',
    steps: [
      'Garis AC dan BG tidak sejajar dan tidak berpotongan (bersilangan).',
      'Geser garis BG sejajar menuju rusuk belakang sehingga berimpit dengan diagonal AH (karena BG ∥ AH).',
      'Sekarang AC dan AH berpotongan di titik A. Hubungkan C ke H sehingga terbentuk ΔACH.',
      'Karena AC = AH = CH = a√2 (ketiganya diagonal sisi kubus), ΔACH adalah segitiga sama sisi, sehingga ∠CAH = 60°.',
    ],
    finalAnswerLatex: '\\angle(AC, BG) = \\angle CAH = 60^\\circ',
    simPreset: {
      solid: 'kubus',
      mode: 'sudut-garis-garis',
      dimensions: { a: 6, p: 8, l: 5, t: 6 },
      paramT: 1,
    },
  },
  {
    id: 'ex-5',
    category: 'Sudut',
    title: 'Sudut Antara Bidang dan Bidang (Dihedral)',
    problem:
      'Diketahui limas segiempat beraturan T.ABCD dengan panjang rusuk alas 6 cm dan tinggi limas TO = 3√3 cm. Hitung sudut antara bidang sisi tegak TAB dan bidang alas ABCD.',
    steps: [
      'Garis persekutuan (garis potong) antara bidang TAB dan alas ABCD adalah garis AB.',
      'Misalkan M adalah titik tengah AB. Karena ΔTAB sama kaki (TA = TB), maka TM ⊥ AB. Pada alas persegi, OM ⊥ AB.',
      'Dengan demikian, sudut antara bidang TAB dan ABCD diwakili oleh ∠TMO pada segitiga siku-siku TOM.',
      'Panjang OM = ½ BC = 3 cm dan TO = 3√3 cm. Maka tan(∠TMO) = TO / OM = (3√3)/3 = √3, sehingga sudutnya = 60°.',
    ],
    finalAnswerLatex: '\\angle(TAB, ABCD) = 60^\\circ',
    simPreset: {
      solid: 'limas',
      mode: 'sudut-bidang-bidang',
      dimensions: { a: 6, p: 8, l: 5, t: 5.2 },
      paramT: 0.5,
    },
  },
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    topic: 'Kedudukan',
    difficulty: 'Dasar',
    question:
      'Pada kubus ABCD.EFGH, manakah pasangan garis berikut yang kedudukannya saling bersilangan?',
    options: [
      'Garis AB dan garis EF',
      'Garis AC dan garis BF',
      'Garis AH dan garis BG',
      'Garis EG dan garis BD',
    ],
    correctIndex: 1,
    explanation:
      'Garis AC berada di bidang alas ABCD, sedangkan garis BF tegak pada bidang sisi depan/kanan dan tidak memotong AC maupun sejajar AC. Pasangan AB–EF sejajar, AH–BG sejajar, dan EG–BD sejajar.',
    simPreset: { solid: 'kubus', mode: 'jarak-garis-garis', paramT: 0 },
  },
  {
    id: 'q2',
    topic: 'Jarak',
    difficulty: 'Dasar',
    question:
      'Sebuah kubus ABCD.EFGH memiliki panjang rusuk 6 cm. Jarak dari titik A ke titik G adalah...',
    options: ['6√2 cm', '6√3 cm', '9 cm', '12 cm'],
    correctIndex: 1,
    explanation:
      'Ruas garis AG adalah diagonal ruang kubus. Pada kubus berusuk a, panjang diagonal ruang selalu a√3. Jadi AG = 6√3 cm.',
    explanationLatex: 'AG = \\sqrt{AC^2 + CG^2} = \\sqrt{(6\\sqrt{2})^2 + 6^2} = 6\\sqrt{3}\\text{ cm}',
    simPreset: { solid: 'kubus', mode: 'jarak-titik-titik', dimensions: { a: 6, p: 8, l: 5, t: 6 }, paramT: 1 },
  },
  {
    id: 'q3',
    topic: 'Jarak',
    difficulty: 'Menengah',
    question:
      'Diketahui kubus ABCD.EFGH dengan panjang rusuk 8 cm. Jarak titik E ke garis diagonal alas BD adalah...',
    options: ['4√2 cm', '4√3 cm', '4√6 cm', '8√2 cm'],
    correctIndex: 2,
    explanation:
      'Proyeksi E pada BD adalah titik tengah BD (sebut O). Panjang EA = 8 cm dan AO = ½ AC = 4√2 cm. Maka EO = √(8² + (4√2)²) = √(64 + 32) = √96 = 4√6 cm.',
    explanationLatex: 'EO = \\sqrt{8^2 + (4\\sqrt{2})^2} = \\sqrt{96} = 4\\sqrt{6}\\text{ cm}',
    simPreset: { solid: 'kubus', mode: 'jarak-titik-garis', dimensions: { a: 8, p: 8, l: 5, t: 8 }, paramT: 1 },
  },
  {
    id: 'q4',
    topic: 'Jarak',
    difficulty: 'Menengah',
    question:
      'Pada kubus ABCD.EFGH dengan panjang rusuk 12 cm, jarak titik C ke bidang BDG adalah...',
    options: ['4√2 cm', '4√3 cm', '6√2 cm', '8√3 cm'],
    correctIndex: 1,
    explanation:
      'Jarak titik C ke bidang BDG sama dengan ⅓ kali panjang diagonal ruang CE. Karena CE = 12√3 cm, maka jaraknya adalah ⅓ × 12√3 = 4√3 cm.',
    explanationLatex: 'd(C, BDG) = \\frac{1}{3} a\\sqrt{3} = \\frac{1}{3}(12)\\sqrt{3} = 4\\sqrt{3}\\text{ cm}',
    simPreset: { solid: 'kubus', mode: 'jarak-titik-bidang', dimensions: { a: 6, p: 8, l: 5, t: 6 }, paramT: 0 },
  },
  {
    id: 'q5',
    topic: 'Jarak',
    difficulty: 'Menengah',
    question:
      'Kubus ABCD.EFGH memiliki panjang rusuk 4 cm. Jarak antara garis AE dan garis BD yang saling bersilangan adalah...',
    options: ['2 cm', '2√2 cm', '2√3 cm', '4√2 cm'],
    correctIndex: 1,
    explanation:
      'Garis AE tegak lurus bidang alas ABCD tempat BD berada. Jarak AE ke BD sama dengan jarak titik A ke garis BD, yaitu ½ diagonal sisi AC = ½(4√2) = 2√2 cm.',
    explanationLatex: 'd(AE, BD) = AO = \\frac{1}{2}(4\\sqrt{2}) = 2\\sqrt{2}\\text{ cm}',
    simPreset: { solid: 'kubus', mode: 'jarak-garis-garis', dimensions: { a: 4, p: 8, l: 5, t: 4 }, paramT: 0 },
  },
  {
    id: 'q6',
    topic: 'Sudut',
    difficulty: 'Menengah',
    question:
      'Besar sudut antara garis AC dan garis BG pada kubus ABCD.EFGH adalah...',
    options: ['30°', '45°', '60°', '90°'],
    correctIndex: 2,
    explanation:
      'Geser BG sejajar menjadi AH sehingga berpotongan dengan AC di A. Ketiga sisi ΔACH merupakan diagonal sisi kubus yang sama panjang (segitiga sama sisi), sehingga sudutnya 60°.',
    simPreset: { solid: 'kubus', mode: 'sudut-garis-garis', paramT: 1 },
  },
  {
    id: 'q7',
    topic: 'Sudut',
    difficulty: 'Lanjut',
    question:
      'Diketahui balok ABCD.EFGH dengan panjang AB = 8 cm, lebar BC = 6 cm, dan tinggi CG = 10 cm. Besar sudut antara diagonal ruang AG dan bidang alas ABCD adalah...',
    options: ['30°', '45°', '60°', '75°'],
    correctIndex: 1,
    explanation:
      'Proyeksi AG pada bidang alas ABCD adalah AC. Panjang AC = √(8² + 6²) = 10 cm. Pada ΔACG siku-siku di C, tan(∠GAC) = CG / AC = 10 / 10 = 1, sehingga sudutnya = 45°.',
    explanationLatex: '\\tan\\theta = \\frac{CG}{AC} = \\frac{10}{\\sqrt{8^2+6^2}} = \\frac{10}{10} = 1 \\Rightarrow \\theta = 45^\\circ',
    simPreset: { solid: 'balok', mode: 'sudut-garis-bidang', dimensions: { a: 6, p: 8, l: 6, t: 10 }, paramT: 0.7 },
  },
  {
    id: 'q8',
    topic: 'Sudut',
    difficulty: 'Lanjut',
    question:
      'Limas segiempat beraturan T.ABCD memiliki rusuk alas 6 cm dan tinggi TO = 3√3 cm. Besar sudut antara bidang sisi tegak TAB dan bidang alas ABCD adalah...',
    options: ['30°', '45°', '60°', '75°'],
    correctIndex: 2,
    explanation:
      'Misalkan M titik tengah AB. Panjang OM = ½ × 6 = 3 cm. Pada segitiga siku-siku TOM, tan(∠TMO) = TO / OM = (3√3)/3 = √3, sehingga besar sudutnya adalah 60°.',
    explanationLatex: '\\tan\\theta = \\frac{TO}{OM} = \\frac{3\\sqrt{3}}{3} = \\sqrt{3} \\Rightarrow \\theta = 60^\\circ',
    simPreset: { solid: 'limas', mode: 'sudut-bidang-bidang', dimensions: { a: 6, p: 8, l: 5, t: 5.2 }, paramT: 0.5 },
  },
];

export const HOTS_CASE_STUDIES: HotsCaseStudy[] = [
  {
    id: 'hots-1',
    title: 'Studi Kasus 1: Desain Atap Kaca Limas Museum',
    contextTag: 'Arsitektur & Konstruksi Ruang',
    scenario:
      'Seorang arsitek merancang atrium museum berbentuk limas segiempat beraturan T.ABCD dengan lantai persegi berukuran sisi AB = 8 meter dan puncak T berada tepat 3 meter di atas pusat lantai O. Untuk memasang panel kaca miring dan sistem pencahayaan gantung, tim struktur perlu menganalisis ukuran rangka apotema serta posisi aman lampu sorot terhadap bidang atap.',
    imageUrl: '/src/assets/images/apersepsi_pyramid_architecture_1796134391427.jpg',
    imageAlt: 'Struktur atap kaca berbentuk limas beraturan pada atrium museum',
    simPreset: {
      solid: 'limas',
      mode: 'sudut-bidang-bidang',
      dimensions: { a: 8, p: 8, l: 5, t: 3 },
      paramT: 0.5,
    },
    steps: [
      {
        prompt:
          'Langkah 1: Hitung panjang rangka penyangga tengah sisi tegak (apotema TM, dengan M titik tengah AB) dalam meter.',
        hint: 'Gunakan segitiga siku-siku TOM dengan OM = ½ AB = 4 m dan TO = 3 m.',
        expectedNumeric: 5,
        tolerance: 0.1,
        unit: 'm',
        solutionLatex: 'TM = \\sqrt{TO^2 + OM^2} = \\sqrt{3^2 + 4^2} = 5\\text{ m}',
        solutionText: 'Menggunakan tripel Pythagoras (3, 4, 5), panjang apotema TM adalah 5 meter.',
      },
      {
        prompt:
          'Langkah 2: Sebuah sensor laser dipasang di pusat lantai O dan diarahkan tegak lurus ke permukaan kaca sisi TBC. Berapa meter jarak terpendek dari O ke bidang TBC?',
        hint: 'Gunakan kesamaan luas pada segitiga siku-siku TOM: d = (OM · TO) / TM.',
        expectedNumeric: 2.4,
        tolerance: 0.1,
        unit: 'm',
        solutionLatex: 'd(O, TBC) = \\frac{OM \\cdot TO}{TM} = \\frac{4 \\cdot 3}{5} = 2{,}4\\text{ m}',
        solutionText: 'Jarak terpendek dari pusat lantai O ke bidang miring TBC adalah 2,4 meter.',
      },
      {
        prompt:
          'Langkah 3: Tentukan besar sudut kemiringan bidang atap TAB terhadap bidang lantai ABCD (dalam derajat, 2 angka desimal).',
        hint: 'Gunakan tan θ = TO / OM = 3 / 4, lalu hitung arctan(0,75).',
        expectedNumeric: 36.87,
        tolerance: 0.3,
        unit: '°',
        solutionLatex: '\\theta = \\arctan\\left(\\frac{3}{4}\\right) \\approx 36{,}87^\\circ',
        solutionText: 'Sudut kemiringan bidang atap terhadap lantai adalah sekitar 36,87°.',
      },
    ],
  },
  {
    id: 'hots-2',
    title: 'Studi Kasus 2: Optimasi Penguat Rangka Ruang Kubik',
    contextTag: 'Teknik Sipil · Space-Frame',
    scenario:
      'Sebuah modul ruang pamer modular berbentuk kubus ABCD.EFGH memiliki panjang rusuk 6 meter. Untuk menahan beban angin lateral, insinyur memasang pelat penguat segitiga pada bidang BDG serta kabel penarik tegak lurus dari titik sudut C dan sudut E menuju bidang BDG.',
    imageUrl: '/src/assets/images/hots_space_frame_1796134392051.jpg',
    imageAlt: 'Struktur kanopi space-frame dengan rangka segitiga dan diagonal ruang',
    simPreset: {
      solid: 'kubus',
      mode: 'jarak-titik-bidang',
      dimensions: { a: 6, p: 8, l: 5, t: 6 },
      paramT: 0,
    },
    steps: [
      {
        prompt:
          'Langkah 1: Hitung panjang kabel penyangga dari sudut C yang dipasang tegak lurus menembus bidang BDG (dalam meter, 2 angka desimal; √3 ≈ 1,732).',
        hint: 'Jarak C ke bidang BDG pada kubus rusuk a adalah ⅓ a√3.',
        expectedNumeric: 3.46,
        tolerance: 0.08,
        unit: 'm',
        solutionLatex: 'd(C, BDG) = \\frac{1}{3} (6)\\sqrt{3} = 2\\sqrt{3} \\approx 3{,}46\\text{ m}',
        solutionText: 'Panjang kabel dari sudut C ke bidang BDG adalah 2√3 ≈ 3,46 meter.',
      },
      {
        prompt:
          'Langkah 2: Hitung panjang kabel penarik dari sudut berlawanan E tegak lurus ke bidang BDG (dalam meter, 2 angka desimal).',
        hint: 'Diagonal ruang CE terbagi dua oleh bidang BDG dengan perbandingan 1 : 2.',
        expectedNumeric: 6.93,
        tolerance: 0.1,
        unit: 'm',
        solutionLatex: 'd(E, BDG) = \\frac{2}{3} (6)\\sqrt{3} = 4\\sqrt{3} \\approx 6{,}93\\text{ m}',
        solutionText: 'Jarak E ke bidang BDG adalah dua kali jarak C ke bidang BDG, yaitu 4√3 ≈ 6,93 meter.',
      },
    ],
  },
  {
    id: 'hots-3',
    title: 'Studi Kasus 3: Jalur Batang Diagonal pada Struktur Balok',
    contextTag: 'Rekayasa Struktur · Balok',
    scenario:
      'Sebuah gudang logistik berbentuk balok ABCD.EFGH berukuran panjang AB = 8 meter, lebar BC = 6 meter, dan tinggi CG = 10 meter. Teknisi hendak memasang rel sensor lurus dari titik sudut bawah A menuju titik sudut atas berlawanan G, dan memeriksa sudut elevasi rel terhadap lantai.',
    simPreset: {
      solid: 'balok',
      mode: 'sudut-garis-bidang',
      dimensions: { a: 6, p: 8, l: 6, t: 10 },
      paramT: 0.7,
    },
    steps: [
      {
        prompt: 'Langkah 1: Hitung panjang proyeksi rel pada lantai (diagonal alas AC) dalam meter.',
        hint: 'Gunakan Pythagoras pada segitiga ABC: AC = √(AB² + BC²).',
        expectedNumeric: 10,
        tolerance: 0.05,
        unit: 'm',
        solutionLatex: 'AC = \\sqrt{8^2 + 6^2} = 10\\text{ m}',
        solutionText: 'Panjang diagonal alas AC adalah 10 meter.',
      },
      {
        prompt:
          'Langkah 2: Hitung panjang batang rel diagonal ruang AG (dalam meter, 2 angka desimal; √2 ≈ 1,414).',
        hint: 'Pada ΔACG siku-siku di C, hitung √(AC² + CG²).',
        expectedNumeric: 14.14,
        tolerance: 0.1,
        unit: 'm',
        solutionLatex: 'AG = \\sqrt{10^2 + 10^2} = 10\\sqrt{2} \\approx 14{,}14\\text{ m}',
        solutionText: 'Panjang batang rel AG adalah 10√2 ≈ 14,14 meter.',
      },
      {
        prompt: 'Langkah 3: Tentukan besar sudut elevasi batang rel AG terhadap bidang lantai ABCD (dalam derajat).',
        hint: 'Hitung tan θ = CG / AC.',
        expectedNumeric: 45,
        tolerance: 0.2,
        unit: '°',
        solutionLatex: '\\tan\\theta = \\frac{CG}{AC} = \\frac{10}{10} = 1 \\Rightarrow \\theta = 45^\\circ',
        solutionText: 'Karena AC = CG = 10 m, segitiga ACG siku-siku sama kaki sehingga sudut elevasinya tepat 45°.',
      },
    ],
  },
];

export const REFERENCES_LIST = [
  {
    author: 'Kementerian Pendidikan dan Kebudayaan RI',
    year: '2018',
    title: 'Matematika untuk SMA/MA/SMK/MAK Kelas XII (Edisi Revisi)',
    publisher: 'Pusat Kurikulum dan Perbukuan, Balitbang Kemendikbud, Jakarta.',
  },
  {
    author: 'Susanto, D., dkk.',
    year: '2021',
    title: 'Matematika SMA/SMK Kelas XII — Kurikulum Merdeka',
    publisher: 'Kementerian Pendidikan, Kebudayaan, Riset, dan Teknologi, Jakarta.',
  },
  {
    author: 'Kanginan, M., & Yuza, T.',
    year: '2019',
    title: 'Matematika Wajib untuk Siswa SMA/MA Kelas XII',
    publisher: 'Yrama Widya, Bandung.',
  },
  {
    author: 'Sukino',
    year: '2017',
    title: 'Matematika untuk SMA/MA Kelas XII Kelompok Wajib',
    publisher: 'Penerbit Erlangga, Jakarta.',
  },
];
