import { hashPassword } from "./auth";
import type { DatabaseState } from "./types";

export function createSeedState(): DatabaseState {
  const teacherPassword = process.env.TEACHER_PASSWORD || "Teacher@123";
  const teacherEmail = process.env.TEACHER_EMAIL || "anuj@chemistryclub.in";

  const now = new Date("2026-12-01T10:00:00.000Z").toISOString();

  return {
    users: [
      {
        id: "user-teacher-anuj",
        name: "Anuj Sir",
        email: teacherEmail,
        role: "teacher",
        batch: "Faculty Lead",
        passwordHash: hashPassword(teacherPassword),
        createdAt: now,
      },
      {
        id: "user-student-aarav",
        name: "Aarav Sharma",
        email: "aarav@student.in",
        role: "student",
        batch: "Class 12 / JEE",
        passwordHash: hashPassword("Student@123"),
        createdAt: now,
      },
      {
        id: "user-student-priya",
        name: "Priya Verma",
        email: "priya@student.in",
        role: "student",
        batch: "Class 12 / NEET",
        passwordHash: hashPassword("Student@123"),
        createdAt: now,
      },
    ],
    notes: [
      {
        id: "note-organic-1",
        title: "SN1 vs SN2 Reaction Mechanisms & Stereochemistry",
        branch: "Organic Chemistry",
        batch: "Class 12 / JEE / NEET",
        description:
          "Complete breakdown of nucleophilic substitution pathways, solvent effects, carbocation rearrangements, and Walden inversion.",
        content: `# SN1 vs SN2 Reaction Mechanisms

## 1. SN2 (Bimolecular Nucleophilic Substitution)
- **Kinetics:** Second order, Rate = k[Substrate][Nucleophile]
- **Mechanism:** Single concerted step with backside attack via a pentacoordinate transition state.
- **Stereochemistry:** Complete **inversion of configuration** (Walden inversion).
- **Reactivity Order:** CH3X > 1° > 2° >> 3° (steric hindrance dominates).
- **Solvent:** Favored by **polar aprotic solvents** (DMSO, DMF, Acetone).

## 2. SN1 (Unimolecular Nucleophilic Substitution)
- **Kinetics:** First order, Rate = k[Substrate]
- **Mechanism:** Two steps — slow C-X bond cleavage forming a planar carbocation intermediate, followed by rapid nucleophilic attack.
- **Stereochemistry:** **Racemization** (with slight preference for inversion due to ion-pair shielding).
- **Reactivity Order:** 3° > Allylic / Benzylic > 2° >> 1° (carbocation stability dominates).
- **Solvent:** Favored by **polar protic solvents** (H2O, EtOH, Acetic acid).

> **Anuj Sir's Exam Tip:** Always check for 1,2-hydride or 1,2-methyl shifts whenever a carbocation intermediate forms in SN1!`,
        createdBy: "user-teacher-anuj",
        createdByName: "Anuj Sir",
        createdAt: now,
        updatedAt: now,
      },
      {
        id: "note-physical-1",
        title: "Electrochemistry: Nernst Equation & Conductance",
        branch: "Physical Chemistry",
        batch: "Class 12 / JEE",
        description:
          "Formula sheet and derivations for standard electrode potentials, Gibbs free energy, Nernst equation, and Kohlrausch's Law.",
        content: `# Electrochemistry Quick Revision

## 1. Nernst Equation (at 298 K)
For a general cell reaction aA + bB -> cC + dD:

\`E_cell = E°_cell - (0.0591 / n) * log10(([C]^c [D]^d) / ([A]^a [B]^b))\`

## 2. Relation with Gibbs Free Energy & Equilibrium Constant
- \`ΔG° = -n F E°_cell\`
- At equilibrium (\`E_cell = 0\`): \`E°_cell = (0.0591 / n) * log10(K_c)\`

## 3. Molar Conductivity & Kohlrausch's Law
- \`Λm = (κ × 1000) / M\` (in S cm² mol⁻¹)
- Strong electrolytes follow Debye-Hückel-Onsager equation: \`Λm = Λ°m - A√c\`
- Weak electrolyte degree of dissociation: \`α = Λm / Λ°m\`

> **Anuj Sir's Tip:** Remember to double-check \`n\` (total electrons transferred in the balanced half-reactions) before substituting into the Nernst equation.`,
        createdBy: "user-teacher-anuj",
        createdByName: "Anuj Sir",
        createdAt: now,
        updatedAt: now,
      },
      {
        id: "note-inorganic-1",
        title: "Coordination Compounds: CFT & Isomerism",
        branch: "Inorganic Chemistry",
        batch: "Class 12 / NEET / JEE",
        description:
          "Crystal Field Splitting in octahedral and tetrahedral complexes, spectrochemical series, magnetic moment, and geometrical/optical isomerism.",
        content: `# Coordination Compounds Essentials

## 1. Crystal Field Splitting (Octahedral vs Tetrahedral)
- In an octahedral field, \`d\` orbitals split into lower-energy \`t2g\` (dxy, dyz, dxz) and higher-energy \`eg\` (dx²-y², dz²).
- Relation: \`Δt = (4/9) Δo\`

## 2. Spectrochemical Series (Weak -> Strong Field Ligands)
\`I⁻ < Br⁻ < SCN⁻ < Cl⁻ < S²⁻ < F⁻ < OH⁻ < C2O4²⁻ < H2O < NCS⁻ < edta⁴⁻ < NH3 < en < CN⁻ < CO\`

## 3. Spin-Only Magnetic Moment
\`μ = √(n(n + 2)) BM\`, where \`n\` = number of unpaired electrons.

> **Anuj Sir's Tip:** Strong field ligands like CN⁻ and CO cause pairing when \`Δo > P\`, yielding low-spin inner-orbital complexes (d²sp³).`,
        createdBy: "user-teacher-anuj",
        createdByName: "Anuj Sir",
        createdAt: now,
        updatedAt: now,
      },
    ],
    papers: [
      {
        id: "paper-pyq-2025",
        title: "JEE Main Organic & Physical Chemistry Practice Paper (2025)",
        branch: "Organic Chemistry",
        batch: "Class 12 / JEE",
        examType: "PYQ Practice Set",
        maxMarks: 40,
        description:
          "Curated 10-question practice paper covering haloalkanes, aldehydes, chemical kinetics, and electrochemistry. Submit your step-by-step solutions for Anuj Sir to check.",
        solutionPublished: true,
        createdBy: "user-teacher-anuj",
        createdByName: "Anuj Sir",
        createdAt: now,
      },
      {
        id: "paper-board-2026",
        title: "Class 12 Board Full Syllabus Mock Paper - Set A",
        branch: "General Chemistry",
        batch: "Class 12 / Board",
        examType: "Mock Test Paper",
        maxMarks: 70,
        description:
          "Full pattern Chemistry mock paper with assertion-reason, numerical, and organic conversion problems.",
        solutionPublished: false,
        createdBy: "user-teacher-anuj",
        createdByName: "Anuj Sir",
        createdAt: now,
      },
    ],
    quizzes: [
      {
        id: "quiz-organic-basics",
        title: "Organic Mechanisms & Stereochemistry Quiz #1",
        branch: "Organic Chemistry",
        batch: "Class 12 / JEE / NEET",
        description:
          "Test your mastery of SN1/SN2 reactions, carbocation stability, and IUPAC stereochemistry.",
        durationMinutes: 15,
        showAnswersImmediately: false,
        published: true,
        questions: [
          {
            id: "q-org-1",
            type: "mcq",
            prompt:
              "Which alkyl halide reacts fastest via the SN2 mechanism with NaI in dry acetone?",
            options: [
              "(CH3)3C-Br",
              "CH3-CH2-Br",
              "CH3-Br",
              "(CH3)2CH-Br",
            ],
            correctAnswer: "CH3-Br",
            explanation:
              "SN2 proceeds via backside nucleophilic attack. Methyl bromide (CH3-Br) has the least steric hindrance, making it react fastest.",
            marks: 4,
          },
          {
            id: "q-org-2",
            type: "mcq",
            prompt:
              "Which solvent strongly accelerates an SN1 solvolysis reaction?",
            options: [
              "Dry Acetone",
              "DMSO",
              "Ethanol-Water mixture",
              "Hexane",
            ],
            correctAnswer: "Ethanol-Water mixture",
            explanation:
              "Polar protic solvents stabilize both the carbocation intermediate and the leaving halide ion through solvation and hydrogen bonding.",
            marks: 4,
          },
          {
            id: "q-org-3",
            type: "mcq",
            prompt:
              "What is the stereochemical outcome of an SN2 reaction on an optically active chiral center?",
            options: [
              "100% Retention of configuration",
              "Complete Racemization",
              "Complete Inversion of configuration (Walden inversion)",
              "No reaction occurs",
            ],
            correctAnswer:
              "Complete Inversion of configuration (Walden inversion)",
            explanation:
              "Backside attack by the nucleophile flips the 3D arrangement of the other three substituents like an umbrella turning inside out.",
            marks: 4,
          },
          {
            id: "q-org-4",
            type: "short",
            prompt:
              "Briefly explain why neopentyl bromide reacts very slowly in SN2 reactions despite being a primary alkyl halide.",
            options: [],
            correctAnswer:
              "Although neopentyl bromide is a 1° halide, the bulky tert-butyl group on the adjacent beta-carbon severely blocks backside nucleophilic attack.",
            explanation:
              "Steric crowding from the beta-tert-butyl group creates a very high activation barrier for the pentacoordinate SN2 transition state.",
            marks: 4,
          },
        ],
        createdBy: "user-teacher-anuj",
        createdByName: "Anuj Sir",
        createdAt: now,
      },
      {
        id: "quiz-physical-kinetics",
        title: "Physical Chemistry: Electrochemistry & Solutions",
        branch: "Physical Chemistry",
        batch: "Class 12 / JEE",
        description:
          "Numerical & conceptual check on Nernst equation, molar conductance, and colligative properties.",
        durationMinutes: 15,
        showAnswersImmediately: true,
        published: true,
        questions: [
          {
            id: "q-phy-1",
            type: "mcq",
            prompt:
              "At 298 K, if E°_cell = 0.0591 V for a 2-electron transfer cell reaction, what is log10(Kc)?",
            options: ["1", "2", "0.5", "4"],
            correctAnswer: "2",
            explanation:
              "E°_cell = (0.0591 / n) * log10(Kc). Substituting E°_cell = 0.0591 and n = 2 gives log10(Kc) = 2.",
            marks: 4,
          },
          {
            id: "q-phy-2",
            type: "mcq",
            prompt:
              "Which aqueous 0.1 M solution exhibits the highest boiling point elevation (assume complete dissociation)?",
            options: ["Urea", "NaCl", "K2SO4", "Al2(SO4)3"],
            correctAnswer: "Al2(SO4)3",
            explanation:
              "Al2(SO4)3 has the highest van 't Hoff factor (i = 5: 2 Al³⁺ + 3 SO4²⁻), producing the largest ΔTb.",
            marks: 4,
          },
          {
            id: "q-phy-3",
            type: "mcq",
            prompt:
              "On dilution, what happens to the specific conductivity (κ) and molar conductivity (Λm) of an electrolyte?",
            options: [
              "Both κ and Λm increase",
              "κ decreases while Λm increases",
              "κ increases while Λm decreases",
              "Both κ and Λm decrease",
            ],
            correctAnswer: "κ decreases while Λm increases",
            explanation:
              "Number of ions per unit volume decreases on dilution so κ decreases, whereas total volume containing 1 mole increases sharply so Λm increases.",
            marks: 4,
          },
        ],
        createdBy: "user-teacher-anuj",
        createdByName: "Anuj Sir",
        createdAt: now,
      },
    ],
    attempts: [
      {
        id: "attempt-demo-1",
        quizId: "quiz-organic-basics",
        quizTitle: "Organic Mechanisms & Stereochemistry Quiz #1",
        studentId: "user-student-aarav",
        studentName: "Aarav Sharma",
        studentEmail: "aarav@student.in",
        studentBatch: "Class 12 / JEE",
        answers: {
          "q-org-1": "CH3-Br",
          "q-org-2": "DMSO",
          "q-org-3": "Complete Inversion of configuration (Walden inversion)",
          "q-org-4": "Because of bulky tert-butyl group causing steric hindrance.",
        },
        evaluations: [
          {
            questionId: "q-org-1",
            studentAnswer: "CH3-Br",
            isCorrect: true,
            marksAwarded: 4,
            maxMarks: 4,
            teacherRightAnswer: "CH3-Br",
            teacherExplanation: "Correct! Least steric hindrance.",
          },
          {
            questionId: "q-org-2",
            studentAnswer: "DMSO",
            isCorrect: false,
            marksAwarded: 0,
            maxMarks: 4,
            teacherRightAnswer: "Ethanol-Water mixture",
            teacherExplanation:
              "DMSO is polar aprotic (favors SN2). SN1 needs polar protic solvents like Ethanol-Water to stabilize the carbocation.",
          },
          {
            questionId: "q-org-3",
            studentAnswer:
              "Complete Inversion of configuration (Walden inversion)",
            isCorrect: true,
            marksAwarded: 4,
            maxMarks: 4,
            teacherRightAnswer:
              "Complete Inversion of configuration (Walden inversion)",
            teacherExplanation: "Spot on.",
          },
          {
            questionId: "q-org-4",
            studentAnswer:
              "Because of bulky tert-butyl group causing steric hindrance.",
            isCorrect: true,
            marksAwarded: 4,
            maxMarks: 4,
            teacherRightAnswer:
              "Bulky beta tert-butyl group blocks backside nucleophilic attack in SN2.",
            teacherExplanation:
              "Well explained! Mentioning beta-carbon steric hindrance makes it a 4/4 answer.",
          },
        ],
        score: 12,
        totalMarks: 16,
        percentage: 75,
        status: "reviewed",
        answersReleased: true,
        teacherFeedback:
          "Good attempt Aarav! Revise the difference between polar protic (SN1) and polar aprotic (SN2) solvents.",
        submittedAt: "2026-12-03T14:20:00.000Z",
        reviewedAt: "2026-12-03T18:10:00.000Z",
      },
      {
        id: "attempt-demo-2",
        quizId: "quiz-organic-basics",
        quizTitle: "Organic Mechanisms & Stereochemistry Quiz #1",
        studentId: "user-student-priya",
        studentName: "Priya Verma",
        studentEmail: "priya@student.in",
        studentBatch: "Class 12 / NEET",
        answers: {
          "q-org-1": "CH3-Br",
          "q-org-2": "Ethanol-Water mixture",
          "q-org-3": "Complete Racemization",
          "q-org-4": "It has high steric crowding at the beta carbon.",
        },
        evaluations: [
          {
            questionId: "q-org-1",
            studentAnswer: "CH3-Br",
            isCorrect: true,
            marksAwarded: 4,
            maxMarks: 4,
          },
          {
            questionId: "q-org-2",
            studentAnswer: "Ethanol-Water mixture",
            isCorrect: true,
            marksAwarded: 4,
            maxMarks: 4,
          },
          {
            questionId: "q-org-3",
            studentAnswer: "Complete Racemization",
            isCorrect: false,
            marksAwarded: 0,
            maxMarks: 4,
          },
          {
            questionId: "q-org-4",
            studentAnswer: "It has high steric crowding at the beta carbon.",
            isCorrect: false,
            marksAwarded: 0,
            maxMarks: 4,
          },
        ],
        score: 8,
        totalMarks: 16,
        percentage: 50,
        status: "submitted",
        answersReleased: false,
        teacherFeedback: "",
        submittedAt: "2026-12-05T11:30:00.000Z",
      },
    ],
    paperSubmissions: [],
    files: [],
  };
}
