import { useState, useEffect } from "react";
import type { ProjectSummary } from "../types/project";
import { listProjects } from "../utils/tauriCommands";

interface ProjectListProps {
  onSelect: (projectId: string) => void;
  onCreateNew: () => void;
}

export default function ProjectList({ onSelect, onCreateNew }: ProjectListProps) {
  const [projects, setProjects] = useState<ProjectSummary[]>([]);

  useEffect(() => {
    listProjects().then(setProjects).catch(console.error);
  }, []);

  return (
    <div className="flex-1 flex flex-col items-center justify-center bg-gray-50 p-8">
      <div className="max-w-md w-full">
        <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">
          PDF Enhancer
        </h2>

        <button
          onClick={onCreateNew}
          className="w-full py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-lg text-lg font-medium transition-colors mb-6"
        >
          Open a PDF
        </button>

        {projects.length > 0 && (
          <>
            <p className="text-sm text-gray-500 mb-3 text-center">
              Or continue a previous project:
            </p>
            <div className="space-y-2">
              {projects.map((p) => (
                <button
                  key={p.id}
                  onClick={() => onSelect(p.id)}
                  className="w-full text-left p-3 bg-white rounded-lg border border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition-colors"
                >
                  <div className="font-medium text-gray-800">{p.name}</div>
                  <div className="text-xs text-gray-400 truncate">
                    {p.pdfPath}
                  </div>
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
