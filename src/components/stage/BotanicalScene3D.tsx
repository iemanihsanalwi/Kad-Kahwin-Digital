import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import type { TimelineState, WeddingAssets } from '../../types/wedding';
import { loadStageTextures, type StageTextures } from '../../lib/textures';
import { createPaperBackdropMaterial } from '../../shaders/paperBackdropShader';
import { createGoldenDustMaterial } from '../../shaders/goldenDustShader';
import { createBotanicalMaterial } from '../../shaders/botanicalShader';
import { createMonogramSheenMaterial } from '../../shaders/monogramSheenShader';
import { createFaunaWingMaterial } from '../../shaders/faunaWingShader';
import {
  BUTTERFLY_FLIGHT_CURVE,
  SUNBIRD_FLIGHT_CURVE,
  sampleFaunaPose,
} from '../../timeline/masterTimeline';

interface BotanicalScene3DProps {
  assets: WeddingAssets;
  stateRef: React.MutableRefObject<TimelineState>;
  disableParallax?: boolean;
  onReady?: () => void;
  onCanvasCreated?: (canvas: HTMLCanvasElement) => void;
}

function GoldenDustParticles({
  stateRef,
}: {
  stateRef: React.MutableRefObject<TimelineState>;
}) {
  const count = 90;

  const { geometry, material } = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const scales = new Float32Array(count);
    const phases = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      // Deterministic pseudo-random distribution so keyframes look consistent
      const s1 = Math.sin(i * 12.9898) * 43758.5453;
      const s2 = Math.sin(i * 78.233) * 24634.6345;
      const s3 = Math.sin(i * 39.425) * 19384.1234;
      const r1 = s1 - Math.floor(s1);
      const r2 = s2 - Math.floor(s2);
      const r3 = s3 - Math.floor(s3);

      positions[i * 3] = (r1 - 0.5) * 2.8;
      positions[i * 3 + 1] = (r2 - 0.5) * 4.4;
      positions[i * 3 + 2] = -1.2 + r3 * 1.9;
      scales[i] = 0.7 + ((i * 7) % 10) * 0.14;
      phases[i] = (i * 0.137) % 1;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));

    const mat = createGoldenDustMaterial();
    return { geometry: geo, material: mat };
  }, []);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  const elapsedRef = useRef(0);

  useFrame((_, delta) => {
    elapsedRef.current += Math.min(delta, 0.05);
    material.uniforms.uTime.value =
      elapsedRef.current * 0.45 + stateRef.current.time * 0.2;
    material.uniforms.uOpacity.value = stateRef.current.dustOpacity;
  });

  return <points geometry={geometry} material={material} />;
}

interface StageContentsProps {
  textures: StageTextures;
  stateRef: React.MutableRefObject<TimelineState>;
  disableParallax: boolean;
}

const StageContents: React.FC<StageContentsProps> = ({
  textures,
  stateRef,
  disableParallax,
}) => {
  const { camera } = useThree();
  const pointerRef = useRef({ x: 0, y: 0 });
  const gyroRef = useRef({ x: 0, y: 0 });
  const ambientTimeRef = useRef(0);

  const heroStemMeshRef = useRef<THREE.Mesh>(null);
  const monogramMeshRef = useRef<THREE.Mesh>(null);
  const floralBottomMeshRef = useRef<THREE.Mesh>(null);
  const floralLeftMeshRef = useRef<THREE.Mesh>(null);
  const floralRightMeshRef = useRef<THREE.Mesh>(null);
  const floralTopRightMeshRef = useRef<THREE.Mesh>(null);
  const sunbirdMeshRef = useRef<THREE.Mesh>(null);
  const butterflyMeshRef = useRef<THREE.Mesh>(null);

  const materials = useMemo(() => {
    return {
      paper: createPaperBackdropMaterial(),
      heroStem: createBotanicalMaterial({
        map: textures.heroStem,
        bgColor: '#FDF9F0',
        revealDir: [0.62, 0.78],
        anchorMode: 0,
        swayAmp: 0.022,
      }),
      monogram: createMonogramSheenMaterial(textures.monogram),
      floralBottom: createBotanicalMaterial({
        map: textures.floralBottom,
        bgColor: '#FDFAF1',
        revealDir: [0.0, 1.0],
        anchorMode: 1,
        swayAmp: 0.024,
      }),
      floralLeft: createBotanicalMaterial({
        map: textures.floralLeft,
        bgColor: '#FDF9F0',
        revealDir: [1.0, 0.2],
        anchorMode: 2,
        swayAmp: 0.024,
      }),
      floralRight: createBotanicalMaterial({
        map: textures.floralRight,
        bgColor: '#FDF9F0',
        revealDir: [-1.0, 0.25],
        uvRect: [0, 0, 1, 0.62],
        anchorMode: 3,
        swayAmp: 0.024,
      }),
      floralTopRight: createBotanicalMaterial({
        map: textures.floralRight,
        bgColor: '#FDF9F0',
        revealDir: [-0.5, -1.0],
        uvRect: [0, 0.54, 1, 0.46],
        anchorMode: 4,
        swayAmp: 0.03,
      }),
      sunbird: createFaunaWingMaterial(textures.sunbird, 1),
      butterfly: createFaunaWingMaterial(textures.butterfly, 0),
    };
  }, [textures]);

  useEffect(() => {
    return () => {
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [materials]);

  // Subtle pointer & device-orientation parallax
  useEffect(() => {
    if (disableParallax) return;

    const handlePointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      pointerRef.current.x = THREE.MathUtils.clamp(nx, -1, 1);
      pointerRef.current.y = THREE.MathUtils.clamp(ny, -1, 1);
    };

    const handleDeviceOrientation = (e: DeviceOrientationEvent) => {
      if (e.gamma == null || e.beta == null) return;
      gyroRef.current.x = THREE.MathUtils.clamp(e.gamma / 35, -1, 1);
      gyroRef.current.y = THREE.MathUtils.clamp((e.beta - 35) / 35, -1, 1);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('deviceorientation', handleDeviceOrientation, {
      passive: true,
    });
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('deviceorientation', handleDeviceOrientation);
    };
  }, [disableParallax]);

  useFrame((_, delta) => {
    ambientTimeRef.current += Math.min(delta, 0.05);
    const s = stateRef.current;
    const animClock = s.time * 0.65 + ambientTimeRef.current * 0.55;

    // Camera choreography + subtle pointer/gyro parallax
    const px = disableParallax
      ? 0
      : (pointerRef.current.x * 0.08 + gyroRef.current.x * 0.06);
    const py = disableParallax
      ? 0
      : (-pointerRef.current.y * 0.06 - gyroRef.current.y * 0.05);

    if (disableParallax) {
      camera.position.set(s.camX, s.camY, s.camZ);
    } else {
      camera.position.x = THREE.MathUtils.lerp(camera.position.x, s.camX + px, 0.16);
      camera.position.y = THREE.MathUtils.lerp(camera.position.y, s.camY + py, 0.16);
      camera.position.z = THREE.MathUtils.lerp(camera.position.z, s.camZ, 0.2);
    }
    camera.lookAt(s.camX * 0.35, s.camY * 0.35, 0);

    // Paper backdrop
    materials.paper.uniforms.uTime.value = animClock;

    // Scene 1: Hero stem
    materials.heroStem.uniforms.uTime.value = animClock;
    materials.heroStem.uniforms.uProgress.value = s.heroStemProgress;
    materials.heroStem.uniforms.uOpacity.value = s.heroStemOpacity;
    if (heroStemMeshRef.current) {
      heroStemMeshRef.current.visible = s.heroStemOpacity > 0.01;
    }

    // Scene 1: Monogram centerpiece
    materials.monogram.uniforms.uTime.value = animClock;
    materials.monogram.uniforms.uProgress.value = s.monogramProgress;
    materials.monogram.uniforms.uOpacity.value = s.monogramOpacity;
    materials.monogram.uniforms.uSheenProgress.value = s.monogramSheen;
    if (monogramMeshRef.current) {
      monogramMeshRef.current.scale.setScalar(s.monogramScale);
      monogramMeshRef.current.visible = s.monogramOpacity > 0.01;
    }

    // Perimeter botanical frames
    materials.floralBottom.uniforms.uTime.value = animClock;
    materials.floralBottom.uniforms.uProgress.value = s.floralBottomProgress;
    materials.floralBottom.uniforms.uOpacity.value = s.floralBottomOpacity;
    if (floralBottomMeshRef.current) {
      floralBottomMeshRef.current.position.y = s.floralBottomY;
      floralBottomMeshRef.current.visible = s.floralBottomOpacity > 0.01;
    }

    materials.floralLeft.uniforms.uTime.value = animClock + 0.7;
    materials.floralLeft.uniforms.uProgress.value = s.floralLeftProgress;
    materials.floralLeft.uniforms.uOpacity.value = s.floralLeftOpacity;
    if (floralLeftMeshRef.current) {
      floralLeftMeshRef.current.visible = s.floralLeftOpacity > 0.01;
    }

    materials.floralRight.uniforms.uTime.value = animClock + 1.4;
    materials.floralRight.uniforms.uProgress.value = s.floralRightProgress;
    materials.floralRight.uniforms.uOpacity.value = s.floralRightOpacity;
    if (floralRightMeshRef.current) {
      floralRightMeshRef.current.visible = s.floralRightOpacity > 0.01;
    }

    materials.floralTopRight.uniforms.uTime.value = animClock + 2.1;
    materials.floralTopRight.uniforms.uProgress.value = s.floralTopRightProgress;
    materials.floralTopRight.uniforms.uOpacity.value = s.floralTopRightOpacity;
    if (floralTopRightMeshRef.current) {
      floralTopRightMeshRef.current.visible = s.floralTopRightOpacity > 0.01;
    }

    // Rigged Sunbird flight path + hover + wing flap
    materials.sunbird.uniforms.uTime.value = animClock;
    materials.sunbird.uniforms.uOpacity.value = s.sunbirdOpacity;
    materials.sunbird.uniforms.uRest.value = s.sunbirdRest;
    if (sunbirdMeshRef.current) {
      const pose = sampleFaunaPose(
        SUNBIRD_FLIGHT_CURVE,
        s.sunbirdT,
        animClock,
        s.sunbirdRest,
        0.04
      );
      sunbirdMeshRef.current.position.set(pose.x, pose.y, pose.z);
      sunbirdMeshRef.current.rotation.z = pose.rotZ;
      sunbirdMeshRef.current.scale.setScalar(s.sunbirdScale);
      sunbirdMeshRef.current.visible = s.sunbirdOpacity > 0.01;
    }

    // Rigged Butterfly flight path + hover + wing flap
    materials.butterfly.uniforms.uTime.value = animClock;
    materials.butterfly.uniforms.uOpacity.value = s.butterflyOpacity;
    materials.butterfly.uniforms.uRest.value = s.butterflyRest;
    if (butterflyMeshRef.current) {
      const pose = sampleFaunaPose(
        BUTTERFLY_FLIGHT_CURVE,
        s.butterflyT,
        animClock + 1.2,
        s.butterflyRest,
        0.045
      );
      butterflyMeshRef.current.position.set(pose.x, pose.y, pose.z);
      butterflyMeshRef.current.rotation.z = pose.rotZ + Math.sin(animClock * 1.4) * 0.06;
      butterflyMeshRef.current.scale.setScalar(s.butterflyScale);
      butterflyMeshRef.current.visible = s.butterflyOpacity > 0.01;
    }
  });

  return (
    <>
      {/* z = -1.25: Warm Paper Grain Backdrop */}
      <mesh position={[0, 0, -1.25]} material={materials.paper}>
        <planeGeometry args={[8, 10]} />
      </mesh>

      {/* z = -1.2 .. +0.7: Drifting 3D Golden Dust / Pollen */}
      <GoldenDustParticles stateRef={stateRef} />

      {/* z = -0.4: Botanical Hero Stem (Scene 1) */}
      <mesh
        ref={heroStemMeshRef}
        position={[0, 0, -0.4]}
        material={materials.heroStem}
      >
        <planeGeometry args={[2.46, 4.4, 24, 36]} />
      </mesh>

      {/* z = -0.4: Perimeter Floral Frames (Scenes 2, 3, 4) */}
      <mesh
        ref={floralBottomMeshRef}
        position={[0, -1.42, -0.42]}
        material={materials.floralBottom}
      >
        <planeGeometry args={[2.76, 2.1, 24, 18]} />
      </mesh>

      <mesh
        ref={floralLeftMeshRef}
        position={[-0.78, -0.1, -0.38]}
        material={materials.floralLeft}
      >
        <planeGeometry args={[1.05, 4.16, 14, 32]} />
      </mesh>

      <mesh
        ref={floralRightMeshRef}
        position={[0.76, -0.44, -0.38]}
        material={materials.floralRight}
      >
        <planeGeometry args={[1.22, 2.18, 14, 24]} />
      </mesh>

      {/* Top-Right Hanging Bellflowers (sampled from upper 46% of floral-right.jpeg) */}
      <mesh
        ref={floralTopRightMeshRef}
        position={[0.68, 1.38, -0.34]}
        material={materials.floralTopRight}
      >
        <planeGeometry args={[1.26, 1.66, 16, 20]} />
      </mesh>

      {/* z = +0.3: Calligraphic Monogram Centerpiece */}
      <mesh
        ref={monogramMeshRef}
        position={[0, 0.04, 0.3]}
        material={materials.monogram}
      >
        <planeGeometry args={[1.48, 1.48, 1, 1]} />
      </mesh>

      {/* z = +0.7: Rigged Sunbird & Butterfly */}
      <mesh
        ref={sunbirdMeshRef}
        position={[0.5, 0.9, 0.7]}
        material={materials.sunbird}
      >
        <planeGeometry args={[0.68, 0.51, 20, 16]} />
      </mesh>

      <mesh
        ref={butterflyMeshRef}
        position={[-0.55, -0.8, 0.7]}
        material={materials.butterfly}
      >
        <planeGeometry args={[0.54, 0.4, 24, 18]} />
      </mesh>

      <EffectComposer multisampling={0}>
        <Bloom
          mipmapBlur
          luminanceThreshold={0.96}
          luminanceSmoothing={0.25}
          intensity={0.22}
        />
      </EffectComposer>
    </>
  );
};

export const BotanicalScene3D: React.FC<BotanicalScene3DProps> = ({
  assets,
  stateRef,
  disableParallax = false,
  onReady,
  onCanvasCreated,
}) => {
  const [textures, setTextures] = useState<StageTextures | null>(null);

  useEffect(() => {
    let active = true;
    let loaded: StageTextures | null = null;

    loadStageTextures(assets)
      .then((res) => {
        if (!active) {
          res.dispose();
          return;
        }
        loaded = res;
        setTextures(res);
        onReady?.();
      })
      .catch((err) => {
        console.error('Failed to load stage textures:', err);
        onReady?.();
      });

    return () => {
      active = false;
      loaded?.dispose();
    };
  }, [assets, onReady]);

  return (
    <Canvas
      flat
      dpr={[1, 2]}
      gl={{ preserveDrawingBuffer: true, antialias: true, alpha: false }}
      camera={{ position: [0, 0, 5], fov: 45 }}
      onCreated={({ gl }) => {
        onCanvasCreated?.(gl.domElement);
      }}
      className="w-full h-full block"
    >
      <color attach="background" args={['#FDFBF7']} />
      {textures && (
        <StageContents
          textures={textures}
          stateRef={stateRef}
          disableParallax={disableParallax}
        />
      )}
    </Canvas>
  );
};
