
export type EnemyArchetype = 'Stalker' | 'Weaver' | 'Bulwark' | 'Singularity' | 'Quantum-Phantom';

export interface Enemy {
  name: string;
  type: EnemyArchetype;
  integrity: number;
  maxIntegrity: number;
  description: string;
  isEntangled?: boolean;
}

export type Rarity = 'Common' | 'Uncommon' | 'Rare' | 'Mythic' | 'Gnostic' | 'Quantum' | 'Legacy';

export interface LegacyArtifact {
  name: string;
  rarity: 'Legacy';
  effect: string;
  essence: 'Legal' | 'Hermetic' | 'Biological' | 'Akashic';
}

export interface Morpheme {
  root: string;
  power: string;
  effect: string;
  originWord: string;
  rarity: Rarity;
  complexity: number;
}

export interface GameState {
  integrity: number;
  maxIntegrity: number;
  will: number;
  maxWill: number;
  enlightenment: number;
  level: number;
  static: number;
  probabilityAmplitude: number; // 0-100, measures quantum stability
  depth: number;
  stash: (string | LegacyArtifact)[];
  morphemes: Morpheme[]; 
  activeThreats: Enemy[];
  identity: string;
  status: 'playing' | 'gameover' | 'start';
  currentQuest?: string;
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
