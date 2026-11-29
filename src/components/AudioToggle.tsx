import React from 'react';
import { VolumeX } from 'lucide-react';

interface AudioToggleProps {
  isPlaying: boolean;
  onToggle: () => void;
  title?: string;
}

export const AudioToggle: React.FC<AudioToggleProps> = ({
  isPlaying,
  onToggle,
  title,
}) => {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={isPlaying ? 'Bisukan muzik latar' : 'Mainkan muzik latar'}
      title={title || 'Muzik Latar'}
      className="fixed sm:absolute top-3.5 right-3.5 z-30 flex items-center gap-1.5 rounded-full border border-[#D4AF37]/50 bg-[#FDFBF7]/85 px-2.5 py-1.5 shadow-sm backdrop-blur-md transition hover:bg-[#FDFBF7] active:scale-95"
    >
      {isPlaying ? (
        <span className="flex items-end gap-[2.5px] h-3.5 w-3.5 justify-center">
          <span className="w-[2.5px] h-full rounded-full bg-[#D4AF37] origin-bottom animate-eq-1" />
          <span className="w-[2.5px] h-full rounded-full bg-[#5C1622] origin-bottom animate-eq-2" />
          <span className="w-[2.5px] h-full rounded-full bg-[#D4AF37] origin-bottom animate-eq-3" />
        </span>
      ) : (
        <VolumeX className="w-3.5 h-3.5 text-[#5C1622]" />
      )}
      <span className="text-[10px] font-semibold tracking-wider uppercase text-[#5C1622]">
        {isPlaying ? 'Bunyi' : 'Senyap'}
      </span>
    </button>
  );
};
