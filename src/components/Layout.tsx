import { useCallback, useEffect } from "react";
import { open, save, confirm } from "@tauri-apps/plugin-dialog";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { useProject } from "../hooks/useProject";
import { useAudioPlayback } from "../hooks/useAudioPlayback";
import Toolbar from "./Toolbar";
import Sidebar from "./Sidebar";
import PdfViewer from "./PdfViewer";
import ProjectList from "./ProjectList";

export default function Layout() {
  const {
    project,
    error,
    create,
    load,
    close,
    importAudio,
    removeAudio,
    addPlacement,
    updatePlacement,
    movePlacementToPage,
    removePlacement,
    exportPdf,
  } = useProject();

  const { play, stop, playingId } = useAudioPlayback(project?.id);

  // Warn before closing the window if a project is open
  useEffect(() => {
    const unlisten = getCurrentWindow().onCloseRequested(async (event) => {
      if (project && (project.placements.length > 0 || project.audioFiles.length > 0)) {
        const confirmed = await confirm(
          "Your project is auto-saved. Are you sure you want to close?",
          { title: "Close PDF Enhancer", kind: "warning" },
        );
        if (!confirmed) {
          event.preventDefault();
        }
      }
    });

    return () => {
      unlisten.then((fn) => fn());
    };
  }, [project]);

  const handleImportPdf = useCallback(async () => {
    const file = await open({
      multiple: false,
      filters: [{ name: "PDF", extensions: ["pdf"] }],
    });
    if (file) {
      await create(file);
    }
  }, [create]);

  const handleImportAudio = useCallback(async () => {
    const file = await open({
      multiple: false,
      filters: [{ name: "Audio", extensions: ["mp3", "wav", "ogg"] }],
    });
    if (file) {
      await importAudio(file);
    }
  }, [importAudio]);

  const handleExport = useCallback(async () => {
    const file = await save({
      filters: [{ name: "PDF", extensions: ["pdf"] }],
      defaultPath: project ? `${project.name}_enhanced.pdf` : "enhanced.pdf",
    });
    if (file) {
      try {
        await exportPdf(file);
        alert("PDF exported successfully!");
      } catch (e) {
        alert(`Export failed: ${e}`);
      }
    }
  }, [exportPdf, project]);

  const handleClose = useCallback(() => {
    stop();
    close();
  }, [stop, close]);

  const handleDrop = useCallback(
    (audioFileId: string, pageIndex: number, x: number, y: number) => {
      addPlacement(audioFileId, pageIndex, x, y);
    },
    [addPlacement],
  );

  const handleMove = useCallback(
    (placementId: string, x: number, y: number) => {
      updatePlacement(placementId, x, y);
    },
    [updatePlacement],
  );

  const handleMovePage = useCallback(
    (placementId: string, audioFileId: string, newPageIndex: number, x: number, y: number) => {
      movePlacementToPage(placementId, audioFileId, newPageIndex, x, y);
    },
    [movePlacementToPage],
  );

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      <Toolbar
        projectName={project?.name ?? null}
        onImportPdf={handleImportPdf}
        onImportAudio={handleImportAudio}
        onExport={handleExport}
        onClose={handleClose}
        hasProject={!!project}
      />

      {error && (
        <div className="bg-red-50 border-b border-red-200 px-4 py-2 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="flex-1 flex overflow-hidden">
        {project ? (
          <>
            <Sidebar
              audioFiles={project.audioFiles}
              onRemoveAudio={removeAudio}
            />
            <PdfViewer
              pdfPath={project.pdfPath}
              placements={project.placements}
              playingId={playingId}
              onPlay={play}
              onDrop={handleDrop}
              onMove={handleMove}
              onMovePage={handleMovePage}
              onRemove={removePlacement}
            />
          </>
        ) : (
          <ProjectList
            onSelect={(id) => load(id)}
            onCreateNew={handleImportPdf}
          />
        )}
      </div>
    </div>
  );
}
