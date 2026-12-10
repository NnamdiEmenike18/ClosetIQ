import React, { useState, useEffect } from 'react';
import { collection, query, getDocs, doc, getDoc, where } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { UserProfile, ClothingItem } from '../../types';
import { useSocial } from '../../hooks/useSocial';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, UserPlus, UserCheck, Heart, Bookmark, BookmarkCheck, Grid, Sparkles } from 'lucide-react';

interface PublicProfileProps {
  userId: string;
  currentUserId: string;
  onBack: () => void;
}

export default function PublicProfile({ userId, currentUserId, onBack }: PublicProfileProps) {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [items, setItems] = useState<ClothingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const { followingList, savedWardrobes, followUser, unfollowUser, saveWardrobe, unsaveWardrobe } = useSocial(currentUserId);

  const isFollowing = followingList.includes(userId);
  const isSaved = savedWardrobes.includes(userId);

  useEffect(() => {
    const fetchProfileData = async () => {
      setLoading(true);
      try {
        const userDoc = doc(db, 'users', userId);
        const userSnap = await getDoc(userDoc);
        if (userSnap.exists()) {
          setProfile({ uid: userSnap.id, ...userSnap.data() } as UserProfile);
        }

        const q = query(
          collection(db, 'users', userId, 'clothingItems'),
          where('visibility', 'in', ['public', 'private'])
        );
        const itemsSnap = await getDocs(q);
        setItems(itemsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })) as ClothingItem[]);
      } catch (error) {
        console.error("Error fetching public profile:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProfileData();
  }, [userId]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <Sparkles className="animate-pulse text-white/10" size={48} />
        <p className="text-[10px] uppercase tracking-[0.3em] font-bold text-white/20">Accessing Vault...</p>
      </div>
    );
  }

  if (!profile) return null;

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-10 pb-20"
    >
      <header className="flex items-center justify-between">
        <button onClick={onBack} className="p-3 bg-[#111] border border-white/5 rounded-2xl hover:border-white/20 transition-all">
          <ArrowLeft size={18} />
        </button>
        {userId !== currentUserId && (
          <div className="flex gap-2">
             <button 
               onClick={() => isSaved ? unsaveWardrobe(userId) : saveWardrobe(userId)}
               className={`p-3 rounded-2xl transition-all border ${isSaved ? 'bg-white text-black border-white' : 'bg-[#111] text-white border-white/5 hover:border-white/20'}`}
             >
               {isSaved ? <BookmarkCheck size={18} /> : <Bookmark size={18} />}
             </button>
             <button 
               onClick={() => isFollowing ? unfollowUser(userId) : followUser(userId)}
               className={`px-6 rounded-2xl flex items-center gap-2 text-[10px] uppercase tracking-widest font-bold transition-all ${isFollowing ? 'bg-[#111] text-white border border-white/10' : 'bg-white text-black'}`}
             >
               {isFollowing ? (
                 <><UserCheck size={16} /> Following</>
               ) : (
                 <><UserPlus size={16} /> Follow</>
               )}
             </button>
          </div>
        )}
      </header>

      <section className="text-center space-y-6">
        <div className="relative inline-block">
          <div className="w-32 h-32 rounded-[45px] border border-white/10 p-1 bg-gradient-to-br from-white/10 to-transparent">
            <div className="w-full h-full rounded-[40px] overflow-hidden bg-black">
               <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${profile.avatarSeed || userId}`} alt={profile.name} className="w-full h-full object-cover" />
            </div>
          </div>
        </div>

        <div className="space-y-1">
          <h2 className="text-4xl font-serif italic text-white tracking-tight">{profile.name}</h2>
          <p className="text-[10px] uppercase tracking-[0.2em] font-bold text-white/30">{profile.bio || 'Curating silence and style.'}</p>
        </div>

        <div className="flex items-center justify-center gap-8 py-4">
          <div className="text-center">
            <p className="text-xl font-bold tracking-tighter">{profile.followersCount || 0}</p>
            <p className="text-[9px] uppercase tracking-widest text-white/30 font-bold">Followers</p>
          </div>
          <div className="w-[1px] h-8 bg-white/5" />
          <div className="text-center">
            <p className="text-xl font-bold tracking-tighter">{profile.followingCount || 0}</p>
            <p className="text-[9px] uppercase tracking-widest text-white/30 font-bold">Following</p>
          </div>
          <div className="w-[1px] h-8 bg-white/5" />
          <div className="text-center">
            <p className="text-xl font-bold tracking-tighter">{items.length}</p>
            <p className="text-[9px] uppercase tracking-widest text-white/30 font-bold">Pieces</p>
          </div>
        </div>
      </section>

      <section className="space-y-6">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-white/5 rounded-xl">
             <Grid size={16} className="text-white/40" />
          </div>
          <h3 className="text-lg font-serif italic">The Archive</h3>
        </div>

        <div className="grid grid-cols-2 gap-4">
          {items.map((item) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="card-dark group"
            >
              <div className="aspect-[4/5] rounded-3xl overflow-hidden mb-3 bg-[#0a0a0a] border border-white/5">
                <img src={item.imageUrl} className="w-full h-full object-cover grayscale opacity-80 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-700" alt={item.category} />
              </div>
              <span className="text-[9px] uppercase tracking-widest text-white/20 block mb-1">{item.brand || item.category}</span>
              <p className="text-[10px] font-bold uppercase tracking-widest truncate">{item.name || item.category}</p>
            </motion.div>
          ))}
        </div>
      </section>
    </motion.div>
  );
}
