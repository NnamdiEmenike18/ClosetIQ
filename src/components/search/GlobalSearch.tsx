import React, { useState, useEffect } from 'react';
import { Search as SearchIcon, Users, ShoppingBag, ArrowRight, Sparkles, Loader2 } from 'lucide-react';
import { collection, query, getDocs, limit } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import { CatalogItem, UserProfile } from '../../types';
import { motion } from 'motion/react';

interface GlobalSearchProps {
  onUserSelect: (userId: string) => void;
}

export default function GlobalSearch({ onUserSelect, currentUserId }: GlobalSearchProps & { currentUserId?: string }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [searchMode, setSearchMode] = useState<'catalog' | 'users'>('catalog');
  const [results, setResults] = useState<{ catalog: CatalogItem[]; users: UserProfile[] }>({ catalog: [], users: [] });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (searchTerm.trim().length < 2) {
      setResults({ catalog: [], users: [] });
      return;
    }

    const delayDebounceFn = setTimeout(() => {
      performSearch();
    }, 350);

    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm, searchMode]);

  const performSearch = async () => {
    const term = searchTerm.trim().toLowerCase();
    if (term.length < 2) return;

    setLoading(true);
    const path = searchMode === 'catalog' ? 'catalogItems' : 'users';
    try {
      if (searchMode === 'catalog') {
        const q = query(collection(db, 'catalogItems'), limit(100));
        const snap = await getDocs(q);
        const allItems = snap.docs.map((d) => ({ id: d.id, ...d.data() })) as CatalogItem[];
        const matchedItems = allItems.filter((item) => {
          const displayName = (item.name || `${item.color || ''} ${item.category || ''}`).toLowerCase();
          const brand = (item.brand || '').toLowerCase();
          const category = (item.category || '').toLowerCase();
          const color = (item.color || '').toLowerCase();
          const tags = [...(item.styleTags || []), ...(item.searchTags || [])].map((t) => String(t).toLowerCase());
          return (
            displayName.includes(term) ||
            brand.includes(term) ||
            category.includes(term) ||
            color.includes(term) ||
            tags.some((t) => t.includes(term))
          );
        });
        setResults((prev) => ({ ...prev, catalog: matchedItems.slice(0, 20) }));
      } else {
        const q = query(collection(db, 'users'), limit(50));
        const snap = await getDocs(q);
        const allUsers = snap.docs.map((d) => ({ uid: d.id, ...d.data() })) as UserProfile[];
        const filteredUsers = allUsers.filter(
          (u) =>
            u.uid !== currentUserId &&
            ((u.name || '').toLowerCase().includes(term) || (u.bio || '').toLowerCase().includes(term))
        );
        setResults((prev) => ({ ...prev, users: filteredUsers.slice(0, 20) }));
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <header>
        <h2 className="text-4xl font-serif italic font-light">Explore</h2>
        <p className="text-[10px] uppercase tracking-widest text-white/30 mt-1">Discover items and community.</p>
      </header>

      <div className="space-y-6">
        <div className="relative">
          <div className="absolute left-5 top-1/2 -translate-y-1/2 text-white/20">
            <SearchIcon size={18} />
          </div>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={`Search ${searchMode === 'catalog' ? 'items by name, brand, or tag...' : 'stylists...'}`}
            className="w-full bg-[#111] border border-white/5 rounded-full py-5 pl-14 pr-6 text-xs tracking-widest uppercase font-bold focus:outline-none focus:border-white/20 transition-all shadow-2xl"
          />
          {loading && (
            <div className="absolute right-5 top-1/2 -translate-y-1/2">
              <Loader2 size={16} className="animate-spin text-white/20" />
            </div>
          )}
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setSearchMode('catalog')}
            className={`flex-1 py-3 rounded-2xl text-[10px] font-bold uppercase tracking-widest flex items-center justify-center gap-2 transition-all ${
              searchMode === 'catalog' ? 'bg-white text-black' : 'bg-[#1a1a1a] text-white/30'
            }`}
          >
            <ShoppingBag size={14} /> Catalog
          </button>
          <button
            onClick={() => setSearchMode('users')}
            className={`flex-1 py-3 rounded-2xl text-[10px] font-bold uppercase tracking-widest flex items-center justify-center gap-2 transition-all ${
              searchMode === 'users' ? 'bg-white text-black' : 'bg-[#1a1a1a] text-white/30'
            }`}
          >
            <Users size={14} /> Community
          </button>
        </div>
      </div>

      <div className="space-y-6">
        {searchMode === 'catalog' ? (
          <div className="grid grid-cols-2 gap-4">
            {results.catalog.length === 0 && !loading && searchTerm.trim().length >= 2 ? (
              <div className="col-span-2 py-20 text-center space-y-4">
                <Sparkles className="mx-auto text-white/5" size={48} />
                <p className="text-[10px] uppercase tracking-widest text-white/20">No matching assets found.</p>
              </div>
            ) : (
              results.catalog.map((item) => {
                const displayTitle = item.name || `${item.color ? item.color + ' ' : ''}${item.category}`;
                return (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    onClick={() => {
                      if (item.userId && item.userId !== currentUserId) {
                        onUserSelect(item.userId);
                      }
                    }}
                    className={`card-dark group overflow-hidden ${item.userId && item.userId !== currentUserId ? 'cursor-pointer' : ''}`}
                  >
                    <div className="aspect-square rounded-2xl overflow-hidden mb-4 bg-[#080808] border border-white/5">
                      <img
                        src={item.imageUrl}
                        className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700"
                        alt={displayTitle}
                      />
                    </div>
                    <span className="text-[9px] uppercase tracking-widest text-white/30 block mb-1">
                      {item.brand || item.category}
                    </span>
                    <p className="text-xs font-bold truncate capitalize">{displayTitle}</p>
                  </motion.div>
                );
              })
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {results.users.length === 0 && !loading && searchTerm.trim().length >= 2 ? (
              <div className="py-20 text-center space-y-4">
                <Users className="mx-auto text-white/5" size={48} />
                <p className="text-[10px] uppercase tracking-widest text-white/20">No users identified.</p>
              </div>
            ) : (
              results.users.map((user) => (
                <motion.div
                  key={user.uid}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  onClick={() => onUserSelect(user.uid)}
                  className="flex items-center justify-between p-5 bg-[#111] border border-white/5 rounded-3xl group hover:border-white/20 transition-all cursor-pointer"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full border border-white/10 overflow-hidden bg-[#1a1a1a]">
                      <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user.avatarSeed || user.uid}`} alt={user.name} />
                    </div>
                    <div>
                      <p className="text-sm font-bold tracking-tight">{user.name}</p>
                      <p className="text-[9px] uppercase tracking-widest text-white/30 truncate max-w-[160px]">
                        {user.bio || 'Curator'}
                      </p>
                    </div>
                  </div>
                  <ArrowRight size={16} className="text-white/20 group-hover:text-white group-hover:translate-x-1 transition-all" />
                </motion.div>
              ))
            )}
          </div>
        )}
      </div>

      {!searchTerm && (
        <section className="bg-gradient-to-br from-[#1a1a1a] to-[#0a0a0a] rounded-[40px] p-10 border border-white/10 text-center space-y-6">
          <Sparkles size={48} className="mx-auto text-white/5" />
          <h3 className="text-2xl font-serif italic font-light">Discover Trends</h3>
          <p className="text-[10px] uppercase tracking-widest text-white/20 leading-relaxed">
            Search through our global catalog by item name, brand, or aesthetic tag, or find other curators to follow.
          </p>
        </section>
      )}
    </div>
  );
}
