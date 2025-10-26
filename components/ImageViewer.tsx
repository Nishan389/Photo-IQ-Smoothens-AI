import React, { useState } from 'react';
import type { ImageFile } from '../types';
import { EyeIcon, ExclamationTriangleIcon, PhotoIcon } from './icons';

interface ImageViewerProps {
  originalImages: ImageFile[];
  editedImages: Record<string, string>; // id -> dataUrl
  processingIds: Set<string>;
  errorIds: Record<string, string>; // id -> error message
}

const ResultCard: React.FC<{
    image: ImageFile;
    editedImage: string | undefined;
    isProcessing: boolean;
    error: string | undefined;
}> = ({ image, editedImage, isProcessing, error }) => {
    const [isComparing, setIsComparing] = useState(false);
    const displayImage = isComparing ? image.previewUrl : (editedImage || image.previewUrl);
    const showToggle = !!editedImage && !isProcessing;

    return (
        <div className="aspect-square bg-gray-900 rounded-lg flex items-center justify-center relative overflow-hidden group">
             <img
                src={displayImage}
                alt={isComparing ? 'Original' : 'Edited'}
                className="object-contain w-full h-full"
            />
            {isProcessing && (
                 <div className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center text-gray-400">
                    <svg className="animate-spin h-8 w-8 text-cyan-400 mb-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <p className="text-sm font-medium">Processing...</p>
                </div>
            )}
            {error && !isProcessing && (
                <div className="absolute inset-0 bg-red-900/80 flex flex-col items-center justify-center text-center text-red-300 p-2">
                    <ExclamationTriangleIcon className="w-8 h-8 mx-auto mb-1" />
                    <p className="font-semibold text-sm">Error</p>
                    <p className="text-xs max-w-full truncate">{error}</p>
                </div>
            )}
            {showToggle && (
                <div className="absolute bottom-2 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                        onMouseDown={() => setIsComparing(true)}
                        onMouseUp={() => setIsComparing(false)}
                        onTouchStart={() => setIsComparing(true)}
                        onTouchEnd={() => setIsComparing(false)}
                        onMouseLeave={() => setIsComparing(false)} // Handle mouse leaving button while pressed
                        className="flex items-center gap-1.5 bg-black/60 backdrop-blur-sm text-white px-3 py-1.5 rounded-full text-xs hover:bg-black/80 transition-all select-none"
                    >
                        <EyeIcon className="w-4 h-4"/>
                        <span>{isComparing ? 'Original' : 'Compare'}</span>
                    </button>
                </div>
            )}
            {!editedImage && !isProcessing && !error && (
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <span className="text-white text-sm font-medium">Ready to edit</span>
                </div>
            )}
        </div>
    );
};


export const ImageViewer: React.FC<ImageViewerProps> = ({
  originalImages,
  editedImages,
  processingIds,
  errorIds,
}) => {
    if (originalImages.length === 0) {
        return (
            <div className="w-full h-full flex items-center justify-center text-center text-gray-500">
                <div>
                    <PhotoIcon className="w-16 h-16 mx-auto mb-2 opacity-50"/>
                    <p className="font-medium">Your edited images will appear here</p>
                    <p className="text-sm">Upload some photos to get started.</p>
                </div>
            </div>
        );
    }

  return (
    <div className="w-full h-full overflow-y-auto">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-4">
           {originalImages.map(image => (
             <ResultCard 
                key={image.id}
                image={image}
                editedImage={editedImages[image.id]}
                isProcessing={processingIds.has(image.id)}
                error={errorIds[image.id]}
             />
           ))}
        </div>
    </div>
  );
};
