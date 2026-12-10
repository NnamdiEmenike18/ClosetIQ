import React, { useState } from 'react';
import { Home, Shirt, PlusCircle, Sparkles, User } from 'lucide-react';
import { motion } from 'motion/react';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export default function Layout({ children, activeTab, setActiveTab }: LayoutProps) {
  const tabs = [
    { id: 'home', icon: Home, label: 'Home' },
    { id: 'closet', icon: Shirt, label: 'Closet' },
    { id: 'add', icon: PlusCircle, label: 'Add' },
    { id: 'explore', icon: Sparkles, label: 'Explore' },
    { id: 'profile', icon: User, label: 'Profile' },
  ];

  return (
    <div className="mobile-container pb-24">
      <main className="flex-1 overflow-y-auto px-6 py-8">
        {children}
      </main>
      
      <nav className="bottom-nav" aria-label="Main navigation">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          
          return (
            <button
              key={tab.id}
              aria-current={isActive ? "page" : undefined}
              onClick={() => setActiveTab(tab.id)}
              className={`flex flex-col items-center justify-center transition-all duration-300 ${
                isActive ? 'text-white' : 'text-white/30 hover:text-white/60'
              }`}
            >
              <div className="relative p-1">
                <Icon size={22} strokeWidth={isActive ? 2.5 : 1.5} />
                {isActive && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute -bottom-2 left-0 right-0 h-0.5 bg-white rounded-full shadow-[0_0_8px_rgba(255,255,255,0.5)]"
                  />
                )}
              </div>
              <span className="text-[9px] mt-2 font-bold tracking-widest uppercase">{tab.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
