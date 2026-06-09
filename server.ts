import express from "express";
import path from "path";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";

// Load local environment variables
dotenv.config();

const app = express();
const PORT = 3000;

// Body parser
app.use(express.json());

// Initialize Gemini Client
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// Endpoint 1: Convert raw internet text to structured JSON
app.post("/api/convert", async (req, res): Promise<any> => {
  try {
    const { text, type } = req.body;

    if (!text || typeof text !== "string") {
      return res.status(400).json({ error: "Please paste some valid text to extract." });
    }

    // Direct JSON Bypass: If the pasted text is already valid JSON, parse it and return directly
    try {
      const trimmedText = text.trim();
      if (
        (trimmedText.startsWith("{") && trimmedText.endsWith("}")) ||
        (trimmedText.startsWith("[") && trimmedText.endsWith("]"))
      ) {
        const parsedDirect = JSON.parse(trimmedText);
        return res.json(parsedDirect);
      }
    } catch (e) {
      // Not raw valid JSON or needs AI formatting, continue with Gemini
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({
        error: "Gemini API key is not configured. Please add your GEMINI_API_KEY in Settings > Secrets.",
      });
    }

    const currentSimulationDate = "2026-06-09";

    if (type === "n8n" || type === "tasks") {
      // JSON schema for n8n workflow nodes / task extraction
      const responseSchema = {
        type: Type.OBJECT,
        properties: {
          nodes: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING, description: "Display name of the node (e.g. 'Read Webhook', 'Format Data', 'Send Slack')." },
                type: { type: Type.STRING, description: "Standard n8n node type name (e.g. 'n8n-nodes-base.webhook', 'n8n-nodes-base.httpRequest', 'n8n-nodes-base.set', 'n8n-nodes-base.email')." },
                typeVersion: { type: Type.INTEGER, description: "The node's version number, default is 1 or 2." },
                parameters: {
                  type: Type.OBJECT,
                  description: "Parameters, headers, or URLs defined within the node depending on its workflow requirement."
                }
              },
              required: ["name", "type", "typeVersion"],
            },
          },
        },
        required: ["nodes"],
      };

      const modelResponse = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: `Today is Tuesday, June 9, 2026. Extract or generate n8n compatible workflow nodes based on the following instructions or script code. Build them into a valid n8n nodes JSON structure matching 'nodes':
        
        "${text}"`,
        config: {
          systemInstruction: "You are an n8n integration specialist. Translate plain descriptions, script requirements, or logs into lists of compliant n8n node parameters and actions. Always output a structured JSON containing a 'nodes' array.",
          responseMimeType: "application/json",
          responseSchema,
        },
      });

      if (!modelResponse.text) {
        throw new Error("No output generated from Gemini parser.");
      }

      return res.json(JSON.parse(modelResponse.text.trim()));
    } else {
      // General structure extraction
      const responseSchema = {
        type: Type.OBJECT,
        properties: {
          title: {
            type: Type.STRING,
            description: "A neat, concise, and catchy title summarizing the snippet.",
          },
          summary: {
            type: Type.STRING,
            description: "A structured, complete explanation or bulleted synthesis of the extracted information.",
          },
          tags: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "A set of key tags or classification labels.",
          },
          entities: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING, description: "Name of the entity (business, location, person, URL, email, address, date)." },
                type: { type: Type.STRING, description: "Type of entity (e.g., URL, Date, Person, Company, Location)." },
                details: { type: Type.STRING, description: "Details or context surrounding this entity in the text." }
              },
              required: ["name", "type"],
            },
            description: "Important addresses, links, phone numbers, contacts, companies, or entities.",
          },
          structured_data: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                key: { type: Type.STRING, description: "Descriptive label or specific key parameter." },
                value: { type: Type.STRING, description: "Assigned value string." }
              },
              required: ["key", "value"],
            },
            description: "A set of customized key-value points extracted contextually from the text.",
          }
        },
        required: ["title", "summary", "tags", "entities", "structured_data"],
      };

      const modelResponse = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: `Analyze the following website snippet/text copied from the internet and format its content into an elegant, highly structured JSON data sheet:
        
        "${text}"`,
        config: {
          systemInstruction: "You are a universal data sheet formatting AI. Analyze the unorganized user input (articles, code logs, product specifications, recipes, flight/itinerary cards, order invoices) and compile it into descriptive high-fidelity JSON properties.",
          responseMimeType: "application/json",
          responseSchema,
        },
      });

      if (!modelResponse.text) {
        throw new Error("No output generated from Gemini parser.");
      }

      return res.json(JSON.parse(modelResponse.text.trim()));
    }
  } catch (error: any) {
    console.error("Extraction error:", error);
    return res.status(500).json({ error: error.message || "An error occurred during Gemini translation." });
  }
});

// Endpoint 2: Proxy webhook payload to n8n workflow target
app.post("/api/send-n8n", async (req, res): Promise<any> => {
  try {
    const { webhookUrl, payload } = req.body;

    if (!webhookUrl || typeof webhookUrl !== "string") {
      return res.status(400).json({ error: "Please enter a valid n8n Webhook Trigger URL." });
    }

    if (!payload) {
      return res.status(400).json({ error: "JSON payload is empty. Extract or generate JSON first." });
    }

    const startTimestamp = Date.now();
    const response = await fetch(webhookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Sender": "FocusFlow-Productivity-Hub",
      },
      body: JSON.stringify(payload),
    });

    const bodyText = await response.text();
    const duration = Date.now() - startTimestamp;

    return res.json({
      status: response.status,
      statusText: response.statusText,
      durationMs: duration,
      responseBody: bodyText.substring(0, 500) || "(No response content returned by n8n)",
    });
  } catch (error: any) {
    console.error("n8n Dispatch error:", error);
    return res.status(500).json({ error: error.message || "Could not dispatch request to n8n webhook." });
  }
});

// Vite Middleware for client static assets or hot dev server
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Production static serving
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Express application active on http://0.0.0.0:${PORT}`);
  });
}

startServer();
