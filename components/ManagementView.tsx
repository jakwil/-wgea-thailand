
import React, { useState, useEffect } from 'react';
import { Language } from '../types';
import { translations } from '../translations';
import { GoogleGenAI } from "@google/genai";

interface ManagementViewProps {
  lang: Language;
  gasUrl: string;
  setGasUrl: (url: string) => void;
  trainingDocUrl?: string;
  setTrainingDocUrl?: (url: string) => void;
  isSyncing?: boolean;
  onPublish: () => void;
  isAdmin?: boolean;
}

const ManagementView: React.FC<ManagementViewProps> = ({ 
  lang, gasUrl, setGasUrl, trainingDocUrl, setTrainingDocUrl, isSyncing, onPublish, isAdmin 
}) => {
  const t = translations[lang];
  const [apiStatus, setApiStatus] = useState<{
    gemini: 'checking' | 'online' | 'error';
    gas: 'checking' | 'online' | 'error' | 'not_set';
  }>({
    gemini: 'checking',
    gas: gasUrl ? 'checking' : 'not_set'
  });

  const checkGeminiStatus = async () => {
    try {
      setApiStatus(prev => ({ ...prev, gemini: 'checking' }));
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
      // Using gemini-3-flash-preview as per the task requirements for basic Q&A/Ping
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: 'ping',
      });
      if (response.text) {
        setApiStatus(prev => ({ ...prev, gemini: 'online' }));
      } else {
        setApiStatus(prev => ({ ...prev, gemini: 'error' }));
      }
    } catch (e) {
      console.error("Gemini Check Error:", e);
      setApiStatus(prev => ({ ...prev, gemini: 'error' }));
    }
  };

  const checkGasStatus = async () => {
    if (!gasUrl) {
      setApiStatus(prev => ({ ...prev, gas: 'not_set' }));
      return;
    }
    try {
      setApiStatus(prev => ({ ...prev, gas: 'checking' }));
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);
      
      const response = await fetch(gasUrl, { 
        method: 'GET',
        signal: controller.signal 
      });
      clearTimeout(timeoutId);
      
      if (response.ok) {
        setApiStatus(prev => ({ ...prev, gas: 'online' }));
      } else {
        setApiStatus(prev => ({ ...prev, gas: 'error' }));
      }
    } catch (e) {
      setApiStatus(prev => ({ ...prev, gas: 'error' }));
    }
  };

  useEffect(() => {
    checkGeminiStatus();
    checkGasStatus();
  }, [gasUrl]);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black text-emerald-900 border-l-8 border-amber-400 pl-4 leading-tight tracking-tight">
            {lang === 'TH' ? 'ระบบบริหารจัดการ API' : 'System Configuration & API Status'}
          </h2>
          <p className="text-sm text-slate-500 font-bold mt-1 pl-6 uppercase tracking-widest">
            {lang === 'TH' ? 'ตรวจสอบสถานะการเชื่อมต่อและการตั้งค่าระบบ' : 'Backend Diagnostics & AI Tuning'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* API STATUS CARDS */}
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-slate-900 rounded-[2rem] p-6 shadow-2xl border border-white/10 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 to-transparent opacity-50"></div>
            <h3 className="text-[10px] font-black text-amber-400 uppercase tracking-[0.3em] mb-6 flex items-center gap-3 relative z-10">
              <i className="fa-solid fa-signal"></i> Connectivity Diagnostics
            </h3>

            <div className="space-y-4 relative z-10">
              {/* Gemini Status Card */}
              <div className="bg-white/5 rounded-2xl p-4 border border-white/5 hover:border-white/20 transition-all group">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-cyan-500/20 flex items-center justify-center text-cyan-400">
                      <i className="fa-solid fa-robot text-sm"></i>
                    </div>
                    <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Google Gemini AI</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${
                      apiStatus.gemini === 'online' ? 'bg-green-500 shadow-[0_0_10px_rgba(34,197,94,1)]' : 
                      apiStatus.gemini === 'error' ? 'bg-rose-500 shadow-[0_0_10px_rgba(244,63,94,1)]' : 
                      'bg-amber-500 animate-pulse'
                    }`}></span>
                    <span className={`text-[9px] font-black uppercase tracking-tight ${
                      apiStatus.gemini === 'online' ? 'text-green-400' : 
                      apiStatus.gemini === 'error' ? 'text-rose-400' : 
                      'text-amber-400'
                    }`}>
                      {apiStatus.gemini === 'online' ? 'Online' : apiStatus.gemini === 'error' ? 'Offline' : 'Testing...'}
                    </span>
                  </div>
                </div>
                <button onClick={checkGeminiStatus} className="w-full mt-2 py-2 bg-white/5 hover:bg-white/10 text-[9px] font-black text-cyan-400 uppercase tracking-widest transition-colors rounded-lg border border-white/5">
                  <i className="fa-solid fa-rotate mr-1"></i> Re-test Gemini
                </button>
              </div>

              {/* GAS Status Card */}
              <div className="bg-white/5 rounded-2xl p-4 border border-white/5 hover:border-white/20 transition-all group">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center text-emerald-400">
                      <i className="fa-solid fa-link text-sm"></i>
                    </div>
                    <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">App Script (GAS)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${
                      apiStatus.gas === 'online' ? 'bg-green-500 shadow-[0_0_10px_rgba(34,197,94,1)]' : 
                      apiStatus.gas === 'error' ? 'bg-rose-500 shadow-[0_0_10px_rgba(244,63,94,1)]' : 
                      apiStatus.gas === 'not_set' ? 'bg-slate-600' :
                      'bg-amber-500 animate-pulse'
                    }`}></span>
                    <span className={`text-[9px] font-black uppercase tracking-tight ${
                      apiStatus.gas === 'online' ? 'text-green-400' : 
                      apiStatus.gas === 'error' ? 'text-rose-400' : 
                      apiStatus.gas === 'not_set' ? 'text-slate-500' :
                      'text-amber-400'
                    }`}>
                      {apiStatus.gas === 'online' ? 'Connected' : apiStatus.gas === 'error' ? 'Error' : apiStatus.gas === 'not_set' ? 'Not Configured' : 'Testing...'}
                    </span>
                  </div>
                </div>
                <button onClick={checkGasStatus} className="w-full mt-2 py-2 bg-white/5 hover:bg-white/10 text-[9px] font-black text-emerald-400 uppercase tracking-widest transition-colors rounded-lg border border-white/5">
                  <i className="fa-solid fa-rotate mr-1"></i> Re-test Script
                </button>
              </div>
            </div>
          </div>

          <div className="bg-amber-50 rounded-2xl p-4 border border-amber-200">
            <h4 className="text-[10px] font-black text-amber-800 uppercase tracking-widest mb-1 flex items-center gap-2">
              <i className="fa-solid fa-lightbulb"></i> Tips
            </h4>
            <p className="text-[10px] text-amber-700 leading-relaxed font-medium">
              {lang === 'TH' 
                ? 'ตรวจสอบให้แน่ใจว่า API Key ของคุณถูกต้อง และ Google Apps Script ถูก Deploy เป็นแบบ "Anyone"' 
                : 'Ensure your API Key is valid and Google Apps Script is deployed to "Anyone".'}
            </p>
          </div>
        </div>

        {/* SETTINGS CONTENT */}
        <div className="lg:col-span-2 bg-white p-8 md:p-10 rounded-[2.5rem] border border-emerald-100 shadow-xl relative overflow-hidden">
           <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-50 rounded-full blur-[80px] -z-10 opacity-60"></div>
           
           <div className="flex items-center gap-6 mb-10">
             <div className="w-14 h-14 bg-emerald-600 rounded-2xl flex items-center justify-center text-white text-2xl shadow-xl shadow-emerald-200 border-2 border-white/20">
               <i className="fa-solid fa-sliders"></i>
             </div>
             <div>
               <h3 className="text-xl font-black text-slate-900 tracking-tight">System Endpoints</h3>
               <p className="text-[10px] text-emerald-600 font-bold uppercase tracking-[0.2em] mt-1">Configure your cloud resources</p>
             </div>
           </div>
           
           <div className="space-y-8">
              {/* Training Doc URL */}
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-800 uppercase tracking-widest px-1 flex items-center gap-2">
                    <i className="fa-solid fa-file-invoice text-blue-500"></i> {t.trainingDocLabel}
                </label>
                <div className="relative">
                  <input 
                    type="text" 
                    value={trainingDocUrl} 
                    onChange={e => setTrainingDocUrl && setTrainingDocUrl(e.target.value)}
                    placeholder="https://docs.google.com/document/d/..."
                    className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl p-4 text-xs font-bold outline-none focus:border-blue-400 focus:bg-white transition-all text-slate-800" 
                  />
                  {trainingDocUrl && (
                    <a href={trainingDocUrl} target="_blank" className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-blue-600 transition-colors">
                      <i className="fa-solid fa-up-right-from-square text-xs"></i>
                    </a>
                  )}
                </div>
              </div>

              {/* GAS URL - THE USER ASKED TO KEEP THIS */}
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-800 uppercase tracking-widest px-1 flex items-center gap-2">
                    <i className="fa-solid fa-link text-emerald-500"></i> {t.gasUrlLabel}
                </label>
                <input 
                  type="text" 
                  value={gasUrl} 
                  onChange={e => setGasUrl(e.target.value)}
                  placeholder={t.gasUrlPlaceholder}
                  className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl p-4 text-xs font-bold outline-none focus:border-emerald-500 focus:bg-white transition-all text-slate-800" 
                />
              </div>

              {/* Action Buttons */}
              <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-50">
                <div className="flex items-center gap-3 text-amber-600">
                  <i className="fa-solid fa-triangle-exclamation"></i>
                  <p className="text-[10px] font-bold">
                    {lang === 'TH' ? 'ระวัง: การเปลี่ยน URL จะส่งผลต่อข้อมูลทันที' : 'Warning: URL changes affect system live.'}
                  </p>
                </div>
                
                <button 
                  onClick={onPublish}
                  disabled={isSyncing}
                  className={`min-w-[180px] bg-emerald-600 text-white px-8 py-4 rounded-xl font-black text-[10px] shadow-lg shadow-emerald-100 flex items-center justify-center gap-3 transition-all active:scale-95 border-b-4 border-emerald-800 uppercase tracking-widest ${isSyncing ? 'opacity-70 cursor-wait' : 'hover:bg-emerald-700'}`}
                >
                  {isSyncing ? <i className="fa-solid fa-circle-notch animate-spin"></i> : <i className="fa-solid fa-cloud-arrow-up"></i>} 
                  {lang === 'TH' ? 'บันทึกและซิงค์' : 'Save & Sync'}
                </button>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default ManagementView;
