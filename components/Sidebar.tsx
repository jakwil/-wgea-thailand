
import React, { useState, useRef } from 'react';
import { Language } from '../types';
import { translations } from '../translations';

interface SidebarProps {
  activeTab: 'home' | 'focus-areas' | 'documents' | 'calendar' | 'data' | 'ai-audit';
  setActiveTab: (tab: 'home' | 'focus-areas' | 'documents' | 'calendar' | 'data' | 'ai-audit') => void;
  lang: Language;
  isAdmin: boolean;
  onAdminToggle: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, lang, isAdmin, onAdminToggle }) => {
  const t = translations[lang];
  const [holdProgress, setHoldProgress] = useState(0);
  const intervalRef = useRef<number | null>(null);

  // Function to enter admin mode (Hold for 2s)
  const startHold = () => {
    if (intervalRef.current || isAdmin) return; // Don't start hold if already admin

    const startTime = Date.now();
    const duration = 2000; // 2 seconds

    intervalRef.current = window.setInterval(() => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min((elapsed / duration) * 100, 100);
      setHoldProgress(progress);
      
      if (progress >= 100) {
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
          intervalRef.current = null;
        }
        setHoldProgress(0);
        onAdminToggle();
      }
    }, 40);
  };

  const clearHold = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setHoldProgress(0);
  };

  // Exit admin mode with a single click
  const handleAdminClick = () => {
    if (isAdmin) {
      onAdminToggle();
    }
  };

  const allItems = [
    { id: 'home', icon: 'fa-house', label: t.navHome },
    { id: 'focus-areas', icon: 'fa-layer-group', label: t.navFocusAreas },
    { id: 'documents', icon: 'fa-file-lines', label: t.navDocs },
    { id: 'calendar', icon: 'fa-calendar-days', label: t.navCalendar },
    { id: 'data', icon: 'fa-database', label: t.navData, adminOnly: true },
  ];

  const menuItems = allItems.filter(item => !item.adminOnly || isAdmin);

  return (
      <nav 
        className="w-full relative shadow-xl z-40 shrink-0 transition-all duration-500"
        style={{
          background: `linear-gradient(to right, #0f172a, #1e293b, #0f172a)`, 
          borderBottom: '1px solid rgba(251, 191, 36, 0.3)'
        }}
      >
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10 pointer-events-none"></div>

        <div className="px-4 md:px-8 py-1 flex items-center relative min-h-[50px]">
            {/* Navigation Icons centered on mobile */}
            <div className="w-full flex items-center justify-center gap-2 overflow-x-auto no-scrollbar px-10 md:px-0">
                {menuItems.map((item) => (
                    <button
                        key={item.id}
                        onClick={() => setActiveTab(item.id as any)}
                        title={item.label}
                        className={`flex items-center gap-2 px-3 py-1 rounded-lg transition-all duration-300 whitespace-nowrap group shrink-0 ${
                            activeTab === item.id 
                            ? 'bg-amber-500 text-white shadow-[0_0_15px_rgba(245,158,11,0.4)] transform scale-105' 
                            : 'text-slate-400 hover:bg-white/10 hover:text-white'
                        }`}
                    >
                        <i className={`fa-solid ${item.icon} text-xs ${activeTab === item.id ? 'animate-bounce' : ''}`}></i>
                        <span className={`text-[10px] font-bold uppercase tracking-wide hidden md:block`}>
                            {item.label}
                        </span>
                    </button>
                ))}
            </div>

            {/* Admin Biometric Button */}
            <div className="absolute right-4 md:right-8 top-1/2 -translate-y-1/2 pl-4 border-l border-white/10 bg-[#0f172a]/80 backdrop-blur-sm z-10">
                <button
                    onClick={handleAdminClick}
                    onMouseDown={startHold}
                    onMouseUp={clearHold}
                    onMouseLeave={clearHold}
                    onTouchStart={(e) => { if (!isAdmin) { e.preventDefault(); startHold(); } }}
                    onTouchEnd={clearHold}
                    title={isAdmin ? "Click to Exit Admin Mode" : "Hold for 2s for Admin Access"}
                    className={`w-8 h-8 rounded-full flex items-center justify-center transition-all duration-500 border relative group overflow-hidden ${
                        isAdmin 
                        ? 'bg-amber-500 text-white border-amber-300 shadow-[0_0_10px_rgba(251,191,36,0.8)]' 
                        : 'bg-white/5 text-slate-500 border-white/5 hover:text-amber-400 hover:border-amber-500/30'
                    }`}
                >
                    {holdProgress > 0 && (
                        <svg className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none z-20">
                            <circle
                                cx="16"
                                cy="16"
                                r="14"
                                fill="none"
                                stroke={isAdmin ? "white" : "#fbbf24"}
                                strokeWidth="3"
                                strokeDasharray="88"
                                strokeDashoffset={88 - (88 * holdProgress) / 100}
                                strokeLinecap="round"
                                className="transition-all duration-75"
                            />
                        </svg>
                    )}
                    
                    <i className={`fa-solid fa-fingerprint text-xs relative z-10 ${isAdmin ? 'animate-pulse' : ''}`}></i>
                </button>
            </div>
        </div>
      </nav>
  );
};

export default Sidebar;
