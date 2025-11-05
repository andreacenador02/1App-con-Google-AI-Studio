
import React, { useState, useCallback, useEffect } from 'react';
import { ExpressionButton } from './components/ExpressionButton';
import { FileUploader } from './components/FileUploader';
import { ImagePreview } from './components/ImagePreview';
import { EmailForm } from './components/EmailForm';
import { EXPRESSIONS, FACIAL_FEATURES, HAIR_OPTIONS } from './constants';
import { editImage } from './services/geminiService';
import { sendEmailWithAttachment } from './services/emailService';

interface GeneratedImageData {
    data: string;
    mimeType: string;
}

const App: React.FC = () => {
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [originalImage, setOriginalImage] = useState<string | null>(null);
    const [generatedImage, setGeneratedImage] = useState<GeneratedImageData | null>(null);
    const [selectedModification, setSelectedModification] = useState<string>(EXPRESSIONS[0]);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [loadingMessage, setLoadingMessage] = useState<string>('');
    const [error, setError] = useState<string | null>(null);
    const [activeTab, setActiveTab] = useState<'expressions' | 'features' | 'hair'>('expressions');
    const [isSendingEmail, setIsSendingEmail] = useState<boolean>(false);
    const [emailStatus, setEmailStatus] = useState<'idle' | 'success' | 'error'>('idle');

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
        setEmailStatus('idle');
        setActiveTab('expressions');
        setSelectedModification(EXPRESSIONS[0]);
        try {
            const base64 = await fileToBase64(file);
            setOriginalImage(base64);
        } catch (err) {
            setError('Error al leer el archivo de imagen.');
            console.error(err);
        }
    }, []);
    
    const triggerImageModification = useCallback(async () => {
        if (!originalImage || !selectedFile || !selectedModification) return;

        setIsLoading(true);
        setLoadingMessage('Aplicando modificación...');
        setError(null);
        setGeneratedImage(null);
        setEmailStatus('idle');

        try {
            let modificationType: 'expression' | 'feature' | 'hair' = 'expression';
            const allFeatures = Object.values(FACIAL_FEATURES).flat();

            if (HAIR_OPTIONS.includes(selectedModification)) {
                modificationType = 'hair';
            } else if (allFeatures.includes(selectedModification)) {
                modificationType = 'feature';
            }

            const newImage = await editImage(originalImage, selectedFile.type, selectedModification, modificationType);
            setGeneratedImage(newImage);
        } catch (err: any) {
            console.error("Error generating image:", err);
            setError(`Fallo al generar la modificación. ${err.message || 'Por favor, inténtalo de nuevo.'}`);
        } finally {
            setIsLoading(false);
        }
    }, [originalImage, selectedFile, selectedModification]);


    useEffect(() => {
        if (originalImage) {
            triggerImageModification();
        }
    }, [selectedModification, originalImage, triggerImageModification]);

    const handleSendEmail = async (email: string) => {
        if (!generatedImage) return;

        setIsSendingEmail(true);
        setEmailStatus('idle');
        try {
            await sendEmailWithAttachment(email, generatedImage.data, generatedImage.mimeType);
            setEmailStatus('success');
        } catch (error) {
            console.error("Failed to send email:", error);
            setEmailStatus('error');
        } finally {
            setIsSendingEmail(false);
        }
    };


    const reset = () => {
        setSelectedFile(null);
        setOriginalImage(null);
        setGeneratedImage(null);
        setError(null);
        setIsLoading(false);
        setActiveTab('expressions');
        setEmailStatus('idle');
    };

    const handleTabChange = (tab: 'expressions' | 'features' | 'hair') => {
        setActiveTab(tab);
        let defaultModification = '';
        if (tab === 'expressions') defaultModification = EXPRESSIONS[0];
        if (tab === 'features') defaultModification = FACIAL_FEATURES['Ojos'][0];
        if (tab === 'hair') defaultModification = HAIR_OPTIONS[0];
        setSelectedModification(defaultModification);
    };

    const tabButtonClasses = "flex-1 px-3 py-2 text-sm font-medium rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:ring-offset-2";
    const selectedTabClasses = "bg-white text-slate-900 shadow";
    const unselectedTabClasses = "bg-transparent text-slate-600 hover:bg-white/60";

    return (
        <div className="min-h-screen bg-white text-slate-900 flex items-center justify-center p-4 sm:p-6 lg:p-8">
            <main className="w-full max-w-7xl mx-auto">
                <div className="grid grid-cols-1 lg:grid-cols-2 lg:gap-16 xl:gap-24">
                    <div className="flex flex-col justify-center py-8">
                        <h1 className="font-serif-display text-4xl sm:text-5xl md:text-6xl font-bold leading-tight">
                            Perfecciona Tu Miniatura.
                        </h1>
                        <p className="mt-4 text-slate-600 text-lg">
                           Sube una miniatura para cambiar expresiones faciales, ajustar rasgos o probar nuevos colores de pelo. Consigue el look perfecto y aumenta tu tasa de clics.
                        </p>

                         <div className="mt-8">
                            <div className="flex space-x-2 rounded-lg bg-slate-100 p-1">
                                <button
                                    onClick={() => handleTabChange('expressions')}
                                    className={`${tabButtonClasses} ${activeTab === 'expressions' ? selectedTabClasses : unselectedTabClasses}`}
                                    aria-pressed={activeTab === 'expressions'}
                                >
                                    Expresiones
                                </button>
                                <button
                                    onClick={() => handleTabChange('features')}
                                    className={`${tabButtonClasses} ${activeTab === 'features' ? selectedTabClasses : unselectedTabClasses}`}
                                    aria-pressed={activeTab === 'features'}
                                >
                                    Rasgos Faciales
                                </button>
                                <button
                                    onClick={() => handleTabChange('hair')}
                                    className={`${tabButtonClasses} ${activeTab === 'hair' ? selectedTabClasses : unselectedTabClasses}`}
                                    aria-pressed={activeTab === 'hair'}
                                >
                                    Pelo
                                </button>
                            </div>
                        </div>

                        <div className="mt-6">
                            {activeTab === 'expressions' && (
                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                                    {EXPRESSIONS.map((exp) => (
                                        <ExpressionButton
                                            key={exp}
                                            label={exp}
                                            isSelected={selectedModification === exp}
                                            onClick={() => setSelectedModification(exp)}
                                            disabled={isLoading || !originalImage}
                                        />
                                    ))}
                                </div>
                            )}
                             {activeTab === 'features' && (
                                <div className="space-y-4">
                                    {Object.entries(FACIAL_FEATURES).map(([feature, options]) => (
                                        <div key={feature}>
                                            <label className="text-slate-600 text-sm font-medium">{feature}</label>
                                            <div className="mt-2 grid grid-cols-2 sm:grid-cols-3 gap-3">
                                                {options.map(opt => (
                                                    <ExpressionButton
                                                        key={opt}
                                                        label={opt}
                                                        isSelected={selectedModification === opt}
                                                        onClick={() => setSelectedModification(opt)}
                                                        disabled={isLoading || !originalImage}
                                                    />
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                             {activeTab === 'hair' && (
                                 <div>
                                    <label className="text-slate-600 text-sm font-medium">Color o Estilo</label>
                                    <div className="mt-2 grid grid-cols-2 sm:grid-cols-3 gap-3">
                                        {HAIR_OPTIONS.map((opt) => (
                                            <ExpressionButton
                                                key={opt}
                                                label={opt}
                                                isSelected={selectedModification === opt}
                                                onClick={() => setSelectedModification(opt)}
                                                disabled={isLoading || !originalImage}
                                            />
                                        ))}
                                    </div>
                                 </div>
                            )}
                        </div>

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

                         {error && (
                            <div className="mt-4 text-center text-red-600 bg-red-100 p-3 rounded-lg">
                                {error}
                            </div>
                        )}
                    </div>

                    <div className="flex flex-col justify-center mt-8 lg:mt-0">
                       <ImagePreview 
                           originalImage={originalImage}
                           originalMimeType={selectedFile?.type}
                           generatedImage={generatedImage?.data ?? null}
                           generatedMimeType={generatedImage?.mimeType}
                           isLoading={isLoading}
                           loadingMessage={loadingMessage}
                       />
                       {generatedImage && !isLoading && (
                           <div className="mt-6">
                               <EmailForm
                                   onSubmit={handleSendEmail}
                                   isSending={isSendingEmail}
                                   status={emailStatus}
                               />
                           </div>
                       )}
                    </div>
                </div>
            </main>
        </div>
    );
};

export default App;
