
import React, { useState, useCallback, useEffect } from 'react';
import { ExpressionButton } from './components/ExpressionButton';
import { FileUploader } from './components/FileUploader';
import { ImagePreview } from './components/ImagePreview';
import { EXPRESSIONS } from './constants';
import { editImageExpression, animateImage } from './services/geminiService';

// Fix: Define and use the AIStudio interface to resolve TypeScript error.
// The error "Subsequent property declarations must have the same type" indicates
// that window.aistudio is declared elsewhere with the type `AIStudio`.
interface AIStudio {
    hasSelectedApiKey: () => Promise<boolean>;
    openSelectKey: () => Promise<void>;
}

declare global {
    interface Window {
        aistudio?: AIStudio;
    }
}


const App: React.FC = () => {
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [originalImage, setOriginalImage] = useState<string | null>(null);
    const [generatedImage, setGeneratedImage] = useState<string | null>(null);
    const [generatedVideo, setGeneratedVideo] = useState<string | null>(null);
    const [selectedExpression, setSelectedExpression] = useState<string>('Sorprendido');
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [loadingMessage, setLoadingMessage] = useState<string>('');
    const [error, setError] = useState<string | null>(null);
    const [mode, setMode] = useState<'expression' | 'animate'>('expression');
    const [hasVeoKey, setHasVeoKey] = useState(false);

    useEffect(() => {
        const checkKey = async () => {
            if (window.aistudio?.hasSelectedApiKey) {
                const keySelected = await window.aistudio.hasSelectedApiKey();
                setHasVeoKey(keySelected);
            } else {
                setHasVeoKey(true);
            }
        };
        checkKey();
    }, []);


    const fileToBase64 = (file: File): Promise<string> => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => resolve((reader.result as string).split(',')[1]);
            reader.onerror = (error) => reject(error);
        });
    };

    const handleFileSelect = useCallback(async (file: File) => {
        if (file.size > 10 * 1024 * 1024) { // 10MB limit
            setError('El tamaño del archivo no debe superar los 10MB.');
            return;
        }
        if (!['image/png', 'image/jpeg'].includes(file.type)) {
            setError('Solo se permiten archivos PNG y JPG.');
            return;
        }
        
        setError(null);
        setSelectedFile(file);
        setGeneratedImage(null);
        setGeneratedVideo(null);
        try {
            const base64 = await fileToBase64(file);
            setOriginalImage(base64);
        } catch (err) {
            setError('Error al leer el archivo de imagen.');
            console.error(err);
        }
    }, []);
    
    const triggerImageGeneration = useCallback(async () => {
        if (!originalImage || !selectedFile || !selectedExpression) return;

        setIsLoading(true);
        setLoadingMessage('Aplicando nueva expresión...');
        setError(null);
        setGeneratedImage(null);
        setGeneratedVideo(null);

        try {
            const newImageBase64 = await editImageExpression(originalImage, selectedFile.type, selectedExpression);
            setGeneratedImage(newImageBase64);
        } catch (err: any) {
            console.error("Error generating image:", err);
            setError(`Fallo al generar la nueva expresión. ${err.message || 'Por favor, inténtalo de nuevo.'}`);
        } finally {
            setIsLoading(false);
        }
    }, [originalImage, selectedFile, selectedExpression]);

     const handleAnimate = async () => {
        if (!originalImage || !selectedFile) return;

        setIsLoading(true);
        setLoadingMessage('Generando animación... Esto puede tardar varios minutos.');
        setError(null);
        setGeneratedImage(null);
        setGeneratedVideo(null);

        try {
            const videoUrl = await animateImage(originalImage, selectedFile.type);
            setGeneratedVideo(videoUrl);
        } catch (err: any) {
            console.error("Error generating video:", err);
            if (err.message && err.message.includes('Requested entity was not found')) {
                setError('Error de clave de API. Por favor, selecciona una clave de API válida para la generación de vídeo.');
                setHasVeoKey(false);
            } else {
                setError(`Fallo al generar la animación. ${err.message || 'Por favor, inténtalo de nuevo.'}`);
            }
        } finally {
            setIsLoading(false);
        }
    };

    const handleSelectKey = async () => {
        if (window.aistudio?.openSelectKey) {
            await window.aistudio.openSelectKey();
            setHasVeoKey(true);
        }
    };


    useEffect(() => {
        if (originalImage && mode === 'expression') {
            triggerImageGeneration();
        }
    }, [selectedExpression, originalImage, mode, triggerImageGeneration]);


    const reset = () => {
        setSelectedFile(null);
        setOriginalImage(null);
        setGeneratedImage(null);
        setGeneratedVideo(null);
        setError(null);
        setIsLoading(false);
        setMode('expression');
    };

    const commonButtonClasses = "w-full px-3 py-2 text-sm font-medium rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:ring-offset-2";
    const selectedButtonClasses = "bg-white text-slate-900 shadow";
    const unselectedButtonClasses = "bg-transparent text-slate-600 hover:bg-white/60";

    return (
        <div className="min-h-screen bg-white text-slate-900 flex items-center justify-center p-4 sm:p-6 lg:p-8">
            <main className="w-full max-w-7xl mx-auto">
                <div className="grid grid-cols-1 lg:grid-cols-2 lg:gap-16 xl:gap-24">
                    <div className="flex flex-col justify-center py-8">
                        <h1 className="font-serif-display text-4xl sm:text-5xl md:text-6xl font-bold leading-tight">
                            Perfecciona Tu Miniatura.
                        </h1>
                        <p className="mt-4 text-slate-600 text-lg">
                           Sube una miniatura para cambiar la expresión de una persona o para crear una animación corta. Consigue el look perfecto y aumenta tu tasa de clics.
                        </p>

                         <div className="mt-8">
                            <label className="text-slate-600 font-medium">Selecciona una opción:</label>
                             <div className="mt-3 flex space-x-2 rounded-lg bg-slate-100 p-1">
                                <button
                                    onClick={() => setMode('expression')}
                                    className={`${commonButtonClasses} ${mode === 'expression' ? selectedButtonClasses : unselectedButtonClasses}`}
                                    aria-pressed={mode === 'expression'}
                                >
                                    Cambiar expresión
                                </button>
                                <button
                                    onClick={() => setMode('animate')}
                                    className={`${commonButtonClasses} ${mode === 'animate' ? selectedButtonClasses : unselectedButtonClasses}`}
                                    aria-pressed={mode === 'animate'}
                                >
                                    Animar imagen
                                </button>
                            </div>
                        </div>


                        {mode === 'expression' && (
                             <div className="mt-8">
                                <label className="text-slate-600 font-medium">Selecciona una expresión:</label>
                                <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-3">
                                    {EXPRESSIONS.map((exp) => (
                                        <ExpressionButton
                                            key={exp}
                                            label={exp}
                                            isSelected={selectedExpression === exp}
                                            onClick={() => setSelectedExpression(exp)}
                                            disabled={isLoading || !originalImage}
                                        />
                                    ))}
                                </div>
                            </div>
                        )}

                        <div className="mt-8">
                            {!originalImage ? (
                                <FileUploader onFileSelect={handleFileSelect} />
                            ) : (
                                <div className="text-center">
                                    <button
                                        onClick={reset}
                                        className="text-sm font-semibold text-slate-600 hover:text-slate-900 transition-colors"
                                    >
                                        Subir una foto diferente
                                    </button>
                                </div>
                            )}
                        </div>

                        {mode === 'animate' && originalImage && !isLoading && (
                            <div className="mt-8 text-center">
                                {!hasVeoKey ? (
                                     <div className="p-4 border border-slate-200 rounded-lg bg-slate-50">
                                        <button onClick={handleSelectKey} className="w-full bg-cyan-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-cyan-700 transition-colors">
                                            Seleccionar Clave de API para Vídeo
                                        </button>
                                        <p className="text-xs text-slate-500 mt-2">La generación de vídeo requiere una clave de API con facturación habilitada.</p>
                                        <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noopener noreferrer" className="text-xs text-cyan-600 hover:underline">
                                            Más información sobre facturación
                                        </a>
                                    </div>
                                ) : (
                                    <button onClick={handleAnimate} disabled={isLoading} className="w-full bg-slate-900 text-white font-bold py-3 px-4 rounded-lg hover:bg-slate-800 transition-colors disabled:bg-slate-400">
                                        {isLoading ? 'Animando...' : 'Animar Imagen (3-5s)'}
                                    </button>
                                )}
                            </div>
                        )}

                         {error && (
                            <div className="mt-4 text-center text-red-600 bg-red-100 p-3 rounded-lg">
                                {error}
                            </div>
                        )}
                    </div>

                    <div className="flex items-center justify-center mt-8 lg:mt-0">
                       <ImagePreview 
                           originalImage={originalImage}
                           generatedImage={generatedImage}
                           generatedVideo={generatedVideo}
                           isLoading={isLoading}
                           loadingMessage={loadingMessage}
                           fileType={selectedFile?.type}
                       />
                    </div>
                </div>
            </main>
        </div>
    );
};

export default App;
