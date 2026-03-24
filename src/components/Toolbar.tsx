interface ToolbarProps {
  projectName: string | null;
  onImportPdf: () => void;
  onImportAudio: () => void;
  onExport: () => void;
  onClose: () => void;
  hasProject: boolean;
}

export default function Toolbar({
  projectName,
  onImportPdf,
  onImportAudio,
  onExport,
  onClose,
  hasProject,
}: ToolbarProps) {
  return (
    <div className="h-12 bg-white border-b border-gray-200 flex items-center px-4 gap-3 shrink-0">
      <h1 className="text-lg font-bold text-gray-800 mr-4">PDF Enhancer</h1>

      <button
        onClick={onImportPdf}
        className="px-3 py-1.5 text-sm bg-gray-100 hover:bg-gray-200 rounded-md transition-colors text-gray-700"
      >
        Open PDF
      </button>

      {hasProject && (
        <>
          <button
            onClick={onImportAudio}
            className="px-3 py-1.5 text-sm bg-blue-500 hover:bg-blue-600 rounded-md transition-colors text-white"
          >
            Import Audio
          </button>

          <button
            onClick={onExport}
            className="px-3 py-1.5 text-sm bg-green-500 hover:bg-green-600 rounded-md transition-colors text-white"
          >
            Export PDF
          </button>

          <button
            onClick={onClose}
            className="px-3 py-1.5 text-sm bg-gray-100 hover:bg-gray-200 rounded-md transition-colors text-gray-700"
          >
            Close Project
          </button>
        </>
      )}

      <div className="ml-auto flex items-center gap-3">
        {hasProject && (
          <span className="text-xs text-green-600 flex items-center gap-1">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="w-3.5 h-3.5">
              <path fillRule="evenodd" d="M12.416 3.376a.75.75 0 0 1 .208 1.04l-5 7.5a.75.75 0 0 1-1.154.114l-3-3a.75.75 0 0 1 1.06-1.06l2.353 2.353 4.493-6.74a.75.75 0 0 1 1.04-.207Z" clipRule="evenodd" />
            </svg>
            Auto-saved
          </span>
        )}
        {projectName && (
          <span className="text-sm text-gray-500 truncate max-w-xs">
            {projectName}
          </span>
        )}
      </div>
    </div>
  );
}
