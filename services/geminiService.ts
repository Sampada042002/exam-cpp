
import { GoogleGenAI, Type } from "@google/genai";
import { Question } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const parseQuizFromText = async (text: string): Promise<Question[]> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Extract C++ quiz questions from the following OCR text. Return exactly 5 questions in JSON format.
    
    Text: ${text}`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            category: { type: Type.STRING },
            text: { type: Type.STRING },
            codeSnippet: { type: Type.STRING },
            options: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            correctAnswer: { type: Type.INTEGER, description: "0-indexed correct option" },
            explanation: { type: Type.STRING }
          },
          required: ["id", "category", "text", "options", "correctAnswer"]
        }
      }
    }
  });

  return JSON.parse(response.text || '[]');
};

export const getAnswerExplanation = async (question: Question): Promise<string> => {
  const prompt = `Explain why the correct answer to this C++ question is option ${question.correctAnswer + 1}: "${question.options[question.correctAnswer]}".
  
  Question: ${question.text}
  Code: ${question.codeSnippet || 'No code provided'}
  Options: ${question.options.join(', ')}`;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
  });

  return response.text || "No explanation available.";
};
