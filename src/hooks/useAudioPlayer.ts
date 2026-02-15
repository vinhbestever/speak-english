"use client";

import { useRef, useCallback, useState } from "react";

export function useAudioPlayer() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const playAudio = useCallback((blob: Blob): Promise<void> => {
    return new Promise((resolve, reject) => {
      stopAudioSync();

      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      audioRef.current = audio;
      setIsPlaying(true);

      audio.onended = () => {
        URL.revokeObjectURL(url);
        audioRef.current = null;
        setIsPlaying(false);
        resolve();
      };

      audio.onerror = () => {
        URL.revokeObjectURL(url);
        audioRef.current = null;
        setIsPlaying(false);
        reject(new Error("Audio playback failed"));
      };

      audio.play().catch((err) => {
        URL.revokeObjectURL(url);
        audioRef.current = null;
        setIsPlaying(false);
        reject(err);
      });
    });
  }, []);

  function stopAudioSync() {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
      setIsPlaying(false);
    }
  }

  const stopAudio = useCallback(() => {
    stopAudioSync();
  }, []);

  return { isPlaying, playAudio, stopAudio };
}
