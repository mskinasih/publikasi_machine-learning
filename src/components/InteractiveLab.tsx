import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  FlaskConical,
  GripVertical,
  Play,
  RotateCcw,
  X,
} from 'lucide-react';

interface LabBlock {
  id: string;
  label: string;
  colorClass: string;
  hint: string;
}

interface LabStepConfig {
  step: number;
  tabLabel: string;
  title: string;
  description: string;
  correctOrder: LabBlock[];
  successMetrics: { label: string; value: string }[];
  successSummary: string;
}

const LAB_STEPS: LabStepConfig[] = [
  {
    step: 1,
    tabLabel: '1. Pra-pemrosesan',
    title: 'Lab 01: Pra-pemrosesan Data & Ekstraksi Fitur',
    description:
      'Susun blok logika untuk menyiapkan frame kamera mentah menjadi vektor fitur terstandarisasi sebelum masuk ke model.',
    correctOrder: [
      {
        id: 'l1-1',
        label: 'Input Kamera (OpenCV)',
        colorClass:
          'border-sky-300 bg-sky-50 text-sky-900 dark:border-sky-700 dark:bg-sky-950/60 dark:text-sky-200',
        hint: 'Langkah pertama harus mengambil frame citra dari kamera menggunakan OpenCV.',
      },
      {
        id: 'l1-2',
        label: 'Normalisasi Z-Score',
        colorClass:
          'border-indigo-300 bg-indigo-50 text-indigo-900 dark:border-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-200',
        hint: 'Normalisasi Z-Score dilakukan pada tahap kedua sesuai alur pipeline ini.',
      },
      {
        id: 'l1-3',
        label: 'Ekstraksi HOG/HSV & MediaPipe',
        colorClass:
          'border-violet-300 bg-violet-50 text-violet-900 dark:border-violet-700 dark:bg-violet-950/60 dark:text-violet-200',
        hint: 'Ekstraksi HOG/HSV & MediaPipe menghasilkan representasi fitur akhir untuk klasifikasi.',
      },
    ],
    successMetrics: [
      { label: 'Dimensi Fitur', value: '63 Landmark + HOG/HSV' },
      { label: 'Waktu Pra-proses', value: '14.2 ms/frame' },
      { label: 'Skala Z-Score', value: 'μ = 0.00, σ = 1.00' },
    ],
    successSummary:
      'Frame kamera berhasil dinormalisasi dan diekstraksi menjadi vektor fitur siap latih/inferensi.',
  },
  {
    step: 2,
    tabLabel: '2. Pelatihan Model',
    title: 'Lab 02: Pelatihan Model Support Vector Machine',
    description:
      'Rangkai alur pelatihan model SVM mulai dari dataset berlabel hingga serialisasi artefak model.',
    correctOrder: [
      {
        id: 'l2-1',
        label: 'Dataset Berlabel',
        colorClass:
          'border-sky-300 bg-sky-50 text-sky-900 dark:border-sky-700 dark:bg-sky-950/60 dark:text-sky-200',
        hint: 'Pelatihan Supervised Learning selalu dimulai dari ketersediaan Dataset Berlabel.',
      },
      {
        id: 'l2-2',
        label: 'Split Data Latih & Uji',
        colorClass:
          'border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-700 dark:bg-amber-950/60 dark:text-amber-200',
        hint: 'Pisahkan data latih dan data uji sebelum melatih model untuk mencegah data leakage.',
      },
      {
        id: 'l2-3',
        label: 'Pelatihan SVM (C=4.0)',
        colorClass:
          'border-indigo-300 bg-indigo-50 text-indigo-900 dark:border-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-200',
        hint: 'Latih pengklasifikasi SVM dengan parameter C=4.0 menggunakan data latih.',
      },
      {
        id: 'l2-4',
        label: 'Simpan Model (Joblib)',
        colorClass:
          'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-200',
        hint: 'Setelah model selesai dilatih dan dievaluasi, simpan model menggunakan Joblib.',
      },
    ],
    successMetrics: [
      { label: 'Parameter SVM', value: 'C = 4.0 (RBF)' },
      { label: 'Akurasi Uji', value: '96.4%' },
      { label: 'Ukuran Model', value: '1.8 MB (.joblib)' },
    ],
    successSummary:
      'Model SVM berhasil dilatih pada data terpisah dan diserialisasi ke format Joblib untuk deployment edge.',
  },
  {
    step: 3,
    tabLabel: '3. Inferensi & Stabilisasi',
    title: 'Lab 03: Inferensi Real-Time & Stabilisasi',
    description:
      'Susun mekanisme pasca-pemrosesan untuk mengubah prediksi mentah yang berkedip (flickering) menjadi output gestur stabil.',
    correctOrder: [
      {
        id: 'l3-1',
        label: 'Prediksi Mentah (Flickering)',
        colorClass:
          'border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-700 dark:bg-rose-950/60 dark:text-rose-200',
        hint: 'Alur inferensi dimulai dari output prediksi mentah per frame yang masih rentan flickering.',
      },
      {
        id: 'l3-2',
        label: 'Filter Threshold 0.55',
        colorClass:
          'border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-700 dark:bg-amber-950/60 dark:text-amber-200',
        hint: 'Saring terlebih dahulu prediksi dengan probabilitas keyakinan di bawah 0.55.',
      },
      {
        id: 'l3-3',
        label: 'Stabilisasi Debouncing',
        colorClass:
          'border-indigo-300 bg-indigo-50 text-indigo-900 dark:border-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-200',
        hint: 'Terapkan debouncing temporal setelah filtering threshold agar gestur konsisten antar-frame.',
      },
      {
        id: 'l3-4',
        label: 'Output Gestur Stabil',
        colorClass:
          'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-200',
        hint: 'Tahap akhir menghasilkan Output Gestur Stabil untuk antarmuka pengguna.',
      },
    ],
    successMetrics: [
      { label: 'Latensi CPU', value: '29–165 ms' },
      { label: 'Threshold', value: 'τ = 0.55' },
      { label: 'Flicker Reduction', value: '-92.8%' },
    ],
    successSummary:
      'Prediksi mentah berhasil difilter dan distabilkan sehingga menghasilkan keluaran gestur real-time yang halus.',
  },
];

function shuffleBlocks(blocks: LabBlock[]): LabBlock[] {
  const copy = [...blocks];
  // Deterministic-friendly Fisher-Yates shuffle that avoids already-sorted order
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  const isAlreadySorted = copy.every((b, idx) => b.id === blocks[idx].id);
  if (isAlreadySorted && copy.length > 1) {
    [copy[0], copy[copy.length - 1]] = [copy[copy.length - 1], copy[0]];
  }
  return copy;
}

interface ValidationResult {
  valid: boolean;
  message: string;
  errorIndices: number[];
  hints: string[];
}

export default function InteractiveLab() {
  const [activeStep, setActiveStep] = useState<number>(1);
  const [availableBlocks, setAvailableBlocks] = useState<LabBlock[]>([]);
  const [slots, setSlots] = useState<(LabBlock | null)[]>([]);
  const [validation, setValidation] = useState<ValidationResult | null>(null);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [draggedFromPool, setDraggedFromPool] = useState<LabBlock | null>(null);
  const [draggedFromSlot, setDraggedFromSlot] = useState<number | null>(null);

  const currentConfig = LAB_STEPS.find((s) => s.step === activeStep) ?? LAB_STEPS[0];

  // Read ?step=1|2|3 on initial mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const stepParam = Number(params.get('step'));
    if (stepParam >= 1 && stepParam <= 3) {
      setActiveStep(stepParam);
    }
  }, []);

  // Initialize shuffled blocks and empty slots whenever activeStep changes
  useEffect(() => {
    const config = LAB_STEPS.find((s) => s.step === activeStep) ?? LAB_STEPS[0];
    setAvailableBlocks(shuffleBlocks(config.correctOrder));
    setSlots(Array(config.correctOrder.length).fill(null));
    setValidation(null);
  }, [activeStep]);

  const switchStep = (step: number) => {
    setActiveStep(step);
    const url = new URL(window.location.href);
    url.searchParams.set('step', String(step));
    window.history.replaceState({}, '', url.toString());
  };

  const handleReset = () => {
    setAvailableBlocks(shuffleBlocks(currentConfig.correctOrder));
    setSlots(Array(currentConfig.correctOrder.length).fill(null));
    setValidation(null);
  };

  // Click-to-add from left panel into first empty slot
  const handleAddBlock = (block: LabBlock) => {
    const firstEmptyIdx = slots.findIndex((s) => s === null);
    if (firstEmptyIdx === -1) return;

    const nextSlots = [...slots];
    nextSlots[firstEmptyIdx] = block;
    setSlots(nextSlots);
    setAvailableBlocks((prev) => prev.filter((b) => b.id !== block.id));
    setValidation(null);
  };

  // Remove a block from a slot back to left panel
  const handleRemoveFromSlot = (slotIdx: number) => {
    const block = slots[slotIdx];
    if (!block) return;
    const nextSlots = [...slots];
    nextSlots[slotIdx] = null;
    setSlots(nextSlots);
    setAvailableBlocks((prev) => [...prev, block]);
    setValidation(null);
  };

  // Reorder slot up/down for mobile & keyboard friendliness
  const handleMoveSlot = (slotIdx: number, direction: -1 | 1) => {
    const targetIdx = slotIdx + direction;
    if (targetIdx < 0 || targetIdx >= slots.length) return;
    const nextSlots = [...slots];
    [nextSlots[slotIdx], nextSlots[targetIdx]] = [nextSlots[targetIdx], nextSlots[slotIdx]];
    setSlots(nextSlots);
    setValidation(null);
  };

  // Drag-and-drop handlers
  const handleDropOnSlot = (targetSlotIdx: number) => {
    if (draggedFromPool) {
      const existingInTarget = slots[targetSlotIdx];
      const nextSlots = [...slots];
      nextSlots[targetSlotIdx] = draggedFromPool;

      setAvailableBlocks((prev) => {
        const filtered = prev.filter((b) => b.id !== draggedFromPool.id);
        return existingInTarget ? [...filtered, existingInTarget] : filtered;
      });
      setSlots(nextSlots);
      setDraggedFromPool(null);
      setValidation(null);
      return;
    }

    if (draggedFromSlot !== null && draggedFromSlot !== targetSlotIdx) {
      const nextSlots = [...slots];
      [nextSlots[draggedFromSlot], nextSlots[targetSlotIdx]] = [
        nextSlots[targetSlotIdx],
        nextSlots[draggedFromSlot],
      ];
      setSlots(nextSlots);
      setDraggedFromSlot(null);
      setValidation(null);
    }
  };

  const handleRunSimulation = () => {
    const emptyIndices = slots
      .map((s, i) => (s === null ? i : -1))
      .filter((i) => i !== -1);

    if (emptyIndices.length > 0) {
      setValidation({
        valid: false,
        message: 'Lengkapi seluruh slot pipeline terlebih dahulu sebelum menjalankan simulasi.',
        errorIndices: emptyIndices,
        hints: [
          `Masih ada ${emptyIndices.length} slot kosong (Langkah ${emptyIndices
            .map((i) => i + 1)
            .join(', ')}). Klik blok di panel kiri untuk mengisinya.`,
        ],
      });
      return;
    }

    const errorIndices: number[] = [];
    const hints: string[] = [];

    slots.forEach((slotBlock, idx) => {
      const expected = currentConfig.correctOrder[idx];
      if (!slotBlock || slotBlock.id !== expected.id) {
        errorIndices.push(idx);
        hints.push(`Langkah ${idx + 1}: ${expected.hint}`);
      }
    });

    if (errorIndices.length === 0) {
      setValidation({
        valid: true,
        message: 'Pipeline Valid',
        errorIndices: [],
        hints: [],
      });
      setCompletedSteps((prev) => (prev.includes(activeStep) ? prev : [...prev, activeStep]));
    } else {
      setValidation({
        valid: false,
        message: `Urutan belum tepat pada ${errorIndices.length} langkah.`,
        errorIndices,
        hints,
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* 3-Step Sequential Stepper Bar */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {LAB_STEPS.map((s) => {
          const isActive = s.step === activeStep;
          const isDone = completedSteps.includes(s.step);
          return (
            <button
              key={s.step}
              type="button"
              onClick={() => switchStep(s.step)}
              className={`flex items-center justify-between rounded-xl border px-4 py-3.5 text-left transition ${
                isActive
                  ? 'border-[#4F46E5] bg-indigo-50/80 text-[#4F46E5] ring-1 ring-[#4F46E5] dark:border-indigo-500 dark:bg-indigo-950/60 dark:text-indigo-300 dark:ring-indigo-500'
                  : 'border-[#E2E8F0] bg-white text-slate-700 hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-indigo-700'
              }`}
            >
              <span className="font-heading text-sm font-bold">{s.tabLabel}</span>
              {isDone && (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#10B981]" />
              )}
            </button>
          );
        })}
      </div>

      {/* Lab Header */}
      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#10B981]">
          <FlaskConical className="h-4 w-4" />
          <span className="font-mono">Interactive Workspace</span>
        </div>
        <h2 className="mt-1.5 font-heading text-xl font-bold text-slate-900 sm:text-2xl dark:text-white">
          {currentConfig.title}
        </h2>
        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
          {currentConfig.description}
        </p>
      </div>

      {/* Split-Screen Workspace on Dot-Grid Canvas */}
      <div className="bg-dot-grid rounded-3xl border border-[#E2E8F0] bg-[#F1F5F9] p-5 sm:p-8 dark:border-slate-800 dark:bg-slate-900/70">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Left Panel: Blok Logika */}
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-950">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
              <div>
                <h3 className="font-heading text-base font-bold text-slate-900 dark:text-white">
                  Blok Logika
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Klik blok atau seret (drag &amp; drop) ke slot pipeline di sebelah kanan.
                </p>
              </div>
              <span className="rounded-md bg-slate-100 px-2 py-1 font-mono text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                {availableBlocks.length} tersisa
              </span>
            </div>

            <div className="mt-4 space-y-3">
              {availableBlocks.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
                  Semua blok sudah ditempatkan di pipeline. Klik &ldquo;Jalankan Simulasi&rdquo; untuk memvalidasi urutan.
                </div>
              ) : (
                availableBlocks.map((block) => (
                  <button
                    key={block.id}
                    type="button"
                    draggable
                    onDragStart={() => {
                      setDraggedFromPool(block);
                      setDraggedFromSlot(null);
                    }}
                    onDragEnd={() => setDraggedFromPool(null)}
                    onClick={() => handleAddBlock(block)}
                    className={`flex w-full cursor-grab items-center justify-between gap-3 rounded-xl border px-4 py-3.5 text-left font-mono text-xs font-semibold shadow-2xs transition hover:-translate-y-0.5 active:cursor-grabbing sm:text-sm ${block.colorClass}`}
                  >
                    <span className="flex items-center gap-2.5">
                      <GripVertical className="h-4 w-4 opacity-50" />
                      <span>{block.label}</span>
                    </span>
                    <span className="rounded bg-white/70 px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:bg-slate-900/70 dark:text-slate-200">
                      + Tambah
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>

          {/* Right Panel: Susun Pipeline */}
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-950">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
              <div>
                <h3 className="font-heading text-base font-bold text-slate-900 dark:text-white">
                  Susun Pipeline
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Urutkan dari Langkah 01 hingga Langkah 0{slots.length}.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset</span>
                </button>
                <button
                  type="button"
                  onClick={handleRunSimulation}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#4F46E5] px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-indigo-700"
                >
                  <Play className="h-3.5 w-3.5" />
                  <span>Jalankan Simulasi</span>
                </button>
              </div>
            </div>

            <div className="mt-4 flex flex-col items-center">
              {slots.map((slotBlock, idx) => {
                const isError = validation && !validation.valid && validation.errorIndices.includes(idx);
                const isValidSlot = validation && validation.valid;

                return (
                  <div key={idx} className="w-full">
                    <div
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        e.preventDefault();
                        handleDropOnSlot(idx);
                      }}
                      className={`flex min-h-[54px] items-center justify-between gap-2 rounded-xl border-2 px-3.5 py-2.5 transition ${
                        slotBlock
                          ? isError
                            ? 'border-rose-400 bg-rose-50/70 dark:border-rose-600 dark:bg-rose-950/30'
                            : isValidSlot
                            ? 'border-[#10B981] bg-emerald-50/60 dark:border-emerald-600 dark:bg-emerald-950/30'
                            : 'border-slate-200 bg-slate-50/70 dark:border-slate-700 dark:bg-slate-900'
                          : isError
                          ? 'border-dashed border-rose-400 bg-rose-50/40 dark:border-rose-700 dark:bg-rose-950/20'
                          : 'border-dashed border-slate-300 bg-slate-50/50 dark:border-slate-700 dark:bg-slate-900/40'
                      }`}
                    >
                      <div className="flex min-w-0 flex-1 items-center gap-3">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-slate-200 font-mono text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                          0{idx + 1}
                        </span>

                        {slotBlock ? (
                          <div
                            draggable
                            onDragStart={() => {
                              setDraggedFromSlot(idx);
                              setDraggedFromPool(null);
                            }}
                            onDragEnd={() => setDraggedFromSlot(null)}
                            className={`flex min-w-0 flex-1 cursor-grab items-center gap-2 rounded-lg border px-3 py-1.5 font-mono text-xs font-semibold sm:text-sm ${slotBlock.colorClass}`}
                          >
                            <GripVertical className="h-3.5 w-3.5 shrink-0 opacity-50" />
                            <span className="truncate">{slotBlock.label}</span>
                          </div>
                        ) : (
                          <span className="font-mono text-xs text-slate-400 dark:text-slate-500">
                            Seret atau klik blok untuk Langkah 0{idx + 1}
                          </span>
                        )}
                      </div>

                      {slotBlock && (
                        <div className="flex shrink-0 items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleMoveSlot(idx, -1)}
                            disabled={idx === 0}
                            aria-label="Geser ke atas"
                            className="rounded p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-700 disabled:opacity-30 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMoveSlot(idx, 1)}
                            disabled={idx === slots.length - 1}
                            aria-label="Geser ke bawah"
                            className="rounded p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-700 disabled:opacity-30 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemoveFromSlot(idx)}
                            aria-label="Hapus blok dari slot"
                            className="rounded p-1 text-slate-400 hover:bg-rose-100 hover:text-rose-600 dark:hover:bg-rose-950 dark:hover:text-rose-400"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )}
                    </div>

                    {idx < slots.length - 1 && (
                      <div className="my-1.5 flex justify-center">
                        <ArrowDown className="h-4 w-4 text-slate-400 dark:text-slate-600" />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Live Output Preview Box */}
        <div className="mt-6 rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-950">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Output Simulasi
            </span>
            {validation && (
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-0.5 font-mono text-xs font-semibold ${
                  validation.valid
                    ? 'bg-emerald-50 text-[#10B981] dark:bg-emerald-950/60 dark:text-emerald-400'
                    : 'bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400'
                }`}
              >
                {validation.valid ? (
                  <CheckCircle2 className="h-3.5 w-3.5" />
                ) : (
                  <AlertTriangle className="h-3.5 w-3.5" />
                )}
                {validation.valid ? 'Pipeline Valid' : 'Perlu Perbaikan'}
              </span>
            )}
          </div>

          {!validation ? (
            <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
              Susun blok logika di atas lalu klik <strong>Jalankan Simulasi</strong> untuk melihat hasil validasi dan metrik simulasi.
            </p>
          ) : validation.valid ? (
            <div className="mt-4 space-y-4">
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-800 dark:bg-emerald-950/40">
                <p className="font-heading text-base font-bold text-[#10B981] dark:text-emerald-400">
                  Pipeline Valid ✓
                </p>
                <p className="mt-1 text-sm text-emerald-900 dark:text-emerald-200">
                  {currentConfig.successSummary}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {currentConfig.successMetrics.map((m) => (
                  <div
                    key={m.label}
                    className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-900"
                  >
                    <p className="text-xs text-slate-500 dark:text-slate-400">{m.label}</p>
                    <p className="mt-1 font-mono text-sm font-bold text-slate-900 dark:text-white">
                      {m.value}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50/70 p-4 dark:border-rose-800 dark:bg-rose-950/40">
              <p className="font-heading text-sm font-bold text-rose-700 dark:text-rose-300">
                {validation.message}
              </p>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-rose-800 dark:text-rose-200">
                {validation.hints.map((hint, idx) => (
                  <li key={idx}>{hint}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

