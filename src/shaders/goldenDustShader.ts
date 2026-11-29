import * as THREE from 'three';

export function createGoldenDustMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.NormalBlending,
    uniforms: {
      uTime: { value: 0 },
      uOpacity: { value: 1 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
      uColorGold: { value: new THREE.Color('#D4AF37') },
      uColorHighlight: { value: new THREE.Color('#F3E5AB') },
    },
    vertexShader: /* glsl */ `
      attribute float aScale;
      attribute float aPhase;
      uniform float uTime;
      uniform float uPixelRatio;
      varying float vPhase;
      varying float vTwinkle;

      void main() {
        vPhase = aPhase;
        vec3 pos = position;
        pos.x += sin(uTime * 0.42 + aPhase * 6.2831) * 0.14;
        pos.y += mod(uTime * 0.06 + aPhase, 1.0) * 0.35 - 0.175 + cos(uTime * 0.35 + aPhase * 4.0) * 0.08;
        pos.z += sin(uTime * 0.28 + aPhase * 3.14) * 0.1;

        vTwinkle = 0.55 + 0.45 * sin(uTime * 1.9 + aPhase * 12.566);

        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        gl_PointSize = aScale * uPixelRatio * (110.0 / max(-mvPosition.z, 0.5));
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uOpacity;
      uniform vec3 uColorGold;
      uniform vec3 uColorHighlight;
      varying float vPhase;
      varying float vTwinkle;

      void main() {
        vec2 cxy = 2.0 * gl_PointCoord - 1.0;
        float r = dot(cxy, cxy);
        if (r > 1.0) discard;

        float core = exp(-r * 5.2);
        float halo = smoothstep(1.0, 0.0, sqrt(r)) * 0.55;
        float alpha = (core * 0.9 + halo) * vTwinkle * uOpacity * 0.72;
        vec3 col = mix(uColorGold, uColorHighlight, core * 0.75);

        gl_FragColor = vec4(col, alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
}
