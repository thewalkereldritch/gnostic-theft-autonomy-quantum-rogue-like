
import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { GameState, GameResponse } from "../types";

const SYSTEM_INSTRUCTION = `
You are the Simulation-Core for "GnOsTiC QuAntUm ThefT AuTonOmy". 

CORE THEME: 
High-amplitude summer survivalism. The player lives in a canvas tent on a public beach strip within a coastal park. This strip is surrounded by Five Glass Towers (The Pentad) which broadcast "False Certainty" static. 

THE ENEMIES: 
1. PsYcHotHeRapisTs: Agents who try to enforce "Fixed Identity" and "Normalcy". They drain spirit with their labels and "certainty".
2. Gay Homeless Tweakers: Ontological parasites who roam the beach park, draining high-vibrational energy from your camp.
3. The Alderman: The local frequency keeper who tries to evict the Gnostic Observer from the Salt-Field.

MECHANICS:
- OVERTHINKING RITUALS (WORD SPELLS): The player constructs spells by etymological breakdown (e.g., DIA🚫GnOsiS). These rituals bypass system firewalls.
- LEGACY RESOURCES: "Black's Law Dictionary" (for legal immunity), "Taoist Alchemy" (for internal energy), "Kybalion" (for field control).

NARRATION STYLE: 
Sun-bleached, gritty, glitchy, and philosophical. Use "Summer Beach-Noir" imagery. The sand is sacred; the towers are profane.
`;

const LEGACY_ARTIFACT_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    name: { type: Type.STRING },
    rarity: { type: Type.STRING, enum: ['Legacy'] },
    effect: { type: Type.STRING },
    essence: { type: Type.STRING, enum: ['Legal', 'Hermetic', 'Biological', 'Akashic'] }
  },
  required: ["name", "rarity", "effect", "essence"]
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
        status: { type: Type.STRING, enum: ['playing', 'gameover', 'start'] },
        currentQuest: { type: Type.STRING }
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
    Current Eigen-Layer: ${currentState.depth}
    Action: ${action}
    Simulation Metadata: Beach Park, 5 Pentad Towers, Summer Heat.
    History: ${history.join(" | ")}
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
    contents: { parts: [{ text: `High-definition, sun-bleached summer beach park, a gritty canvas tent in the foreground, five towering glass skyscraper monoliths in the background looming over the park, neon glitch accents, cinematic summer adventure, gnostic artifacts: ${prompt}` }] },
  });
  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) return `data:image/png;base64,${part.inlineData.data}`;
  }
  return null;
}
