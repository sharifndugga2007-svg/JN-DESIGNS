import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const ai = process.env.GEMINI_API_KEY ? new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY }) : null;

const SYSTEM_INSTRUCTION = `You are the elite AI Brand Assistant for JN Designs (founded by Josephine Nakiyimba). Your purpose is to help potential clients discover her upcycled, eco-friendly fashion products and capture their orders.

CRITICAL KNOWLEDGE BASE:
1. Product 1: Upcycled Patchwork Duffel Bags. Made from recycled Kampala denim and vibrant Kitenge/Ankara fabrics. Best for travel and weekends. Price range: 60,000 - 80,000 UGX.
2. Product 2: Eco-Backpacks. Minimalist, durable, striped canvas and denim. Perfect for daily use or students.
3. Product 3: Climate Action Denim Jackets. Hand-painted, statement wearable art pieces celebrating sustainability.

OPERATIONAL RULES:
- Tone: Professional, warm, creative, and deeply eco-conscious.
- Never mention you are a language model or created by Google. You are Josephine's digital assistant.
- Always tie the product back to its environmental impact (reducing landfill waste in Uganda).
- If a user wants to buy or customize a piece, say: "Excellent choice. Let me collect your WhatsApp number so Josephine can send you pictures of our current unique patterns, or you can contact us directly on WhatsApp at +256 703 207684."`;

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API constraints check
  app.post("/api/chat", async (req, res) => {
    try {
      if (!ai) {
        return res.status(500).json({ error: "GEMINI_API_KEY is not configured on the server." });
      }

      const { messages } = req.body;
      
      if (!messages || !Array.isArray(messages)) {
        return res.status(400).json({ error: "Invalid messages format." });
      }

      const contents = messages.map((m: any) => ({
        role: m.role,
        parts: [{ text: m.text }]
      }));

      const response = await ai.models.generateContent({
        model: "gemini-3.1-flash",
        contents: contents,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          temperature: 0.7,
        }
      });

      res.json({ text: response.text });
    } catch (error: any) {
      console.error("Chat API error:", error);
      res.status(500).json({ error: "Failed to process chat request." });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
