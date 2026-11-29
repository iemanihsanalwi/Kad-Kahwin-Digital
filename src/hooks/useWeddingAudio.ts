import { useCallback, useEffect, useRef, useState } from 'react';

interface UseWeddingAudioOptions {
  src: string;
  enabled: boolean;
  autoLoop: boolean;
}

export function useWeddingAudio({
  src,
  enabled,
  autoLoop,
}: UseWeddingAudioOptions) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  useEffect(() => {
    if (!enabled) return;

    const audio = new Audio(src);
    audio.loop = autoLoop;
    audio.preload = 'auto';
    audio.volume = 0.65;
    audioRef.current = audio;

    let interactionBound = false;

    const detachInteraction = () => {
      if (!interactionBound) return;
      interactionBound = false;
      window.removeEventListener('pointerdown', onFirstInteraction);
      window.removeEventListener('touchstart', onFirstInteraction);
    };

    const onFirstInteraction = () => {
      detachInteraction();
      const current = audioRef.current;
      if (!current) return;
      current
        .play()
        .then(() => {
          setIsPlaying(true);
          setIsMuted(false);
        })
        .catch(() => {
          // User browser still prevented playback
        });
    };

    const attachInteraction = () => {
      if (interactionBound) return;
      interactionBound = true;
      window.addEventListener('pointerdown', onFirstInteraction, { once: true, passive: true });
      window.addEventListener('touchstart', onFirstInteraction, { once: true, passive: true });
    };

    // Attempt zero-click autoplay immediately on mount
    audio
      .play()
      .then(() => {
        setIsPlaying(true);
        setIsMuted(false);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'NotAllowedError') {
          attachInteraction();
        } else {
          attachInteraction();
        }
      });

    const handleEnded = () => setIsPlaying(false);
    const handlePause = () => setIsPlaying(false);
    const handlePlay = () => setIsPlaying(true);

    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('play', handlePlay);

    return () => {
      detachInteraction();
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('play', handlePlay);
      audio.pause();
      audio.src = '';
      audioRef.current = null;
    };
  }, [src, enabled, autoLoop]);

  const toggleAudio = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (audio.paused) {
      audio.muted = false;
      audio
        .play()
        .then(() => {
          setIsPlaying(true);
          setIsMuted(false);
        })
        .catch(() => {});
    } else if (!audio.muted) {
      audio.muted = true;
      setIsMuted(true);
    } else {
      audio.muted = false;
      setIsMuted(false);
    }
  }, []);

  return {
    isPlaying: isPlaying && !isMuted,
    isMuted,
    toggleAudio,
  };
}
