import { useState, useCallback } from "react";
import { Page } from "react-pdf";
import type { AudioPlacement } from "../types/project";
import AudioOverlay from "./AudioOverlay";

interface PdfPageProps {
  pageNumber: number;
  pageIndex: number;
  placements: AudioPlacement[];
  allPlacements: AudioPlacement[];
  playingId: string | null;
  onPlay: (audioFileId: string) => void;
  onDrop: (audioFileId: string, pageIndex: number, x: number, y: number) => void;
  onMove: (placementId: string, x: number, y: number) => void;
  onMovePage: (placementId: string, audioFileId: string, newPageIndex: number, x: number, y: number) => void;
  onRemove: (placementId: string) => void;
}

export default function PdfPage({
  pageNumber,
  pageIndex,
  placements,
  allPlacements,
  playingId,
  onPlay,
  onDrop,
  onMove,
  onMovePage,
  onRemove,
}: PdfPageProps) {
  const [dimensions, setDimensions] = useState<{
    width: number;
    height: number;
  } | null>(null);

  const onRenderSuccess = useCallback(() => {
    const canvas = document.querySelector(
      `[data-page-number="${pageNumber}"] canvas`,
    ) as HTMLCanvasElement | null;
    if (canvas) {
      setDimensions({ width: canvas.clientWidth, height: canvas.clientHeight });
    }
  }, [pageNumber]);

  return (
    <div className="relative inline-block mb-4 shadow-lg" data-page-number={pageNumber}>
      <Page
        pageNumber={pageNumber}
        onRenderSuccess={onRenderSuccess}
        renderTextLayer={false}
        renderAnnotationLayer={false}
      />
      {dimensions && (
        <AudioOverlay
          pageIndex={pageIndex}
          placements={placements}
          allPlacements={allPlacements}
          width={dimensions.width}
          height={dimensions.height}
          playingId={playingId}
          onPlay={onPlay}
          onDrop={onDrop}
          onMove={onMove}
          onMovePage={onMovePage}
          onRemove={onRemove}
        />
      )}
    </div>
  );
}
