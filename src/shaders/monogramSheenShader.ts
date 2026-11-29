import * as THREE from 'three';

export function createMonogramSheenMaterial(
  map: THREE.Texture
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uMap: { value: map },
      uTime: { value: 0 },
      uProgress: { value: 0 },
      uOpacity: { value: 1 },
      uSheenProgress: { value: 0 },
      uSheenColor: { value: new THREE.Color('#F5DF98') },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap;
      uniform float uTime;
      uniform float uProgress;
      uniform float uOpacity;
      uniform float uSheenProgress;
      uniform vec3 uSheenColor;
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
        return mix(
          mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x),
          mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x),
          f.y
        );
      }

      void main() {
        vec4 tex = texture2D(uMap, vUv);
        if (tex.a < 0.01) discard;

        // Brush/calligraphic wipe reveal from top-right to bottom-left + radial core
        float diag = (1.0 - vUv.y) * 0.65 + (1.0 - vUv.x) * 0.35;
        float n = noise2d(vUv * 12.0) * 0.12;
        float revealEdge = uProgress * 1.28 - 0.14;
        float revealMask = smoothstep(diag - 0.12, diag + 0.04, revealEdge + (n - 0.06));

        // Identify gold-toned filigree pixels vs deep burgundy body
        float goldScore = smoothstep(0.08, 0.32, tex.g - tex.b) * smoothstep(0.32, 0.62, tex.r);

        // Moving metallic specular sheen band
        float sweepCoord = vUv.x * 0.72 + vUv.y * 0.68;
        float sweepPos = fract(uSheenProgress) * 1.8 - 0.4;
        float band = exp(-pow((sweepCoord - sweepPos) * 7.0, 2.0));
        float subtlePulse = 0.08 * (0.5 + 0.5 * sin(uTime * 2.2));

        vec3 col = tex.rgb;
        col += uSheenColor * band * (0.18 + goldScore * 0.95);
        col += uSheenColor * goldScore * subtlePulse;

        float alpha = tex.a * revealMask * uOpacity;
        if (alpha < 0.005) discard;

        gl_FragColor = vec4(col, alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
}
