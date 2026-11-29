import * as THREE from 'three';

export type BotanicalAnchorMode = 0 | 1 | 2 | 3 | 4;

export interface BotanicalMaterialOptions {
  map: THREE.Texture;
  bgColor?: string;
  revealDir?: [number, number];
  uvRect?: [number, number, number, number];
  anchorMode?: BotanicalAnchorMode;
  swayAmp?: number;
  keyThreshold?: number;
  keySoftness?: number;
}

/**
 * Combined Botanical Growth Reveal + Breeze Vertex Sway + Cream Paper Keying shader.
 * anchorMode:
 *   0 = stem root anchored at bottom-left
 *   1 = bottom edge pinned (floral-bottom)
 *   2 = left edge pinned (floral-left)
 *   3 = right edge pinned (floral-right)
 *   4 = top-right corner pinned (hanging bellflowers)
 */
export function createBotanicalMaterial(
  options: BotanicalMaterialOptions
): THREE.ShaderMaterial {
  const {
    map,
    bgColor = '#FDF9F0',
    revealDir = [0.7, 0.7],
    uvRect = [0, 0, 1, 1],
    anchorMode = 0,
    swayAmp = 0.028,
    keyThreshold = 0.085,
    keySoftness = 0.065,
  } = options;

  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: {
      uMap: { value: map },
      uTime: { value: 0 },
      uProgress: { value: 0 },
      uOpacity: { value: 1 },
      uBgColor: { value: new THREE.Color(bgColor) },
      uRevealDir: { value: new THREE.Vector2(revealDir[0], revealDir[1]) },
      uUvRect: {
        value: new THREE.Vector4(uvRect[0], uvRect[1], uvRect[2], uvRect[3]),
      },
      uAnchorMode: { value: anchorMode },
      uSwayAmp: { value: swayAmp },
      uKeyThreshold: { value: keyThreshold },
      uKeySoftness: { value: keySoftness },
    },
    vertexShader: /* glsl */ `
      uniform float uTime;
      uniform float uAnchorMode;
      uniform float uSwayAmp;
      varying vec2 vUv;

      void main() {
        vUv = uv;
        vec3 pos = position;

        float pin = 0.0;
        if (uAnchorMode < 0.5) {
          // 0: bottom-left stem root anchored
          pin = smoothstep(0.05, 0.95, uv.x * 0.5 + uv.y * 0.7);
        } else if (uAnchorMode < 1.5) {
          // 1: bottom edge pinned
          pin = smoothstep(0.04, 0.9, uv.y);
        } else if (uAnchorMode < 2.5) {
          // 2: left edge pinned
          pin = smoothstep(0.05, 0.85, uv.x);
        } else if (uAnchorMode < 3.5) {
          // 3: right edge pinned
          pin = smoothstep(0.05, 0.85, 1.0 - uv.x);
        } else {
          // 4: top-right corner pinned for hanging bellflowers
          pin = smoothstep(0.05, 0.95, 1.0 - uv.y) * smoothstep(0.0, 0.7, 1.0 - uv.x * 0.5);
        }

        float breeze1 = sin(uTime * 1.15 + uv.y * 4.2 + uv.x * 2.5);
        float breeze2 = cos(uTime * 0.8 + uv.x * 3.1 - uv.y * 2.0);
        pos.x += breeze1 * uSwayAmp * pin;
        pos.y += breeze2 * uSwayAmp * 0.45 * pin;
        pos.z += sin(uTime * 1.4 + uv.x * 3.0 + uv.y * 2.0) * uSwayAmp * 0.5 * pin;

        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap;
      uniform float uProgress;
      uniform float uOpacity;
      uniform vec3 uBgColor;
      uniform vec2 uRevealDir;
      uniform vec4 uUvRect;
      uniform float uKeyThreshold;
      uniform float uKeySoftness;
      varying vec2 vUv;

      float hash21(vec2 p) {
        p = fract(p * vec2(127.1, 311.7));
        p += dot(p, p + 34.23);
        return fract(p.x * p.y);
      }

      float noise2d(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        float a = hash21(i);
        float b = hash21(i + vec2(1.0, 0.0));
        float c = hash21(i + vec2(0.0, 1.0));
        float d = hash21(i + vec2(1.0, 1.0));
        return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
      }

      void main() {
        vec2 sampleUv = uUvRect.xy + vUv * uUvRect.zw;
        vec4 tex = texture2D(uMap, sampleUv);

        // Cream paper color-distance keying with soft feathering
        float colorDist = distance(tex.rgb, uBgColor);
        float lum = dot(tex.rgb, vec3(0.299, 0.587, 0.114));
        // Protect pure cream highlights inside white jasmine/plumeria petals near center-lines
        float bgFactor = smoothstep(uKeyThreshold, uKeyThreshold + uKeySoftness, colorDist);
        float shadowBoost = smoothstep(0.95, 0.80, lum);
        float keyedAlpha = clamp(max(bgFactor, shadowBoost * 0.85), 0.0, 1.0) * tex.a;

        // Organic botanical growth reveal mask
        float n = noise2d(vUv * 9.0) * 0.16 + noise2d(vUv * 22.0) * 0.06;
        vec2 dir = normalize(uRevealDir + vec2(0.0001));
        vec2 centered = vUv;
        float proj = 0.0;
        if (dir.x < 0.0) centered.x = 1.0 - vUv.x;
        if (dir.y < 0.0) centered.y = 1.0 - vUv.y;
        proj = dot(centered, abs(dir)) / max(abs(dir.x) + abs(dir.y), 0.001);

        float edge = uProgress * 1.24 - 0.12;
        float revealMask = smoothstep(proj - 0.12, proj + 0.04, edge + (n - 0.11));

        // Feather outer frame edge slightly so no hard rectangle border appears
        float frameFade =
          smoothstep(0.0, 0.025, vUv.x) *
          smoothstep(0.0, 0.025, 1.0 - vUv.x) *
          smoothstep(0.0, 0.025, vUv.y) *
          smoothstep(0.0, 0.025, 1.0 - vUv.y);

        float finalAlpha = keyedAlpha * revealMask * frameFade * uOpacity;
        if (finalAlpha < 0.005) discard;

        gl_FragColor = vec4(tex.rgb, finalAlpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
}
