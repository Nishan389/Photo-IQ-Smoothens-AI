import React, { useCallback, useState } from 'react';
import { UploadIcon, XCircleIcon, CheckCircleIcon } from './icons';
import type { ImageFile } from '../types';

interface ImageDropzoneProps {
  onImageDrop: (files: File[]) => void;
  images: ImageFile[];
  selectedIds: Set<string>;
  onSelectionChange: (id: string) => void;
  onSelectAll: () => void;
  onClear: () => void;
}

export const ImageDropzone: React.FC<ImageDropzoneProps> = ({
  onImageDrop,
  images,
  selectedIds,
  onSelectionChange,
  onSelectAll,
  onClear
}) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleFileChange = (files: FileList | null) => {
    if (files && files.length > 0) {
      onImageDrop(Array.from(files).filter(f => f.type.startsWith('image/')));
    }
  };

  const onDragEnter = useCallback((e: React.DragEvent<HTMLElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const onDragLeave = useCallback((e: React.DragEvent<HTMLElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const onDragOver = useCallback((e: React.DragEvent<HTMLElement>) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const onDrop = useCallback((e: React.DragEvent<HTMLElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    handleFileChange(e.dataTransfer.files);
  }, [handleFileChange]);

  if (images.length > 0) {
    return (
      <div className="flex flex-col h-full">
        <div className="flex justify-between items-center mb-2">
          <button onClick={onSelectAll} className="text-sm font-medium text-cyan-400 hover:text-cyan-300">
            {selectedIds.size === images.length ? 'Deselect All' : 'Select All'} ({selectedIds.size}/{images.length})
          </button>
          <button onClick={onClear} className="text-sm font-medium text-red-500 hover:text-red-400 flex items-center gap-1">
             <XCircleIcon className="w-4 h-4" /> Clear
          </button>
        </div>
        <div 
          className="grid grid-cols-3 sm:grid-cols-4 gap-2 overflow-y-auto flex-grow p-1 -m-1" // Add padding for focus ring
          onDragEnter={onDragEnter}
          onDragLeave={onDragLeave}
          onDragOver={onDragOver}
          onDrop={onDrop}
        >
          {images.map(image => (
            <div key={image.id} className="relative cursor-pointer group rounded-md" onClick={() => onSelectionChange(image.id)}>
              <img src={image.previewUrl} alt={image.file.name} className="aspect-square w-full h-auto rounded-md object-cover" />
              <div className={`absolute inset-0 rounded-md transition-all ${selectedIds.has(image.id) ? 'ring-2 ring-offset-2 ring-offset-gray-800 ring-cyan-500' : 'bg-black/50 opacity-0 group-hover:opacity-100'}`} />
              {selectedIds.has(image.id) && (
                <CheckCircleIcon className="absolute top-1 right-1 w-6 h-6 text-cyan-400 bg-gray-900 rounded-full" />
              )}
            </div>
          ))}
            <label className={`relative block w-full aspect-square border-2 border-dashed rounded-lg text-center cursor-pointer transition-colors flex items-center justify-center
            ${isDragging ? 'border-cyan-400 bg-gray-700/50' : 'border-gray-600 hover:border-gray-500'}`}>
                <UploadIcon className="h-8 w-8 text-gray-500" />
                <input
                    type="file"
                    className="sr-only"
                    accept="image/png, image/jpeg, image/webp"
                    multiple
                    onChange={(e) => handleFileChange(e.target.files)}
                />
            </label>
        </div>
      </div>
    );
  }

  return (
    <label
      onDragEnter={onDragEnter}
      onDragLeave={onDragLeave}
      onDragOver={onDragOver}
      onDrop={onDrop}
      className={`relative block w-full h-full border-2 border-dashed rounded-lg p-12 text-center cursor-pointer transition-colors flex flex-col justify-center
        ${isDragging ? 'border-cyan-400 bg-gray-700/50' : 'border-gray-600 hover:border-gray-500'}`}
    >
      <div className="flex flex-col items-center">
        <UploadIcon className="mx-auto h-12 w-12 text-gray-500" />
        <span className="mt-2 block text-sm font-medium text-gray-300">
          Drag & drop images, or click to upload
        </span>
      </div>
      <input
        type="file"
        className="sr-only"
        accept="image/png, image/jpeg, image/webp"
        multiple
        onChange={(e) => handleFileChange(e.target.files)}
      />
    </label>
  );
};