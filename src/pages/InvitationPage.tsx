import React, { useCallback, useRef, useState } from 'react';
import { weddingConfig } from '../config/weddingConfig';
import type { StageController } from '../types/wedding';
import { useWeddingAudio } from '../hooks/useWeddingAudio';
import { InvitationStage } from '../components/stage/InvitationStage';
import { AudioToggle } from '../components/AudioToggle';
import { TimelineScrubber } from '../components/TimelineScrubber';

export const InvitationPage: React.FC = () => {
  const stageRef = useRef<StageController | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isComplete, setIsComplete] = useState(false);

  const { isPlaying: isAudioPlaying, toggleAudio } = useWeddingAudio({
    src: weddingConfig.audio.src || weddingConfig.audio.source,
    enabled: weddingConfig.audio.enabled,
    autoLoop: weddingConfig.audio.autoLoop,
  });

  const handleTimeUpdate = useCallback(
    (time: number, playing: boolean, complete: boolean) => {
      setCurrentTime(time);
      setIsPlaying(playing);
      setIsComplete(complete);
    },
    []
  );

  const handleSeek = useCallback((time: number) => {
    stageRef.current?.seekAndPause(time);
  }, []);

  const handleTogglePlay = useCallback(() => {
    if (isPlaying) {
      stageRef.current?.pause();
    } else {
      stageRef.current?.play();
    }
  }, [isPlaying]);

  const handleRestart = useCallback(() => {
    stageRef.current?.restart();
  }, []);

  return (
    <main className="min-h-[100dvh] w-full bg-gradient-to-b from-[#EFECE4] via-[#EAE5DA] to-[#E5DFD2] flex items-center justify-center">
      <div className="max-w-[430px] w-full h-[100dvh] mx-auto relative overflow-hidden shadow-2xl bg-[#FDFBF7]">
        <InvitationStage
          ref={stageRef}
          config={weddingConfig}
          autoPlay={true}
          onTimeUpdate={handleTimeUpdate}
        />

        {weddingConfig.audio.enabled && (
          <AudioToggle
            isPlaying={isAudioPlaying}
            onToggle={toggleAudio}
            title={weddingConfig.audio.title}
          />
        )}

        <TimelineScrubber
          currentTime={currentTime}
          isPlaying={isPlaying}
          isComplete={isComplete}
          onSeek={handleSeek}
          onTogglePlay={handleTogglePlay}
          onRestart={handleRestart}
        />
      </div>
    </main>
  );
};
