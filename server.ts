import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const VALID_CATEGORIES = ['top', 'bottom', 'shoes', 'accessory', 'outerwear'];

function getGenAI() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in environment.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.disable('x-powered-by');
  app.use(express.json({ limit: '10mb' }));

  app.post('/api/gemini/analyze-item', async (req: Request, res: Response) => {
    try {
      const { imageData, mimeType } = req.body as {
        imageData?: string;
        mimeType?: string;
      };

      if (typeof imageData !== "string" || !imageData || !["image/jpeg", "image/png", "image/webp"].includes(mimeType || "image/jpeg")) {
        res.status(400).json({ error: 'Missing imageData in request body.' });
        return;
      }

      const ai = getGenAI();
      const prompt = `Analyze this clothing item and return structured metadata:
- name: a concise, searchable descriptive name for this item (e.g., "Black Leather Moto Jacket", "Cream Ribbed Knit Sweater", "White Low-Top Sneakers")
- category: one of ["top", "bottom", "shoes", "accessory", "outerwear"]
- color: one dominant color name (e.g., "Black", "Cream", "Navy")
- brand: brand name if visible on label or logo, otherwise empty string ""
- season: array of suitable seasons from ["spring", "summer", "fall", "winter"]
- styleTags: array of up to 5 style tags like "minimalist", "streetwear", "tailored", "casual", "vintage"`;

      const response = await ai.models.generateContent({
        model: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: mimeType || 'image/jpeg',
                data: imageData,
              },
            },
            { text: prompt },
          ],
        },
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              name: {
                type: Type.STRING,
                description: 'Concise searchable descriptive name of the clothing item.',
              },
              category: {
                type: Type.STRING,
                description: 'One of: top, bottom, shoes, accessory, outerwear.',
              },
              color: {
                type: Type.STRING,
                description: 'Dominant color name.',
              },
              brand: {
                type: Type.STRING,
                description: 'Visible brand name or empty string.',
              },
              season: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Suitable seasons from spring, summer, fall, winter.',
              },
              styleTags: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Up to 5 style tags.',
              },
            },
            required: ['name', 'category', 'color', 'brand', 'season', 'styleTags'],
          },
        },
      });

      const rawText = response.text?.trim() || '{}';
      const parsed = JSON.parse(rawText);
      const rawCategory = String(parsed.category || 'top').toLowerCase();
      const normalizedCategory = VALID_CATEGORIES.includes(rawCategory) ? rawCategory : 'top';

      res.json({
        name: String(parsed.name || `${parsed.color || 'Classic'} ${normalizedCategory}`).slice(0, 120),
        category: normalizedCategory,
        color: String(parsed.color || 'Black').slice(0, 64),
        brand: parsed.brand ? String(parsed.brand).slice(0, 120) : '',
        season: Array.isArray(parsed.season) ? parsed.season.slice(0, 4) : [],
        styleTags: Array.isArray(parsed.styleTags) ? parsed.styleTags.slice(0, 5) : [],
      });
    } catch (error: unknown) {
      console.error('Gemini analyze-item error:', error);
      const message = error instanceof Error ? error.message : 'Failed to analyze clothing item.';
      res.status(500).json({ error: "AI service unavailable. Please try again later." });
    }
  });

  app.post('/api/gemini/generate-outfit', async (req: Request, res: Response) => {
    try {
      const { items, occasion } = req.body as {
        items?: Array<Record<string, unknown>>;
        occasion?: string;
      };

      if (!Array.isArray(items) || items.length < 2 || items.length > 500 || items.some(item => !item || typeof item.id !== "string")) {
        res.status(400).json({ error: 'At least 2 wardrobe items are required.' });
        return;
      }

      const ai = getGenAI();
      const prompt = `You are a professional fashion stylist. Given this wardrobe:
${JSON.stringify(items)}

Suggest the best outfit for a ${occasion || 'Casual'} occasion.
Select at least 2 items (e.g., top and bottom, plus shoes/outerwear/accessories if available) using ONLY item IDs from the provided wardrobe.
Focus on color harmony and style consistency.`;

      const response = await ai.models.generateContent({
        model: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              itemIds: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Array of selected item IDs from the wardrobe.',
              },
              reasoning: {
                type: Type.STRING,
                description: 'Short, stylish explanation of why these items work together.',
              },
            },
            required: ['itemIds', 'reasoning'],
          },
        },
      });

      const rawText = response.text?.trim() || '{}';
      const parsed = JSON.parse(rawText);

      const allowedIds = new Set(items.map(item => item.id));
      const itemIds = Array.isArray(parsed.itemIds) ? [...new Set(parsed.itemIds.filter((id: unknown) => typeof id === "string" && allowedIds.has(id)))].slice(0, 10) : [];
      if (itemIds.length < 2) { res.status(502).json({ error: "No valid outfit returned. Please try again." }); return; }
      res.json({
        itemIds,
        reasoning: String(parsed.reasoning || ''),
      });
    } catch (error: unknown) {
      console.error('Gemini generate-outfit error:', error);
      const message = error instanceof Error ? error.message : 'Failed to generate outfit.';
      res.status(500).json({ error: "AI service unavailable. Please try again later." });
    }
  });

  if (process.env.NODE_ENV !== 'production' && !process.argv.includes('--production')) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
