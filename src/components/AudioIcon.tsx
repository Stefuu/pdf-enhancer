import { useCallback } from "react";
import type { AudioPlacement } from "../types/project";
import { fractionalToPixel } from "../utils/coordinates";
import { startDragFromIcon } from "../utils/dragState";

interface AudioIconProps {
  placement: AudioPlacement;
  containerWidth: number;
  containerHeight: number;
  isPlaying: boolean;
  onPlay: (audioFileId: string) => void;
  onRemove: (placementId: string) => void;
}

export default function AudioIcon({
  placement,
  containerWidth,
  containerHeight,
  isPlaying,
  onPlay,
  onRemove,
}: AudioIconProps) {
  const pos = fractionalToPixel(
    placement.x,
    placement.y,
    containerWidth,
    containerHeight,
  );

  const handleDragStart = useCallback(
    (e: React.DragEvent) => {
      startDragFromIcon(placement.id);
      e.dataTransfer.effectAllowed = "all";
      // Set some data so the browser allows the drag
      e.dataTransfer.setData("text/plain", placement.id);
    },
    [placement.id],
  );

  const handleClick = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      onPlay(placement.audioFileId);
    },
    [onPlay, placement.audioFileId],
  );

  const handleContextMenu = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      onRemove(placement.id);
    },
    [onRemove, placement.id],
  );

  return (
    <div
      draggable
      onDragStart={handleDragStart}
      onClick={handleClick}
      onContextMenu={handleContextMenu}
      title={`${placement.label || "Audio"} (right-click to remove)`}
      className={`absolute flex items-center justify-center w-8 h-8 rounded-full cursor-pointer select-none transition-colors z-10 ${
        isPlaying
          ? "bg-blue-600 text-white shadow-lg shadow-blue-500/50"
          : "bg-blue-500 text-white hover:bg-blue-600 shadow-md"
      }`}
      style={{
        left: pos.x - 16,
        top: pos.y - 16,
      }}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="currentColor"
        className="w-5 h-5"
      >
        {isPlaying ? (
          <path
            fillRule="evenodd"
            d="M6.75 5.25a.75.75 0 01.75.75v12a.75.75 0 01-1.5 0V6a.75.75 0 01.75-.75zm10.5 0a.75.75 0 01.75.75v12a.75.75 0 01-1.5 0V6a.75.75 0 01.75-.75z"
            clipRule="evenodd"
          />
        ) : (
          <path d="M5.25 5.653c0-.856.917-1.398 1.667-.986l11.54 6.347a1.125 1.125 0 010 1.972l-11.54 6.347a1.125 1.125 0 01-1.667-.986V5.653z" />
        )}
      </svg>
    </div>
  );
}
