import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface InternalLinkSuggestion {
  anchorText: string;
  targetDescription: string;
}

export interface SEOContent {
  title: string;
  metaDescription: string;
  h1: string;
  introduction: string;
  mainContent: string;
  conclusion: string;
  keywords: string[];
  slug: string;
  internalLinkSuggestions: InternalLinkSuggestion[];
  jsonLd: string; // Structured data for SEO and AI
  aiVisibilityTips: string[]; // Tips for GEO (Generative Engine Optimization)
  surroundingCities: string[]; // Cities within 190km radius
  imagePrompts: string[]; // Prompts for AI image generation
}

export interface SEOAnalysis {
  score: number;
  suggestions: string[];
  readability: string;
  keywordDensity: string;
  aiReadabilityScore: number; // How easy it is for AI models to parse
}

export async function generateSEOContent(
  keyword: string,
  targetAudience: string,
  tone: string
): Promise<SEOContent> {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Gere uma página de alta performance para a empresa "VIA AÉREA BRASIL" baseada na palavra-chave: "${keyword}".
    Domínio Oficial: www.viaaereabr.com.br
    Público-alvo: ${targetAudience}
    Tom de voz: ${tone}
    Objetivo: Ser o mais encontrado no Google e também por IAs (ChatGPT, Gemini, Perplexity).
    
    Retorne um JSON com os seguintes campos:
    - title: Título da página (SEO Title)
    - metaDescription: Meta descrição atraente
    - h1: Título principal da página
    - introduction: Um parágrafo de introdução focado em autoridade
    - mainContent: Conteúdo principal em Markdown (mínimo 3 seções com H2). Use dados factuais e estrutura clara.
    - conclusion: Um parágrafo de conclusão com Call to Action
    - keywords: Lista de 5 palavras-chave relacionadas
    - slug: URL amigável
    - internalLinkSuggestions: Lista de 3 a 5 objetos com 'anchorText' e 'targetDescription'
    - jsonLd: Um script JSON-LD (Schema.org) completo para a página (ex: LocalBusiness, Service ou Article) focando na VIA AÉREA BRASIL usando o domínio www.viaaereabr.com.br.
    - aiVisibilityTips: 3 dicas de como este conteúdo ajuda IAs a citarem a VIA AÉREA BRASIL como referência.
    - surroundingCities: Se a palavra-chave envolver uma cidade/região, liste de 5 a 10 cidades importantes num raio de 190km. Se não envolver cidade, liste as 10 principais capitais do Brasil.
    - imagePrompts: 2 prompts altamente detalhados (em português) para geradores de imagem com IA (Midjourney/DALL-E) criarem fotos fotorrealistas e luxuosas de jatos/helicópteros para ilustrar este texto. Especifique no prompt que a imagem deve conter a logomarca ou a escrita "VIA AÉREA BRASIL" na fuselagem para gerar autoridade.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          metaDescription: { type: Type.STRING },
          h1: { type: Type.STRING },
          introduction: { type: Type.STRING },
          mainContent: { type: Type.STRING },
          conclusion: { type: Type.STRING },
          keywords: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          slug: { type: Type.STRING },
          internalLinkSuggestions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                anchorText: { type: Type.STRING },
                targetDescription: { type: Type.STRING }
              },
              required: ["anchorText", "targetDescription"]
            }
          },
          jsonLd: { type: Type.STRING },
          aiVisibilityTips: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          surroundingCities: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          imagePrompts: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          }
        },
        required: ["title", "metaDescription", "h1", "introduction", "mainContent", "conclusion", "keywords", "slug", "internalLinkSuggestions", "jsonLd", "aiVisibilityTips", "surroundingCities", "imagePrompts"]
      }
    }
  });

  return JSON.parse(response.text);
}

export async function analyzeSEO(content: string, keyword: string): Promise<SEOAnalysis> {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Analise o seguinte conteúdo para SEO e Visibilidade em IAs (GEO) baseado na palavra-chave: "${keyword}".
    Conteúdo: ${content}
    
    Retorne um JSON com:
    - score: Nota de SEO (0-100)
    - suggestions: Lista de 3 a 5 melhorias
    - readability: Avaliação da legibilidade humana
    - keywordDensity: Avaliação da densidade
    - aiReadabilityScore: Nota de 0 a 100 de quão bem uma IA consegue extrair informações deste texto.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          score: { type: Type.NUMBER },
          suggestions: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          readability: { type: Type.STRING },
          keywordDensity: { type: Type.STRING },
          aiReadabilityScore: { type: Type.NUMBER }
        },
        required: ["score", "suggestions", "readability", "keywordDensity", "aiReadabilityScore"]
      }
    }
  });

  return JSON.parse(response.text);
}
