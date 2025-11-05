
import React, { useState, useEffect } from 'react';

interface ImagePreviewProps {
    originalImage: string | null;
    generatedImage: string | null;
    generatedVideo: string | null;
    isLoading: boolean;
    loadingMessage: string;
    fileType: string | undefined;
}

const LoadingSpinner: React.FC<{ message: string }> = ({ message }) => (
    <div className="absolute inset-0 bg-black bg-opacity-70 flex flex-col items-center justify-center rounded-lg text-center p-4 z-20">
        <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-white"></div>
        <p className="mt-4 text-white font-semibold">{message}</p>
    </div>
);

const CompareHandle: React.FC = () => (
    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-white/90 shadow-lg flex items-center justify-center backdrop-blur-sm cursor-col-resize">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6 text-slate-700">
            <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 15 12 18.75 15.75 15m-7.5-6L12 5.25 15.75 9" />
        </svg>
    </div>
);

export const ImagePreview: React.FC<ImagePreviewProps> = ({ originalImage, generatedImage, generatedVideo, isLoading, loadingMessage, fileType }) => {
    const [sliderPosition, setSliderPosition] = useState(50);
    const mimeType = fileType || 'image/jpeg';

    useEffect(() => {
        if (generatedImage) {
            setSliderPosition(50);
        }
    }, [generatedImage]);

    if (!originalImage) {
        return (
            <div className="w-full aspect-video bg-slate-200 rounded-lg shadow-lg flex items-center justify-center">
                <p className="text-slate-500">Tu miniatura aparecerá aquí</p>
            </div>
        );
    }
    
    if (generatedVideo && !isLoading) {
        return (
             <div className="relative w-full aspect-video rounded-lg shadow-lg overflow-hidden group">
                <video
                    key={generatedVideo}
                    src={generatedVideo}
                    autoPlay
                    loop
                    muted
                    playsInline
                    className="w-full h-full object-cover"
                />
             </div>
        )
    }

    const hasComparison = generatedImage && !isLoading;

    return (
        <div className="relative w-full aspect-video rounded-lg shadow-lg overflow-hidden group">
            {isLoading && <LoadingSpinner message={loadingMessage} />}
            <img
                src={`data:${mimeType};base64,${originalImage}`}
                alt="Miniatura original"
                className="w-full h-full object-cover"
            />
            
            {hasComparison && (
                 <div
                    className="absolute top-0 left-0 w-full h-full"
                    style={{ clipPath: `polygon(0% 0%, ${sliderPosition}% 0%, ${sliderPosition}% 100%, 0% 100%)` }}
                >
                    <img
                        src={`data:${mimeType};base64,${generatedImage}`}
                        alt="Miniatura generada"
                        className="absolute inset-0 w-full h-full object-cover"
                    />
                </div>
            )}

            {hasComparison && (
                <>
                    <div 
                        className="absolute top-0 bottom-0 w-1 bg-white/50 backdrop-blur-sm pointer-events-none group-hover:opacity-100 opacity-0 transition-opacity z-10"
                        style={{ left: `calc(${sliderPosition}% - 1px)` }}
                    >
                        <CompareHandle />
                    </div>
                    <input
                        type="range"
                        min="0"
                        max="100"
                        value={sliderPosition}
                        onChange={(e) => setSliderPosition(Number(e.target.value))}
                        className="absolute inset-0 w-full h-full cursor-col-resize opacity-0 z-10"
                        aria-label="Comparar antes y después"
                    />
                </>
            )}
        </div>
    );
};