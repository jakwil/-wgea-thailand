
import React, { useState, useRef, useEffect } from 'react';
import { Language } from '../types';
import { translations } from '../translations';

interface HeaderProps {
  lang: Language;
  setLang: (lang: Language) => void;
  title: string;
  subtitle: string;
  isAdmin: boolean;
  connectionStatus?: 'online' | 'offline' | 'connecting';
  onSync?: () => void;
  isSyncing?: boolean;
}

const Header: React.FC<HeaderProps> = ({ 
  lang, setLang, title, subtitle, isAdmin, 
  connectionStatus = 'offline', onSync, isSyncing 
}) => {
  const t = translations[lang];
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleRefresh = () => {
    window.location.reload();
  };

  return (
    <header 
      className="relative px-4 md:px-12 py-1 flex items-center justify-between shadow-2xl sticky top-0 z-50 overflow-visible border-b border-amber-500/30 transition-all duration-300 h-[68px]"
      style={{
        backgroundImage: `linear-gradient(to bottom, rgba(6, 78, 59, 0.96), rgba(2, 44, 34, 0.98)), url('https://images.unsplash.com/photo-1590422504958-39a7940e41f0?q=80&w=2000')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundBlendMode: 'multiply'
      }}
    >
      
      {/* Decorative Elements */}
      <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-amber-300 via-yellow-400 to-amber-300 z-20 opacity-80"></div>
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/gold-scale.png')] opacity-5 pointer-events-none z-0"></div>

      {/* Main Centered Branding Group */}
      <div className="flex items-center gap-6 md:gap-14 h-full relative z-10 md:absolute md:left-1/2 md:top-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:justify-center w-auto transition-all">
         
         {/* First Logo: INTOSAI WGEA */}
         <div 
           onClick={handleRefresh}
           className="h-[52px] w-[52px] md:h-[56px] md:w-[56px] flex items-center justify-center p-3 rounded-xl bg-white/10 backdrop-blur-sm border border-white/20 shadow-inner group shrink-0 transition-all hover:scale-110 hover:bg-white/20 cursor-pointer active:scale-95"
           title={lang === 'TH' ? 'รีเฟรชหน้าเว็บ' : 'Refresh Page'}
         >
            <img 
               src="https://img5.pic.in.th/file/secure-sv1/Logo-Intosai-WGEA---Edited.png" 
               alt="INTOSAI WGEA Logo" 
               className="w-full h-full object-contain filter contrast-110 brightness-110 drop-shadow-sm"
            />
         </div>
         
         {/* Core Text Block: INTOSAI WGEA Only */}
         <div className="flex flex-col items-center justify-center select-none">
            <h1 className="font-sans font-black text-transparent bg-clip-text bg-gradient-to-b from-white via-emerald-50 to-amber-200 text-[12px] md:text-lg lg:text-xl leading-none tracking-[0.2em] uppercase opacity-90 drop-shadow-sm text-center">
                INTOSAI <span className="text-amber-400/90">WGEA</span>
            </h1>
            <div className="w-12 h-[1px] bg-gradient-to-r from-transparent via-amber-400/50 to-transparent mt-1.5 opacity-60"></div>
         </div>

         {/* Second Logo: SAO Thailand */}
         <div 
           onClick={handleRefresh}
           className="h-[52px] w-[52px] md:h-[56px] md:w-[56px] flex items-center justify-center p-3 rounded-xl bg-white/10 backdrop-blur-sm border border-white/20 shadow-inner group shrink-0 transition-all hover:scale-110 hover:bg-white/20 cursor-pointer active:scale-95"
           title={lang === 'TH' ? 'รีเฟรชหน้าเว็บ' : 'Refresh Page'}
         >
            <img 
               src="https://img2.pic.in.th/306921ae-3951-4512-9555-581801c9c8fb.png" 
               alt="State Audit Office Logo" 
               className="w-full h-full object-contain filter contrast-110 brightness-110 drop-shadow-sm"
            />
         </div>
      </div>

      {/* Right Side Controls */}
      <div className="flex items-center gap-3 relative z-30 ml-auto">
        
        {/* Publish Button (Admin Only) */}
        {isAdmin && onSync && (
            <button
              onClick={onSync}
              disabled={isSyncing}
              className={`hidden md:flex px-5 py-2.5 rounded-xl font-black text-[9px] uppercase tracking-widest items-center gap-2 transition-all shadow-xl border ${
                 isSyncing 
                   ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-wait' 
                   : 'bg-gradient-to-br from-amber-400 to-amber-600 text-white border-amber-300/50 hover:brightness-110 active:scale-95'
              }`}
            >
               {isSyncing ? (
                 <i className="fa-solid fa-circle-notch animate-spin"></i>
               ) : (
                 <i className="fa-solid fa-cloud-arrow-up"></i>
               )}
               <span>{lang === 'TH' ? 'บันทึกข้อมูล' : 'Publish'}</span>
            </button>
        )}

        {/* Language Switcher */}
        <div className="flex items-center gap-1.5 bg-black/30 backdrop-blur-lg p-1 rounded-xl border border-white/10 shadow-lg" ref={menuRef}>
            <button 
                onClick={() => setLang('TH')}
                className={`w-9 h-7 flex items-center justify-center rounded-lg text-[10px] font-black transition-all duration-300 border ${
                    lang === 'TH' 
                    ? 'bg-amber-500 text-white border-amber-400 shadow-lg scale-105' 
                    : 'bg-transparent text-slate-400 border-transparent hover:text-white hover:bg-white/5'
                }`}
            >
                TH
            </button>
            <button 
                onClick={() => setLang('EN')}
                className={`w-9 h-7 flex items-center justify-center rounded-lg text-[10px] font-black transition-all duration-300 border ${
                    lang === 'EN' 
                    ? 'bg-amber-500 text-white border-amber-400 shadow-lg scale-105' 
                    : 'bg-transparent text-slate-400 border-transparent hover:text-white hover:bg-white/5'
                }`}
            >
                EN
            </button>

            {/* Mobile Admin Menu */}
            {isAdmin && (
                <div className="relative md:hidden ml-1 border-l border-white/20 pl-1">
                    <button 
                        onClick={() => setIsMenuOpen(!isMenuOpen)}
                        className={`w-6 h-6 flex items-center justify-center rounded-lg transition-colors ${isMenuOpen ? 'text-amber-400 bg-white/10' : 'text-emerald-100'}`}
                    >
                        <i className="fa-solid fa-ellipsis-vertical text-[10px]"></i>
                    </button>
                    {isMenuOpen && (
                        <div className="absolute top-full right-0 mt-3 w-40 bg-slate-900 rounded-xl shadow-2xl border border-amber-500/30 overflow-hidden animate-in slide-in-from-top-2 fade-in duration-200 z-50">
                            {onSync && (
                                <button 
                                    onClick={() => { onSync(); setIsMenuOpen(false); }}
                                    disabled={isSyncing}
                                    className="w-full p-3 text-left flex items-center gap-2 text-amber-400 font-black text-[9px] hover:bg-white/5 transition-colors uppercase tracking-widest"
                                >
                                    {isSyncing ? <i className="fa-solid fa-circle-notch animate-spin"></i> : <i className="fa-solid fa-cloud-arrow-up"></i>}
                                    {lang === 'TH' ? 'บันทึกข้อมูล' : 'Publish'}
                                </button>
                            )}
                        </div>
                    )}
                </div>
            )}
        </div>
      </div>
    </header>
  );
};

export default Header;
