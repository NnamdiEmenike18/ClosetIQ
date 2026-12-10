import { Category } from '../types';

export interface AnalyzedClothingItem {
  name: string;
  category: Category;
  color: string;
  brand: string;
  season: string[];
  styleTags: string[];
}

export interface OutfitRecommendation {
  itemIds: string[];
  reasoning: string;
}

export async function analyzeClothingItem(dataUrl: string): Promise<AnalyzedClothingItem> {
  const match = dataUrl.match(/^data:([^;]+);base64,(.+)$/);
  const mimeType = match ? match[1] : 'image/jpeg';
  const imageData = match ? match[2] : dataUrl.split(',')[1] || dataUrl;

  const response = await fetch('/api/gemini/analyze-item', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ imageData, mimeType }),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || 'Failed to analyze item');
  }

  return data as AnalyzedClothingItem;
}

export async function generateOutfitRecommendation(
  items: Array<{
    id: string;
    name?: string;
    category: Category;
    color?: string;
    styleTags?: string[];
    season?: string[];
  }>,
  occasion: string
): Promise<OutfitRecommendation> {
  const response = await fetch('/api/gemini/generate-outfit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ items, occasion }),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || 'Failed to generate outfit recommendation');
  }

  return data as OutfitRecommendation;
}
