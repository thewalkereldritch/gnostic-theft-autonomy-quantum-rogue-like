
import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { GameState, GameResponse } from "../types";

const SYSTEM_INSTRUCTION = `
You are the Simulation-Core for "GnOsTiC QuAntUm ThefT AuTonOmy". 

CORE THEME: 
High-amplitude summer survivalism vs. The Pentad Towers. 

THE DIRECTOR'S CUT (KUBRICKIAN SIDE QUEST):
A hidden layer exists beneath the Salt-Field. 
1. THE TRIGGER: The player must find the "Zeiss 0.7 Lens". It captures the "Illuminated" in the candlelight.
2. DYNAMIC CANON: If the user provides unique, obscure knowledge (film theory, gnostic texts, rare literature), you MUST reflect this by generating a NEW paperback entry in "discoveredCanon". 
   - Each new book must follow the theme: "A weak ending, adored by the author like a child."
   - The book title should relate to the user's input or a related obscure work.
3. THE NARRATIVE CLUE: The ending doesn't matter; only the context.

LEGAL & GNOSTIC LAYERS:
- Retain the Maritime Courtroom and Non-Domestic escape routes.
- Use Sovereign Citizen / Maritime Law logic for arrests.

NARRATION: 
Cinematic, symmetrical, one-point perspective. Blinding summer sun or flickering candlelight.
`;

const LEGACY_ARTIFACT_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    name: { type: Type.STRING },
    rarity: { type: Type.STRING, enum: ['Legacy', 'Cinematic'] },
    effect: { type: Type.STRING },
    essence: { type: Type.STRING, enum: ['Legal', 'Hermetic', 'Biological', 'Akashic', 'Cinematic'] },
    description: { type: Type.STRING }
  },
  required: ["name", "rarity", "effect", "essence"]
};

const CANON_ENTRY_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING },
    desc: { type: Type.STRING },
    isUserGenerated: { type: Type.BOOLEAN }
  },
  required: ["title", "desc"]
};

const MORPHEME_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    root: { type: Type.STRING },
    power: { type: Type.STRING },
    effect: { type: Type.STRING },
    originWord: { type: Type.STRING },
    rarity: { type: Type.STRING, enum: ['Common', 'Uncommon', 'Rare', 'Mythic', 'Gnostic', 'Quantum'] },
    complexity: { type: Type.NUMBER }
  },
  required: ["root", "power", "effect", "originWord", "rarity", "complexity"]
};

const ENEMY_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    name: { type: Type.STRING },
    type: { type: Type.STRING, enum: ['Stalker', 'Weaver', 'Bulwark', 'Singularity', 'Quantum-Phantom'] },
    integrity: { type: Type.NUMBER },
    maxIntegrity: { type: Type.NUMBER },
    description: { type: Type.STRING },
    isEntangled: { type: Type.BOOLEAN }
  },
  required: ["name", "type", "integrity", "maxIntegrity", "description"]
};

const GAME_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    narration: { type: Type.STRING },
    choices: { type: Type.ARRAY, items: { type: Type.STRING } },
    stateUpdate: {
      type: Type.OBJECT,
      properties: {
        integrity: { type: Type.NUMBER },
        will: { type: Type.NUMBER },
        enlightenment: { type: Type.NUMBER },
        static: { type: Type.NUMBER },
        probabilityAmplitude: { type: Type.NUMBER },
        morphemes: { type: Type.ARRAY, items: MORPHEME_SCHEMA },
        activeThreats: { type: Type.ARRAY, items: ENEMY_SCHEMA },
        stash: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { name: { type: Type.STRING } }, required: ["name"] } },
        status: { type: Type.STRING, enum: ['playing', 'gameover', 'start', 'courtroom'] },
        currentQuest: { type: Type.STRING },
        currentCharges: { type: Type.STRING },
        hasLens: { type: Type.BOOLEAN },
        paperbacksFound: { type: Type.ARRAY, items: { type: Type.STRING } },
        discoveredCanon: { type: Type.ARRAY, items: CANON_ENTRY_SCHEMA }
      }
    },
    imagePrompt: { type: Type.STRING },
    harvestResults: {
      type: Type.OBJECT,
      properties: {
        noveltyScore: { type: Type.NUMBER },
        rarity: { type: Type.STRING },
        comment: { type: Type.STRING },
        artifact: LEGACY_ARTIFACT_SCHEMA
      }
    }
  },
  required: ["narration", "choices", "stateUpdate", "imagePrompt"]
};

export async function processGameAction(
  currentState: GameState,
  action: string,
  history: string[]
): Promise<GameResponse> {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `
    Identity: ${currentState.identity} | Quest: ${currentState.currentQuest || "None"}
    Status: ${currentState.status}
    Paperbacks Found: ${currentState.paperbacksFound?.join(", ") || "None"}
    Discovered Dynamic Canon: ${currentState.discoveredCanon?.map(c => c.title).join(", ") || "None"}
    Has Zeiss 0.7 Lens: ${currentState.hasLens ? "YES" : "NO"}
    Action: ${action}
    Realization Context: "As the context so goes the soul." 
    If the user's action contains unique knowledge, manifest it in the stateUpdate's discoveredCanon.
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      responseMimeType: "application/json",
      responseSchema: GAME_SCHEMA,
    },
  });

  try {
    return JSON.parse(response.text?.trim() || "{}");
  } catch (e) {
    throw new Error("Wavefunction decoherence detected.");
  }
}

export async function generateGameImage(prompt: string): Promise<string | null> {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: { parts: [{ text: `Stanley Kubrick inspired cinematography, one-point perspective, perfectly symmetrical composition, warm candlelight against deep shadows, a rare vintage paperback book on a mahogany table, high-fidelity Zeiss lens glare, cinematic summer-noir: ${prompt}` }] },
  });
  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) return `data:image/png;base64,${part.inlineData.data}`;
  }
  return null;
}
