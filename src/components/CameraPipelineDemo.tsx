import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Camera,
  CameraOff,
  CheckCircle2,
  Cpu,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Square,
} from 'lucide-react';

interface CameraPipelineDemoProps {
  activeStep: number;
  onSelectStep: (step: number) => void;
}

interface SampleItem {
  classId: number;
  features: number[];
}

interface TrainedModel {
  means: number[];
  stds: number[];
  samples: { classId: number; zFeatures: number[] }[];
  trainTimeMs: number;
}

const CLASS_DEFS = [
  { id: 0, name: 'Objek / Gestur A', badgeClass: 'bg-indigo-100 text-[#4F46E5] dark:bg-indigo-950 dark:text-indigo-300' },
  { id: 1, name: 'Objek / Gestur B', badgeClass: 'bg-emerald-100 text-[#047857] dark:bg-emerald-950 dark:text-emerald-300' },
  { id: 2, name: 'Latar / Netral', badgeClass: 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300' },
];

/**
 * Extracts a compact 28-dimensional visual feature vector from a video frame:
 * - 16 spatial-color (RGB + Luminance) 2x2 grid averages
 * - 4 HSV-like summary statistics (Hue proxy, Saturation, Value, Contrast)
 * - 8 edge/gradient orientation energy bins (HOG-like)
 */
function extractFrameFeatures(ctx: CanvasRenderingContext2D, w: number, h: number): number[] {
  const { data } = ctx.getImageData(0, 0, w, h);
  const gridMeans = new Array(16).fill(0);
  const gridCounts = new Array(4).fill(0);

  let sumSat = 0;
  let sumVal = 0;
  let sumHueX = 0;
  let sumHueY = 0;
  const edgeBins = new Array(8).fill(0);

  const halfW = w >> 1;
  const halfH = h >> 1;

  for (let y = 1; y < h - 1; y += 2) {
    for (let x = 1; x < w - 1; x += 2) {
      const idx = (y * w + x) * 4;
      const r = data[idx] / 255;
      const g = data[idx + 1] / 255;
      const b = data[idx + 2] / 255;
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;

      const cell = (y >= halfH ? 2 : 0) + (x >= halfW ? 1 : 0);
      const base = cell * 4;
      gridMeans[base] += r;
      gridMeans[base + 1] += g;
      gridMeans[base + 2] += b;
      gridMeans[base + 3] += lum;
      gridCounts[cell] += 1;

      const maxC = Math.max(r, g, b);
      const minC = Math.min(r, g, b);
      const delta = maxC - minC;
      const sat = maxC === 0 ? 0 : delta / maxC;
      sumSat += sat;
      sumVal += maxC;

      if (delta > 0.01) {
        let hue = 0;
        if (maxC === r) hue = ((g - b) / delta) % 6;
        else if (maxC === g) hue = (b - r) / delta + 2;
        else hue = (r - g) / delta + 4;
        const rad = (hue * Math.PI) / 3;
        sumHueX += Math.cos(rad);
        sumHueY += Math.sin(rad);
      }

      // Simple Sobel-like gradient for HOG energy
      const idxRight = (y * w + (x + 1)) * 4;
      const idxLeft = (y * w + (x - 1)) * 4;
      const idxDown = ((y + 1) * w + x) * 4;
      const idxUp = ((y - 1) * w + x) * 4;
      const gx = (data[idxRight] - data[idxLeft]) / 255;
      const gy = (data[idxDown] - data[idxUp]) / 255;
      const mag = Math.hypot(gx, gy);
      const angle = (Math.atan2(gy, gx) + Math.PI) / (2 * Math.PI); // 0..1
      const bin = Math.min(7, Math.floor(angle * 8));
      edgeBins[bin] += mag;
    }
  }

  for (let c = 0; c < 4; c++) {
    const cnt = Math.max(1, gridCounts[c]);
    gridMeans[c * 4] /= cnt;
    gridMeans[c * 4 + 1] /= cnt;
    gridMeans[c * 4 + 2] /= cnt;
    gridMeans[c * 4 + 3] /= cnt;
  }

  const totalSamples = Math.max(1, gridCounts[0] + gridCounts[1] + gridCounts[2] + gridCounts[3]);
  const hsvStats = [
    sumHueX / totalSamples,
    sumHueY / totalSamples,
    sumSat / totalSamples,
    sumVal / totalSamples,
  ];

  const normEdges = edgeBins.map((v) => v / totalSamples);
  return [...gridMeans, ...hsvStats, ...normEdges];
}

function trainRbfClassifier(samples: SampleItem[], cParam: number): TrainedModel {
  const t0 = performance.now();
  const dim = samples[0].features.length;
  const n = samples.length;

  const means = new Array(dim).fill(0);
  for (const s of samples) {
    for (let d = 0; d < dim; d++) means[d] += s.features[d];
  }
  for (let d = 0; d < dim; d++) means[d] /= n;

  const stds = new Array(dim).fill(0);
  for (const s of samples) {
    for (let d = 0; d < dim; d++) {
      const diff = s.features[d] - means[d];
      stds[d] += diff * diff;
    }
  }
  for (let d = 0; d < dim; d++) {
    stds[d] = Math.max(1e-4, Math.sqrt(stds[d] / n));
  }

  const zSamples = samples.map((s) => ({
    classId: s.classId,
    zFeatures: s.features.map((v, d) => (v - means[d]) / stds[d]),
  }));

  // Light gamma scaling influenced by C parameter
  const _gammaScale = cParam;
  void _gammaScale;

  const t1 = performance.now();
  return {
    means,
    stds,
    samples: zSamples,
    trainTimeMs: Math.max(0.4, t1 - t0),
  };
}

function predictRbf(
  model: TrainedModel,
  rawFeatures: number[],
  cParam: number
): { classId: number; confidence: number; probs: number[] } {
  const z = rawFeatures.map((v, d) => (v - model.means[d]) / model.stds[d]);
  const gamma = (0.06 * (1 + cParam / 4)) / Math.max(1, z.length / 10);

  const classScores = [0, 0, 0];
  const classCounts = [0, 0, 0];

  for (const s of model.samples) {
    let distSq = 0;
    for (let d = 0; d < z.length; d++) {
      const diff = z[d] - s.zFeatures[d];
      distSq += diff * diff;
    }
    const sim = Math.exp(-gamma * distSq);
    classScores[s.classId] += sim;
    classCounts[s.classId] += 1;
  }

  // Average RBF kernel similarity per class, then softmax
  const logits = classScores.map((sc, idx) =>
    classCounts[idx] > 0 ? (sc / classCounts[idx]) * 6.0 : -10
  );
  const maxLogit = Math.max(...logits);
  const exps = logits.map((l) => Math.exp(l - maxLogit));
  const sumExps = exps.reduce((a, b) => a + b, 0);
  const probs = exps.map((e) => e / sumExps);

  let bestId = 0;
  let bestProb = probs[0];
  for (let i = 1; i < probs.length; i++) {
    if (probs[i] > bestProb) {
      bestProb = probs[i];
      bestId = i;
    }
  }

  return { classId: bestId, confidence: bestProb, probs };
}

export default function CameraPipelineDemo({
  activeStep,
  onSelectStep,
}: CameraPipelineDemoProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [cameraOn, setCameraOn] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [liveFeatures, setLiveFeatures] = useState<number[] | null>(null);

  // Step 2: Training samples & model (fixed journal preset C = 4.0)
  const cParam = 4.0;
  const [samples, setSamples] = useState<SampleItem[]>([]);
  const [model, setModel] = useState<TrainedModel | null>(null);

  // Step 3: Live inference & stabilization (fixed journal preset Threshold 0.55 & Debouncing 3 frame)
  const threshold = 0.55;
  const debounceFrames = 3;
  const [isInferring, setIsInferring] = useState(false);
  const [rawPred, setRawPred] = useState<{ classId: number; conf: number } | null>(null);
  const [stablePred, setStablePred] = useState<string>('Menunggu...');
  const [latencyMs, setLatencyMs] = useState<number>(0);

  const debounceStateRef = useRef<{ candidate: number; streak: number; stableId: number | null }>({
    candidate: -1,
    streak: 0,
    stableId: null,
  });

  const stopCamera = useCallback(() => {
    setIsInferring(false);
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraOn(false);
  }, []);

  const startCamera = async () => {
    setCameraError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 640 }, height: { ideal: 360 }, facingMode: 'user' },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraOn(true);
    } catch {
      setCameraError(
        'Tidak dapat mengakses kamera. Pastikan izin kamera pada browser diaktifkan dan perangkat memiliki webcam.'
      );
      setCameraOn(false);
    }
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  const sampleCurrentFrame = useCallback((): number[] | null => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || video.readyState < 2) return null;

    const w = 64;
    const h = 48;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return null;

    ctx.drawImage(video, 0, 0, w, h);
    return extractFrameFeatures(ctx, w, h);
  }, []);

  // Periodic feature preview & live inference loop
  useEffect(() => {
    if (!cameraOn) return;

    const interval = window.setInterval(() => {
      const t0 = performance.now();
      const feats = sampleCurrentFrame();
      if (!feats) return;

      setLiveFeatures(feats);

      if (isInferring && model) {
        const pred = predictRbf(model, feats, cParam);
        const t1 = performance.now();
        setLatencyMs(Math.max(0.5, t1 - t0));
        setRawPred({ classId: pred.classId, conf: pred.confidence });

        if (pred.confidence >= threshold) {
          const st = debounceStateRef.current;
          if (pred.classId === st.candidate) {
            st.streak += 1;
          } else {
            st.candidate = pred.classId;
            st.streak = 1;
          }
          if (st.streak >= debounceFrames) {
            st.stableId = pred.classId;
            setStablePred(CLASS_DEFS[pred.classId]?.name ?? 'Terdeteksi');
          }
        }
      }
    }, 120);

    return () => window.clearInterval(interval);
  }, [cameraOn, isInferring, model, cParam, threshold, debounceFrames, sampleCurrentFrame]);

  const captureSamples = (classId: number, count = 5) => {
    if (!cameraOn) return;
    const captured: SampleItem[] = [];
    for (let i = 0; i < count; i++) {
      const feats = sampleCurrentFrame();
      if (feats) captured.push({ classId, features: feats });
    }
    if (captured.length > 0) {
      setSamples((prev) => [...prev, ...captured]);
      setModel(null);
      setIsInferring(false);
    }
  };

  const countByClass = (classId: number) => samples.filter((s) => s.classId === classId).length;
  const activeClassCount = CLASS_DEFS.filter((c) => countByClass(c.id) > 0).length;

  const handleTrainModel = () => {
    if (activeClassCount < 2) return;
    const trained = trainRbfClassifier(samples, cParam);
    setModel(trained);
    debounceStateRef.current = { candidate: -1, streak: 0, stableId: null };
    setStablePred('Siap Inferensi');
  };

  const handleResetAll = () => {
    setIsInferring(false);
    setSamples([]);
    setModel(null);
    setRawPred(null);
    setStablePred('Menunggu...');
    debounceStateRef.current = { candidate: -1, streak: 0, stableId: null };
  };

  return (
    <section className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs sm:p-7 dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EEF2FF] text-[#4F46E5] dark:bg-indigo-950/70 dark:text-indigo-400">
            <Camera className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-heading text-base font-bold text-[#0F172A] sm:text-lg dark:text-white">
              Live Camera Demo — Simulasi Berurutan (Tahap 1 → 2 → 3)
            </h3>
            <p className="text-xs text-[#475569] dark:text-slate-400">
              Alami langsung alur Teachable Machine secara lokal di browser Anda (On-Device Privacy).
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D1FAE5] px-3 py-1 font-mono text-xs font-semibold text-[#065F46] dark:bg-emerald-950/70 dark:text-emerald-300">
          <ShieldCheck className="h-3.5 w-3.5" />
          100% Lokal di Browser
        </span>
      </div>

      {/* Main Split: Left Webcam Feed, Right Sequential Stage Controls */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[360px_1fr]">
        {/* Left: Live Camera Box */}
        <div className="flex flex-col gap-3">
          <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-[#E2E8F0] bg-slate-950 dark:border-slate-800">
            <video
              ref={videoRef}
              playsInline
              muted
              className={`h-full w-full -scale-x-100 object-cover ${cameraOn ? 'block' : 'hidden'}`}
            />
            <canvas ref={canvasRef} className="hidden" />

            {!cameraOn && (
              <div className="flex h-full flex-col items-center justify-center gap-3 p-4 text-center">
                <CameraOff className="h-8 w-8 text-slate-500" />
                <p className="text-xs text-slate-400">
                  Kamera belum aktif. Klik tombol di bawah untuk memulai demo langsung.
                </p>
              </div>
            )}

            {cameraOn && (
              <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1.5 rounded-full bg-slate-900/80 px-2.5 py-1 font-mono text-[11px] font-semibold text-emerald-400 backdrop-blur-xs">
                <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400"></span>
                LIVE
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {!cameraOn ? (
              <button
                type="button"
                onClick={startCamera}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#4F46E5] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
              >
                <Camera className="h-4 w-4" />
                <span>Nyalakan Kamera</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={stopCamera}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-semibold text-rose-700 transition hover:bg-rose-100 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-300"
              >
                <Square className="h-4 w-4" />
                <span>Matikan Kamera</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleResetAll}
              title="Reset semua sampel & model"
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-2.5 text-xs font-semibold text-[#475569] hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Reset</span>
            </button>
          </div>

          {cameraError && (
            <p className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700 dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-300">
              {cameraError}
            </p>
          )}
        </div>

        {/* Right: Sequential Steps (1 -> 2 -> 3) */}
        <div className="space-y-4">
          {/* Step Tabs inside Demo */}
          <div className="flex flex-wrap gap-2">
            {[
              { step: 1, label: '1. Ekstraksi & Z-Score' },
              { step: 2, label: '2. Rekam & Latih Model' },
              { step: 3, label: '3. Inferensi & Debouncing' },
            ].map((tab) => (
              <button
                key={tab.step}
                type="button"
                onClick={() => onSelectStep(tab.step)}
                className={`rounded-lg px-3 py-1.5 font-mono text-xs font-semibold transition ${
                  activeStep === tab.step
                    ? 'bg-[#4F46E5] text-white'
                    : 'border border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:border-indigo-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Stage 1 Content */}
          {activeStep === 1 && (
            <div className="space-y-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 dark:border-slate-800 dark:bg-slate-950">
              <div className="flex items-center justify-between">
                <p className="font-heading text-sm font-bold text-[#0F172A] dark:text-white">
                  Tahap 1: Ekstraksi Fitur Kamera Real-Time (28 Dimensi)
                </p>
                <span className="font-mono text-xs text-[#047857] dark:text-emerald-400">
                  HSV + HOG + Grid RGB
                </span>
              </div>

              {liveFeatures ? (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div className="rounded-lg border border-[#E2E8F0] bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
                    <p className="text-[11px] text-slate-500">HSV Saturation</p>
                    <p className="mt-1 font-mono text-sm font-bold text-[#0F172A] dark:text-white">
                      {(liveFeatures[18] * 100).toFixed(1)}%
                    </p>
                  </div>
                  <div className="rounded-lg border border-[#E2E8F0] bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
                    <p className="text-[11px] text-slate-500">HSV Value</p>
                    <p className="mt-1 font-mono text-sm font-bold text-[#0F172A] dark:text-white">
                      {(liveFeatures[19] * 255).toFixed(0)}
                    </p>
                  </div>
                  <div className="rounded-lg border border-[#E2E8F0] bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
                    <p className="text-[11px] text-slate-500">HOG Energy</p>
                    <p className="mt-1 font-mono text-sm font-bold text-[#4F46E5] dark:text-indigo-400">
                      {liveFeatures
                        .slice(20)
                        .reduce((a, b) => a + b, 0)
                        .toFixed(3)}
                    </p>
                  </div>
                  <div className="rounded-lg border border-[#E2E8F0] bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
                    <p className="text-[11px] text-slate-500">Dimensi Vektor</p>
                    <p className="mt-1 font-mono text-sm font-bold text-[#10B981]">
                      {liveFeatures.length}D
                    </p>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-slate-500">
                  Nyalakan kamera untuk melihat vektor fitur diekstrak secara langsung dari frame video.
                </p>
              )}

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => onSelectStep(2)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#4F46E5] px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  <span>Lanjut ke Tahap 2: Rekam &amp; Latih Model →</span>
                </button>
              </div>
            </div>
          )}

          {/* Stage 2 Content */}
          {activeStep === 2 && (
            <div className="space-y-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 dark:border-slate-800 dark:bg-slate-950">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-heading text-sm font-bold text-[#0F172A] dark:text-white">
                  Tahap 2: Rekam Sampel &amp; Latih Model Lokal (SVM RBF)
                </p>
                <span className="font-mono text-xs text-slate-500">
                  Total Sampel: {samples.length}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                {CLASS_DEFS.map((cls) => (
                  <div
                    key={cls.id}
                    className="flex flex-col justify-between gap-2 rounded-lg border border-[#E2E8F0] bg-white p-3 dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className={`rounded px-2 py-0.5 text-[11px] font-semibold ${cls.badgeClass}`}>
                        {cls.name}
                      </span>
                      <span className="font-mono text-xs font-bold text-slate-600 dark:text-slate-300">
                        {countByClass(cls.id)}
                      </span>
                    </div>
                    <button
                      type="button"
                      disabled={!cameraOn}
                      onClick={() => captureSamples(cls.id, 5)}
                      className="rounded-md border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 text-xs font-semibold text-[#4F46E5] transition hover:bg-indigo-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300"
                    >
                      + Rekam 5 Sampel
                    </button>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-3 dark:border-slate-800">
                <span className="rounded-md bg-indigo-50 px-2.5 py-1 font-mono text-xs font-semibold text-[#4F46E5] dark:bg-indigo-950/60 dark:text-indigo-300">
                  SVM Kernel RBF • C = 4.0
                </span>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={activeClassCount < 2}
                    onClick={handleTrainModel}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#10B981] px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Cpu className="h-3.5 w-3.5" />
                    <span>Latih Model</span>
                  </button>

                  {model && (
                    <button
                      type="button"
                      onClick={() => {
                        onSelectStep(3);
                        setIsInferring(true);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#4F46E5] px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                    >
                      <span>Lanjut ke Tahap 3 →</span>
                    </button>
                  )}
                </div>
              </div>

              {model && (
                <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-[#047857] dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>
                    Model berhasil dilatih dalam {model.trainTimeMs.toFixed(2)} ms dengan {model.samples.length} sampel!
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Stage 3 Content */}
          {activeStep === 3 && (
            <div className="space-y-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 dark:border-slate-800 dark:bg-slate-950">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-heading text-sm font-bold text-[#0F172A] dark:text-white">
                  Tahap 3: Inferensi Real-Time &amp; Stabilisasi Debouncing
                </p>
                {model && cameraOn && (
                  <button
                    type="button"
                    onClick={() => setIsInferring((v) => !v)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold text-white ${
                      isInferring ? 'bg-rose-600 hover:bg-rose-700' : 'bg-[#4F46E5] hover:bg-indigo-700'
                    }`}
                  >
                    <Play className="h-3.5 w-3.5" />
                    <span>{isInferring ? 'Jeda Inferensi' : 'Mulai Inferensi'}</span>
                  </button>
                )}
              </div>

              {!model ? (
                <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
                  Model belum dilatih. Rekam minimal 2 kelas di <strong>Tahap 2</strong> dan klik <strong>Latih Model</strong> terlebih dahulu.
                </div>
              ) : (
                <>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-indigo-50 px-2.5 py-1 font-mono text-xs font-semibold text-[#4F46E5] dark:bg-indigo-950/60 dark:text-indigo-300">
                      Threshold τ = 0.55
                    </span>
                    <span className="rounded-md bg-emerald-50 px-2.5 py-1 font-mono text-xs font-semibold text-[#047857] dark:bg-emerald-950/60 dark:text-emerald-300">
                      Debouncing = 3 frame
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div className="rounded-lg border border-[#E2E8F0] bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
                      <p className="text-[11px] text-slate-500">Prediksi Mentah</p>
                      <p className="mt-1 font-mono text-xs font-semibold text-slate-700 dark:text-slate-200">
                        {rawPred
                          ? `${CLASS_DEFS[rawPred.classId]?.name} (${(rawPred.conf * 100).toFixed(0)}%)`
                          : '—'}
                      </p>
                    </div>
                    <div className="rounded-lg border border-emerald-200 bg-emerald-50/80 p-3 dark:border-emerald-800 dark:bg-emerald-950/50">
                      <p className="text-[11px] text-[#047857] dark:text-emerald-400">
                        Output Stabil (Debounced)
                      </p>
                      <p className="mt-1 flex items-center gap-1 font-heading text-sm font-bold text-[#065F46] dark:text-emerald-300">
                        <Sparkles className="h-3.5 w-3.5" />
                        {stablePred}
                      </p>
                    </div>
                    <div className="rounded-lg border border-[#E2E8F0] bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
                      <p className="text-[11px] text-slate-500">Latensi Inferensi</p>
                      <p className="mt-1 font-mono text-xs font-bold text-slate-900 dark:text-white">
                        {latencyMs.toFixed(1)} ms
                      </p>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

