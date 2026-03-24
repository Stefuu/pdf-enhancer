import { useRef, useState, useCallback } from "react";
import { getAudioData } from "../utils/tauriCommands";

export function useAudioPlayback(projectId: string | undefined) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const urlRef = useRef<string | null>(null);
  const [playingId, setPlayingId] = useState<string | null>(null);

  const play = useCallback(
    async (audioFileId: string) => {
      if (!projectId) return;

      // Stop current
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      if (urlRef.current) {
        URL.revokeObjectURL(urlRef.current);
        urlRef.current = null;
      }

      // If clicking the same one, just stop
      if (playingId === audioFileId) {
        setPlayingId(null);
        return;
      }

      const bytes = await getAudioData(projectId, audioFileId);
      const blob = new Blob([new Uint8Array(bytes)], { type: "audio/mpeg" });
      const url = URL.createObjectURL(blob);
      urlRef.current = url;

      const audio = new Audio(url);
      audioRef.current = audio;
      setPlayingId(audioFileId);

      audio.onended = () => {
        setPlayingId(null);
        URL.revokeObjectURL(url);
        urlRef.current = null;
      };

      audio.play();
    },
    [projectId, playingId],
  );

  const stop = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    if (urlRef.current) {
      URL.revokeObjectURL(urlRef.current);
      urlRef.current = null;
    }
    setPlayingId(null);
  }, []);

  return { play, stop, playingId };
}
