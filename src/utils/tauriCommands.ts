import { invoke } from "@tauri-apps/api/core";
import type { Project, AudioFile, ProjectSummary } from "../types/project";

export const createProject = (pdfPath: string) =>
  invoke<Project>("create_project", { pdfPath });

export const loadProject = (projectId: string) =>
  invoke<Project>("load_project", { projectId });

export const listProjects = () =>
  invoke<ProjectSummary[]>("list_projects");

export const importAudio = (projectId: string, audioPath: string) =>
  invoke<AudioFile>("import_audio", { projectId, audioPath });

export const removeAudio = (projectId: string, audioFileId: string) =>
  invoke<Project>("remove_audio", { projectId, audioFileId });

export const addPlacement = (
  projectId: string,
  audioFileId: string,
  pageIndex: number,
  x: number,
  y: number,
  label?: string,
) => invoke<Project>("add_placement", { projectId, audioFileId, pageIndex, x, y, label });

export const updatePlacement = (
  projectId: string,
  placementId: string,
  x: number,
  y: number,
) => invoke<Project>("update_placement", { projectId, placementId, x, y });

export const removePlacement = (projectId: string, placementId: string) =>
  invoke<Project>("remove_placement", { projectId, placementId });

export const getAudioData = (projectId: string, audioFileId: string) =>
  invoke<number[]>("get_audio_data", { projectId, audioFileId });

export const exportPdf = (projectId: string, outputPath: string) =>
  invoke<void>("export_pdf", { projectId, outputPath });
