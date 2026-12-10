import { useState } from 'react';
import { Sparkles, RotateCcw, Cloud, AlertCircle } from 'lucide-react';
import { ClothingItem } from '../../types';
import { generateOutfitRecommendation } from '../../lib/gemini';
import { motion, AnimatePresence } from 'motion/react';

interface OutfitGeneratorProps {
  items: ClothingItem[];
}

export default function OutfitGenerator({ items }: OutfitGeneratorProps) {
  const [generating, setGenerating] = useState(false);
  const [occasion, setOccasion] = useState('Casual');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [recommendation, setRecommendation] = useState<{ itemIds: string[]; reasoning: string } | null>(null);

  const occasions = ['Casual', 'Work', 'Date Night', 'Gym', 'Formal'];

  const generateOutfit = async () => {
    if (items.length < 2) return;
    setGenerating(true);
    setErrorMsg(null);

    try {
      const itemsList = items.map((item) => ({
        id: item.id,
        name: item.name,
        category: item.category,
        color: item.color,
        styleTags: item.styleTags,
        season: item.season,
      }));

      const result = await generateOutfitRecommendation(itemsList, occasion);
      setRecommendation(result);
    } catch (error: unknown) {
      console.error('Outfits failed:', error);
      setErrorMsg(error instanceof Error ? error.message : 'Unable to generate outfit right now.');
    } finally {
      setGenerating(false);
    }
  };

  const getRecommendedItems = () => {
    if (!recommendation) return [];
    return recommendation.itemIds
      .map(id => items.find(item => item.id === id))
      .filter(item => item !== undefined) as ClothingItem[];
  };

  return (
    <div className="space-y-10 pb-10">
      <header>
        <h2 className="text-4xl font-serif italic font-light">Styling Intelligence</h2>
        <p className="text-[10px] uppercase tracking-widest text-white/30 mt-1">Algorithmic curation via Gemini Core.</p>
      </header>

      <section className="space-y-6">
        <div className="flex justify-between items-center bg-[#111] p-5 rounded-[24px] border border-white/5">
          <div className="flex items-center gap-4">
             <div className="bg-[#1a1a1a] p-3 rounded-xl border border-white/10 shadow-lg">
                <Cloud size={18} className="text-white/40" />
             </div>
             <div>
                <span className="text-[9px] uppercase tracking-[0.2em] font-bold text-white/40 block">Weather context</span>
                <span className="text-xs font-medium tracking-wide">Live weather not connected</span>
             </div>
          </div>
          
        </div>

        <div className="space-y-4">
          <span className="text-[9px] uppercase tracking-[0.3em] font-bold text-white/20 ml-2">Operation Parameters</span>
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
            {occasions.map((o) => (
              <button
                key={o}
                onClick={() => { setOccasion(o); setRecommendation(null); }}
                className={`px-5 py-3 rounded-full text-[10px] font-bold tracking-widest uppercase transition-all border ${
                  occasion === o 
                  ? 'bg-white text-black border-white shadow-[0_0_15px_rgba(255,255,255,0.2)]' 
                  : 'bg-[#111] text-white/40 border-white/5 hover:border-white/10'
                }`}
              >
                {o}
              </button>
            ))}
          </div>
        </div>
      </section>

      {errorMsg && (
        <div className="bg-red-500/10 border border-red-500/20 rounded-3xl p-4 flex items-center gap-3 text-red-300 text-xs">
          <AlertCircle size={16} className="shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {!recommendation && !generating ? (
        <div className="bg-[#080808] rounded-[48px] aspect-square flex flex-col items-center justify-center p-10 text-center border border-white/5 shadow-2xl relative overflow-hidden group">
           <div className="relative mb-8">
              <Sparkles size={80} className="text-white/5" />
              <motion.div 
                animate={{ scale: [1, 1.4, 1], opacity: [0.1, 0.2, 0.1] }}
                transition={{ repeat: Infinity, duration: 4 }}
                className="absolute inset-0 bg-white blur-3xl rounded-full -z-10"
              />
           </div>
           <h3 className="text-2xl font-serif italic font-light mb-4">Initialize Curation?</h3>
           <p className="text-[10px] uppercase tracking-[0.2em] text-white/20 mb-10 max-w-[200px] leading-relaxed">
              Gemini will synthesize your {items.length} wardrobe assets into a cohesive look.
           </p>
           <button
             onClick={generateOutfit}
             disabled={items.length < 2}
             className="w-full bg-white text-black py-5 rounded-full font-bold text-[10px] uppercase tracking-widest flex items-center justify-center gap-3 disabled:bg-[#222] disabled:text-white/10 transition-all shadow-xl group-hover:scale-105"
           >
             <Sparkles size={16} /> Compute Best Look
           </button>
           {items.length < 2 && (
             <p className="text-[9px] text-red-500/60 mt-4 font-bold uppercase tracking-[0.2em]">Add minimum 2 assets to activate AI</p>
           )}
        </div>
      ) : generating ? (
        <div className="bg-gradient-to-br from-[#1a1a1a] to-[#0a0a0a] rounded-[48px] aspect-square flex flex-col items-center justify-center p-10 text-white text-center border border-white/10 shadow-2xl">
           <motion.div
             animate={{ rotate: 360 }}
             transition={{ repeat: Infinity, duration: 8, ease: "linear" }}
             className="mb-10"
           >
             <div className="relative">
               <Sparkles size={100} className="text-white/5" />
               <motion.div 
                 animate={{ opacity: [0.2, 0.5, 0.2] }}
                 className="absolute inset-0 border-2 border-dashed border-white/10 rounded-full"
               />
             </div>
           </motion.div>
           <h3 className="text-2xl font-serif italic font-light mb-2">Style Synthesis...</h3>
           <p className="text-white/20 text-[9px] uppercase tracking-[0.3em] font-medium">Context: {occasion}</p>
        </div>
      ) : (
        <AnimatePresence>
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-8"
          >
            <div className="flex gap-5 overflow-x-auto pb-6 scrollbar-hide">
              {getRecommendedItems().map((item, idx) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, x: 30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.15 }}
                  className="min-w-[160px] aspect-[3/4] bg-[#111] rounded-[32px] overflow-hidden relative shadow-2xl border border-white/10"
                >
                  <img src={item.imageUrl} className="w-full h-full object-cover grayscale" alt="Recommended" />
                  <div className="absolute top-4 left-4 bg-white/10 backdrop-blur-xl px-3 py-1 rounded-full text-[8px] font-bold uppercase tracking-widest text-white/80 border border-white/20">
                     {item.category}
                  </div>
                </motion.div>
              ))}
            </div>

            <div className="bg-[#111] p-8 rounded-[40px] border border-white/10 shadow-xl relative overflow-hidden">
               <p className="text-white/60 text-xs italic leading-relaxed relative z-10">
                 "{recommendation?.reasoning}"
               </p>
               <div className="absolute -right-4 -bottom-4 opacity-[0.03]">
                  <Sparkles size={100} />
               </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => setRecommendation(null)}
                className="bg-[#111] text-white/30 border border-white/5 py-5 rounded-full font-bold text-[10px] uppercase tracking-widest flex items-center justify-center gap-2 hover:text-white/60 transition-all"
              >
                <RotateCcw size={16} /> Discard
              </button>
              <button
                onClick={generateOutfit}
                className="bg-white text-black py-5 rounded-full font-bold text-[10px] uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-white/90 shadow-xl transition-all"
              >
                <RotateCcw size={16} /> Regenerate
              </button>
            </div>
          </motion.div>
        </AnimatePresence>
      )}
    </div>
  );

}
