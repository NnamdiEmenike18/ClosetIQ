import React, { useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { auth } from '../../lib/firebase';
import { Mail, Lock, User, Sparkles, Loader2, Chrome, ArrowRight, Eye, EyeOff } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const { loginWithGoogle, signInWithEmailAndPassword, createUserWithEmailAndPassword, updateProfile } = useAuth();

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        const userCred = await createUserWithEmailAndPassword(auth, email, password);
        if (userCred.user) {
          await updateProfile(userCred.user, { displayName: name });
        }
      }
    } catch (err: any) {
      setError(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center p-6 sm:p-12 overflow-hidden relative">
      {/* Background elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10 opacity-20">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-white/5 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-white/5 rounded-full blur-[120px]" />
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md space-y-12"
      >
        <header className="text-center space-y-4">
          <motion.div
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            className="inline-flex items-center justify-center w-20 h-20 rounded-[30px] bg-white text-black mb-4 shadow-[0_0_50px_rgba(255,255,255,0.2)]"
          >
            <Sparkles size={36} />
          </motion.div>
          <h1 className="text-5xl font-serif italic tracking-tight">Closet Curator</h1>
          <p className="text-[10px] uppercase tracking-[0.3em] font-bold text-white/30">Digital Wardrobe & Social Closet</p>
        </header>

        <form onSubmit={handleAuth} className="space-y-6">
          <AnimatePresence mode="wait">
            {!isLogin && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="space-y-2"
              >
                <div className="relative">
                  <User className="absolute left-5 top-1/2 -translate-y-1/2 text-white/20" size={18} />
                  <input
                    type="text"
                    placeholder="FULL NAME"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required={!isLogin}
                    className="w-full bg-[#111] border border-white/5 rounded-[22px] py-5 pl-14 pr-6 text-[10px] tracking-widest uppercase font-bold focus:outline-none focus:border-white/20 transition-all"
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="space-y-4">
            <div className="relative">
              <Mail className="absolute left-5 top-1/2 -translate-y-1/2 text-white/20" size={18} />
              <input
                type="email"
                placeholder="EMAIL ADDRESS"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full bg-[#111] border border-white/5 rounded-[22px] py-5 pl-14 pr-6 text-[10px] tracking-widest uppercase font-bold focus:outline-none focus:border-white/20 transition-all"
              />
            </div>
            <div className="relative">
              <Lock className="absolute left-5 top-1/2 -translate-y-1/2 text-white/20" size={18} />
              <input
                type={showPassword ? "text" : "password"}
                placeholder="PASSWORD"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full bg-[#111] border border-white/5 rounded-[22px] py-5 pl-14 pr-12 text-[10px] tracking-widest uppercase font-bold focus:outline-none focus:border-white/20 transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-5 top-1/2 -translate-y-1/2 text-white/20 hover:text-white transition-colors"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {error && (
            <motion.p 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }}
              className="text-[10px] text-red-500 uppercase tracking-widest text-center"
            >
              {error}
            </motion.p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-white text-black py-6 rounded-[28px] text-[10px] uppercase font-black tracking-[0.2em] relative overflow-hidden group shadow-[0_20px_40px_rgba(255,255,255,0.1)] active:scale-[0.98] transition-all"
          >
            {loading ? (
              <Loader2 className="animate-spin mx-auto" size={18} />
            ) : (
              <span className="flex items-center justify-center gap-3">
                {isLogin ? 'SIGN IN' : 'CREATE ACCOUNT'}
                <ArrowRight size={16} />
              </span>
            )}
          </button>
        </form>

        <div className="space-y-8">
          <div className="flex items-center gap-4 text-white/10">
            <div className="flex-1 h-[1px] bg-white/5" />
            <span className="text-[9px] uppercase tracking-widest font-bold">OR CURATE WITH</span>
            <div className="flex-1 h-[1px] bg-white/5" />
          </div>

          <button
            onClick={() => loginWithGoogle()}
            className="w-full bg-transparent border border-white/5 py-5 rounded-[22px] flex items-center justify-center gap-4 text-[10px] uppercase tracking-widest font-bold hover:bg-white/5 transition-all"
          >
            <Chrome size={18} className="text-white/40" />
            Sign in with Google
          </button>

          <p className="text-center text-[10px] uppercase tracking-widest font-bold text-white/30">
            {isLogin ? "DON'T HAVE AN ACCOUNT?" : "ALREADY A CURATOR?"}
            <button
              onClick={() => setIsLogin(!isLogin)}
              className="ml-3 text-white hover:underline underline-offset-4"
            >
              {isLogin ? 'JOIN NOW' : 'SIGN IN'}
            </button>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
