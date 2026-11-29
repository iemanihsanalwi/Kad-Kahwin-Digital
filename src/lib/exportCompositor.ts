import { toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';

export const EXPORT_WIDTH = 1080;
export const EXPORT_HEIGHT = 1920;

export async function waitForRenderFrames(frames = 2): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }
  for (let i = 0; i < frames; i++) {
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
  }
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

/**
 * Composites the live WebGL canvas + HTML typography overlay into a crisp
 * 1080x1920 (9:16) canvas ready for PNG/JPEG download or jsPDF embedding.
 */
export async function compositeSceneToCanvas(
  webglCanvas: HTMLCanvasElement,
  overlayEl: HTMLDivElement,
  width = EXPORT_WIDTH,
  height = EXPORT_HEIGHT
): Promise<HTMLCanvasElement> {
  await waitForRenderFrames(2);

  const out = document.createElement('canvas');
  out.width = width;
  out.height = height;
  const ctx = out.getContext('2d');
  if (!ctx) {
    throw new Error('2D canvas context unavailable');
  }

  // 1. Warm cream paper base
  ctx.fillStyle = '#FDFBF7';
  ctx.fillRect(0, 0, width, height);

  // 2. Draw WebGL canvas (preserveDrawingBuffer: true)
  ctx.drawImage(webglCanvas, 0, 0, width, height);

  // 3. Capture transparent HTML typography overlay at high pixelRatio
  const rect = overlayEl.getBoundingClientRect();
  const scaleRatio = rect.width > 0 ? width / rect.width : 3;

  const overlayDataUrl = await toPng(overlayEl, {
    backgroundColor: 'transparent',
    pixelRatio: scaleRatio,
    cacheBust: true,
    width: rect.width,
    height: rect.height,
  });

  const overlayImg = await loadImage(overlayDataUrl);
  ctx.drawImage(overlayImg, 0, 0, width, height);

  return out;
}

export function downloadCanvasImage(
  canvas: HTMLCanvasElement,
  filename: string,
  format: 'png' | 'jpeg'
): void {
  const mime = format === 'png' ? 'image/png' : 'image/jpeg';
  const quality = format === 'png' ? undefined : 0.94;
  const dataUrl = canvas.toDataURL(mime, quality);

  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

export type PdfPagePreset = '9x16' | 'a5' | 'a6';

export function exportMultiPagePdf(
  pages: HTMLCanvasElement[],
  preset: PdfPagePreset,
  filename: string
): void {
  if (!pages.length) return;

  // Dimensions in mm
  let pageW = 108;
  let pageH = 192;
  if (preset === 'a5') {
    pageW = 148;
    pageH = 210;
  } else if (preset === 'a6') {
    pageW = 105;
    pageH = 148;
  }

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: [pageW, pageH],
    compress: true,
  });

  pages.forEach((canvas, index) => {
    if (index > 0) {
      pdf.addPage([pageW, pageH], 'portrait');
    }

    // Cream margin background for A5/A6 if aspect differs slightly from 9:16
    pdf.setFillColor('#FDFBF7');
    pdf.rect(0, 0, pageW, pageH, 'F');

    const imgAspect = canvas.width / canvas.height;
    const pageAspect = pageW / pageH;

    let drawW = pageW;
    let drawH = pageH;
    let offsetX = 0;
    let offsetY = 0;

    if (Math.abs(imgAspect - pageAspect) > 0.01) {
      if (pageAspect > imgAspect) {
        drawH = pageH;
        drawW = drawH * imgAspect;
        offsetX = (pageW - drawW) / 2;
      } else {
        drawW = pageW;
        drawH = drawW / imgAspect;
        offsetY = (pageH - drawH) / 2;
      }
    }

    const imgData = canvas.toDataURL('image/jpeg', 0.94);
    pdf.addImage(imgData, 'JPEG', offsetX, offsetY, drawW, drawH, undefined, 'FAST');
  });

  pdf.save(filename);
}
