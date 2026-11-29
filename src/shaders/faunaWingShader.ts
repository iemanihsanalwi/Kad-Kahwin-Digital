import * as THREE from 'three';

export type FaunaMode = 0 | 1; // 0 = butterfly, 1 = sunbird

/**
 * Procedural wing-flap vertex deformation shader hinged along a central body axis.
 * - Butterfly (mode 0): symmetric flap around central body diagonal axis.
 * - Sunbird (mode 1): rapid wingbeat on the upper-left wing cluster while stabilizing body/beak.
 */
export function createFaunaWingMaterial(
  map: THREE.Texture,
  mode: FaunaMode
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: {
      uMap: { value: map },
      uTime: { value: 0 },
      uOpacity: { value: 1 },
      uFlapSpeed: { value: mode === 0 ? 11.5 : 22.0 },
      uFlapAmp: { value: mode === 0 ? 0.42 : 0.24 },
      uMode: { value: mode },
      uRest: { value: 0 },
    },
    vertexShader: /* glsl */ `
      uniform float uTime;
      uniform float uFlapSpeed;
      uniform float uFlapAmp;
      uniform float uMode;
      uniform float uRest;
      varying vec2 vUv;

      void main() {
        vUv = uv;
        vec3 pos = position;

        float activeAmp = mix(uFlapAmp, uFlapAmp * 0.18, uRest);
        float wave = sin(uTime * uFlapSpeed);

        if (uMode < 0.5) {
          // Butterfly: body axis centered at (0.51, 0.48), angled ~ -0.44 rad
          vec2 c = uv - vec2(0.51, 0.48);
          float angle = 0.44;
          float ca = cos(angle);
          float sa = sin(angle);
          float rx = c.x * ca - c.y * sa;
          float distFromSpine = abs(rx);
          float hinge = smoothstep(0.025, 0.36, distFromSpine);

          // Fold wingtips inward horizontally + lift along Z
          float flap = (wave * 0.55 + 0.35) * activeAmp;
          pos.x -= sign(pos.x) * abs(pos.x) * max(flap, 0.0) * 0.48 * hinge;
          pos.z += flap * 0.38 * hinge;
          pos.y += wave * 0.03 * hinge;
        } else {
          // Sunbird: wings extend to upper-left of shoulder (0.46, 0.48)
          float wingMask = smoothstep(0.50, 0.14, uv.x) * smoothstep(0.32, 0.72, uv.y);
          pos.y += wave * activeAmp * 0.34 * wingMask;
          pos.z += wave * activeAmp * 0.26 * wingMask;
          pos.x += cos(uTime * uFlapSpeed) * activeAmp * 0.08 * wingMask;
        }

        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap;
      uniform float uOpacity;
      varying vec2 vUv;

      void main() {
        vec4 tex = texture2D(uMap, vUv);
        float alpha = tex.a * uOpacity;
        if (alpha < 0.01) discard;
        gl_FragColor = vec4(tex.rgb, alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
}
