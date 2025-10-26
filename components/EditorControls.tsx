import React from 'react';
import type { EditStrength } from '../types';
import { SparklesIcon, DownloadIcon } from './icons';

interface EditorControlsProps {
  prompt: string;
  setPrompt: (prompt:string) => void;
  strength: EditStrength;
  setStrength: (strength: EditStrength) => void;
  onGenerate: () => void;
  onDownloadAll: () => void;
  isLoading: boolean;
  selectionCount: number;
  editedImageCount: number;
}

const strengths: EditStrength[] = ['Light', 'Medium', 'High', 'Natural'];

export const EditorControls: React.FC<EditorControlsProps> = ({
  prompt,
  setPrompt,
  strength,
  setStrength,
  onGenerate,
  onDownloadAll,
  isLoading,
  selectionCount,
  editedImageCount,
}) => {
  return (
    <div className="bg-gray-800 rounded-xl p-6 shadow-lg space-y-6">
      <div>
        <label htmlFor="prompt" className="block text-sm font-medium text-cyan-400 mb-2">
          Editing Prompt
        </label>
        <textarea
          id="prompt"
          rows={3}
          className="w-full bg-gray-900 border border-gray-700 rounded-md p-2 text-white placeholder-gray-500 focus:ring-cyan-500 focus:border-cyan-500 transition"
          placeholder="e.g., Add a retro filter, remove background..."
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-cyan-400 mb-2">
          Retouching Strength
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {strengths.map((s) => (
            <button
              key={s}
              onClick={() => setStrength(s)}
              className={`w-full text-center px-3 py-2 text-sm font-semibold rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-cyan-500
                ${strength === s
                  ? 'bg-cyan-500 text-white shadow-md'
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>
      <div className="flex flex-col sm:flex-row gap-4">
        <button
          onClick={onGenerate}
          disabled={isLoading || selectionCount === 0}
          className="w-full flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-cyan-600 hover:bg-cyan-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-cyan-500 focus:ring-offset-gray-800 disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors"
        >
          {isLoading ? (
            <>
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Processing...
            </>
          ) : (
            <>
              <SparklesIcon className="w-5 h-5" />
              Generate ({selectionCount})
            </>
          )}
        </button>
         <button
          onClick={onDownloadAll}
          disabled={isLoading || editedImageCount === 0}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-3 border border-gray-600 text-base font-medium rounded-md shadow-sm text-gray-300 bg-gray-700 hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 focus:ring-offset-gray-800 disabled:bg-gray-700/50 disabled:text-gray-500 disabled:cursor-not-allowed disabled:border-gray-700 transition-colors"
        >
          <DownloadIcon className="w-5 h-5" />
          {editedImageCount > 0 ? `Download (${editedImageCount})` : 'Download All'}
        </button>
      </div>
    </div>
  );
};
