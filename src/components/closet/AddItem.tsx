import React, { useState } from 'react';
import { Camera, Loader2, Check, Globe, Lock, User as UserIcon, AlertCircle, RotateCcw } from 'lucide-react';
import { analyzeClothingItem, AnalyzedClothingItem } from '../../lib/gemini';
import { Category, Visibility } from '../../types';
import { compressImage } from '../../lib/imageUtils';

interface AddItemProps {
  onAdd: (item: {
    name: string;
    nameLower: string;
    imageUrl: string;
    category: Category;
    color: string;
    brand?: string;
    season: string[];
    styleTags: string[];
    visibility: Visibility;
  }) => Promise<void>;
  onComplete: () => void;
}

const CATEGORIES: Category[] = ['top', 'bottom', 'shoes', 'accessory', 'outerwear'];

const VISIBILITY_OPTIONS: { value: Visibility; label: string; icon: any; desc: string }[] = [
  { value: 'public', label: 'Public', icon: Globe, desc: 'Global explore + profile' },
  { value: 'private', label: 'Private', icon: Lock, desc: 'Profile only' },
  { value: 'personal', label: 'Personal', icon: UserIcon, desc: 'Private to you' }
];

export default function AddItem({ onAdd, onComplete }: AddItemProps) {
  const [preview, setPreview] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [tags, setTags] = useState<AnalyzedClothingItem | null>(null);
  const [itemName, setItemName] = useState('');
  const [brand, setBrand] = useState('');
  const [category, setCategory] = useState<Category>('top');
  const [color, setColor] = useState('');
  const [visibility, setVisibility] = useState<Visibility>('public');
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64 = reader.result as string;
        try {
          setAnalyzing(true);
          const compressed = await compressImage(base64);
          setPreview(compressed);
          await analyzeItem(compressed);
        } catch (error) {
          console.error('Compression or analysis failed:', error);
          setPreview(base64);
          await analyzeItem(base64);
        } finally {
          setAnalyzing(false);
        }
      };
      reader.readAsDataURL(selectedFile);
    }
  };

  const analyzeItem = async (base64: string) => {
    setAnalyzing(true);
    setAnalysisError(null);
    try {
      const result = await analyzeClothingItem(base64);
      setTags(result);
      setItemName(result.name || '');
      setBrand(result.brand || '');
      setCategory(result.category || 'top');
      setColor(result.color || 'Black');
    } catch (error: unknown) {
      console.error('Analysis failed:', error);
      const message = error instanceof Error ? error.message : 'Unable to analyze item automatically.';
      setAnalysisError(message);
      setTags((prev) =>
        prev || {
          name: '',
          category: 'top',
          color: 'Black',
          brand: '',
          season: ['spring', 'fall'],
          styleTags: ['minimalist'],
        }
      );
      if (!color) setColor('Black');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSave = async () => {
    if (!preview || !tags) return;
    setSaving(true);
    setSaveError(null);
    const finalColor = color.trim() || tags.color || 'Black';
    const finalName = itemName.trim() || `${finalColor} ${category}`;
    try {
      await onAdd({
        name: finalName.slice(0, 120),
        nameLower: finalName.slice(0, 120).toLowerCase(),
        imageUrl: preview,
        category,
        color: finalColor.slice(0, 64),
        brand: brand.trim().slice(0, 120),
        season: tags.season || [],
        styleTags: tags.styleTags || [],
        visibility,
      });
      onComplete();
    } catch (error: unknown) {
      console.error('Save failed:', error);
      setSaveError(error instanceof Error ? error.message : 'Failed to save item.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-10">
      <header>
        <h2 className="text-4xl font-serif italic font-light">Archive Item</h2>
        <p className="text-[10px] uppercase tracking-widest text-white/30 mt-1">Register new asset to digital vault.</p>
      </header>

      {!preview ? (
        <label className="border-2 border-dashed border-white/5 rounded-[40px] aspect-[3/4] flex flex-col items-center justify-center cursor-pointer hover:border-white/20 transition-all bg-white/[0.02] group">
          <div className="bg-[#111] p-5 rounded-full border border-white/5 shadow-2xl mb-6 group-hover:scale-110 transition-transform">
            <Camera size={32} className="text-white/40" />
          </div>
          <span className="text-white/60 text-[10px] uppercase tracking-[0.2em] font-bold">Initialize Asset Upload</span>
          <input type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
        </label>
      ) : (
        <div className="space-y-8">
          <div className="relative rounded-[40px] overflow-hidden aspect-[3/4] bg-[#111] border border-white/10 shadow-2xl">
            <img src={preview} className="w-full h-full object-cover grayscale brightness-75" alt="Preview" />
            {analyzing && (
              <div className="absolute inset-0 bg-[#050505]/60 backdrop-blur-md flex flex-col items-center justify-center text-white">
                <Loader2 className="animate-spin mb-4 text-white/40" size={32} />
                <span className="text-[10px] uppercase tracking-widest font-bold">Pattern Analysis...</span>
              </div>
            )}
          </div>

          {analysisError && !analyzing && (
            <div className="bg-red-500/10 border border-red-500/20 rounded-3xl p-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 text-red-300 text-xs">
                <AlertCircle size={16} className="shrink-0" />
                <span>AI tagging unavailable — you can still name and categorize manually.</span>
              </div>
              <button
                onClick={() => analyzeItem(preview)}
                className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-[9px] uppercase tracking-widest font-bold text-white shrink-0 flex items-center gap-1"
              >
                <RotateCcw size={12} /> Retry
              </button>
            </div>
          )}

          {tags && !analyzing && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
              <div className="space-y-2">
                <label className="text-[9px] uppercase tracking-widest text-white/30 font-bold block ml-4">
                  Piece Name (Searchable on Explore)
                </label>
                <input
                  type="text"
                  value={itemName}
                  onChange={(e) => setItemName(e.target.value)}
                  maxLength={120}
                  placeholder="e.g., Vintage Black Leather Jacket"
                  className="w-full bg-[#111] border border-white/10 rounded-3xl px-5 py-4 text-xs font-medium tracking-wide text-white placeholder:text-white/20 focus:outline-none focus:border-white/30 transition-all"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-[#111] border border-white/5 p-4 rounded-3xl">
                  <span className="text-[9px] uppercase tracking-widest text-white/30 font-bold block mb-2">Architecture</span>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as Category)}
                    className="w-full bg-transparent capitalize text-xs font-medium tracking-wide text-white/90 focus:outline-none cursor-pointer"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat} className="bg-[#111] text-white capitalize">
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="bg-[#111] border border-white/5 p-4 rounded-3xl">
                  <span className="text-[9px] uppercase tracking-widest text-white/30 font-bold block mb-2">Hue</span>
                  <input
                    type="text"
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                    maxLength={64}
                    placeholder="Black"
                    className="w-full bg-transparent capitalize text-xs font-medium tracking-wide text-white/90 focus:outline-none"
                  />
                </div>
              </div>

              <div className="bg-[#111] border border-white/5 p-4 rounded-3xl">
                <span className="text-[9px] uppercase tracking-widest text-white/30 font-bold block mb-2">Label / Brand (Optional)</span>
                <input
                  type="text"
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                  maxLength={120}
                  placeholder="Unlabeled / Minimalist"
                  className="w-full bg-transparent text-xs font-medium tracking-wide text-white/90 placeholder:text-white/20 focus:outline-none"
                />
              </div>

              {tags.styleTags && tags.styleTags.length > 0 && (
                <div className="bg-[#111] border border-white/5 p-5 rounded-3xl">
                  <span className="text-[9px] uppercase tracking-widest text-white/30 font-bold block mb-3">Aesthetic Metadata</span>
                  <div className="flex flex-wrap gap-2">
                    {tags.styleTags.map((tag: string) => (
                      <span key={tag} className="tag-dark">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-3">
                <span className="text-[9px] uppercase tracking-widest text-white/30 font-bold block ml-4">Visibility Setting</span>
                <div className="grid grid-cols-1 gap-2">
                  {VISIBILITY_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setVisibility(opt.value)}
                      className={`flex items-center gap-4 p-3 rounded-2xl border transition-all text-left ${
                        visibility === opt.value
                          ? 'bg-white/10 border-white/20'
                          : 'bg-transparent border-white/5 opacity-40'
                      }`}
                    >
                      <div className={`p-2 rounded-lg ${visibility === opt.value ? 'bg-white text-black' : 'bg-white/5 text-white/30'}`}>
                        <opt.icon size={14} />
                      </div>
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-widest">{opt.label}</p>
                        <p className="text-[8px] text-white/20 uppercase tracking-tight">{opt.desc}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {saveError && (
                <p className="text-red-400 text-[10px] uppercase tracking-widest text-center font-bold">{saveError}</p>
              )}

              <div className="pt-4 flex flex-col gap-4">
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="w-full bg-white text-black py-5 rounded-full font-bold text-[10px] uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-white/90 shadow-2xl disabled:bg-[#222] disabled:text-white/20 transition-all"
                >
                  {saving ? <Loader2 className="animate-spin" size={18} /> : <><Check size={18} /> Confirm Registration</>}
                </button>

                <button
                  onClick={() => {
                    setPreview(null);
                    setTags(null);
                    setItemName('');
                    setBrand('');
                    setAnalysisError(null);
                    setSaveError(null);
                  }}
                  className="text-white/30 text-[9px] uppercase tracking-widest font-bold py-2 hover:text-white transition-colors"
                >
                  Discard & Retake
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
