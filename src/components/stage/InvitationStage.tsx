import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import type { QrOverrides, StageController, WeddingConfig } from '../../types/wedding';
import {
  buildMasterTimeline,
  createInitialTimelineState,
  TOTAL_DURATION,
} from '../../timeline/masterTimeline';
import { BotanicalScene3D } from './BotanicalScene3D';
import { SceneTypographyOverlay } from './SceneTypographyOverlay';

interface InvitationStageProps {
  config: WeddingConfig;
  qrOverrides?: QrOverrides;
  autoPlay?: boolean;
  disableParallax?: boolean;
  onTimeUpdate?: (time: number, isPlaying: boolean, isComplete: boolean) => void;
  onReady?: () => void;
}

export const InvitationStage = forwardRef<StageController, InvitationStageProps>(
  function InvitationStage(
    {
      config,
      qrOverrides,
      autoPlay = true,
      disableParallax = false,
      onTimeUpdate,
      onReady,
    },
    ref
  ) {
    const stateRef = useRef(createInitialTimelineState());
    const overlayRef = useRef<HTMLDivElement | null>(null);
    const webglCanvasRef = useRef<HTMLCanvasElement | null>(null);
    const timelineRef = useRef<ReturnType<typeof buildMasterTimeline> | null>(null);
    const [canvasReady, setCanvasReady] = useState(false);
    const [printScheduleMode, setPrintScheduleMode] = useState(false);
    const lastReportRef = useRef(0);

    const handleSceneReady = useCallback(() => {
      setCanvasReady(true);
      onReady?.();
    }, [onReady]);

    const handleCanvasCreated = useCallback((canvas: HTMLCanvasElement) => {
      webglCanvasRef.current = canvas;
    }, []);

    useEffect(() => {
      const tl = buildMasterTimeline(stateRef.current, overlayRef.current);
      timelineRef.current = tl;

      tl.eventCallback('onUpdate', () => {
        const now = performance.now();
        const t = tl.time();
        const playing = tl.isActive() && !tl.paused();
        const complete = t >= TOTAL_DURATION - 0.05;
        if (now - lastReportRef.current > 70 || complete) {
          lastReportRef.current = now;
          onTimeUpdate?.(t, playing, complete);
        }
      });

      tl.eventCallback('onComplete', () => {
        onTimeUpdate?.(TOTAL_DURATION, false, true);
      });

      return () => {
        tl.kill();
        timelineRef.current = null;
      };
    }, [onTimeUpdate]);

    // Zero-click auto-play immediately once textures & stage are ready
    useEffect(() => {
      if (!canvasReady || !autoPlay) return;
      const tl = timelineRef.current;
      if (tl) {
        tl.play(0);
        onTimeUpdate?.(0, true, false);
      }
    }, [canvasReady, autoPlay, onTimeUpdate]);

    useImperativeHandle(
      ref,
      () => ({
        seekAndPause: (seconds: number) => {
          const tl = timelineRef.current;
          if (!tl) return;
          const clamped = Math.min(Math.max(seconds, 0), TOTAL_DURATION);
          tl.pause(clamped, false);
          onTimeUpdate?.(clamped, false, clamped >= TOTAL_DURATION - 0.05);
        },
        play: () => {
          const tl = timelineRef.current;
          if (!tl) return;
          if (tl.time() >= TOTAL_DURATION - 0.05) {
            tl.restart();
          } else {
            tl.play();
          }
          onTimeUpdate?.(tl.time(), true, false);
        },
        pause: () => {
          const tl = timelineRef.current;
          if (!tl) return;
          tl.pause();
          onTimeUpdate?.(tl.time(), false, tl.time() >= TOTAL_DURATION - 0.05);
        },
        restart: () => {
          const tl = timelineRef.current;
          if (!tl) return;
          tl.restart();
          onTimeUpdate?.(0, true, false);
        },
        getWebGLCanvas: () => webglCanvasRef.current,
        getOverlayElement: () => overlayRef.current,
        setPrintScheduleMode: (enabled: boolean) => {
          setPrintScheduleMode(enabled);
        },
      }),
      [onTimeUpdate]
    );

    return (
      <div className="relative w-full h-full bg-[#FDFBF7] overflow-hidden">
        <BotanicalScene3D
          assets={config.assets}
          stateRef={stateRef}
          disableParallax={disableParallax}
          onReady={handleSceneReady}
          onCanvasCreated={handleCanvasCreated}
        />

        <SceneTypographyOverlay
          config={config}
          qrOverrides={qrOverrides}
          printScheduleMode={printScheduleMode}
          overlayRef={overlayRef}
        />

        {!canvasReady && (
          <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-[#FDFBF7] transition-opacity duration-500">
            <div className="w-8 h-8 rounded-full border-2 border-[#D4AF37]/30 border-t-[#5C1622] animate-spin mb-3" />
            <p className="font-serif-editorial text-xs tracking-[0.22em] uppercase text-[#5C1622]">
              Walimatulurus
            </p>
          </div>
        )}
      </div>
    );
  }
);
