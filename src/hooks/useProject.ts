import { useState, useCallback } from "react";
import type { Project } from "../types/project";
import * as cmd from "../utils/tauriCommands";

export function useProject() {
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const create = useCallback(async (pdfPath: string) => {
    setLoading(true);
    setError(null);
    try {
      const p = await cmd.createProject(pdfPath);
      setProject(p);
      return p;
    } catch (e) {
      setError(String(e));
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const load = useCallback(async (projectId: string) => {
    setLoading(true);
    setError(null);
    try {
      const p = await cmd.loadProject(projectId);
      setProject(p);
      return p;
    } catch (e) {
      setError(String(e));
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const importAudio = useCallback(
    async (audioPath: string) => {
      if (!project) return null;
      try {
        const audioFile = await cmd.importAudio(project.id, audioPath);
        const updated = await cmd.loadProject(project.id);
        setProject(updated);
        return audioFile;
      } catch (e) {
        setError(String(e));
        return null;
      }
    },
    [project],
  );

  const removeAudio = useCallback(
    async (audioFileId: string) => {
      if (!project) return;
      try {
        const updated = await cmd.removeAudio(project.id, audioFileId);
        setProject(updated);
      } catch (e) {
        setError(String(e));
      }
    },
    [project],
  );

  const addPlacement = useCallback(
    async (
      audioFileId: string,
      pageIndex: number,
      x: number,
      y: number,
      label?: string,
    ) => {
      if (!project) return;
      try {
        const updated = await cmd.addPlacement(
          project.id,
          audioFileId,
          pageIndex,
          x,
          y,
          label,
        );
        setProject(updated);
      } catch (e) {
        setError(String(e));
      }
    },
    [project],
  );

  const updatePlacement = useCallback(
    async (placementId: string, x: number, y: number) => {
      if (!project) return;
      try {
        const updated = await cmd.updatePlacement(
          project.id,
          placementId,
          x,
          y,
        );
        setProject(updated);
      } catch (e) {
        setError(String(e));
      }
    },
    [project],
  );

  const removePlacement = useCallback(
    async (placementId: string) => {
      if (!project) return;
      try {
        const updated = await cmd.removePlacement(project.id, placementId);
        setProject(updated);
      } catch (e) {
        setError(String(e));
      }
    },
    [project],
  );

  const exportPdf = useCallback(
    async (outputPath: string) => {
      if (!project) return;
      try {
        await cmd.exportPdf(project.id, outputPath);
      } catch (e) {
        setError(String(e));
        throw e;
      }
    },
    [project],
  );

  const movePlacementToPage = useCallback(
    async (
      placementId: string,
      audioFileId: string,
      newPageIndex: number,
      x: number,
      y: number,
    ) => {
      if (!project) return;
      try {
        // Remove old placement, then add new one on the target page
        let updated = await cmd.removePlacement(project.id, placementId);
        updated = await cmd.addPlacement(
          project.id,
          audioFileId,
          newPageIndex,
          x,
          y,
        );
        setProject(updated);
      } catch (e) {
        setError(String(e));
      }
    },
    [project],
  );

  const close = useCallback(() => {
    setProject(null);
    setError(null);
  }, []);

  return {
    project,
    loading,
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
  };
}
