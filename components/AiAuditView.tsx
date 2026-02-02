
import React from 'react';
import { Language, AiMode } from '../types';
import { translations } from '../translations';

interface AiAuditViewProps {
  lang: Language;
  onOpenChat: (mode: AiMode) => void;
  onOpenSurvey: () => void;
}

const AiAuditView: React.FC<AiAuditViewProps> = ({ lang, onOpenChat, onOpenSurvey }) => {
  const t = translations[lang];

  return (
    <div className="h-full flex flex-col justify-start animate-in fade-in duration-500 relative">
      <section className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-[2.5rem] p-6 md:p-10 border border-cyan-500/20 shadow-2xl relative overflow-hidden flex flex-col h-full md:h-auto">
        {/* Animated Background */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(6,182,212,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(6,182,212,0.05)_1px,transparent_1px)] bg-[size:40px_40px]"></div>
        <div className="absolute -top-20 -right-20 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl animate-pulse"></div>

        <div className="relative z-10 text-center mb-8 mt-2">
            {/* Added Title */}
            <h2 className="text-2xl md:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-white to-cyan-300 drop-shadow-[0_0_10px_rgba(6,182,212,0.5)] tracking-tight uppercase mb-2">
                AI Assistant
            </h2>
            <p className="text-cyan-200/80 text-sm md:text-base mt-2 max-w-2xl mx-auto">{t.aiCapDesc}</p>
            <div className="mt-4 inline-block px-4 py-1.5 rounded-full border border-cyan-500/30 bg-cyan-950/50 text-xs text-cyan-400 font-mono">
                <i className="fa-brands fa-google mr-1"></i> {t.aiPowered}
            </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 relative z-10">
            {/* Capability 1: Vision */}
            <button 
                onClick={() => onOpenChat('visual')}
                className="bg-white/5 backdrop-blur-sm border border-white/10 p-6 rounded-[2rem] hover:bg-white/10 transition-all hover:-translate-y-2 group text-left relative overflow-hidden flex flex-col h-full shadow-lg shadow-cyan-900/20"
            >
                <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/0 via-cyan-500/0 to-cyan-500/10 group-hover:to-cyan-500/20 transition-all"></div>
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center mb-4 shadow-lg group-hover:scale-110 transition-transform">
                    <i className="fa-solid fa-eye text-white text-xl"></i>
                </div>
                <h4 className="text-white font-bold text-base mb-2">{t.aiCap1Title}</h4>
                <p className="text-slate-300 text-xs leading-relaxed mb-4 flex-1">{t.aiCap1Desc}</p>
                <div className="flex items-center text-cyan-400 text-[10px] font-black uppercase tracking-widest gap-2">
                    Analyze <i className="fa-solid fa-arrow-right group-hover:translate-x-1 transition-transform"></i>
                </div>
            </button>

            {/* Capability 2: Anomaly */}
            <button 
                onClick={() => onOpenChat('anomaly')}
                className="bg-white/5 backdrop-blur-sm border border-white/10 p-6 rounded-[2rem] hover:bg-white/10 transition-all hover:-translate-y-2 group text-left relative overflow-hidden flex flex-col h-full shadow-lg shadow-purple-900/20"
            >
                <div className="absolute inset-0 bg-gradient-to-br from-purple-500/0 via-purple-500/0 to-purple-500/10 group-hover:to-purple-500/20 transition-all"></div>
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-400 to-pink-600 flex items-center justify-center mb-4 shadow-lg group-hover:scale-110 transition-transform">
                    <i className="fa-solid fa-chart-line text-white text-xl"></i>
                </div>
                <h4 className="text-white font-bold text-base mb-2">{t.aiCap2Title}</h4>
                <p className="text-slate-300 text-xs leading-relaxed mb-4 flex-1">{t.aiCap2Desc}</p>
                 <div className="flex items-center text-purple-400 text-[10px] font-black uppercase tracking-widest gap-2">
                    Detect <i className="fa-solid fa-arrow-right group-hover:translate-x-1 transition-transform"></i>
                </div>
            </button>

            {/* Capability 3: Assistant */}
            <button 
                onClick={() => onOpenChat('assistant')}
                className="bg-white/5 backdrop-blur-sm border border-white/10 p-6 rounded-[2rem] hover:bg-white/10 transition-all hover:-translate-y-2 group text-left relative overflow-hidden flex flex-col h-full shadow-lg shadow-amber-900/20"
            >
                <div className="absolute inset-0 bg-gradient-to-br from-amber-500/0 via-amber-500/0 to-amber-500/10 group-hover:to-amber-500/20 transition-all"></div>
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-600 flex items-center justify-center mb-4 shadow-lg group-hover:scale-110 transition-transform">
                    <i className="fa-solid fa-robot text-white text-xl"></i>
                </div>
                <h4 className="text-white font-bold text-base mb-2">{t.aiCap3Title}</h4>
                <p className="text-slate-300 text-xs leading-relaxed mb-4 flex-1">{t.aiCap3Desc}</p>
                 <div className="flex items-center text-amber-400 text-[10px] font-black uppercase tracking-widest gap-2">
                    Ask AI <i className="fa-solid fa-arrow-right group-hover:translate-x-1 transition-transform"></i>
                </div>
            </button>

             {/* Capability 4: Site Survey (NEW) */}
             <button 
                onClick={onOpenSurvey}
                className="bg-white/5 backdrop-blur-sm border border-white/10 p-6 rounded-[2rem] hover:bg-white/10 transition-all hover:-translate-y-2 group text-left relative overflow-hidden flex flex-col h-full shadow-lg shadow-emerald-900/20"
            >
                <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/0 via-emerald-500/0 to-emerald-500/10 group-hover:to-emerald-500/20 transition-all"></div>
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center mb-4 shadow-lg group-hover:scale-110 transition-transform">
                    <i className="fa-solid fa-satellite text-white text-xl"></i>
                </div>
                <h4 className="text-white font-bold text-base mb-2">{t.aiCap4Title}</h4>
                <p className="text-slate-300 text-xs leading-relaxed mb-4 flex-1">{t.aiCap4Desc}</p>
                 <div className="flex items-center text-emerald-400 text-[10px] font-black uppercase tracking-widest gap-2">
                    Survey <i className="fa-solid fa-arrow-right group-hover:translate-x-1 transition-transform"></i>
                </div>
            </button>
        </div>
      </section>
    </div>
  );
};

export default AiAuditView;
