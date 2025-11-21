import { GoogleGenAI, Type } from "@google/genai";
import { Recipe } from '../types';

// Ensure API Key is present
const apiKey = process.env.API_KEY;
if (!apiKey) {
  console.error("API_KEY is missing in environment variables");
}

const ai = new GoogleGenAI({ apiKey: apiKey || '' });

export const searchRecipes = async (query: string): Promise<Recipe[]> => {
  if (!apiKey) {
    console.warn("No API Key available for recipe search.");
    return [];
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Encontre ou crie 3 receitas únicas e deliciosas sem açúcar (zero açúcar) baseadas nesta busca: "${query}". 
      Estritamente SEM AÇÚCAR ADICIONADO. Foco em alimentos saudáveis e naturais. 
      Retorne APENAS JSON. O idioma do conteúdo deve ser PORTUGUÊS DO BRASIL.
      Certifique-se de que as instruções sejam claras e passo a passo.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              title: { type: Type.STRING },
              description: { type: Type.STRING },
              prepTime: { type: Type.STRING },
              calories: { type: Type.NUMBER },
              ingredients: { 
                type: Type.ARRAY, 
                items: { type: Type.STRING } 
              },
              instructions: { 
                type: Type.ARRAY, 
                items: { type: Type.STRING } 
              },
              tags: { 
                type: Type.ARRAY, 
                items: { type: Type.STRING } 
              },
            },
            required: ["title", "description", "ingredients", "instructions", "prepTime", "calories"],
          },
        },
      },
    });

    const jsonText = response.text;
    if (!jsonText) return [];
    
    const recipes = JSON.parse(jsonText) as Recipe[];
    return recipes.map((r, idx) => ({ ...r, id: r.id || `gen-${Date.now()}-${idx}` }));

  } catch (error) {
    console.error("Error fetching recipes:", error);
    return [];
  }
};