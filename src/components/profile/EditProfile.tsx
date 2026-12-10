import React, { useState } from 'react';
import { UserProfile } from '../../types';
import { motion } from 'motion/react';
import { X, Check, Camera, Sparkles } from 'lucide-react';

interface EditProfileProps {
  profile: UserProfile;
  onSave: (data: Partial<UserProfile>) => Promise<void>;
  onClose: () => void;
}

const AVATAR_PRESETS = [
  'Midnight', 'Vibe', 'Curator', 'Aesthetic', 'Nova', 'Silk', 'Onyx', 'Pearl'
];

export default function EditProfile({ profile, onSave, onClose }: EditProfileProps) {
  const [name, setName] = useState(profile.name);
  const [bio, setBio] = useState(profile.bio || '');
  const [avatarSeed, setAvatarSeed] = useState(profile.avatarSeed || profile.uid); 
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    setLoading(true);
    try {
      await onSave({ name, bio, avatarSeed });
      onClose();
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-sm">
      <motion.div 
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 100, opacity: 0 }}
        className="w-full max-w-md bg-[#0a0a0a] border border-white/10 rounded-[40px] overflow-hidden shadow-2xl"
      >
        <header className="p-8 flex items-center justify-between border-b border-white/5">
           <button onClick={onClose} className="p-2 text-white/30 hover:text-white transition-colors">
             <X size={20} />
           </button>
           <h3 className="text-sm font-bold uppercase tracking-widest">Edit Persona</h3>
           <button 
             onClick={handleSave} 
             disabled={loading}
             className="px-6 py-2 bg-white text-black rounded-full text-[10px] font-black tracking-widest uppercase disabled:opacity-50"
           >
             {loading ? '...' : <Check size={16} />}
           </button>
        </header>

        <div className="p-8 space-y-8 max-h-[70vh] overflow-y-auto">
          <div className="flex flex-col items-center gap-6">
             <div className="relative group">
                <div className="w-24 h-24 rounded-[32px] overflow-hidden border border-white/10 bg-[#111] p-1">
                  <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${avatarSeed}`} className="w-full h-full rounded-[28px] object-cover" alt="Preview" />
                </div>
                <div className="absolute -bottom-2 -right-2 p-2 bg-white text-black rounded-xl shadow-lg">
                   <Camera size={14} />
                </div>
             </div>
             
             <div className="flex flex-wrap justify-center gap-2">
                {AVATAR_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    onClick={() => setAvatarSeed(preset)}
                    className={`px-3 py-1.5 rounded-full text-[9px] font-bold uppercase tracking-widest border transition-all ${
                      avatarSeed === preset ? 'bg-white text-black border-white' : 'bg-transparent text-white/30 border-white/10 hover:border-white/20'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
             </div>
          </div>

          <div className="space-y-6">
            <div className="space-y-2">
              <label className="text-[9px] font-bold uppercase tracking-widest text-white/30 ml-4">Display Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="YOUR NAME"
                className="w-full bg-[#111] border border-white/5 rounded-2xl py-4 px-6 text-xs font-bold tracking-widest uppercase focus:outline-none focus:border-white/20 transition-all"
              />
            </div>

            <div className="space-y-2">
              <label className="text-[9px] font-bold uppercase tracking-widest text-white/30 ml-4">Digital Bio</label>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="TELL THE WORLD YOUR AESTHETIC..."
                className="w-full bg-[#111] border border-white/5 rounded-2xl py-4 px-6 text-xs font-medium tracking-tight text-white/60 focus:outline-none focus:border-white/20 transition-all h-24 resize-none"
              />
            </div>
          </div>

          <section className="bg-gradient-to-br from-white/5 to-transparent p-6 rounded-3xl border border-white/5 text-center">
             <Sparkles size={24} className="mx-auto text-white/10 mb-3" />
             <p className="text-[9px] uppercase tracking-widest text-white/20 leading-relaxed">
               Your digital ID is public. Curate carefully to attract like-minded stylists.
             </p>
          </section>
        </div>
      </motion.div>
    </div>
  );
}
