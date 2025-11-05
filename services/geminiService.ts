
import { GoogleGenAI, Modality } from "@google/genai";

interface EditedImage {
    data: string;
    mimeType: string;
}

/**
 * Edits an image based on a specified modification using the Gemini API.
 * @param base64Image The base64-encoded image data.
 * @param mimeType The MIME type of the image (e.g., 'image/jpeg').
 * @param modification The target modification (e.g., 'Feliz', 'Más grandes', 'Rubio').
 * @param modificationType The type of modification to apply ('expression', 'feature', 'hair').
 * @returns A promise that resolves to an object containing the base64-encoded string and MIME type of the new image.
 */
export const editImage = async (
    base64Image: string,
    mimeType: string,
    modification: string,
    modificationType: 'expression' | 'feature' | 'hair'
): Promise<EditedImage> => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    let prompt = '';
    switch (modificationType) {
        case 'expression':
            prompt = `En esta imagen, cambia la expresión facial de la persona para que sea '${modification}'. Mantén el fondo, la iluminación y todos los demás aspectos de la imagen exactamente iguales. Modifica únicamente la expresión facial.`;
            break;
        case 'feature':
            prompt = `En esta imagen, modifica sutilmente el siguiente rasgo facial de la persona: '${modification}'. Mantén el fondo, la iluminación, la expresión facial y todos los demás aspectos de la imagen exactamente iguales. Modifica únicamente el rasgo facial especificado sin alterar el resto de la cara.`;
            break;
        case 'hair':
            prompt = `En esta imagen, cambia el color o estilo del pelo de la persona para que sea '${modification}'. Mantén el fondo, la iluminación, la expresión facial y todos los demás aspectos de la imagen exactamente iguales. Modifica únicamente el pelo.`;
            break;
    }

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
                        text: prompt,
                    },
                ],
            },
            config: {
                responseModalities: [Modality.IMAGE],
            },
        });

        for (const part of response.candidates?.[0]?.content?.parts || []) {
            if (part.inlineData && part.inlineData.data && part.inlineData.mimeType) {
                return { data: part.inlineData.data, mimeType: part.inlineData.mimeType };
            }
        }
        
        throw new Error("La API no devolvió datos de imagen válidos.");
    } catch (error) {
        console.error("Gemini API call failed:", error);
        throw new Error("El modelo de IA no pudo procesar la imagen. Por favor, prueba con una imagen o modificación diferente.");
    }
};
