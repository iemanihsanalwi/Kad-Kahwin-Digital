import * as THREE from 'three';
import gsap from 'gsap';
import type { TimelineState } from '../types/wedding';

export const TOTAL_DURATION = 45.0;

export const KEYFRAME_PRESETS = [
  { id: 'splash', label: 'Scene 1: Splash', time: 4.2 },
  { id: 'cover', label: 'Scene 2: Cover', time: 15.0 },
  { id: 'invite', label: 'Scene 3: Jemputan & QR', time: 26.5 },
  { id: 'doa', label: 'Scene 4: Doa Penutup', time: 42.0 },
] as const;

export function createInitialTimelineState(): TimelineState {
  return {
    time: 0,
    camX: 0,
    camY: 0,
    camZ: 5.0,
    heroStemProgress: 0,
    heroStemOpacity: 1,
    monogramProgress: 0,
    monogramOpacity: 0,
    monogramScale: 0.92,
    monogramSheen: 0,
    floralBottomProgress: 0,
    floralBottomOpacity: 0,
    floralBottomY: -1.42,
    floralLeftProgress: 0,
    floralLeftOpacity: 0,
    floralRightProgress: 0,
    floralRightOpacity: 0,
    floralTopRightProgress: 0,
    floralTopRightOpacity: 0,
    sunbirdOpacity: 0,
    sunbirdT: 0,
    sunbirdScale: 1,
    sunbirdRest: 0,
    butterflyOpacity: 0,
    butterflyT: 0,
    butterflyScale: 1,
    butterflyRest: 0,
    dustOpacity: 0.9,
  };
}

/**
 * 3D CatmullRomCurve3 flight path for Sunbird across all 4 scenes (t = 0..1):
 * - Scene 1: enters from right -> hovers near top-right hibiscus
 * - Scene 2: swoops smoothly to top-left cover corner
 * - Scene 3: arcs to top-right above invitation card
 * - Scene 4: settles gently hovering near top-right hanging bellflowers
 */
export const SUNBIRD_FLIGHT_CURVE = new THREE.CatmullRomCurve3(
  [
    new THREE.Vector3(1.15, 1.45, 0.85), // 0.00 enter
    new THREE.Vector3(0.48, 0.96, 0.72), // 0.14 Scene 1 hibiscus hover
    new THREE.Vector3(0.44, 0.92, 0.72), // 0.25 hold
    new THREE.Vector3(-0.18, 1.18, 0.95), // 0.38 arc across top
    new THREE.Vector3(-0.62, 1.24, 0.7), // 0.50 Scene 2 top-left
    new THREE.Vector3(-0.58, 1.18, 0.7), // 0.62 hold
    new THREE.Vector3(0.15, 1.44, 0.92), // 0.72 Scene 3 transition arc
    new THREE.Vector3(0.62, 1.26, 0.7), // 0.80 Scene 3 top-right
    new THREE.Vector3(0.58, 1.22, 0.7), // 0.90 hold
    new THREE.Vector3(0.60, 1.12, 0.72), // 1.00 Scene 4 top-right hover
  ],
  false,
  'catmullrom',
  0.5
);

/**
 * 3D CatmullRomCurve3 flight path for Butterfly across all 4 scenes (t = 0..1):
 * - Scene 1: enters from bottom-left -> flutters near bottom-left rose
 * - Scene 2: hovers at bottom-left floral corner
 * - Scene 3: weaves slightly inward bottom-left beside details
 * - Scene 4: sweeps gracefully across to rest bottom-right
 */
export const BUTTERFLY_FLIGHT_CURVE = new THREE.CatmullRomCurve3(
  [
    new THREE.Vector3(-1.15, -1.25, 0.85), // 0.00 enter
    new THREE.Vector3(-0.56, -0.78, 0.72), // 0.14 Scene 1 bottom-left rose
    new THREE.Vector3(-0.52, -0.74, 0.72), // 0.26 hold
    new THREE.Vector3(-0.64, -1.04, 0.72), // 0.42 Scene 2 bottom-left
    new THREE.Vector3(-0.60, -1.00, 0.72), // 0.56 hold
    new THREE.Vector3(-0.58, -1.12, 0.74), // 0.70 Scene 3 bottom-left
    new THREE.Vector3(-0.08, -0.96, 0.92), // 0.82 Scene 4 sweep arc
    new THREE.Vector3(0.54, -1.02, 0.72), // 0.92 Scene 4 bottom-right
    new THREE.Vector3(0.56, -1.04, 0.72), // 1.00 rest bottom-right
  ],
  false,
  'catmullrom',
  0.5
);

const _pos = new THREE.Vector3();
const _tan = new THREE.Vector3();

export function sampleFaunaPose(
  curve: THREE.CatmullRomCurve3,
  u: number,
  elapsed: number,
  restAmount: number,
  bobScale = 0.035
) {
  const clamped = Math.min(Math.max(u, 0), 1);
  curve.getPointAt(clamped, _pos);
  curve.getTangentAt(clamped, _tan);

  const hoverAmp = bobScale * (1 - restAmount * 0.65);
  const x = _pos.x + Math.sin(elapsed * 1.6) * hoverAmp * 0.6;
  const y = _pos.y + Math.sin(elapsed * 2.4 + 0.8) * hoverAmp;
  const z = _pos.z + Math.cos(elapsed * 1.4) * 0.03;
  const rotZ = THREE.MathUtils.clamp(_tan.y * 0.16, -0.22, 0.22);

  return { x, y, z, rotZ };
}

function animateOverlayGroup(
  tl: gsap.core.Timeline,
  domRoot: HTMLElement | null,
  selector: string,
  startAt: number,
  stagger = 0.28,
  duration = 0.75
) {
  if (!domRoot) return;
  const nodes = domRoot.querySelectorAll<HTMLElement>(selector);
  if (!nodes.length) return;
  tl.fromTo(
    nodes,
    { autoAlpha: 0, y: 12 },
    {
      autoAlpha: 1,
      y: 0,
      duration,
      stagger,
      ease: 'power2.out',
      immediateRender: false,
    },
    startAt
  );
}

/**
 * Exact 45-second 4-scene choreographed GSAP master timeline with strict
 * single-scene visibility (only one scene container has autoAlpha > 0 at any t):
 * - Scene 1 (0.0s - 5.8s): Hero Stem & Monogram Splash
 * - Scene 2 (5.8s - 18.2s): Main Cover Reveal
 * - Scene 3 (18.2s - 29.7s): Formal Invitation, QR Placeholders & Contacts
 * - Scene 4 (29.7s - 45.0s): Closing Doa Walimatulurus
 */
export function buildMasterTimeline(
  state: TimelineState,
  domRoot: HTMLElement | null
): gsap.core.Timeline {
  const tl = gsap.timeline({ paused: true });

  const s1 = domRoot?.querySelector<HTMLElement>('.scene-1') ?? null;
  const s2 = domRoot?.querySelector<HTMLElement>('.scene-2') ?? null;
  const s3 = domRoot?.querySelector<HTMLElement>('.scene-3') ?? null;
  const s4 = domRoot?.querySelector<HTMLElement>('.scene-4') ?? null;

  // Initialize all scene containers hidden at t = 0
  if (domRoot) {
    const scenes = domRoot.querySelectorAll<HTMLElement>(
      '.scene-1, .scene-2, .scene-3, .scene-4'
    );
    gsap.set(scenes, { autoAlpha: 0, x: 0, scale: 1 });
    const allTargets = domRoot.querySelectorAll<HTMLElement>('[data-anim]');
    gsap.set(allTargets, { autoAlpha: 0, y: 12 });
  }

  // Keep subtle time scalar synced across 45s so scrubbing updates shaders deterministically
  tl.to(state, { time: TOTAL_DURATION, duration: TOTAL_DURATION, ease: 'none' }, 0);

  // ============================================================================
  // SCENE 1 (0.0s - 5.8s): Hero Stem & Monogram Splash
  // ============================================================================
  if (s1) {
    tl.set(s1, { autoAlpha: 1, scale: 1 }, 0.0);
  }

  tl.fromTo(
    state,
    { heroStemProgress: 0, heroStemOpacity: 1 },
    { heroStemProgress: 1, duration: 3.5, ease: 'power2.out' },
    0.0
  );

  tl.fromTo(
    state,
    { monogramProgress: 0, monogramOpacity: 0, monogramScale: 0.92 },
    {
      monogramProgress: 1,
      monogramOpacity: 1,
      monogramScale: 1.0,
      duration: 2.5,
      ease: 'power3.out',
    },
    1.5
  );
  tl.fromTo(
    state,
    { monogramSheen: 0 },
    { monogramSheen: 1.25, duration: 2.8, ease: 'power1.inOut' },
    2.1
  );

  // Sunbird & Butterfly enter and hover in Scene 1
  tl.to(state, { sunbirdOpacity: 1, duration: 0.7, ease: 'power2.out' }, 1.0);
  tl.fromTo(
    state,
    { sunbirdT: 0 },
    { sunbirdT: 0.22, duration: 3.8, ease: 'power2.out' },
    1.0
  );
  tl.to(state, { butterflyOpacity: 1, duration: 0.7, ease: 'power2.out' }, 1.2);
  tl.fromTo(
    state,
    { butterflyT: 0 },
    { butterflyT: 0.24, duration: 3.6, ease: 'power2.out' },
    1.2
  );

  // 5.0s - 5.8s: Scene 1 exits cleanly (scale 1.25, autoAlpha 0) and hero-stem resets to 0
  if (s1) {
    tl.to(
      s1,
      { scale: 1.25, autoAlpha: 0, duration: 0.8, ease: 'power2.inOut' },
      5.0
    );
  }
  tl.to(
    state,
    {
      camZ: 3.4,
      heroStemOpacity: 0,
      monogramOpacity: 0,
      duration: 0.8,
      ease: 'power2.inOut',
    },
    5.0
  );

  // ============================================================================
  // SCENE 2 (5.8s - 18.2s): Main Cover Reveal
  // ============================================================================
  if (s2) {
    tl.fromTo(
      s2,
      { autoAlpha: 0, x: 0 },
      {
        autoAlpha: 1,
        x: 0,
        duration: 0.35,
        ease: 'power2.out',
        immediateRender: false,
      },
      5.8
    );
  }

  tl.to(state, { camZ: 5.0, duration: 0.9, ease: 'power3.out' }, 5.8);

  // Bloom perimeter botanical planes
  tl.fromTo(
    state,
    { floralBottomProgress: 0, floralBottomOpacity: 0, floralBottomY: -1.62 },
    {
      floralBottomProgress: 1,
      floralBottomOpacity: 1,
      floralBottomY: -1.42,
      duration: 2.2,
      ease: 'power2.out',
    },
    5.8
  );
  tl.fromTo(
    state,
    { floralLeftProgress: 0, floralLeftOpacity: 0 },
    { floralLeftProgress: 1, floralLeftOpacity: 1, duration: 2.0, ease: 'power2.out' },
    6.0
  );
  tl.fromTo(
    state,
    { floralRightProgress: 0, floralRightOpacity: 0 },
    { floralRightProgress: 1, floralRightOpacity: 1, duration: 2.0, ease: 'power2.out' },
    6.0
  );
  tl.fromTo(
    state,
    { floralTopRightProgress: 0, floralTopRightOpacity: 0 },
    {
      floralTopRightProgress: 1,
      floralTopRightOpacity: 1,
      duration: 2.2,
      ease: 'power2.out',
    },
    6.2
  );

  // Fauna glide to Scene 2 positions (sunbird top-left, butterfly bottom-left)
  tl.to(state, { sunbirdT: 0.56, duration: 2.6, ease: 'power2.inOut' }, 5.9);
  tl.to(state, { butterflyT: 0.48, duration: 2.5, ease: 'power2.inOut' }, 6.0);

  // Staggered Scene 2 cover typography
  animateOverlayGroup(tl, domRoot, '[data-anim="s2"]', 6.2, 0.55, 0.8);

  // 17.5s - 18.2s: Scene 2 exits completely (x: -30, autoAlpha: 0)
  if (s2) {
    tl.to(
      s2,
      { x: -30, autoAlpha: 0, duration: 0.7, ease: 'power2.inOut' },
      17.5
    );
  }
  tl.to(state, { camX: 1.6, duration: 0.7, ease: 'power2.inOut' }, 17.5);

  // ============================================================================
  // SCENE 3 (18.2s - 29.7s): Formal Invitation, QR Placeholders & Contacts
  // ============================================================================
  if (s3) {
    tl.fromTo(
      s3,
      { autoAlpha: 0, x: 30 },
      {
        autoAlpha: 1,
        x: 0,
        duration: 0.65,
        ease: 'power2.out',
        immediateRender: false,
      },
      18.2
    );
  }

  tl.to(state, { camX: 0, duration: 0.85, ease: 'power3.out' }, 18.2);
  tl.to(
    state,
    { floralBottomOpacity: 0.48, floralBottomY: -1.78, duration: 0.85, ease: 'power2.out' },
    18.2
  );

  // Fauna move to Scene 3 spots (sunbird top-right, butterfly bottom-left)
  tl.to(state, { sunbirdT: 0.84, duration: 2.2, ease: 'power2.inOut' }, 18.3);
  tl.to(state, { butterflyT: 0.66, duration: 2.0, ease: 'power2.inOut' }, 18.4);

  animateOverlayGroup(tl, domRoot, '[data-anim="s3"]', 18.6, 0.38, 0.68);

  // 29.0s - 29.7s: Scene 3 exits completely (x: -30, autoAlpha: 0)
  if (s3) {
    tl.to(
      s3,
      { x: -30, autoAlpha: 0, duration: 0.7, ease: 'power2.inOut' },
      29.0
    );
  }
  tl.to(state, { camX: -1.6, duration: 0.7, ease: 'power2.inOut' }, 29.0);

  // ============================================================================
  // SCENE 4 (29.7s - 45.0s): Closing Doa Walimatulurus
  // ============================================================================
  if (s4) {
    tl.fromTo(
      s4,
      { autoAlpha: 0, x: 24 },
      {
        autoAlpha: 1,
        x: 0,
        duration: 0.65,
        ease: 'power2.out',
        immediateRender: false,
      },
      29.7
    );
  }

  tl.to(state, { camX: 0, duration: 0.85, ease: 'power3.out' }, 29.7);
  tl.to(
    state,
    { floralBottomOpacity: 1, floralBottomY: -1.42, duration: 1.4, ease: 'power2.out' },
    29.8
  );

  // Butterfly sweeps to rest bottom-right; sunbird hovers top-right
  tl.to(state, { butterflyT: 1.0, duration: 3.4, ease: 'power2.inOut' }, 29.9);
  tl.to(state, { butterflyRest: 1.0, duration: 1.2, ease: 'power2.out' }, 33.2);
  tl.to(state, { sunbirdT: 1.0, duration: 2.5, ease: 'power2.inOut' }, 29.9);
  tl.to(state, { sunbirdRest: 0.35, duration: 1.2, ease: 'power2.out' }, 33.2);

  animateOverlayGroup(tl, domRoot, '[data-anim="s4"]', 30.3, 0.95, 0.85);

  return tl;
}
