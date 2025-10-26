
import React, { useState, useCallback, useMemo } from 'react';
import JSZip from 'jszip';
import { Header } from './components/Header';
import { ImageDropzone } from './components/ImageDropzone';
import { EditorControls } from './components/EditorControls';
import { ImageViewer } from './components/ImageViewer';
import { editImageWithPrompt } from './services/geminiService';
import { fileToGenerativePart } from './utils/imageUtils';
import type { ImageFile, EditStrength } from './types';

export default function App() {
  const [originalImages, setOriginalImages] = useState<ImageFile[]>([]);
  const [editedImages, setEditedImages] = useState<Record<string, string>>({});
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [processingIds, setProcessingIds] = useState<Set<string>>(new Set());
  const [errorIds, setErrorIds] = useState<Record<string, string>>({});
  
  const [prompt, setPrompt] = useState<string>('Smooth skin and remove blemishes');
  const [strength, setStrength] = useState<EditStrength>('Medium');

  const isLoading = useMemo(() => processingIds.size > 0, [processingIds]);

  const handleImageUpload = useCallback((files: File[]) => {
    const newImages: ImageFile[] = files.map(file => {
      const id = crypto.randomUUID();
      return {
        id,
        file,
        previewUrl: URL.createObjectURL(file),
      };
    });
    setOriginalImages(prev => [...prev, ...newImages]);
  }, []);

  const handleSelection = useCallback((id: string) => {
    setSelectedIds(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  }, []);

  const handleSelectAll = useCallback(() => {
    if (selectedIds.size === originalImages.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(originalImages.map(img => img.id)));
    }
  }, [originalImages, selectedIds.size]);

  const handleGenerate = useCallback(async () => {
    const imagesToProcess = originalImages.filter(img => selectedIds.has(img.id));
    if (imagesToProcess.length === 0) return;

    setProcessingIds(new Set(imagesToProcess.map(img => img.id)));
    setErrorIds({});
    
    const fullPrompt = `${prompt}, with ${strength.toLowerCase()} intensity.`;

    const processingPromises = imagesToProcess.map(async (image) => {
      try {
        const imagePart = await fileToGenerativePart(image.file);
        const resultBase64 = await editImageWithPrompt(imagePart, fullPrompt);
        setEditedImages(prev => ({
            ...prev,
            [image.id]: `data:image/jpeg;base64,${resultBase64}`
        }));
      } catch (e: any) {
        console.error(`Failed to process image ${image.file.name}:`, e);
        setErrorIds(prev => ({
            ...prev,
            [image.id]: e.message || 'An unknown error occurred.'
        }));
      } finally {
        setProcessingIds(prev => {
            const newSet = new Set(prev);
            newSet.delete(image.id);
            return newSet;
        });
      }
    });
    
    await Promise.allSettled(processingPromises);

  }, [originalImages, selectedIds, prompt, strength]);
  
  const handleReset = useCallback(() => {
    originalImages.forEach(img => URL.revokeObjectURL(img.previewUrl));
    setOriginalImages([]);
    setEditedImages({});
    setSelectedIds(new Set());
    setProcessingIds(new Set());
    setErrorIds({});
  }, [originalImages]);

  const handleDownloadAll = useCallback(async () => {
    const zip = new JSZip();
    const editedCount = Object.keys(editedImages).length;
    if (editedCount === 0) return;
    
    Object.entries(editedImages).forEach(([id, dataUrl]) => {
      const originalFile = originalImages.find(img => img.id === id)?.file;
      const fileName = originalFile ? `edited_${originalFile.name}` : `edited_${id}.jpg`;
      // FIX: Add type assertion to resolve TypeScript error where `dataUrl` is inferred as `unknown`.
      const base64Data = (dataUrl as string).split(',')[1];
      zip.file(fileName, base64Data, { base64: true });
    });
    
    const content = await zip.generateAsync({ type: 'blob' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(content);
    link.download = 'SmoothLens_AI_Edits.zip';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(link.href);
  }, [editedImages, originalImages]);

  return (
    <div className="bg-gray-900 min-h-screen text-white flex flex-col">
      <Header />
      <main className="flex-grow container mx-auto p-4 md:p-8 flex flex-col lg:flex-row gap-8">
        <div className="w-full lg:w-1/3 flex flex-col gap-6">
          <div className="bg-gray-800 rounded-xl p-6 shadow-lg flex-grow flex flex-col">
            <h2 className="text-xl font-bold text-cyan-400 mb-4">1. Upload Photos</h2>
            <ImageDropzone 
              onImageDrop={handleImageUpload} 
              images={originalImages} 
              selectedIds={selectedIds}
              onSelectionChange={handleSelection}
              onSelectAll={handleSelectAll}
              onClear={handleReset} 
            />
          </div>
          <EditorControls
            prompt={prompt}
            setPrompt={setPrompt}
            strength={strength}
            setStrength={setStrength}
            onGenerate={handleGenerate}
            onDownloadAll={handleDownloadAll}
            isLoading={isLoading}
            selectionCount={selectedIds.size}
            editedImageCount={Object.keys(editedImages).length}
          />
        </div>
        <div className="w-full lg:w-2/3 flex flex-col bg-gray-800 rounded-xl p-6 shadow-lg">
           <h2 className="text-xl font-bold text-cyan-400 mb-4">2. View Results</h2>
           <ImageViewer
            originalImages={originalImages}
            editedImages={editedImages}
            processingIds={processingIds}
            errorIds={errorIds}
          />
        </div>
      </main>
    </div>
  );
}
