import { useCallback, useRef } from "react";
import type { AudioPlacement } from "../types/project";
import { pixelToFractional } from "../utils/coordinates";
import { getDragState, clearDragState } from "../utils/dragState";
import AudioIcon from "./AudioIcon";

interface AudioOverlayProps {
  pageIndex: number;
  placements: AudioPlacement[];
  allPlacements: AudioPlacement[];
  width: number;
  height: number;
  playingId: string | null;
  onPlay: (audioFileId: string) => void;
  onDrop: (audioFileId: string, pageIndex: number, x: number, y: number) => void;
  onMove: (placementId: string, x: number, y: number) => void;
  onMovePage: (placementId: string, audioFileId: string, newPageIndex: number, x: number, y: number) => void;
  onRemove: (placementId: string) => void;
}

export default function AudioOverlay({
  pageIndex,
  placements,
  allPlacements,
  width,
  height,
  playingId,
  onPlay,
  onDrop,
  onMove,
  onMovePage,
  onRemove,
}: AudioOverlayProps) {
  const overlayRef = useRef<HTMLDivElement>(null);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "copy";
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (!overlayRef.current) return;

      const rect = overlayRef.current.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      const frac = pixelToFractional(px, py, width, height);
      const clampedX = Math.max(0, Math.min(1, frac.x));
      const clampedY = Math.max(0, Math.min(1, frac.y));

      const { draggedPlacementId, draggedAudioFileId, dragSource } = getDragState();
      clearDragState();

      if (dragSource === "icon" && draggedPlacementId) {
        // Moving an existing icon
        const placement = allPlacements.find((p) => p.id === draggedPlacementId);
        if (placement && placement.pageIndex !== pageIndex) {
          onMovePage(draggedPlacementId, placement.audioFileId, pageIndex, clampedX, clampedY);
        } else {
          onMove(draggedPlacementId, clampedX, clampedY);
        }
      } else if (dragSource === "sidebar" && draggedAudioFileId) {
        // New drop from sidebar
        onDrop(draggedAudioFileId, pageIndex, clampedX, clampedY);
      }
    },
    [pageIndex, width, height, onDrop, onMove, onMovePage, allPlacements],
  );

  const pagePlacements = placements.filter((p) => p.pageIndex === pageIndex);

  return (
    <div
      ref={overlayRef}
      data-audio-overlay
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      className="absolute inset-0"
      style={{ width, height }}
    >
      {pagePlacements.map((p) => (
        <AudioIcon
          key={p.id}
          placement={p}
          containerWidth={width}
          containerHeight={height}
          isPlaying={playingId === p.audioFileId}
          onPlay={onPlay}
          onRemove={onRemove}
        />
      ))}
    </div>
  );
}
