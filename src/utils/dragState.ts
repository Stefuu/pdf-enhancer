// Module-level state to track what's being dragged,
// since dataTransfer.getData() is unreliable across elements in webviews.

let draggedPlacementId: string | null = null;
let draggedAudioFileId: string | null = null;
let dragSource: "sidebar" | "icon" | null = null;

export function startDragFromSidebar(audioFileId: string) {
  draggedPlacementId = null;
  draggedAudioFileId = audioFileId;
  dragSource = "sidebar";
}

export function startDragFromIcon(placementId: string) {
  draggedPlacementId = placementId;
  draggedAudioFileId = null;
  dragSource = "icon";
}

export function getDragState() {
  return { draggedPlacementId, draggedAudioFileId, dragSource };
}

export function clearDragState() {
  draggedPlacementId = null;
  draggedAudioFileId = null;
  dragSource = null;
}
