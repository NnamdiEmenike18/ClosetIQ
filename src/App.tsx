import { useState } from 'react';
import { useAuth } from './hooks/useAuth';
import { useWardrobe } from './hooks/useWardrobe';
import Layout from './components/common/Layout';
import AddItem from './components/closet/AddItem';
import OutfitGenerator from './components/outfits/OutfitGenerator';
import GlobalSearch from './components/search/GlobalSearch';
import AuthPage from './components/auth/AuthPage';
import PublicProfile from './components/social/PublicProfile';
import EditProfile from './components/profile/EditProfile';
import { Sparkles, Shirt, Calendar, Cloud, LogOut, Trash2, Users, Bookmark } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const { user, profile, loading: authLoading, logout, updateProfileData } = useAuth();
  const [activeTab, setActiveTab] = useState('home');
  const [exploreMode, setExploreMode] = useState<'search' | 'ai'>('search');
  const [selectedPublicUserId, setSelectedPublicUserId] = useState<string | null>(null);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const { items, loading: wardrobeLoading, addItem, deleteItem } = useWardrobe(user?.uid);

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black">
        <Sparkles className="animate-pulse text-white/20" size={48} />
      </div>
    );
  }

  if (!user) {
    return <AuthPage />;
  }

  return (
    <Layout activeTab={activeTab} setActiveTab={setActiveTab}>
      <AnimatePresence mode="wait">
        {activeTab === 'home' && (
          <motion.div
            key="home"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-10"
          >
            <header className="flex justify-between items-start">
              <div>
                <span className="text-[10px] uppercase tracking-[0.3em] font-medium text-white/30">{new Intl.DateTimeFormat(undefined, { dateStyle: 'long' }).format(new Date())}</span>
                <h2 className="text-4xl font-serif italic font-light mt-1">Hello, {profile?.name?.split(' ')[0] || 'there'}</h2>
              </div>
              <div className="bg-white/5 border border-white/10 p-2.5 rounded-full">
                <Cloud size={18} className="text-white/60" />
              </div>
            </header>

            <section className="bg-gradient-to-br from-[#1a1a1a] to-[#0a0a0a] rounded-[40px] p-8 border border-white/10 shadow-2xl relative overflow-hidden">
              <div className="relative z-10">
                <span className="text-[9px] uppercase tracking-[0.2em] font-bold text-white/40">Your personal stylist</span>
                <h3 className="text-3xl font-serif italic font-light mt-2 mb-6">Make your wardrobe work for you.</h3>
                <div className="flex -space-x-4 mb-8">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="w-14 h-14 rounded-full border-2 border-black bg-[#111] flex items-center justify-center overflow-hidden shadow-lg">
                       <Shirt size={22} className="text-white/20" />
                    </div>
                  ))}
                </div>
                <button 
                  onClick={() => { setExploreMode('ai'); setActiveTab('explore'); }}
                  className="bg-white text-black text-[10px] font-bold uppercase tracking-widest px-6 py-3 rounded-full shadow-lg"
                >
                  Build an outfit
                </button>
              </div>
              <div className="absolute -right-12 -bottom-12 opacity-[0.03] pointer-events-none">
                <Sparkles size={240} />
              </div>
            </section>

            <section className="grid grid-cols-2 gap-5">
               <div className="bg-[#111] border border-white/5 p-5 rounded-[32px] flex flex-col justify-between h-44 group cursor-pointer hover:border-white/20 transition-all">
                  <div className="bg-white/5 w-10 h-10 rounded-xl flex items-center justify-center border border-white/5">
                    <Users size={20} className="text-white/60" />
                  </div>
                  <div>
                    <span className="text-xs font-bold tracking-widest uppercase block mb-1">Community</span>
                    <span className="text-[10px] text-white/30 uppercase tracking-tighter">{profile?.followersCount || 0} Followers</span>
                  </div>
               </div>
               <div className="bg-[#111] border border-white/5 p-5 rounded-[32px] flex flex-col justify-between h-44 group cursor-pointer hover:border-white/20 transition-all">
                  <div className="bg-white/5 w-10 h-10 rounded-xl flex items-center justify-center border border-white/5">
                    <Bookmark size={20} className="text-white/60" />
                  </div>
                  <div>
                    <span className="text-xs font-bold tracking-widest uppercase block mb-1">Saved</span>
                    <span className="text-[10px] text-white/30 uppercase tracking-tighter">{profile?.saveCount || 0} Wardrobes</span>
                  </div>
               </div>
            </section>

            <section>
              <div className="flex justify-between items-end mb-6">
                 <div>
                   <h4 className="font-serif text-2xl italic font-light">Wardrobe</h4>
                   <p className="text-[10px] uppercase tracking-widest text-white/30">Managed Assets</p>
                 </div>
                 <button 
                  onClick={() => setActiveTab('closet')}
                  className="text-[10px] font-bold tracking-widest text-white/40 uppercase underline underline-offset-8"
                 >
                    View Gallery
                 </button>
              </div>
              <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
                {items.length === 0 ? (
                  <div className="w-full py-16 flex flex-col items-center justify-center border border-dashed border-white/10 rounded-[32px] bg-white/[0.02]">
                    <Shirt size={32} className="text-white/10 mb-4" />
                    <span className="text-[10px] uppercase tracking-widest text-white/20">Empty Archive</span>
                  </div>
                ) : (
                  items.slice(0, 5).map((item) => (
                    <div key={item.id} className="min-w-[140px] aspect-[3/4] bg-[#111] rounded-[24px] overflow-hidden shadow-2xl border border-white/5">
                      <img src={item.imageUrl} className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-500" alt="Item" />
                    </div>
                  ))
                )}
              </div>
            </section>
          </motion.div>
        )}

        {activeTab === 'closet' && (
          <motion.div
            key="closet"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-8"
          >
            <header className="flex justify-between items-end">
              <div>
                <h2 className="text-4xl font-serif italic font-light">Archive</h2>
                <p className="text-[10px] uppercase tracking-widest text-white/30 mt-1">{items.length} Registered items</p>
              </div>
              <div className="flex gap-2">
                <div className="h-10 w-10 flex items-center justify-center rounded-full border border-white/10 text-white/40">
                  <Shirt size={16} />
                </div>
              </div>
            </header>

            {wardrobeLoading ? <p role="status">Loading your wardrobe…</p> : items.length === 0 ? <button className="card-dark w-full text-left" onClick={() => setActiveTab('add')}>Your wardrobe is empty. Add your first item →</button> : null}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {items.map((item) => (
                <div key={item.id} className="group relative rounded-[24px] overflow-hidden aspect-[3/4] bg-[#111] border border-white/5 shadow-xl">
                  <img src={item.imageUrl} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" alt={item.category} />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-100 transition-all duration-300 p-5 flex flex-col justify-end">
                    <span className="text-[9px] text-white/40 font-bold uppercase tracking-[0.2em] mb-1">{item.category}</span>
                    <div className="flex justify-between items-center gap-2">
                      <span className="text-xs text-white font-medium capitalize tracking-wider truncate">{item.name || item.color}</span>
                      <button 
                        aria-label={`Delete ${item.name || item.category}`}
                        onClick={async () => { if (window.confirm("Remove this item from your wardrobe?")) { try { await deleteItem(item.id); } catch { window.alert("Unable to delete this item. Please try again."); } } }}
                        className="bg-white/10 backdrop-blur-xl p-2 rounded-xl text-white/60 hover:text-white hover:bg-red-500 transition-all shadow-lg shrink-0"
                      >
                         <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {activeTab === 'add' && (
          <motion.div
            key="add"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
          >
            <AddItem 
              onAdd={addItem} 
              onComplete={() => setActiveTab('closet')} 
            />
          </motion.div>
        )}

        {activeTab === 'explore' && (
           <motion.div
            key="explore"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="space-y-6"
           >
             <AnimatePresence mode="wait">
               {selectedPublicUserId ? (
                 <motion.div key="public-profile">
                   <PublicProfile 
                     userId={selectedPublicUserId} 
                     currentUserId={user!.uid}
                     onBack={() => setSelectedPublicUserId(null)} 
                   />
                 </motion.div>
               ) : (
                 <motion.div key="explore-main" className="space-y-6">
                    <div className="flex bg-[#111] p-1 rounded-2xl border border-white/5">
                        <button 
                          onClick={() => setExploreMode('search')}
                          className={`flex-1 py-3 rounded-xl text-[9px] uppercase tracking-widest font-bold transition-all ${exploreMode === 'search' ? 'bg-white text-black' : 'text-white/30'}`}
                        >
                          Discovery
                        </button>
                        <button 
                          onClick={() => setExploreMode('ai')}
                          className={`flex-1 py-3 rounded-xl text-[9px] uppercase tracking-widest font-bold transition-all ${exploreMode === 'ai' ? 'bg-white text-black' : 'text-white/30'}`}
                        >
                          AI Styling
                        </button>
                    </div>

                    {exploreMode === 'search' ? (
                      <GlobalSearch onUserSelect={setSelectedPublicUserId} currentUserId={user.uid} />
                    ) : (
                      <OutfitGenerator items={items} />
                    )}
                 </motion.div>
               )}
             </AnimatePresence>
           </motion.div>
        )}

        {activeTab === 'profile' && (
          <motion.div
            key="profile"
            className="space-y-12"
          >
            <header className="flex flex-col items-center">
              <div className="w-32 h-32 bg-[#111] rounded-[45px] border border-white/10 shadow-2xl overflow-hidden mb-6 p-1 bg-gradient-to-br from-white/10 to-transparent">
                <div className="w-full h-full rounded-[40px] overflow-hidden bg-black">
                  <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${profile?.avatarSeed || user.uid}`} className="w-full h-full rounded-full object-cover grayscale" alt="Avatar" />
                </div>
              </div>
              <h2 className="text-3xl font-serif italic font-light tracking-wide">{profile?.name}</h2>
              <p className="text-white/30 text-[10px] uppercase tracking-widest mt-2">{user.email}</p>
              
              <div className="flex gap-8 mt-8">
                <div className="text-center">
                  <p className="text-lg font-bold">{profile?.followersCount || 0}</p>
                  <p className="text-[9px] uppercase tracking-widest text-white/20">Followers</p>
                </div>
                <div className="text-center">
                  <p className="text-lg font-bold">{profile?.followingCount || 0}</p>
                  <p className="text-[9px] uppercase tracking-widest text-white/20">Following</p>
                </div>
                <div className="text-center">
                  <p className="text-lg font-bold">{profile?.saveCount || 0}</p>
                  <p className="text-[9px] uppercase tracking-widest text-white/20">Saves</p>
                </div>
              </div>

              <button 
                onClick={() => setIsEditingProfile(true)}
                className="mt-10 px-8 py-3 bg-white/5 border border-white/10 rounded-full text-[9px] font-bold uppercase tracking-[0.3em] text-white/60 hover:text-white hover:border-white/30 transition-all"
              >
                Edit Digital Persona
              </button>
            </header>

            <AnimatePresence>
              {isEditingProfile && profile && (
                <EditProfile 
                  profile={profile} 
                  onSave={updateProfileData} 
                  onClose={() => setIsEditingProfile(false)} 
                />
              )}
            </AnimatePresence>

            <div className="grid grid-cols-1 gap-3">
              {[
                { label: 'Style Portfolio', count: 'High' },
                { label: 'Account Privacy', count: 'Public' },
                { label: 'Style Preferences', count: null },
              ].map((item, idx) => (
                <button key={idx} className="flex items-center justify-between px-8 py-5 bg-[#111] border border-white/5 rounded-[24px] group hover:border-white/20 transition-all">
                   <span className="text-xs font-bold uppercase tracking-widest text-white/60 group-hover:text-white transition-colors">{item.label}</span>
                   {item.count && <span className="text-[10px] text-white/20 font-medium">{item.count}</span>}
                </button>
              ))}
              
              <button 
                onClick={logout}
                className="flex items-center justify-center px-8 py-5 bg-white/5 border border-white/5 rounded-[24px] text-red-400 font-bold text-[10px] uppercase tracking-widest mt-10 hover:bg-red-500/10 transition-all"
              >
                 Terminate Session
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Layout>
  );
}
