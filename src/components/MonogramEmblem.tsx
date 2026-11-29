import React from 'react';

interface MonogramEmblemProps {
  className?: string;
  customUrl?: string;
}

/**
 * Vector SVG representation of the interlaced Arabic calligraphic monogram
 * (Ain 'ع' for Alya & Alif 'ا' for Ieman) matching public/images/monogram.jpeg:
 * deep burgundy (#5C1622) strokes with warm metallic gold (#D4AF37) inlay lines.
 */
export const MONOGRAM_SVG_MARKUP = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 460" fill="none">
  <defs>
    <linearGradient id="goldInlay" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#F3E5AB" />
      <stop offset="45%" stop-color="#D4AF37" />
      <stop offset="100%" stop-color="#B08924" />
    </linearGradient>
    <filter id="softShadow" x="-10%" y="-10%" width="120%" height="120%">
      <feDropShadow dx="0" dy="3" stdDeviation="4" flood-color="#3B1E22" flood-opacity="0.16" />
    </filter>
  </defs>
  <g filter="url(#softShadow)">
    <!-- Small Arabic Ya/Hamza accent above -->
    <path d="M214 96 C204 90, 198 100, 206 108 C196 112, 194 120, 204 122 C214 124, 224 114, 222 104 Z" fill="#5C1622" stroke="#D4AF37" stroke-width="1.2"/>

    <!-- Interlaced 'ع' (Ain) sweeping curve + bowl -->
    <path
      d="M206 86
         C176 70, 134 90, 136 128
         C138 164, 178 184, 232 194
         C286 204, 316 238, 304 282
         C290 334, 234 374, 168 370
         C112 366, 74 326, 78 272
         C82 224, 120 190, 172 178"
      stroke="#5C1622"
      stroke-width="26"
      stroke-linecap="round"
      stroke-linejoin="round"
    />

    <!-- Decorative lower-left calligraphic tail (Alif-Lam / flourish) -->
    <path
      d="M174 226 C158 242, 136 254, 118 260 C128 244, 148 228, 168 214 Z"
      fill="#5C1622"
    />

    <!-- Vertical 'ا' (Alif) piercing cleanly with angled nib finial -->
    <path
      d="M236 74 L244 84 L244 352 L234 374 L228 360 L228 84 Z"
      fill="#5C1622"
    />
    <!-- Top right serif flick on Alif -->
    <path d="M242 98 L254 110 L244 114 Z" fill="#5C1622" />

    <!-- Gold inner filigree lines matching the uploaded monogram artwork -->
    <path
      d="M203 86
         C175 72, 137 91, 139 128
         C141 163, 180 182, 233 192
         C284 202, 314 237, 302 281
         C288 332, 233 372, 169 368
         C114 364, 78 325, 81 272
         C85 225, 122 191, 173 179"
      stroke="url(#goldInlay)"
      stroke-width="3.2"
      stroke-linecap="round"
      fill="none"
    />
    <path
      d="M236 82 L236 364"
      stroke="url(#goldInlay)"
      stroke-width="2.8"
      stroke-linecap="round"
    />
    <!-- Subtle outer rim highlights -->
    <path
      d="M174 226 C158 242, 136 254, 118 260"
      stroke="url(#goldInlay)"
      stroke-width="1.6"
      stroke-linecap="round"
    />
  </g>
</svg>
`;

export function renderMonogramToCanvas(size = 1024): Promise<HTMLCanvasElement> {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      reject(new Error('2D context unavailable'));
      return;
    }
    const svgBlob = new Blob([MONOGRAM_SVG_MARKUP], {
      type: 'image/svg+xml;charset=utf-8',
    });
    const url = URL.createObjectURL(svgBlob);
    const img = new Image();
    img.onload = () => {
      ctx.clearRect(0, 0, size, size);
      const drawW = size * 0.84;
      const drawH = (drawW * 460) / 400;
      const dx = (size - drawW) * 0.5;
      const dy = (size - drawH) * 0.5;
      ctx.drawImage(img, dx, dy, drawW, drawH);
      URL.revokeObjectURL(url);
      resolve(canvas);
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(url);
      reject(err);
    };
    img.src = url;
  });
}

export const MonogramEmblem: React.FC<MonogramEmblemProps> = ({
  className = 'w-24 h-24',
  customUrl,
}) => {
  if (customUrl) {
    return (
      <img
        src={customUrl}
        alt="Monogram Alya & Ieman"
        className={`object-contain select-none ${className}`}
        draggable={false}
      />
    );
  }

  return (
    <svg
      viewBox="0 0 400 460"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`select-none ${className}`}
      aria-label="Monogram Alya & Ieman"
    >
      <defs>
        <linearGradient id="goldInlayReact" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F3E5AB" />
          <stop offset="45%" stopColor="#D4AF37" />
          <stop offset="100%" stopColor="#B08924" />
        </linearGradient>
      </defs>
      <g>
        <path
          d="M214 96 C204 90, 198 100, 206 108 C196 112, 194 120, 204 122 C214 124, 224 114, 222 104 Z"
          fill="#5C1622"
          stroke="#D4AF37"
          strokeWidth="1.2"
        />
        <path
          d="M206 86 C176 70, 134 90, 136 128 C138 164, 178 184, 232 194 C286 204, 316 238, 304 282 C290 334, 234 374, 168 370 C112 366, 74 326, 78 272 C82 224, 120 190, 172 178"
          stroke="#5C1622"
          strokeWidth="26"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M174 226 C158 242, 136 254, 118 260 C128 244, 148 228, 168 214 Z"
          fill="#5C1622"
        />
        <path
          d="M236 74 L244 84 L244 352 L234 374 L228 360 L228 84 Z"
          fill="#5C1622"
        />
        <path d="M242 98 L254 110 L244 114 Z" fill="#5C1622" />
        <path
          d="M203 86 C175 72, 137 91, 139 128 C141 163, 180 182, 233 192 C284 202, 314 237, 302 281 C288 332, 233 372, 169 368 C114 364, 78 325, 81 272 C85 225, 122 191, 173 179"
          stroke="url(#goldInlayReact)"
          strokeWidth="3.2"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M236 82 L236 364"
          stroke="url(#goldInlayReact)"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <path
          d="M174 226 C158 242, 136 254, 118 260"
          stroke="url(#goldInlayReact)"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
};
