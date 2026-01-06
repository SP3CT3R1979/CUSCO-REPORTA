
import { GoogleGenAI, Type } from "@google/genai";
import { Categoria, Severidad, AnalisisIA } from "../types";

// Always use the API key directly from import.meta.env.VITE_API_KEY as per Vite guidelines
const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_API_KEY as string || "" });

// Defining the response schema using Type from @google/genai
const responseSchema = {
  type: Type.OBJECT,
  properties: {
    tituloSugerido: {
      type: Type.STRING,
      description: "Un título corto y descriptivo para el reporte de incidencia (máx 5 palabras).",
    },
    categoria: {
      type: Type.STRING,
      description: "La categoría más adecuada para la incidencia (ej: Infraestructura Vial, Limpieza Pública, Seguridad Ciudadana, etc.).",
    },
    severidad: {
      type: Type.STRING,
      description: "El nivel de severidad o urgencia de la incidencia (Baja, Media, Alta o Crítica).",
    },
    resumen: {
      type: Type.STRING,
      description: "Un resumen formal y técnico de la incidencia para las autoridades.",
    },
    recomendacion: {
      type: Type.STRING,
      description: "Una acción recomendada para solucionar el problema.",
    },
  },
  required: ["tituloSugerido", "categoria", "severidad", "resumen", "recomendacion"],
  propertyOrdering: ["tituloSugerido", "categoria", "severidad", "resumen", "recomendacion"],
};

export const analizarIncidencia = async (
  descripcion: string,
  imagenBase64?: string
): Promise<AnalisisIA> => {
  try {
    const parts: any[] = [{ text: descripcion }];
    
    if (imagenBase64) {
      // Extract base64 data if it contains the data:image prefix
      const base64Data = imagenBase64.split(',')[1] || imagenBase64;
      parts.push({
        inlineData: {
          mimeType: "image/jpeg", 
          data: base64Data,
        },
      });
    }

    // Using gemini-3-flash-preview for text and image analysis task
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: {
        parts: parts
      },
      config: {
        systemInstruction: "Eres un asistente experto en gestión municipal para la ciudad del Cusco. Analiza el reporte ciudadano para clasificarlo, determinar su severidad y generar un resumen técnico en formato JSON.",
        responseMimeType: "application/json",
        responseSchema: responseSchema,
      },
    });

    // response.text is a property that returns the generated string
    const text = response.text;
    if (text) {
      return JSON.parse(text) as AnalisisIA;
    }
    
    throw new Error("No se recibió respuesta de la IA.");
  } catch (error) {
    console.error("Error al analizar incidencia con Gemini:", error);
    // Return a fallback mock if API fails
    return {
       tituloSugerido: "Incidencia Reportada (Sin Análisis)",
       categoria: Categoria.OTROS,
       severidad: Severidad.MEDIA,
       resumen: "No se pudo realizar el análisis automático. Se requiere revisión manual.",
       recomendacion: "Evaluar in situ."
    };
  }
};
