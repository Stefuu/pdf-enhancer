import type { AudioFile } from "../types/project";
import { startDragFromSidebar } from "../utils/dragState";

interface SidebarProps {
  audioFiles: AudioFile[];
  onRemoveAudio: (audioFileId: string) => void;
}

export default function Sidebar({ audioFiles, onRemoveAudio }: SidebarProps) {
  const handleDragStart = (e: React.DragEvent, audioFileId: string) => {
    startDragFromSidebar(audioFileId);
    e.dataTransfer.setData("text/plain", audioFileId);
    e.dataTransfer.effectAllowed = "all";
  };

  return (
    <div className="w-64 bg-white border-r border-gray-200 flex flex-col overflow-hidden">
      <div className="p-3 border-b border-gray-200">
        <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
          Audio Files
        </h2>
        <p className="text-xs text-gray-400 mt-1">
          Drag onto PDF to place
        </p>
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {audioFiles.length === 0 && (
          <p className="text-sm text-gray-400 text-center mt-4">
            No audio files yet.
            <br />
            Use the toolbar to import.
          </p>
        )}

        {audioFiles.map((af) => (
          <div
            key={af.id}
            draggable
            onDragStart={(e) => handleDragStart(e, af.id)}
            className="group flex items-center gap-2 p-2 rounded-md bg-gray-50 hover:bg-blue-50 cursor-grab active:cursor-grabbing select-none transition-colors"
          >
            <div className="w-8 h-8 flex items-center justify-center rounded-full bg-blue-500 text-white shrink-0">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="currentColor"
                className="w-4 h-4"
              >
                <path d="M11.553 3.064A.75.75 0 0112 3.75v16.5a.75.75 0 01-1.255.555L5.46 16H2.75A.75.75 0 012 15.25v-6.5A.75.75 0 012.75 8H5.46l5.285-4.805a.75.75 0 01.808-.131z" />
              </svg>
            </div>
            <span className="text-sm text-gray-700 truncate flex-1">
              {af.originalName}
            </span>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onRemoveAudio(af.id);
              }}
              className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500 transition-opacity"
              title="Remove audio"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 20 20"
                fill="currentColor"
                className="w-4 h-4"
              >
                <path
                  fillRule="evenodd"
                  d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                  clipRule="evenodd"
                />
              </svg>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
