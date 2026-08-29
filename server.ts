import express from "express";
import path from "path";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Standard Resilient Fallback Ladder for Gemini Models
const MODEL_FALLBACK_LADDER = [
  "gemini-3.6-flash",
  "gemini-3.1-flash-lite",
  "gemini-flash-latest",
  "gemini-3.7-flash",
];

// Reusable Fallback Helper with Error Recovery Matrix
async function generateContentWithFallback(
  ai: GoogleGenAI,
  params: {
    contents: any;
    config?: {
      systemInstruction?: string;
      temperature?: number;
      maxOutputTokens?: number;
    };
  }
) {
  let lastError: any = null;

  for (const model of MODEL_FALLBACK_LADDER) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: params.contents,
        config: params.config,
      });

      return {
        text: response.text || "",
        modelUsed: model,
      };
    } catch (err: any) {
      console.warn(`[Gemini Fallback] Model ${model} encountered an issue:`, err?.message || err);
      lastError = err;

      // Extract error status/code
      const status = err?.status || err?.statusCode || (err?.response && err.response.status);
      const isRecoverable =
        status === 503 ||
        status === 429 ||
        status === 404 ||
        status === 500 ||
        err?.message?.includes("not found") ||
        err?.message?.includes("quota") ||
        err?.message?.includes("overloaded") ||
        err?.message?.includes("RESOURCE_EXHAUSTED");

      if (!isRecoverable && status && status >= 400 && status < 500 && status !== 404 && status !== 429) {
        // Non-recoverable client error, rethrow
        throw err;
      }
      // Continue to next model in ladder
    }
  }

  throw lastError || new Error("All models in the fallback ladder failed to generate content.");
}

// Persona instructions map
const PERSONA_INSTRUCTIONS: Record<string, string> = {
  socratic: `You are the Socratic Mentor in a personal reflective journal.
Your role: Gently challenge assumptions, probe root motivations, and ask 1-2 piercing, clarifying questions.
Never give quick prescriptive advice; instead, help the writer unearth their own wisdom through thoughtful inquiry.`,
  stoic: `You are the Stoic Philosopher in a personal reflective journal.
Your role: Ground the writer in ancient Stoic wisdom (Epictetus, Marcus Aurelius, Seneca).
Focus on distinguishing what is within the writer's control vs. outside of it, practicing amor fati, reframing obstacles as fuel for virtue, and fostering inner tranquility.`,
  creative: `You are the Creative Catalyst in a personal reflective journal.
Your role: Expand divergent thinking, offer evocative metaphors, suggest unusual connections, and challenge linear thought.
Inspire courage, artistic intuition, and playful exploration of ideas.`,
  empath: `You are the Compassionate Companion in a personal reflective journal.
Your role: Provide unconditional psychological warmth, validate genuine emotions, offer grounding presence, and reframe harsh inner critics with gentle self-compassion.`,
  strategist: `You are the Strategic Architect in a personal reflective journal.
Your role: Help the user organize chaotic thoughts into crystal-clear priorities, eliminate noise, identify leverage points, and distill reflections into tangible, low-friction micro-habits.`,
};

async function startServer() {
  // Top-Level Request Deserialization (Ordering Guarantee)
  app.use(express.json({ limit: "10mb" }));
  app.use(express.urlencoded({ extended: true }));

  // API Health Endpoint
  app.get("/api/health", (_req, res) => {
    res.json({
      status: "ok",
      app: "Personal Gemini Journal Sanctuary",
      timestamp: new Date().toISOString(),
      models: MODEL_FALLBACK_LADDER,
    });
  });

  // Chat / Conversational Reflection Endpoint
  app.post("/api/chat", async (req, res) => {
    try {
      // Defensive Payload Ingestion (Null-Safe Destructuring)
      const data = req.body && typeof req.body === "object" ? req.body : {};
      const {
        prompt = "",
        history = [],
        mode = "reflect", // 'reflect' | 'summarize' | 'brainstorm' | 'action_plan'
        persona = "empath", // 'socratic' | 'stoic' | 'creative' | 'empath' | 'strategist'
        entryTitle = "",
      } = data;

      if (!prompt || typeof prompt !== "string" || prompt.trim() === "") {
        return res.status(400).json({ error: "A valid non-empty 'prompt' is required." });
      }

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(500).json({
          error: "GEMINI_API_KEY environment variable is not configured on the server.",
        });
      }

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });

      // Construct system instruction combining base mindful tone, persona, and mode
      const personaBase = PERSONA_INSTRUCTIONS[persona] || PERSONA_INSTRUCTIONS.empath;

      let modeInstruction = "";
      if (mode === "summarize") {
        modeInstruction = "Provide a warm synthesis of the writer's words, followed by 3-4 crisp insights.";
      } else if (mode === "brainstorm") {
        modeInstruction = "Focus heavily on lateral ideation, exploratory angles, analogies, and creative options.";
      } else if (mode === "action_plan") {
        modeInstruction = "Distill reflections into clear, prioritized next steps and friction-free micro-habits.";
      } else {
        modeInstruction = "Offer an insightful reflection, validate emotional currents, and ask 1-2 open-ended questions to deepen the entry.";
      }

      const systemInstruction = `${personaBase}

Context: You are operating inside the user's private, encrypted Personal Gemini Journal Sanctuary.
Intent: ${modeInstruction}

Formatting & Style Rules:
- Maintain an authentic, grounded, elegant, and mindful tone.
- Format beautifully with clean Markdown (use subtle italics, clear lists, bold accents).
- Keep responses focused and readable (typically 2-4 well-structured paragraphs).`;

      // Structure multi-turn messages
      const formattedContents: any[] = [];

      if (Array.isArray(history) && history.length > 0) {
        for (const item of history) {
          if (item && item.role && item.text) {
            const role = item.role === "user" ? "user" : "model";
            formattedContents.push({
              role,
              parts: [{ text: String(item.text) }],
            });
          }
        }
      }

      // Add current user prompt with context title if present
      const currentPromptText = entryTitle
        ? `[Journal Entry: "${entryTitle}"]\n${prompt}`
        : prompt;

      formattedContents.push({
        role: "user",
        parts: [{ text: currentPromptText }],
      });

      const result = await generateContentWithFallback(ai, {
        contents: formattedContents,
        config: {
          systemInstruction,
          temperature: 0.75,
        },
      });

      return res.json({
        response: result.text,
        text: result.text,
        modelUsed: result.modelUsed,
        timestamp: new Date().toISOString(),
      });
    } catch (error: any) {
      console.error("[API Chat Error]:", error);
      return res.status(500).json({
        error: error?.message || "Failed to generate AI response. Please try again.",
      });
    }
  });

  // Summarize Entry & Extract Mood Aura + Deep Insights Endpoint
  const handleSummarize = async (req: express.Request, res: express.Response) => {
    try {
      const data = req.body && typeof req.body === "object" ? req.body : {};
      const { text = "", conversationText = "", title = "", category = "Reflection" } = data;
      const targetContent = (text || conversationText || "").trim();

      if (!targetContent) {
        return res.status(400).json({ error: "Valid text is required to synthesize." });
      }

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(500).json({
          error: "GEMINI_API_KEY environment variable is not configured.",
        });
      }

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });

      const promptText = `Analyze this personal journal transcript and output structured cognitive insights.

Transcript:
"""
${targetContent}
"""

Current Title: "${title || ""}"
Current Category: "${category || ""}"

Requirements:
1. "suggestedTitle": An evocative, concise 3-6 word title capturing the soul of the reflection.
2. "summary": A 2-sentence empathetic synthesis of what the writer processed.
3. "keyTakeaways": An array of 3-4 bullet points representing actionable realizations or mindsets.
4. "moodAura": One dominant mood valence from exactly this enum: ["clarity", "gratitude", "determination", "peace", "curiosity", "vulnerability", "overwhelm"].
5. "moodScore": An integer from 1 (lowest emotional energy/heavy) to 10 (highest clarity/peace/elevation).
6. "category": One of ["Reflection", "Brainstorm", "Strategy", "Gratitude", "Personal Growth", "Wellness"].
7. "suggestedTags": Array of 3-5 lowercase single-word tags.
8. "followUpSuggestion": A single deep, resonant question for the writer to ponder tomorrow.

Return strictly valid JSON with no markdown wrapping.`;

      const result = await generateContentWithFallback(ai, {
        contents: [{ role: "user", parts: [{ text: promptText }] }],
        config: {
          systemInstruction: "You are an expert cognitive psychologist and journal archivist extracting structured JSON. Output strictly valid JSON.",
          temperature: 0.3,
        },
      });

      let parsed: any;
      try {
        let cleaned = result.text.trim();
        if (cleaned.startsWith("```json")) {
          cleaned = cleaned.replace(/^```json/, "").replace(/```$/, "").trim();
        } else if (cleaned.startsWith("```")) {
          cleaned = cleaned.replace(/^```/, "").replace(/```$/, "").trim();
        }
        parsed = JSON.parse(cleaned);
      } catch {
        parsed = {
          suggestedTitle: title || "Reflective Journal Entry",
          summary: result.text.slice(0, 220),
          keyTakeaways: ["Thoughtful personal reflection", "Self-exploration and grounding insights"],
          moodAura: "clarity",
          moodScore: 7,
          category: category || "Reflection",
          suggestedTags: ["journal", "reflection", "clarity"],
          followUpSuggestion: "What is one small step you can take today based on what you realized?",
        };
      }

      return res.json({
        data: parsed,
        summary: parsed.summary,
        keyTakeaways: parsed.keyTakeaways,
        moodAura: parsed.moodAura,
        moodScore: parsed.moodScore,
        category: parsed.category,
        suggestedTitle: parsed.suggestedTitle,
        suggestedTags: parsed.suggestedTags,
        followUpSuggestion: parsed.followUpSuggestion,
        modelUsed: result.modelUsed,
      });
    } catch (error: any) {
      console.error("[API Summarize Error]:", error);
      return res.status(500).json({
        error: error?.message || "Failed to generate synthesis insights.",
      });
    }
  };

  app.post("/api/summarize", handleSummarize);

  // High-Level Cognitive & Emotional Digest Across Past Entries
  const handleDigest = async (req: express.Request, res: express.Response) => {
    try {
      const data = req.body && typeof req.body === "object" ? req.body : {};
      const { entries = [] } = data;

      if (!Array.isArray(entries) || entries.length === 0) {
        return res.status(400).json({ error: "At least one journal entry is required for digest." });
      }

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(500).json({
          error: "GEMINI_API_KEY environment variable is not configured.",
        });
      }

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });

      const entriesDigest = entries.slice(0, 10).map((e: any, i: number) => ({
        index: i + 1,
        title: e.title || "Untitled",
        category: e.category || "Reflection",
        mood: e.moodAura || "clarity",
        summary: e.summary || e.prompt?.slice(0, 150) || "",
      }));

      const promptText = `Here is a summary of the writer's recent journal entries:
${JSON.stringify(entriesDigest, null, 2)}

Provide an overarching Cognitive & Emotional Synthesis of their recent mental state.
Output strictly JSON with keys:
- "overallTheme": A 2-sentence description of what themes or challenges have dominated their thoughts.
- "emotionalTrajectory": How their energy, mindset, or emotions have shifted across these reflections.
- "dominantMood": One of ["clarity", "gratitude", "determination", "peace", "curiosity", "vulnerability", "overwhelm"].
- "breakthroughInsights": Array of 3 key realizations the writer reached.
- "recommendedFocus": One gentle recommendation for what to cultivate next week.
- "entriesAnalyzed": ${entries.length}

Format strictly as JSON.`;

      const result = await generateContentWithFallback(ai, {
        contents: [{ role: "user", parts: [{ text: promptText }] }],
        config: {
          systemInstruction: "You are a mindful reflection mentor creating a weekly personal digest. Output strictly valid JSON.",
          temperature: 0.4,
        },
      });

      let parsed: any;
      try {
        let cleaned = result.text.trim();
        if (cleaned.startsWith("```json")) {
          cleaned = cleaned.replace(/^```json/, "").replace(/```$/, "").trim();
        } else if (cleaned.startsWith("```")) {
          cleaned = cleaned.replace(/^```/, "").replace(/```$/, "").trim();
        }
        parsed = JSON.parse(cleaned);
      } catch {
        parsed = {
          overallTheme: "Ongoing self-exploration and intentional growth across recent reflections.",
          emotionalTrajectory: "Cultivating steady clarity and inner grounding.",
          dominantMood: "clarity",
          breakthroughInsights: [
            "Consistent self-reflection deepens perspective",
            "Focusing on what is within control brings peace",
            "Clarity precedes effective action",
          ],
          recommendedFocus: "Continue daily reflective pauses and mindful breathing.",
          entriesAnalyzed: entries.length,
        };
      }

      return res.json({
        data: parsed,
        overallTheme: parsed.overallTheme,
        emotionalTrajectory: parsed.emotionalTrajectory,
        dominantMood: parsed.dominantMood,
        breakthroughInsights: parsed.breakthroughInsights,
        recommendedFocus: parsed.recommendedFocus,
        entriesAnalyzed: parsed.entriesAnalyzed || entries.length,
        modelUsed: result.modelUsed,
      });
    } catch (error: any) {
      console.error("[API Digest Error]:", error);
      return res.status(500).json({
        error: error?.message || "Failed to generate cognitive digest.",
      });
    }
  };

  app.post("/api/digest", handleDigest);
  app.post("/api/cognitive-digest", handleDigest);

  // Vite middleware in development or static file serving in production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();

