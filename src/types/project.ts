export interface Project {
  id: string;
  name: string;
  pdfPath: string;
  createdAt: string;
  updatedAt: string;
  audioFiles: AudioFile[];
  placements: AudioPlacement[];
}

export interface AudioFile {
  id: string;
  originalName: string;
  storedFilename: string;
}

export interface AudioPlacement {
  id: string;
  audioFileId: string;
  pageIndex: number;
  x: number;
  y: number;
  label?: string;
}

export interface ProjectSummary {
  id: string;
  name: string;
  pdfPath: string;
}
