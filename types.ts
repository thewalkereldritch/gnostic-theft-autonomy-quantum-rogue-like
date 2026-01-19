
export type EnemyArchetype = 'Stalker' | 'Weaver' | 'Bulwark' | 'Singularity' | 'Quantum-Phantom';

export interface Enemy {
  name: string;
  type: EnemyArchetype;
  integrity: number;
  maxIntegrity: number;
  description: string;
  isEntangled?: boolean;
}

export type Rarity = 'Common' | 'Uncommon' | 'Rare' | 'Mythic' | 'Gnostic' | 'Quantum' | 'Legacy' | 'Cinematic';

export interface LegacyArtifact {
  name: string;
  rarity: Rarity;
  effect: string;
  essence: 'Legal' | 'Hermetic' | 'Biological' | 'Akashic' | 'Cinematic';
  description?: string;
}

export interface Morpheme {
  root: string;
  power: string;
  effect: string;
  originWord: string;
  rarity: Rarity;
  complexity: number;
}

export interface CanonEntry {
  title: string;
  desc: string;
  isUserGenerated?: boolean;
}

export interface GameState {
  integrity: number;
  maxIntegrity: number;
  will: number;
  maxWill: number;
  enlightenment: number;
  level: number;
  static: number;
  probabilityAmplitude: number;
  depth: number;
  stash: (string | LegacyArtifact)[];
  morphemes: Morpheme[]; 
  activeThreats: Enemy[];
  identity: string;
  status: 'playing' | 'gameover' | 'start' | 'courtroom';
  currentQuest?: string;
  legalHistory?: string[];
  currentCharges?: string;
  hasLens?: boolean;
  paperbacksFound: string[];
  discoveredCanon: CanonEntry[];
}

export interface GameResponse {
  narration: string;
  choices: string[];
  stateUpdate: Partial<GameState>;
  imagePrompt: string;
  harvestResults?: {
    noveltyScore: number;
    rarity: Rarity;
    comment: string;
    artifact?: LegacyArtifact;
  };
}

export interface HistoryEntry {
  role: 'user' | 'ai';
  text: string;
  timestamp: number;
}
