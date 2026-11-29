import React from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { TOTAL_DURATION } from '../timeline/masterTimeline';

interface TimelineScrubberProps {
  currentTime: number;
  isPlaying: boolean;
  isComplete: boolean;
  onSeek: (time: number) => void;
  onTogglePlay: () => void;
  onRestart: () => void;
}

const SCENE_TICKS = [5.8, 18.2, 29.7];

export const TimelineScrubber: React.FC<TimelineScrubberProps> = ({
  currentTime,
  isPlaying,
  isComplete,
  onSeek,
  onTogglePlay,
  onRestart,
}) => {
  const pct = Math.min(100, Math.max(0, (currentTime / TOTAL_DURATION) * 100));

  return (
    <>
      {/* Replay pill button shown cleanly when 45s timeline finishes */}
      {isComplete && (
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 z-30">
          <button
            type="button"
            onClick={onRestart}
            className="flex items-center gap-1.5 rounded-full border border-[#D4AF37] bg-[#FDFBF7]/95 px-4 py-2 text-xs font-semibold tracking-wide text-[#5C1622] shadow-lg backdrop-blur-md transition hover:bg-[#5C1622] hover:text-[#FDFBF7] active:scale-95"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Main Semula</span>
          </button>
        </div>
      )}

      {/* Minimal translucent scrubber bar along the bottom edge */}
      <div className="absolute bottom-2 inset-x-0 z-20 px-3 opacity-60 hover:opacity-100 transition-opacity duration-200">
        <div className="flex items-center gap-2 rounded-full bg-[#FDFBF7]/75 backdrop-blur-sm border border-[#D4AF37]/30 px-2.5 py-1 shadow-xs">
          <button
            type="button"
            onClick={onTogglePlay}
            aria-label={isPlaying ? 'Jeda animasi' : 'Mainkan animasi'}
            className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[#D4AF37]/50 bg-[#FDFBF7]/90 text-[#5C1622] hover:bg-[#D4AF37]/20 transition"
          >
            {isPlaying ? (
              <Pause className="w-2.5 h-2.5" />
            ) : (
              <Play className="w-2.5 h-2.5 ml-0.5" />
            )}
          </button>

          <div className="relative flex-1 h-4 flex items-center">
            <div className="w-full h-[3px] rounded-full bg-[#3B1E22]/15 overflow-hidden relative">
              <div
                className="h-full bg-gradient-to-r from-[#5C1622] to-[#D4AF37] transition-[width] duration-75"
                style={{ width: `${pct}%` }}
              />
            </div>

            {SCENE_TICKS.map((tick) => (
              <span
                key={tick}
                className="absolute top-1/2 -translate-y-1/2 w-[2px] h-2 rounded-full bg-[#D4AF37]/65 pointer-events-none"
                style={{ left: `${(tick / TOTAL_DURATION) * 100}%` }}
              />
            ))}

            <input
              type="range"
              min={0}
              max={TOTAL_DURATION}
              step={0.1}
              value={currentTime}
              onChange={(e) => onSeek(parseFloat(e.target.value))}
              aria-label="Garis masa kad kahwin"
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
          </div>

          <span className="text-[9.5px] font-medium tabular-nums text-[#3B1E22]/80 w-11 text-right">
            {Math.floor(currentTime)}s / {TOTAL_DURATION}s
          </span>
        </div>
      </div>
    </>
  );
};
