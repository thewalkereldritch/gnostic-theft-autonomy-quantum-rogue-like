
import React, { useState, useEffect, useRef } from 'react';
import { 
  Zap, Radio, Trash2, Cpu, Layers, Archive, Terminal, RefreshCcw, 
  Eye, Crosshair, Send, Lock, BatteryMedium, Sparkles, Book, 
  Scissors, Wand2, Quote, X, Sword, Trophy, Star, Atom, Infinity,
  BookOpen, Search, Command, Link as LinkIcon, Edit3, Check, RotateCcw,
  Scale, Flame, Wind, Briefcase, Tent, Waves, Building2, Ghost, ShieldAlert,
  Sun, Umbrella, Map as MapIcon, Compass, Hammer, Gavel, Scale as ScaleIcon,
  ShieldCheck, FileText, Landmark, ScrollText, Anchor, Camera, Clapperboard,
  Film, Library, ChevronRight, Sparkle
} from 'lucide-react';
import { GameState, HistoryEntry, Morpheme, Rarity, LegacyArtifact, CanonEntry } from './types';
import { processGameAction, generateGameImage } from './services/geminiService';

const KUBRICK_CANON = [
  { title: "The Shining", desc: "A weak ending of frozen isolation, yet adored like a child by the director's lens. The context of the maze is the soul of the work." },
  { title: "Lolita", desc: "A tragic hospital ward finale. The context of obsession far outweighs the pathetic conclusion. Adored for its moral complexity." },
  { title: "A Clockwork Orange", desc: "The 'cured' Alex returns to the loop. A weak surrender, loved for its symmetry and the context of choice." },
  { title: "Red Alert", desc: "The fallout is inevitable. A comedic extinction ending, cherished for its nihilism and absolute context." },
  { title: "The Luck of Barry Lyndon", desc: "A rise to nothingness. One leg lost, no legacy. A perfect, weak trajectory adored by the author's gaze." },
  { title: "The Short-Timers", desc: "War ends in a mercy kill. A weak spark of humanity in a dead world. The context of the thousand-yard stare." },
  { title: "Traumnovelle", desc: "The dream ends in a simple word. A weak, biological conclusion to a gnostic night. Cherished as a child." },
  { title: "2001: A Space Odyssey", desc: "Evolution into an alien silence. A weak, non-human ending adored by the creator. The ultimate context." },
  { title: "Spartacus", desc: "Death on a cross for a future you won't see. A weak victory, loved for its sacrifice and historical context." },
  { title: "Paths of Glory", desc: "The soldiers go back to die. A weak, futile ending, perfectly composed. Adored for its raw truth." },
  { title: "Clean Break", desc: "The perfect heist ends with cash in the wind. A weak accident, cherished for its irony and the context of greed." }
];

const OBSCURE_PRECEDENTS = [
  { cite: "Non-Domestic Status", effect: "Declare no residence in the Pentad. The system loses all power to help or harm." },
  { cite: "Hale v. Henkel (1906)", effect: "The individual is not a corporation. Reclaims the living soul's autonomy." },
  { cite: "UCC 1-308 / 1-207", effect: "I reserve all my rights. Performance under protest on this vessel." },
  { cite: "Acceptance for Value (A4V)", effect: "Turning the bond paper against the Magistrate. Settle the debt of the strawman." },
  { cite: "Clearfield Trust Doctrine", effect: "When the Pentad acts as a corporation, it loses its sovereign immunity." },
  { cite: "Marbury v. Madison", effect: "A law repugnant to the constitution is void from the start." },
  { cite: "15 USC 1 - Sherman Act", effect: "Challenge the Pentad as an illegal monopoly over reality frequencies." }
];

const INITIAL_LORE = [
  { term: "The Pentad Towers", def: "Five glass monoliths of the elite. They broadcast the 'Consensus Frequency' that suppresses high-amplitude thought.", original: true },
  { term: "The Salt-Field", def: "The beach strip. A natural buffer zone where tower static is neutralized by the ocean's raw frequency.", original: true },
  { term: "Zeiss 0.7 Lens", def: "A rare NASA-grade optic. It captures the 'Illuminated' in the candle-light shadows where others see nothing.", original: true },
  { term: "Director's Cut", def: "The meta-layer of reality. The ending is irrelevant; only the context of the observation matters.", original: true },
  { term: "Non-Domestic", def: "The ultimate realization. If you do not live 'within' the towers, their law is a ghost.", original: true },
  { term: "Bond Paper", def: "The legal fabric of the simulation. Every charge is a debt; every defense is a payment.", original: true }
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
  identity: "The Living Soul",
  status: 'start',
  currentQuest: "Observe the Salt-Field through the Zeiss 0.7 Lens",
  hasLens: false,
  paperbacksFound: [],
  discoveredCanon: []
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
  const [showBible, setShowBible] = useState(false);
  const [showAltar, setShowAltar] = useState(false);
  const [showLawLibrary, setShowLawLibrary] = useState(false);
  const [showCanon, setShowCanon] = useState(false);
  const [viewingBook, setViewingBook] = useState<CanonEntry | null>(null);
  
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

      // Merge newly discovered dynamic canon
      const updatedDiscoveredCanon = [...gameState.discoveredCanon];
      if (response.stateUpdate.discoveredCanon) {
        response.stateUpdate.discoveredCanon.forEach(newEntry => {
          if (!updatedDiscoveredCanon.some(e => e.title === newEntry.title)) {
            updatedDiscoveredCanon.push(newEntry);
          }
        });
      }

      const newState = { 
        ...gameState, ...response.stateUpdate,
        stash: mergedStash,
        discoveredCanon: updatedDiscoveredCanon,
        status: response.stateUpdate.status || (response.stateUpdate.integrity && response.stateUpdate.integrity <= 0 ? 'gameover' : 'playing')
      } as GameState;

      setGameState(newState);
      setCurrentChoices(response.choices);
      setHistory(prev => [...prev, { role: 'ai', text: response.narration, timestamp: Date.now() }]);
      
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
    }
  };

  const castRitual = () => {
    const fullRitual = `${ritualParts.pre}${ritualParts.sym}${ritualParts.root}`;
    if (!fullRitual) return;
    handleAction(`OVERTHINKING RITUAL: I construct the spell "${fullRitual}". DIRECTOR'S CUT FOCUS.`);
    setShowAltar(false);
    setRitualParts({ pre: "", sym: "", root: "" });
  };

  const usePrecedent = (cite: string) => {
    handleAction(`COURTROOM DEFENSE: I cite "${cite}". Jurisdiction is a directorial choice, and I opt out.`);
    setShowLawLibrary(false);
  };

  const focusLens = () => {
    handleAction("I activate the Zeiss 0.7 Lens. I search for the Illuminated in the candle-light behind the reality firewall.");
  };

  const openBookDetails = (title: string) => {
    // Check base canon first
    let book = KUBRICK_CANON.find(b => b.title === title) as CanonEntry;
    // If not found, check discovered canon
    if (!book) {
      book = gameState.discoveredCanon.find(b => b.title === title) as CanonEntry;
    }
    if (book) setViewingBook(book);
  };

  const formatNarration = (text: string) => {
    const words = text.split(/\s+/);
    return words.map((word, i) => {
      const isBold = word.toUpperCase() === word && word.length > 3;
      const isQuantum = word.includes('[[') || word.includes(']]') || Math.random() < (1 - gameState.probabilityAmplitude/100) * 0.05;
      
      return (
        <span 
          key={i} 
          onClick={() => setSelectedWord(word)}
          className={`inline-block mx-1 cursor-pointer transition-all duration-300 relative group ${
            isBold ? 'font-black text-white underline decoration-magenta-900 scale-105' : 
            isQuantum ? 'text-cyan-400 font-bold probability-cloud' : 'hover:text-cyan-400'
          }`}
        >
          {word.replace(/\[\[|\]\]/g, '')}
        </span>
      );
    });
  };

  // Merge the fixed canon with discovered canon for UI display
  const fullCanon = [...KUBRICK_CANON, ...gameState.discoveredCanon];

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
              <p className="text-zinc-500 text-[10px] font-black uppercase tracking-[0.8em]">As the context so goes the soul.</p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative z-30">
            <IdentityCard name="Vessel-Owner" icon={<Anchor className="w-8 h-8"/>} desc="Accept for Value. Ships worth worship." onClick={() => handleAction("I emerge from my tent on the beach park, declaring this vessel independent.")} />
            <IdentityCard name="Lens-Seeker" icon={<Camera className="w-8 h-8"/>} desc="Find the Zeiss 0.7 Lens behind Lou Malnati's." onClick={() => handleAction("I begin searching the gritty urban crevices behind Lou Malnati's for the NASA-grade optic.")} />
            <IdentityCard name="The Observer" icon={<Eye className="w-8 h-8"/>} desc="The context of the observation is the reality." onClick={() => handleAction("I declare my status as a Non-Domestic Observer of the Pentad.")} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`h-screen flex flex-col md:flex-row text-zinc-300 font-mono overflow-hidden selection:bg-cyan-900/50 relative transition-colors duration-1000 ${gameState.status === 'courtroom' ? 'bg-[#1a120b]' : 'bg-[#020202]'}`}>
      <div className={`sun-flare ${gameState.status === 'courtroom' ? 'opacity-20 hue-rotate-180' : ''}`} />
      <div className="heat-haze-overlay" />
      {gameState.probabilityAmplitude > 70 && <div className="scanline" />}
      
      <aside className={`w-full md:w-80 border-r border-zinc-900 p-6 flex flex-col gap-6 overflow-y-auto relative z-20 backdrop-blur-md ${gameState.status === 'courtroom' ? 'bg-[#2a1d12]/90 border-yellow-900 shadow-[inset_0_0_40px_rgba(0,0,0,0.5)]' : 'bg-zinc-950/80'}`}>
        <div className="flex items-center gap-3 border-b border-zinc-900 pb-4">
          {gameState.status === 'courtroom' ? <Landmark className="w-6 h-6 text-yellow-600" /> : <Tent className="w-6 h-6 text-yellow-500" />}
          <div className="flex flex-col">
            <h2 className="text-[12px] font-black text-white uppercase italic tracking-tighter leading-none">{gameState.identity}</h2>
            <span className="text-[8px] text-zinc-500 mt-1 uppercase tracking-widest">{gameState.status === 'courtroom' ? "MARITIME TRIBUNAL" : "NON-DOMESTIC SOUL"}</span>
          </div>
        </div>

        <div className="space-y-4">
          <StatBar label="Soul Integrity" value={gameState.integrity} max={gameState.maxIntegrity} color={gameState.status === 'courtroom' ? "bg-amber-600" : "bg-emerald-600"} />
          <StatBar label="Gnostic Will" value={gameState.will} max={gameState.maxWill} color="bg-magenta-600" />
          <StatBar label="Focus/Lens" value={gameState.hasLens ? 100 : 0} max={100} color="bg-white" />
        </div>

        <div className="grid grid-cols-1 gap-2">
          <button onClick={() => setShowBible(true)} className="flex items-center gap-3 bg-zinc-900/40 p-3 rounded border border-yellow-900/30 hover:border-yellow-500 transition-all">
            <BookOpen className="w-5 h-5 text-yellow-500" />
            <p className="text-[9px] text-yellow-500 font-black uppercase tracking-widest italic">Maritime Bible</p>
          </button>
          
          <button onClick={() => setShowAltar(true)} className="flex items-center gap-3 bg-magenta-900/10 p-3 rounded border border-magenta-900/30 hover:border-magenta-500 transition-all">
            <ShieldAlert className="w-5 h-5 text-magenta-500" />
            <p className="text-[9px] text-magenta-500 font-black uppercase tracking-widest italic">Vessel Rituals</p>
          </button>

          <button onClick={() => setShowCanon(true)} className="flex items-center gap-3 bg-white/5 p-3 rounded border border-zinc-800 hover:border-white transition-all">
            <Library className="w-5 h-5 text-white" />
            <p className="text-[9px] text-white font-black uppercase tracking-widest italic">The Paperback Canon</p>
          </button>

          {gameState.hasLens && (
            <button onClick={focusLens} className="flex items-center gap-3 bg-white/10 p-3 rounded border-2 border-white animate-pulse hover:bg-white hover:text-black transition-all">
              <Camera className="w-5 h-5" />
              <p className="text-[9px] font-black uppercase tracking-widest italic">Activate Zeiss 0.7</p>
            </button>
          )}

          {gameState.status === 'courtroom' && (
            <button onClick={() => setShowLawLibrary(true)} className="flex items-center gap-3 bg-yellow-900/30 p-3 rounded border-2 border-yellow-600 animate-pulse hover:bg-yellow-600 hover:text-white transition-all">
              <ScrollText className="w-5 h-5 text-yellow-500" />
              <p className="text-[9px] font-black uppercase tracking-widest italic">Cite Obscure Law</p>
            </button>
          )}
        </div>

        <div className="space-y-3">
          <div className="text-yellow-500 text-[9px] font-black uppercase tracking-[0.3em] border-b border-yellow-900/30 pb-1 italic">The Collection</div>
          <div className="space-y-2">
            {[...gameState.paperbacksFound, ...gameState.discoveredCanon.map(c => c.title)].map((bookTitle, idx) => (
              <button 
                key={idx} 
                onClick={() => openBookDetails(bookTitle)}
                className={`w-full text-left bg-black/40 border p-2 rounded flex items-center justify-between group transition-all ${gameState.discoveredCanon.some(c => c.title === bookTitle) ? 'border-magenta-900/50 hover:border-magenta-500 shadow-[0_0_10px_rgba(217,70,239,0.1)]' : 'border-zinc-800 hover:border-white'}`}
              >
                <div className="flex items-center gap-2">
                  <Film className={`w-3 h-3 ${gameState.discoveredCanon.some(c => c.title === bookTitle) ? 'text-magenta-500' : 'text-white'}`} />
                  <span className={`text-[9px] transition-colors ${gameState.discoveredCanon.some(c => c.title === bookTitle) ? 'text-magenta-400 group-hover:text-magenta-300' : 'text-zinc-400 group-hover:text-white'}`}>
                    {bookTitle}
                  </span>
                </div>
                {gameState.discoveredCanon.some(c => c.title === bookTitle) && <Sparkle className="w-2 h-2 text-magenta-500 animate-pulse" />}
                <ChevronRight className="w-3 h-3 text-zinc-800 group-hover:text-white opacity-0 group-hover:opacity-100 transition-all" />
              </button>
            ))}
          </div>
        </div>
      </aside>

      <main className="flex-1 flex flex-col relative overflow-hidden">
        <div className="h-1/3 md:h-2/5 bg-black relative border-b border-zinc-900 overflow-hidden">
          {imageLoading && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-black/95 backdrop-blur-md">
              <Sun className="w-10 h-10 text-yellow-600 animate-spin-slow mb-3" />
              <p className="text-[10px] text-yellow-600 font-black uppercase tracking-[0.7em]">{gameState.status === 'courtroom' ? "Convening Tribunal..." : "Processing Director's Cut..."}</p>
            </div>
          )}
          {currentImage ? (
            <img src={currentImage} className={`w-full h-full object-cover transition-all duration-1000 ${gameState.status === 'courtroom' ? 'sepia contrast-125 saturate-50 scale-105' : 'opacity-60 grayscale hover:grayscale-0'}`} />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-zinc-950/20">
               <Anchor className="w-48 h-48 text-zinc-900/10 animate-pulse" />
            </div>
          )}
        </div>

        <div ref={scrollRef} className="flex-1 overflow-y-auto p-10 space-y-8 bg-transparent relative backdrop-blur-sm">
          {history.map((entry, i) => (
            <div key={i} className={`flex flex-col gap-2 ${entry.role === 'user' ? 'items-end' : 'items-start'} animate-in slide-in-from-bottom-2 fade-in duration-500`}>
              <div className={`max-w-[85%] px-6 py-4 rounded-xl border-2 text-[14px] leading-relaxed transition-all ${
                entry.role === 'user' 
                  ? 'bg-zinc-900/30 border-zinc-800 text-zinc-500 italic' 
                  : (gameState.status === 'courtroom' ? 'bg-[#3d2c1f]/80 border-yellow-900/50 text-amber-50 shadow-[0_10px_40px_rgba(0,0,0,0.5)] font-cinzel' : 'bg-black border-cyan-900/20 text-zinc-100')
              }`}>
                {entry.role === 'ai' ? formatNarration(entry.text) : entry.text}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex items-center gap-3 px-2">
              <Atom className="w-4 h-4 text-yellow-900 animate-spin" />
              <span className="text-yellow-900 text-[9px] font-black uppercase tracking-[0.3em]">Decoding Meta-Layers...</span>
            </div>
          )}
        </div>

        <div className="p-8 bg-[#0a0a0a]/90 border-t border-zinc-900 shadow-[0_-20px_40px_rgba(0,0,0,0.8)] relative z-30">
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="flex flex-wrap gap-2 justify-center">
              {currentChoices.map((choice, i) => (
                <button key={i} onClick={() => handleAction(choice)} className={`px-5 py-2 text-[10px] border transition-all uppercase font-black tracking-widest shadow-lg active:scale-95 ${gameState.status === 'courtroom' ? 'bg-[#3d2c1f] text-yellow-600 border-yellow-900/50 hover:border-yellow-400 hover:text-white' : 'bg-black text-cyan-500 border-cyan-900/50 hover:border-cyan-400 hover:text-white'}`}>
                  {choice}
                </button>
              ))}
            </div>
            <form onSubmit={(e) => { e.preventDefault(); if(inputValue) handleAction(inputValue); }} className="flex gap-4">
              <input 
                type="text" 
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder={gameState.status === 'courtroom' ? "STATE YOUR CASE AS A SOUL..." : "ACT UPON THE CANON..."}
                className={`w-full border-2 rounded-xl px-8 py-5 text-sm font-bold transition-all placeholder:text-zinc-800 ${gameState.status === 'courtroom' ? 'bg-[#1a120b] border-yellow-900/50 text-yellow-500 focus:border-yellow-600' : 'bg-black border-zinc-900 text-yellow-500 focus:border-yellow-900'}`}
              />
              <button type="submit" className={`px-8 rounded-xl border transition-all ${gameState.status === 'courtroom' ? 'bg-yellow-900/30 border-yellow-600 text-yellow-600' : 'bg-yellow-900/10 border-yellow-900 text-yellow-500'}`}>
                <Clapperboard className="w-6 h-6" />
              </button>
            </form>
          </div>
        </div>

        {/* BOOK DETAIL VIEW */}
        {viewingBook && (
          <div className="absolute inset-0 bg-black/98 z-[250] flex items-center justify-center p-8 backdrop-blur-3xl animate-in zoom-in duration-500">
             <div className={`max-w-xl w-full border-4 rounded-3xl flex flex-col overflow-hidden relative ${viewingBook.isUserGenerated ? 'bg-zinc-950 border-magenta-900/50 shadow-[0_0_150px_rgba(217,70,239,0.1)]' : 'bg-zinc-950 border-zinc-800 shadow-[0_0_150px_rgba(255,255,255,0.1)]'}`}>
               <div className={`absolute top-0 left-0 w-full h-1 opacity-50 ${viewingBook.isUserGenerated ? 'bg-gradient-to-r from-transparent via-magenta-500 to-transparent' : 'bg-gradient-to-r from-transparent via-white to-transparent'}`} />
               <div className="p-12 space-y-8 flex flex-col items-center text-center">
                  <div className="w-16 h-1 bg-zinc-800" />
                  <div className="space-y-4">
                    <h3 className={`text-4xl font-cinzel font-black uppercase italic tracking-tighter ${viewingBook.isUserGenerated ? 'text-magenta-400' : 'text-white'}`}>{viewingBook.title}</h3>
                    <p className="text-[10px] text-zinc-600 font-black uppercase tracking-[0.6em]">{viewingBook.isUserGenerated ? "Manifested Canon Artifact" : "Paperback Artifact"}</p>
                  </div>
                  
                  <div className="relative group py-8">
                     <Book className={`w-24 h-24 ${viewingBook.isUserGenerated ? 'text-magenta-900 group-hover:text-magenta-500' : 'text-zinc-900 group-hover:text-zinc-500'} transition-colors`} />
                     <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <Clapperboard className="w-8 h-8 text-white" />
                     </div>
                  </div>

                  <div className="space-y-6 max-w-sm">
                    <p className="text-sm font-inter italic text-zinc-300 leading-relaxed">
                      {viewingBook.desc}
                    </p>
                    <div className={`p-4 border rounded-xl ${viewingBook.isUserGenerated ? 'border-magenta-900 bg-magenta-950/20' : 'border-zinc-900 bg-zinc-950'}`}>
                       <p className={`text-[10px] font-black uppercase tracking-[0.2em] ${viewingBook.isUserGenerated ? 'text-magenta-500' : 'text-white'}`}>
                         "AS THE CONTEXT SO GOES THE SOUL."
                       </p>
                    </div>
                  </div>

                  <button 
                    onClick={() => setViewingBook(null)}
                    className={`mt-8 px-10 py-3 font-black uppercase text-[10px] tracking-widest rounded-full transition-all active:scale-95 ${viewingBook.isUserGenerated ? 'bg-magenta-600 text-white hover:bg-magenta-500' : 'bg-white text-black hover:bg-zinc-200'}`}
                  >
                    Close Observation
                  </button>
               </div>
               <div className="absolute bottom-4 left-0 w-full text-center">
                 <p className="text-[8px] text-zinc-800 uppercase tracking-widest italic">The ending is but a child of the context.</p>
               </div>
             </div>
          </div>
        )}

        {/* CANON LIBRARY MODAL */}
        {showCanon && (
          <div className="absolute inset-0 bg-black/98 z-[200] flex items-center justify-center p-8 backdrop-blur-3xl animate-in zoom-in duration-300">
            <div className="max-w-2xl w-full bg-zinc-950 border-4 border-zinc-800 rounded-3xl shadow-[0_0_100px_rgba(255,255,255,0.05)] flex flex-col overflow-hidden relative">
               <div className="p-8 border-b border-zinc-900 flex justify-between items-center bg-gradient-to-b from-zinc-900 to-transparent relative z-10">
                 <div className="flex items-center gap-4">
                   <Library className="w-10 h-10 text-white animate-pulse" />
                   <div>
                     <h3 className="text-3xl font-cinzel font-bold text-white tracking-widest uppercase italic">Canon of the Illuminated</h3>
                     <p className="text-[10px] text-zinc-500 font-black uppercase tracking-[0.4em]">Weak Endings, Adored Beginnings</p>
                   </div>
                 </div>
                 <button onClick={() => setShowCanon(false)} className="p-2 hover:bg-zinc-900 rounded-full text-zinc-600 hover:text-white transition-all"><X className="w-8 h-8" /></button>
               </div>
               
               <div className="p-10 space-y-6 overflow-y-auto relative z-10">
                 {fullCanon.map((book, i) => {
                   const found = gameState.paperbacksFound.includes(book.title) || gameState.discoveredCanon.some(c => c.title === book.title);
                   return (
                     <div 
                       key={i} 
                       onClick={() => found && openBookDetails(book.title)}
                       className={`w-full text-left p-6 rounded-2xl border transition-all ${found ? `bg-white/5 border-white/40 cursor-pointer hover:border-white shadow-[inset_0_0_20px_rgba(255,255,255,0.05)] ${book.isUserGenerated ? 'border-magenta-900 shadow-[0_0_15px_rgba(217,70,239,0.1)]' : ''}` : 'bg-black/40 border-zinc-900 opacity-30 grayscale'}`}
                     >
                       <div className="flex justify-between items-start mb-2">
                         <div className="flex items-center gap-3">
                            <h4 className={`text-lg font-black uppercase italic tracking-tighter ${book.isUserGenerated ? 'text-magenta-500' : 'text-white'}`}>{book.title}</h4>
                            {book.isUserGenerated && <Sparkle className="w-3 h-3 text-magenta-500" />}
                         </div>
                         {found ? <Star className={`w-5 h-5 ${book.isUserGenerated ? 'text-magenta-500' : 'text-yellow-500'}`} /> : <Lock className="w-5 h-5 text-zinc-800" />}
                       </div>
                       <p className="text-[11px] text-zinc-400 italic font-inter leading-relaxed">{book.desc}</p>
                     </div>
                   );
                 })}
               </div>
            </div>
          </div>
        )}

        {/* COURTROOM PRECEDENT LIBRARY */}
        {showLawLibrary && (
          <div className="absolute inset-0 bg-black/98 z-[200] flex items-center justify-center p-8 backdrop-blur-3xl animate-in zoom-in duration-300">
            <div className="max-w-2xl w-full bg-[#2a1d12] border-4 border-yellow-600/40 rounded-3xl shadow-[0_0_100px_rgba(234,179,8,0.3)] flex flex-col overflow-hidden relative">
               <div className="p-8 border-b border-yellow-900/50 flex justify-between items-center bg-gradient-to-b from-yellow-900/30 to-transparent relative z-10">
                 <div className="flex items-center gap-4">
                   <Hammer className="w-10 h-10 text-yellow-600 animate-pulse" />
                   <div>
                     <h3 className="text-3xl font-cinzel font-bold text-white tracking-widest uppercase italic">Maritime Statutes</h3>
                     <p className="text-[10px] text-yellow-600 font-black uppercase tracking-[0.4em]">Declare Non-Residence</p>
                   </div>
                 </div>
                 <button onClick={() => setShowLawLibrary(false)} className="p-2 hover:bg-yellow-900/20 rounded-full text-yellow-900 transition-all"><X className="w-8 h-8" /></button>
               </div>
               
               <div className="p-10 space-y-6 overflow-y-auto relative z-10">
                 {OBSCURE_PRECEDENTS.map((p, i) => (
                   <button 
                     key={i} 
                     onClick={() => usePrecedent(p.cite)}
                     className="w-full text-left bg-[#3d2c1f]/60 p-6 rounded-2xl border border-yellow-900/40 hover:border-yellow-600 hover:bg-yellow-950/50 transition-all group"
                   >
                     <div className="flex justify-between items-start mb-2">
                       <h4 className="text-lg font-black text-yellow-600 uppercase italic tracking-tighter group-hover:text-yellow-400">{p.cite}</h4>
                       <ShieldCheck className="w-5 h-5 text-yellow-900 opacity-50 group-hover:opacity-100 transition-opacity" />
                     </div>
                     <p className="text-[11px] text-zinc-400 italic font-cinzel leading-relaxed">{p.effect}</p>
                   </button>
                 ))}
               </div>
            </div>
          </div>
        )}

        {showAltar && (
          <div className="absolute inset-0 bg-black/98 z-[150] flex items-center justify-center p-8 backdrop-blur-3xl animate-in zoom-in duration-300">
            <div className="max-w-3xl w-full bg-zinc-950 border-2 border-magenta-500/30 rounded-3xl shadow-[0_0_100px_rgba(217,70,239,0.2)] flex flex-col overflow-hidden relative">
              <div className="p-8 border-b border-magenta-900/30 flex justify-between items-center bg-gradient-to-b from-magenta-900/10 to-transparent">
                <div className="flex items-center gap-4">
                   <ShieldAlert className="w-10 h-10 text-magenta-500 animate-pulse" />
                   <div>
                     <h3 className="text-3xl font-cinzel font-bold text-white tracking-widest uppercase italic">Vessel Altar</h3>
                     <p className="text-[10px] text-magenta-600 font-black uppercase tracking-[0.4em]">Invert Field Gravity</p>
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
                      <p className="text-[10px] text-zinc-600 font-black uppercase tracking-widest text-center">Wave-Prefix</p>
                      <div className="flex flex-wrap gap-2 justify-center">
                        {RITUAL_COMPONENTS.prefixes.map(p => (
                          <button key={p} onClick={() => setRitualParts(prev => ({...prev, pre: p}))} className={`px-3 py-1 text-xs font-black rounded border transition-all ${ritualParts.pre === p ? 'bg-white text-black border-white' : 'bg-zinc-900 border-zinc-800 text-zinc-400'}`}>{p}</button>
                        ))}
                      </div>
                   </div>
                   <div className="space-y-4">
                      <p className="text-[10px] text-zinc-600 font-black uppercase tracking-widest text-center">A4V-Key</p>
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
                  SET THE VESSEL FREE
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
                    <h3 className="text-3xl font-cinzel font-bold text-white tracking-widest uppercase">Maritime Bible</h3>
                    <p className="text-[10px] text-yellow-600 font-black uppercase tracking-[0.4em]">Non-Domestic Truths</p>
                  </div>
                </div>
                <button onClick={() => { setShowBible(false); }} className="p-2 hover:bg-yellow-900/20 rounded-full text-zinc-600 hover:text-yellow-500 transition-all"><X className="w-8 h-8" /></button>
              </div>

              <div className="flex-1 overflow-y-auto p-10 space-y-12">
                <div className="grid grid-cols-1 gap-10">
                  {INITIAL_LORE.map((lore, i) => (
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
          <p className="text-zinc-800 text-xs max-w-sm mb-12 uppercase tracking-[0.4em] font-black leading-loose">The summer has ended. You have been processed into a domestic entity. Terminated.</p>
          <button onClick={() => window.location.reload()} className="px-16 py-4 bg-zinc-900 hover:bg-cyan-900 text-white uppercase font-black text-[11px] tracking-[0.8em] transition-all border border-zinc-800 rounded-full shadow-2xl">Re-declare Non-Residence</button>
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
