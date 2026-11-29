import * as THREE from 'three';
import type { WeddingAssets } from '../types/wedding';
import { renderMonogramToCanvas } from '../components/MonogramEmblem';

export interface StageTextures {
  heroStem: THREE.Texture;
  monogram: THREE.Texture;
  floralBottom: THREE.Texture;
  floralLeft: THREE.Texture;
  floralRight: THREE.Texture;
  sunbird: THREE.Texture;
  butterfly: THREE.Texture;
  dispose: () => void;
}

const textureLoader = new THREE.TextureLoader();

export async function loadColorTexture(url: string): Promise<THREE.Texture> {
  const tex = await textureLoader.loadAsync(url);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function loadHtmlImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (e) => reject(e);
    img.src = url;
  });
}

/**
 * Removes the exterior cream paper background via a fast 4-edge BFS flood fill
 * while keeping interior highlights (butterfly wing spots, sunbird eye ring) intact.
 */
export async function loadFloodFillCutoutTexture(
  url: string,
  maxDim = 640
): Promise<THREE.Texture> {
  const img = await loadHtmlImage(url);
  const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
  const w = Math.max(1, Math.round(img.width * scale));
  const h = Math.max(1, Math.round(img.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) {
    return loadColorTexture(url);
  }

  ctx.drawImage(img, 0, 0, w, h);
  const imageData = ctx.getImageData(0, 0, w, h);
  const data = imageData.data;

  // Sample corner background color (average of 4 corners)
  const cornerIdx = [
    0,
    (w - 1) * 4,
    (h - 1) * w * 4,
    ((h - 1) * w + (w - 1)) * 4,
  ];
  let bgR = 0;
  let bgG = 0;
  let bgB = 0;
  for (const idx of cornerIdx) {
    bgR += data[idx];
    bgG += data[idx + 1];
    bgB += data[idx + 2];
  }
  bgR /= 4;
  bgG /= 4;
  bgB /= 4;

  const total = w * h;
  const visited = new Uint8Array(total);
  const bgMask = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const isBackgroundLike = (pixelIndex: number, tol: number): boolean => {
    const i = pixelIndex * 4;
    const dr = data[i] - bgR;
    const dg = data[i + 1] - bgG;
    const db = data[i + 2] - bgB;
    const dist = Math.sqrt(dr * dr + dg * dg + db * db);
    // Also require relatively high luminance so dark outlines are never breached
    const lum = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
    return dist < tol && lum > 205;
  };

  const enqueue = (idx: number) => {
    if (visited[idx]) return;
    visited[idx] = 1;
    if (isBackgroundLike(idx, 56)) {
      bgMask[idx] = 1;
      queue[tail++] = idx;
    }
  };

  for (let x = 0; x < w; x++) {
    enqueue(x);
    enqueue((h - 1) * w + x);
  }
  for (let y = 1; y < h - 1; y++) {
    enqueue(y * w);
    enqueue(y * w + (w - 1));
  }

  while (head < tail) {
    const cur = queue[head++];
    const cx = cur % w;
    const cy = (cur - cx) / w;

    if (cx > 0) enqueue(cur - 1);
    if (cx < w - 1) enqueue(cur + 1);
    if (cy > 0) enqueue(cur - w);
    if (cy < h - 1) enqueue(cur + w);
  }

  // Zero out exterior background & gently feather 1px boundary pixels
  for (let idx = 0; idx < total; idx++) {
    if (bgMask[idx]) {
      data[idx * 4 + 3] = 0;
    } else {
      const cx = idx % w;
      const cy = (idx - cx) / w;
      const touchesBg =
        (cx > 0 && bgMask[idx - 1]) ||
        (cx < w - 1 && bgMask[idx + 1]) ||
        (cy > 0 && bgMask[idx - w]) ||
        (cy < h - 1 && bgMask[idx + w]);
      if (touchesBg && isBackgroundLike(idx, 78)) {
        data[idx * 4 + 3] = 75;
      }
    }
  }

  ctx.putImageData(imageData, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

async function loadMonogramTexture(customUrl: string): Promise<THREE.Texture> {
  if (customUrl) {
    return loadColorTexture(customUrl);
  }
  const canvas = await renderMonogramToCanvas(1024);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

export async function loadStageTextures(
  assets: WeddingAssets
): Promise<StageTextures> {
  const [
    heroStem,
    monogram,
    floralBottom,
    floralLeft,
    floralRight,
    sunbird,
    butterfly,
  ] = await Promise.all([
    loadColorTexture(assets.heroStemUrl),
    loadMonogramTexture(assets.monogramUrl),
    loadColorTexture(assets.floralBottomUrl),
    loadColorTexture(assets.floralLeftUrl),
    loadColorTexture(assets.floralRightUrl),
    loadFloodFillCutoutTexture(assets.sunbirdUrl, 640),
    loadFloodFillCutoutTexture(assets.butterflyUrl, 640),
  ]);

  return {
    heroStem,
    monogram,
    floralBottom,
    floralLeft,
    floralRight,
    sunbird,
    butterfly,
    dispose: () => {
      heroStem.dispose();
      monogram.dispose();
      floralBottom.dispose();
      floralLeft.dispose();
      floralRight.dispose();
      sunbird.dispose();
      butterfly.dispose();
    },
  };
}
