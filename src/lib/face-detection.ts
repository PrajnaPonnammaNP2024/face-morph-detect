/* faceMorphDetector.ts – Improved & False-Positive-Optimized
--------------------------------------------------------------------
Version: Stable Morph Detection v3.3
Improvements:
 - Fixed TypeScript “unknown type” errors
 - Strong typing for analysis & fallback
 - Reduced false positives for real images
 - Robust edge + discontinuity + compression heuristics
 - Optional classifier (HuggingFace)
--------------------------------------------------------------------
*/

import { pipeline, env } from '@huggingface/transformers';

// Configure environment
env.allowLocalModels = false;
env.useBrowserCache = true;

// Classifier instance
let imageClassifier: any = null;

/* -----------------------------------------------------
   Result Interface
------------------------------------------------------*/
export interface DetectionResult {
  result: 'real' | 'morphed';
  confidence: number;
  processingTime: number;
  details?: {
    edgeVariance?: number;
    discontinuityScore?: number;
    classifierTopScore?: number | null;
    classifierTopLabel?: string | null;
    suspiciousFactors?: number;
  };
}

/* -----------------------------------------------------
   Additional Typed Interfaces
------------------------------------------------------*/
interface ArtifactMetrics {
  edgeVariance: number;
  discontinuityScore: number;
}

interface AnalyzeParams {
  artifactMetrics: ArtifactMetrics;
  classifierTopScore: number | null;
  classifierTopLabel: string | null;
  image: HTMLImageElement;
  file: File;
}

interface AnalysisResult {
  isMorphed: boolean;
  confidence: number;
  suspiciousFactors: number;
}

interface FallbackResult {
  isMorphed: boolean;
  confidence: number;
}

/* -----------------------------------------------------
   Initialize HuggingFace Classifier
------------------------------------------------------*/
export async function initializeDetector() {
  if (!imageClassifier) {
    try {
      console.log('Loading optional image-classification model…');
      imageClassifier = await pipeline(
        'image-classification',
        'microsoft/resnet-50',
        { device: 'webgpu' }
      );
    } catch (err) {
      console.warn('Classifier unavailable, continuing without it.', err);
      imageClassifier = null;
    }
  }
  return imageClassifier;
}

/* -----------------------------------------------------
   Main Detection Pipeline
------------------------------------------------------*/
export async function detectFaceMorphing(imageFile: File): Promise<DetectionResult> {
  const startTime = performance.now();

  const loadImage = (file: File): Promise<HTMLImageElement> => {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        img.width = img.naturalWidth;
        img.height = img.naturalHeight;
        URL.revokeObjectURL(url);
        resolve(img);
      };
      img.onerror = () => reject(new Error('Image load failed'));
      img.src = url;
    });
  };

  try {
    const img = await loadImage(imageFile);

    let classifierTopScore: number | null = null;
    let classifierTopLabel: string | null = null;

    try {
      const classifier = await initializeDetector();
      if (classifier) {
        const results = await classifier(imageFile);
        if (Array.isArray(results) && results.length > 0) {
          classifierTopScore = results[0].score ?? null;
          classifierTopLabel = results[0].label ?? null;
        }
      }
    } catch {}

    const artifacts = detectImageArtifacts(img);

    const analysis = analyzeForMorphingFromArtifacts({
      artifactMetrics: artifacts,
      classifierTopScore,
      classifierTopLabel,
      image: img,
      file: imageFile
    });

    const processingTime = (performance.now() - startTime) / 1000;

    return {
      result: analysis.isMorphed ? 'morphed' : 'real',
      confidence: analysis.confidence,
      processingTime,
      details: {
        edgeVariance: artifacts.edgeVariance,
        discontinuityScore: artifacts.discontinuityScore,
        classifierTopScore,
        classifierTopLabel,
        suspiciousFactors: analysis.suspiciousFactors
      }
    };

  } catch (err) {
    console.error('Detection error:', err);

    const fallback = await performFallbackAnalysis(imageFile);
    const processingTime = (performance.now() - startTime) / 1000;

    return {
      result: fallback.isMorphed ? 'morphed' : 'real',
      confidence: fallback.confidence,
      processingTime
    };
  }
}

/* -----------------------------------------------------
   Artifact Detection (Sobel + Color Discontinuity)
------------------------------------------------------*/
function detectImageArtifacts(image: HTMLImageElement): ArtifactMetrics {
  const MAX_PIXELS = 1600 * 1600;

  let w = image.width;
  let h = image.height;
  const total = w * h;

  if (total > MAX_PIXELS) {
    const scale = Math.sqrt(MAX_PIXELS / total);
    w = Math.round(w * scale);
    h = Math.round(h * scale);
  }

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;

  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(image, 0, 0, w, h);

  const { data } = ctx.getImageData(0, 0, w, h);

  const gray = new Float32Array(w * h);

  for (let i = 0, j = 0; i < data.length; i += 4, j++) {
    gray[j] = (data[i] + data[i + 1] + data[i + 2]) / 3;
  }

  const sobelX = [-1, 0, 1, -2, 0, 2, -1, 0, 1];
  const sobelY = [-1, -2, -1, 0, 0, 0, 1, 2, 1];

  const edges: number[] = [];

  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      let gx = 0, gy = 0, k = 0;

      for (let ky = -1; ky <= 1; ky++) {
        for (let kx = -1; kx <= 1; kx++, k++) {
          const sample = gray[(y + ky) * w + (x + kx)];
          gx += sample * sobelX[k];
          gy += sample * sobelY[k];
        }
      }

      edges.push(Math.hypot(gx, gy));
    }
  }

  const avg = edges.reduce((a, b) => a + b, 0) / edges.length;
  const variance = edges.reduce((acc, v) => acc + (v - avg) ** 2, 0) / edges.length;

  let spikes = 0;
  const THRESH = 48;
  const pixels = w * h;

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i], g = data[i + 1], b = data[i + 2];
    const mean = (r + g + b) / 3;
    if (
      Math.abs(r - mean) > THRESH ||
      Math.abs(g - mean) > THRESH ||
      Math.abs(b - mean) > THRESH
    ) spikes++;
  }

  return {
    edgeVariance: variance,
    discontinuityScore: spikes / pixels
  };
}

/* -----------------------------------------------------
   Morphing Logic (False-positive optimized)
------------------------------------------------------*/
function analyzeForMorphingFromArtifacts({
  artifactMetrics,
  classifierTopScore,
  classifierTopLabel,
  image,
  file
}: AnalyzeParams): AnalysisResult {
  const { edgeVariance, discontinuityScore } = artifactMetrics;
  let suspicious = 0;

  const EDGE_WEAK = 1800;
  const EDGE_STRONG = 3000;

  if (edgeVariance > EDGE_STRONG) suspicious += 1.4;
  else if (edgeVariance > EDGE_WEAK) suspicious += 0.6;

  const DISC_WEAK = 0.032;
  const DISC_STRONG = 0.048;

  if (discontinuityScore > DISC_STRONG) suspicious += 1.2;
  else if (discontinuityScore > DISC_WEAK) suspicious += 0.5;

  if (classifierTopScore != null) {
    if (classifierTopScore < 0.45) suspicious += 0.4;

    const label = (classifierTopLabel || '').toLowerCase();
    const isFaceLike =
      label.includes('person') ||
      label.includes('face') ||
      label.includes('head');

    if (!isFaceLike) suspicious += 0.25;
    else suspicious -= 0.15; // natural face consistency bonus
  }

  const pixels = image.width * image.height;
  const compression = file.size / Math.max(1, pixels);

  if (compression < 0.03 || compression > 3.5) suspicious += 0.25;
  if (image.width < 120 || image.height < 120) suspicious += 0.4;

  if (edgeVariance < 1500 && discontinuityScore < 0.03) {
    suspicious -= 0.35;
  }

  suspicious = Math.max(0, suspicious);

  const isMorphed =
    suspicious >= 1.6 ||
    edgeVariance > EDGE_STRONG * 1.15 ||
    discontinuityScore > DISC_STRONG * 1.15;

  let morphConf = isMorphed
    ? 0.45 + suspicious * 0.18 + discontinuityScore * 2.2
    : 0.25 - suspicious * 0.12;

  morphConf = Math.min(0.98, Math.max(0.02, morphConf));

  return {
    isMorphed,
    confidence: parseFloat(morphConf.toFixed(3)),
    suspiciousFactors: suspicious
  };
}

/* -----------------------------------------------------
   Fallback (Fully Typed)
------------------------------------------------------*/
async function performFallbackAnalysis(file: File): Promise<FallbackResult> {
  return new Promise<FallbackResult>(resolve => {
    const url = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      URL.revokeObjectURL(url);

      const px = img.width * img.height;
      const ratio = img.width / img.height;
      const compression = file.size / Math.max(1, px);

      let s = 0;

      if (img.width < 100 || img.height < 100) s++;
      if (ratio < 0.65 || ratio > 1.7) s++;
      if (compression < 0.02 || compression > 3.5) s++;

      const isMorphed = s >= 2;
      const conf = isMorphed ? 0.55 + s * 0.1 : 0.4 - s * 0.1;

      resolve({
        isMorphed,
        confidence: parseFloat(
          Math.min(0.98, Math.max(0.02, conf)).toFixed(3)
        )
      });
    };

    img.onerror = () => resolve({ isMorphed: false, confidence: 0.5 });
    img.src = url;
  });
}
