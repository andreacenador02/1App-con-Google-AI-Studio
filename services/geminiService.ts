
import { GoogleGenAI, Modality } from "@google/genai";

/**
 * Edits the expression of a person in an image using the Gemini API.
 * @param base64Image The base64-encoded image data.
 * @param mimeType The MIME type of the image (e.g., 'image/jpeg').
 * @param expression The target expression (e.g., 'Happy', 'Surprised').
 * @returns A promise that resolves to the base64-encoded string of the new image.
 */
export const editImageExpression = async (
    base64Image: string,
    mimeType: string,
    expression: string
): Promise<string> => {
    // Fix: Initialize GoogleGenAI with process.env.API_KEY directly as per guidelines.
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image',
            contents: {
                parts: [
                    {
                        inlineData: {
                            data: base64Image,
                            mimeType: mimeType,
                        },
                    },
                    {
                        text: `En esta imagen, cambia la expresión facial de la persona para que sea '${expression}'. Mantén el fondo, la iluminación y todos los demás aspectos de la imagen exactamente iguales. Modifica únicamente la expresión facial.`,
                    },
                ],
            },
            config: {
                responseModalities: [Modality.IMAGE],
            },
        });

        for (const part of response.candidates?.[0]?.content?.parts || []) {
            if (part.inlineData) {
                return part.inlineData.data;
            }
        }
        
        throw new Error("La API no devolvió datos de imagen.");
    } catch (error) {
        console.error("Gemini API call failed:", error);
        throw new Error("El modelo de IA no pudo procesar la imagen. Por favor, prueba con una imagen o expresión diferente.");
    }
};


/**
 * Animates a static image to create a short video loop.
 * @param base64Image The base64-encoded image data.
 * @param mimeType The MIME type of the image (e.g., 'image/jpeg').
 * @returns A promise that resolves to a local blob URL of the generated video.
 */
export const animateImage = async (
    base64Image: string,
    mimeType: string
): Promise<string> => {
    // A new instance ensures we get the latest key if the user changes it via the selection dialog.
    // Fix: Initialize GoogleGenAI with process.env.API_KEY directly as per guidelines.
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    try {
        let operation = await ai.models.generateVideos({
            model: 'veo-3.1-fast-generate-preview',
            prompt: 'Anima esta imagen. Haz que la persona en la imagen se mueva sutilmente y parpadee, como si estuviera viva. La animación debe durar entre 3 y 5 segundos y ser un bucle suave.',
            image: {
                imageBytes: base64Image,
                mimeType: mimeType,
            },
            config: {
                numberOfVideos: 1,
                resolution: '720p',
                aspectRatio: '16:9'
            }
        });

        while (!operation.done) {
            await new Promise(resolve => setTimeout(resolve, 10000));
            operation = await ai.operations.getVideosOperation({ operation: operation });
        }

        const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;

        if (!downloadLink) {
            throw new Error("La API no devolvió un enlace de descarga de vídeo.");
        }
        
        const videoResponse = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
        if (!videoResponse.ok) {
            const errorBody = await videoResponse.text();
            console.error("Video download failed with status:", videoResponse.status, "and body:", errorBody);
            if (videoResponse.status === 404) {
                 throw new Error("Requested entity was not found");
            }
            throw new Error(`Error al descargar el vídeo: ${videoResponse.statusText}`);
        }
        
        const videoBlob = await videoResponse.blob();
        const videoUrl = URL.createObjectURL(videoBlob);
        
        return videoUrl;

    } catch (error) {
        console.error("VEO API call failed:", error);
         if (error instanceof Error && error.message.includes('Requested entity was not found')) {
            throw error;
        }
        throw new Error("El modelo de IA no pudo generar el vídeo. Por favor, prueba con una imagen diferente.");
    }
};
