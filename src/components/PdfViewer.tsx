import { useState, useEffect } from "react";
import { Document } from "react-pdf";
import { convertFileSrc } from "@tauri-apps/api/core";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";
import type { AudioPlacement } from "../types/project";
import PdfPage from "./PdfPage";

interface PdfViewerProps {
  pdfPath: string;
  placements: AudioPlacement[];
  playingId: string | null;
  onPlay: (audioFileId: string) => void;
  onDrop: (audioFileId: string, pageIndex: number, x: number, y: number) => void;
  onMove: (placementId: string, x: number, y: number) => void;
  onMovePage: (placementId: string, audioFileId: string, newPageIndex: number, x: number, y: number) => void;
  onRemove: (placementId: string) => void;
}

export default function PdfViewer({
  pdfPath,
  placements,
  playingId,
  onPlay,
  onDrop,
  onMove,
  onMovePage,
  onRemove,
}: PdfViewerProps) {
  const [numPages, setNumPages] = useState<number>(0);
  const [pdfData, setPdfData] = useState<{ url: string } | null>(null);

  useEffect(() => {
    const url = convertFileSrc(pdfPath);
    setPdfData({ url });
  }, [pdfPath]);

  return (
    <div className="flex-1 overflow-auto bg-gray-100 p-4 flex flex-col items-center">
      <Document
        file={pdfData?.url}
        onLoadSuccess={({ numPages: n }) => setNumPages(n)}
        loading={
          <div className="text-gray-500 mt-20">Loading PDF...</div>
        }
        error={
          <div className="text-red-500 mt-20">Failed to load PDF</div>
        }
      >
        {Array.from({ length: numPages }, (_, i) => (
          <PdfPage
            key={i}
            pageNumber={i + 1}
            pageIndex={i}
            placements={placements}
            allPlacements={placements}
            playingId={playingId}
            onPlay={onPlay}
            onDrop={onDrop}
            onMove={onMove}
            onMovePage={onMovePage}
            onRemove={onRemove}
          />
        ))}
      </Document>
    </div>
  );
}
