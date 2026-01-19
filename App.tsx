
import React, { useState, useEffect, useRef } from 'react';
import { 
  Zap, Radio, Trash2, Cpu, Layers, Archive, Terminal, RefreshCcw, 
  Eye, Crosshair, Send, Lock, BatteryMedium, Sparkles, Book, 
  Scissors, Wand2, Quote, X, Sword, Trophy, Star, Atom, Infinity,
  BookOpen, Search, Command, Link as LinkIcon, Edit3, Check, RotateCcw,
  Scale, Flame, Wind, Briefcase, Tent, Waves, Building2, Ghost, ShieldAlert,
  Sun, Umbrella, Map as MapIcon, Compass
} from 'lucide-react';
import { GameState, HistoryEntry, Morpheme, Rarity, LegacyArtifact } from './types';
import { processGameAction, generateGameImage } from './services/geminiService';

const INITIAL_LORE = [
  { term: "The Pentad Towers", def: "Five glass monoliths of the elite. They broadcast the 'Consensus Frequency' that suppresses high-amplitude thought.", original: true },
  { term: "The Salt-Field", def: "The beach strip. A natural buffer zone where tower static is neutralized by the ocean's raw frequency.", original: true },
  { term: "Tent-Sanctum", def: "Your zero-point anchor. Inside the canvas, the laws of the Pentad are unenforceable.", original: true },
  { term: "Wavefunction Collapse", def: "The finality of observation. Slicing a word forces the simulation to 'agree' with your interpretation.", original: true },
  { term: "PsYcHotHeRapisT", def: "Agents of False Certainty. They attempt to 'fix' your wavefunction by force, draining your Will.", original: true },
  { term: "DIA🚫GnOsiS", def: "A constructed ritual. Dia (across/through) + 🚫 (nullification) + Gnosis (discernment). Slices through the system's certainty.", original: true },
  { term: "The Alderman", def: "The gatekeeper of physical eviction. He serves the Pentad by trying to remove your Sanctum from the Beach Park.", original: true },
  { term: "Spirit-Drains", def: "Ontological parasites, often manifesting as chaotic beach-goers or tweakers, who suck the high-vibrational energy from your field.", original: true }
];

const RITUAL_COMPONENTS = {
  prefixes: ["DIA", "EPI", "HYPO", "META", "PARA", "TRANS", "CYBER"],
  symbols: ["🚫", "⚛️", "🌀", "💀", "👁️", "⚔️", "💎"],
  roots: ["GnOsiS", "PhOsiS", "CrAtos", "Logos", "ScOpia", "ThEar", "Morph"]
};

const INITIAL_STATE: GameState = {
  integrity: 100, maxIntegrity: 100,
  will: 50, maxWill: 50,
  enlightenment: 0, level: 1,
  static: 0, probabilityAmplitude: 50,
  depth: 0, stash: [],
  morphemes: [],
  activeThreats: [],
  identity: "The Unbound Observer",
  status: 'start',
  currentQuest: "Anchor your Sanctum against the Pentad Towers"
};

const RARITY_COLORS: Record<Rarity, string> = {
  'Common': 'text-zinc-500 border-zinc-800 bg-zinc-900/20',
  'Uncommon': 'text-emerald-400 border-emerald-900/50 bg-emerald-900/10',
  'Rare': 'text-cyan-400 border-cyan-500/50 bg-cyan-900/10 shadow-[0_0_10px_rgba(6,182,212,0.2)]',
  'Mythic': 'text-magenta-400 border-magenta-500 bg-magenta-900/20 shadow-[0_0_15px_rgba(217,70,239,0.3)] animate-pulse',
  'Gnostic': 'text-white border-white bg-white/10 shadow-[0_0_20px_rgba(255,255,255,0.4)] font-black italic',
  'Quantum': 'text-cyan-300 border-cyan-300 bg-cyan-300/10 shadow-[0_0_25px_rgba(103,232,249,0.6)] animate-bounce font-black',
  'Legacy': 'legacy-artifact border-yellow-500/50 bg-yellow-900/10 shadow-[0_0_30px_rgba(255,215,0,0.4)] font-black'
};

const ESSENCE_ICONS = {
  'Legal': <Scale className="w-3 h-3 text-yellow-500" />,
  'Biological': <Flame className="w-3 h-3 text-emerald-500" />,
  'Hermetic': <Wind className="w-3 h-3 text-cyan-500" />,
  'Akashic': <Atom className="w-3 h-3 text-magenta-500" />
};

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(INITIAL_STATE);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [currentChoices, setCurrentChoices] = useState<string[]>([]);
  const [currentImage, setCurrentImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [imageLoading, setImageLoading] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [selectedWord, setSelectedWord] = useState<string | null>(null);
  const [dissectionInput, setDissectionInput] = useState("");
  const [lastHarvest, setLastHarvest] = useState<{ score: number, rarity: Rarity, comment: string, artifact?: LegacyArtifact } | null>(null);
  const [showBible, setShowBible] = useState(false);
  const [showAltar, setShowAltar] = useState(false);
  const [bibleQuery, setBibleQuery] = useState("");
  const [bibleEntries, setBibleEntries] = useState(INITIAL_LORE);
  const [editingLoreTerm, setEditingLoreTerm] = useState<string | null>(null);
  const [loreEditBuffer, setLoreEditBuffer] = useState("");
  
  const [ritualParts, setRitualParts] = useState({ pre: "", sym: "", root: "" });
  
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [history]);

  const handleAction = async (action: string) => {
    if (loading || gameState.status === 'gameover') return;
    setLoading(true);
    setHistory(prev => [...prev, { role: 'user', text: action, timestamp: Date.now() }]);
    
    try {
      const response = await processGameAction(gameState, action, history.slice(-5).map(h => h.text));
      
      const mergedStash = [...gameState.stash];
      if (response.harvestResults?.artifact) {
        mergedStash.push(response.harvestResults.artifact);
      }

      const newState = { 
        ...gameState, ...response.stateUpdate,
        stash: mergedStash,
        status: response.stateUpdate.status || (response.stateUpdate.integrity && response.stateUpdate.integrity <= 0 ? 'gameover' : 'playing')
      } as GameState;

      setGameState(newState);
      setCurrentChoices(response.choices);
      setHistory(prev => [...prev, { role: 'ai', text: response.narration, timestamp: Date.now() }]);
      
      if (response.harvestResults) {
        setLastHarvest({
          score: response.harvestResults.noveltyScore,
          rarity: response.harvestResults.rarity,
          comment: response.harvestResults.comment,
          artifact: response.harvestResults.artifact
        });
        setTimeout(() => setLastHarvest(null), 5000);
      }

      setImageLoading(true);
      const img = await generateGameImage(response.imagePrompt);
      setCurrentImage(img);
      setImageLoading(false);
    } catch (e: any) {
      setHistory(prev => [...prev, { role: 'ai', text: "DECOHERENCE ERROR: " + e.message, timestamp: Date.now() }]);
    } finally {
      setLoading(false);
      setInputValue("");
      setSelectedWord(null);
      setDissectionInput("");
    }
  };

  const castRitual = () => {
    const fullRitual = `${ritualParts.pre}${ritualParts.sym}${ritualParts.root}`;
    if (!fullRitual) return;
    handleAction(`OVERTHINKING RITUAL: I construct the spell "${fullRitual}". Etymology: ${ritualParts.pre}-through + ${ritualParts.sym}-chaos + ${ritualParts.root}-discernment. PROTECT AGAINST PSYCHOTHERAPIST CERTAINTY.`);
    setShowAltar(false);
    setRitualParts({ pre: "", sym: "", root: "" });
  };

  const handleShatter = () => {
    if (!selectedWord || !dissectionInput.trim()) return;
    handleAction(`SHATTER: "${selectedWord}" INTO fragments: ${dissectionInput.split('-').join(', ')}`);
  };

  const formatNarration = (text: string) => {
    const words = text.split(/\s+/);
    return words.map((word, i) => {
      const isEntangled = word.startsWith('[[') && word.endsWith(']]');
      const cleanWord = word.replace(/[^\w]/g, '');
      const isBold = word.toUpperCase() === word && word.length > 3;
      const isQuantum = word.includes('[[') || word.includes(']]') || Math.random() < (1 - gameState.probabilityAmplitude/100) * 0.05;
      const isTargeted = selectedWord === cleanWord;
      
      return (
        <span 
          key={i} 
          onClick={() => setSelectedWord(cleanWord)}
          className={`inline-block mx-1.5 cursor-pointer transition-all duration-300 relative group ${
            isBold ? 'font-black text-white underline decoration-magenta-900 shadow-[0_0_15px_rgba(255,0,255,0.3)] scale-105' : 
            isQuantum ? 'quantum-text text-cyan-400 font-bold probability-cloud' : 'hover:text-cyan-400'
          } ${isTargeted ? 'scale-125 text-magenta-500 probability-cloud active-dissection-cloud z-10' : 'hover:scale-110'} ${isEntangled ? 'entangled-word' : ''}`}
        >
          {word.replace(/\[\[|\]\]/g, '')}
          {isEntangled && (
             <LinkIcon className="absolute -bottom-4 left-1/2 -translate-x-1/2 w-2 h-2 text-cyan-500 opacity-50" />
          )}
        </span>
      );
    });
  };

  if (gameState.status === 'start') {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center p-4 selection:bg-cyan-900 overflow-hidden relative">
        <div className="sun-flare" />
        <div className="heat-haze-overlay" />
        <div className="max-w-5xl w-full text-center space-y-12 animate-in fade-in zoom-in duration-1000 relative z-10">
          <div className="relative group">
            <h1 className="text-6xl md:text-[8rem] font-mono text-white tracking-tighter font-black uppercase italic leading-none relative z-10">
              GnOsTiC<br/>
              <span className="text-cyan-400 mix-blend-screen drop-shadow-[0_0_30px_rgba(0,255,255,0.5)]">QuAntUm</span><br/>
              ThefT<br/>
              <span className="text-magenta-500">AuTonOmy</span>
            </h1>
            <div className="mt-8 flex flex-col gap-4 items-center">
              <h2 className="text-xl md:text-3xl font-cinzel text-yellow-500 tracking-[0.2em] font-bold drop-shadow-[0_0_15px_rgba(234,179,8,0.4)]">
                This Wave Ψ Functions ه = ∑∞ⁿ⁼⁰ ¹ₙ
              </h2>
              <p className="text-zinc-500 text-[10px] font-black uppercase tracking-[0.8em]">The summer beach belongs to the Observer.</p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative z-30">
            <IdentityCard name="Beach-Sifter" icon={<Waves className="w-8 h-8"/>} desc="Sift the sand for legacy code shards." onClick={() => handleAction("I emerge from my tent and begin sifting the sand for Pentad artifacts.")} />
            <IdentityCard name="Tower-Ghost" icon={<Building2 className="w-8 h-8"/>} desc="Haunt the Pentad frequencies from your tent." onClick={() => handleAction("I fire up my terminal in the Sanctum, aiming for the Alderman's subnet.")} />
            <IdentityCard name="Static-Burner" icon={<Flame className="w-8 h-8"/>} desc="Construct rituals to incinerate false certainty." onClick={() => handleAction("I sit on the salt-field and prepare a DIA🚫GnOsiS ritual.")} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col md:flex-row bg-[#020202] text-zinc-300 font-mono overflow-hidden selection:bg-cyan-900/50 relative">
      <div className="sun-flare" />
      <div className="heat-haze-overlay" />
      {gameState.probabilityAmplitude > 70 && <div className="scanline" />}
      
      <aside className="w-full md:w-80 bg-zinc-950/80 backdrop-blur-md border-r border-zinc-900 p-6 flex flex-col gap-6 overflow-y-auto relative z-20">
        <div className="flex items-center gap-3 border-b border-zinc-900 pb-4">
          <Tent className="w-6 h-6 text-yellow-500" />
          <div className="flex flex-col">
            <h2 className="text-[12px] font-black text-white uppercase italic tracking-tighter leading-none">{gameState.identity}</h2>
            <span className="text-[8px] text-zinc-500 mt-1">Ψ = ∑∞ⁿ⁼⁰ ¹ₙ</span>
          </div>
        </div>

        <div className="space-y-4">
          <StatBar label="Integrity" value={gameState.integrity} max={gameState.maxIntegrity} color="bg-emerald-600 shadow-[0_0_10px_rgba(16,185,129,0.3)]" />
          <StatBar label="Will" value={gameState.will} max={gameState.maxWill} color="bg-magenta-600 shadow-[0_0_10px_rgba(217,70,239,0.3)]" />
          <StatBar label="Prob. Amplitude" value={gameState.probabilityAmplitude} max={100} color="bg-cyan-500 shadow-[0_0_15px_rgba(6,182,212,0.4)] animate-pulse" />
        </div>

        <div className="grid grid-cols-1 gap-2">
          <button 
            onClick={() => setShowBible(true)}
            className="flex items-center gap-3 bg-zinc-900/40 p-3 rounded border border-yellow-900/30 hover:border-yellow-500 transition-all group"
          >
            <BookOpen className="w-5 h-5 text-yellow-500" />
            <p className="text-[9px] text-yellow-500 font-black uppercase tracking-widest">Beach Topography</p>
          </button>
          
          <button 
            onClick={() => setShowAltar(true)}
            className="flex items-center gap-3 bg-magenta-900/10 p-3 rounded border border-magenta-900/30 hover:border-magenta-500 transition-all group"
          >
            <ShieldAlert className="w-5 h-5 text-magenta-500" />
            <p className="text-[9px] text-magenta-500 font-black uppercase tracking-widest">Overthinking Altar</p>
          </button>
        </div>

        <div className="space-y-3">
          <div className="text-yellow-500 text-[9px] font-black uppercase tracking-[0.3em] border-b border-yellow-900/30 pb-1 flex items-center gap-2">
            <Briefcase className="w-3 h-3"/> Legacy Stash
          </div>
          <div className="space-y-2">
            {gameState.stash.map((item, idx) => {
              if (typeof item === 'string') return null;
              return (
                <div key={idx} className="bg-black/40 border border-yellow-900/20 p-2 rounded hover:border-yellow-500 transition-all group">
                   <div className="flex items-center gap-2">
                      {ESSENCE_ICONS[item.essence]}
                      <span className="text-[9px] legacy-artifact">{item.name}</span>
                   </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-auto grid grid-cols-2 gap-4">
          <div className="bg-zinc-900/40 p-3 rounded border border-zinc-800 text-center">
            <p className="text-[7px] text-zinc-700 uppercase tracking-widest">Eigen-Layer</p>
            <p className="text-md font-bold text-zinc-500">{gameState.depth}</p>
          </div>
          <div className="bg-zinc-900/40 p-3 rounded border border-zinc-800 text-center">
            <p className="text-[7px] text-zinc-700 uppercase tracking-widest">Static</p>
            <p className="text-md font-bold text-zinc-500">{gameState.static}</p>
          </div>
        </div>
      </aside>

      <main className="flex-1 flex flex-col relative overflow-hidden">
        <div className="h-1/3 md:h-2/5 bg-black relative border-b border-zinc-900 overflow-hidden">
          {imageLoading && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-black/95 backdrop-blur-md">
              <Sun className="w-10 h-10 text-yellow-500 animate-spin-slow mb-3" />
              <p className="text-[10px] text-yellow-500 font-black uppercase tracking-[0.7em]">Rendering Summer State...</p>
            </div>
          )}
          {currentImage ? (
            <img src={currentImage} className="w-full h-full object-cover opacity-60 mix-blend-lighten grayscale hover:grayscale-0 transition-all duration-1000" />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-zinc-950/20">
               <Waves className="w-48 h-48 text-cyan-900/10 animate-pulse" />
            </div>
          )}
        </div>

        <div ref={scrollRef} className="flex-1 overflow-y-auto p-10 space-y-8 bg-[#010101]/80 relative backdrop-blur-sm">
          {history.map((entry, i) => (
            <div key={i} className={`flex flex-col gap-2 ${entry.role === 'user' ? 'items-end' : 'items-start'} animate-in slide-in-from-bottom-2 fade-in duration-500`}>
              <div className={`max-w-[85%] px-6 py-4 rounded-xl border-2 text-[14px] leading-relaxed transition-all ${
                entry.role === 'user' 
                  ? 'bg-zinc-900/30 border-zinc-800 text-zinc-500 italic' 
                  : 'bg-black border-cyan-900/20 text-zinc-100 shadow-[0_10px_30px_rgba(0,255,255,0.03)]'
              }`}>
                {entry.role === 'ai' ? formatNarration(entry.text) : entry.text}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex items-center gap-3 px-2">
              <Atom className="w-4 h-4 text-cyan-900 animate-spin" />
              <span className="text-cyan-900 text-[9px] font-black uppercase tracking-[0.3em]">Filtering the Salt-Field...</span>
            </div>
          )}
        </div>

        <div className="p-8 bg-zinc-950/90 border-t border-zinc-900 shadow-[0_-20px_40px_rgba(0,0,0,0.8)] relative z-30">
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="flex flex-wrap gap-2 justify-center">
              {currentChoices.map((choice, i) => (
                <button 
                  key={i} 
                  onClick={() => handleAction(choice)} 
                  className="px-5 py-2 bg-black text-[10px] text-cyan-500 border border-cyan-900/50 hover:border-cyan-400 hover:text-white transition-all uppercase font-black tracking-widest shadow-lg active:scale-95"
                >
                  {choice}
                </button>
              ))}
            </div>
            <form onSubmit={(e) => { e.preventDefault(); if(inputValue) handleAction(inputValue); }} className="flex gap-4">
              <input 
                type="text" 
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="ACT UPON THE WAVEFUNCTION..."
                className="w-full bg-black border-2 border-zinc-900 rounded-xl px-8 py-5 text-sm text-yellow-500 focus:border-yellow-900 font-bold transition-all placeholder:text-zinc-800" 
              />
              <button 
                type="submit" 
                className="bg-yellow-900/10 hover:bg-yellow-900/30 px-8 rounded-xl border border-yellow-900 text-yellow-500 transition-all"
              >
                <Send className="w-6 h-6" />
              </button>
            </form>
          </div>
        </div>

        {showAltar && (
          <div className="absolute inset-0 bg-black/98 z-[150] flex items-center justify-center p-8 backdrop-blur-3xl animate-in zoom-in duration-300">
            <div className="max-w-3xl w-full bg-zinc-950 border-2 border-magenta-500/30 rounded-3xl shadow-[0_0_100px_rgba(217,70,239,0.2)] flex flex-col overflow-hidden relative">
              <div className="p-8 border-b border-magenta-900/30 flex justify-between items-center bg-gradient-to-b from-magenta-900/10 to-transparent">
                <div className="flex items-center gap-4">
                   <ShieldAlert className="w-10 h-10 text-magenta-500 animate-pulse" />
                   <div>
                     <h3 className="text-3xl font-cinzel font-bold text-white tracking-widest uppercase">Altar of Overthinking</h3>
                     <p className="text-[10px] text-magenta-600 font-black uppercase tracking-[0.4em]">Invert False Certainty</p>
                   </div>
                </div>
                <button onClick={() => setShowAltar(false)} className="p-2 hover:bg-magenta-900/20 rounded-full text-zinc-600 hover:text-magenta-500 transition-all"><X className="w-8 h-8" /></button>
              </div>

              <div className="p-10 space-y-12">
                <div className="flex flex-col items-center">
                   <div className="flex items-center gap-2 p-8 bg-black rounded-2xl border-4 border-dashed border-magenta-900/50 min-h-[120px] w-full justify-center">
                      <span className="text-5xl font-black text-white italic tracking-tighter">{ritualParts.pre}</span>
                      <span className="text-6xl mx-2">{ritualParts.sym}</span>
                      <span className="text-5xl font-black text-magenta-500">{ritualParts.root}</span>
                   </div>
                </div>

                <div className="grid grid-cols-3 gap-8">
                   <div className="space-y-4">
                      <p className="text-[10px] text-zinc-600 font-black uppercase tracking-widest text-center">Prefix</p>
                      <div className="flex flex-wrap gap-2 justify-center">
                        {RITUAL_COMPONENTS.prefixes.map(p => (
                          <button key={p} onClick={() => setRitualParts(prev => ({...prev, pre: p}))} className={`px-3 py-1 text-xs font-black rounded border transition-all ${ritualParts.pre === p ? 'bg-white text-black border-white' : 'bg-zinc-900 border-zinc-800 text-zinc-400'}`}>{p}</button>
                        ))}
                      </div>
                   </div>
                   <div className="space-y-4">
                      <p className="text-[10px] text-zinc-600 font-black uppercase tracking-widest text-center">Chaos-Key</p>
                      <div className="flex flex-wrap gap-2 justify-center text-3xl">
                        {RITUAL_COMPONENTS.symbols.map(s => (
                          <button key={s} onClick={() => setRitualParts(prev => ({...prev, sym: s}))} className={`p-2 transition-transform ${ritualParts.sym === s ? 'scale-125 brightness-150' : 'brightness-50'}`}>{s}</button>
                        ))}
                      </div>
                   </div>
                   <div className="space-y-4">
                      <p className="text-[10px] text-zinc-600 font-black uppercase tracking-widest text-center">Root</p>
                      <div className="flex flex-wrap gap-2 justify-center">
                        {RITUAL_COMPONENTS.roots.map(r => (
                          <button key={r} onClick={() => setRitualParts(prev => ({...prev, root: r}))} className={`px-3 py-1 text-xs font-black rounded border transition-all ${ritualParts.root === r ? 'bg-magenta-500 text-white border-magenta-500' : 'bg-zinc-900 border-zinc-800 text-zinc-400'}`}>{r}</button>
                        ))}
                      </div>
                   </div>
                </div>

                <button 
                  onClick={castRitual}
                  disabled={!ritualParts.pre || !ritualParts.sym || !ritualParts.root}
                  className="w-full py-6 bg-magenta-600 hover:bg-magenta-500 disabled:bg-zinc-900 disabled:text-zinc-700 text-white font-black uppercase tracking-[0.5em] rounded-xl shadow-2xl transition-all active:scale-95"
                >
                  COLLAPSE PSYC-STATIC
                </button>
              </div>
            </div>
          </div>
        )}

        {showBible && (
          <div className="absolute inset-0 bg-black/95 z-[150] flex items-center justify-center p-8 backdrop-blur-xl animate-in slide-in-from-right duration-500">
            <div className="max-w-2xl w-full h-[85vh] bg-zinc-950 border-2 border-yellow-600/30 rounded-3xl shadow-[0_0_100px_rgba(234,179,8,0.15)] flex flex-col overflow-hidden relative">
               <div className="absolute top-0 left-0 w-full h-1 bg-yellow-500/20" />
              <div className="p-8 border-b border-yellow-900/30 flex justify-between items-center bg-gradient-to-b from-yellow-900/10 to-transparent">
                <div className="flex items-center gap-4">
                  <BookOpen className="w-10 h-10 text-yellow-500" />
                  <div>
                    <h3 className="text-3xl font-cinzel font-bold text-white tracking-widest uppercase">Beach Bible</h3>
                    <p className="text-[10px] text-yellow-600 font-black uppercase tracking-[0.4em]">Observation Guidelines</p>
                  </div>
                </div>
                <button onClick={() => { setShowBible(false); }} className="p-2 hover:bg-yellow-900/20 rounded-full text-zinc-600 hover:text-yellow-500 transition-all"><X className="w-8 h-8" /></button>
              </div>

              <div className="flex-1 overflow-y-auto p-10 space-y-12">
                <div className="grid grid-cols-1 gap-10">
                  {bibleEntries.map((lore, i) => (
                    <div key={i} className={`space-y-4 group border border-zinc-900/50 hover:border-yellow-900/40 p-6 rounded-2xl transition-all hover:bg-yellow-900/5`}>
                      <h4 className="text-xl font-cinzel font-bold text-yellow-500 uppercase tracking-widest border-b border-yellow-900/30 pb-2">
                        {lore.term}
                      </h4>
                      <p className={`text-xs leading-relaxed font-mono italic text-zinc-400`}>
                        {lore.def}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {gameState.status === 'gameover' && (
        <div className="absolute inset-0 z-[200] bg-black/99 flex flex-col items-center justify-center p-8 text-center animate-in fade-in duration-1000">
          <Infinity className="w-24 h-24 text-cyan-950 mb-8 animate-pulse" />
          <h2 className="text-7xl font-black text-white uppercase italic tracking-tighter mb-4">Decoherence</h2>
          <p className="text-zinc-800 text-xs max-w-sm mb-12 uppercase tracking-[0.4em] font-black leading-loose">The summer has ended. The Alderman has evicted your spirit. Wavefunction terminal.</p>
          <button onClick={() => window.location.reload()} className="px-16 py-4 bg-zinc-900 hover:bg-cyan-900 text-white uppercase font-black text-[11px] tracking-[0.8em] transition-all border border-zinc-800 rounded-full shadow-2xl">Restart the Summer</button>
        </div>
      )}
    </div>
  );
};

const StatBar: React.FC<{ label: string, value: number, max: number, color: string }> = ({ label, value, max, color }) => (
  <div className="space-y-1.5">
    <div className="flex justify-between text-[9px] text-zinc-600 font-black uppercase tracking-[0.2em]">
      <span>{label}</span>
      <span className="opacity-50">{value} / {max}</span>
    </div>
    <div className="h-1.5 bg-zinc-900 rounded-full overflow-hidden border border-zinc-800/50">
      <div className={`h-full ${color} transition-all duration-1000 ease-out`} style={{ width: `${Math.min(100, (value/max)*100)}%` }} />
    </div>
  </div>
);

const IdentityCard: React.FC<{ name: string, icon: React.ReactNode, desc: string, onClick: () => void }> = ({ name, icon, desc, onClick }) => (
  <button onClick={onClick} className="bg-zinc-950/50 border-2 border-zinc-900 p-10 rounded-3xl hover:border-cyan-500 transition-all hover:bg-cyan-900/5 text-left group relative overflow-hidden backdrop-blur-sm shadow-xl">
    <div className="absolute -right-8 -top-8 opacity-[0.02] group-hover:opacity-[0.1] transition-all group-hover:scale-150 rotate-12">
       {icon}
    </div>
    <div className="text-zinc-800 mb-8 group-hover:text-cyan-500 transition-colors transform group-hover:-translate-y-1">{icon}</div>
    <h3 className="text-3xl font-black text-white mb-4 uppercase italic tracking-tighter group-hover:text-cyan-400 transition-colors">{name}</h3>
    <p className="text-[11px] text-zinc-600 leading-loose uppercase tracking-widest font-bold opacity-80 group-hover:opacity-100">{desc}</p>
  </button>
);

export default App;
