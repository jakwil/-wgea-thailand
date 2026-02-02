import React, { useState, useRef, useEffect } from 'react';
import { Language, AiMode, WGEARecord, ChatLogItem } from '../types';
import { translations } from '../translations';
import { getGeminiResponse, AttachmentData } from '../services/geminiService';

interface ExtendedChatLogItem extends ChatLogItem {
  sources?: { uri: string; title: string }[];
}

interface ChatViewProps {
  lang: Language;
  mode: AiMode;
  onClose: () => void;
  records: WGEARecord[];
  trainingDocUrl?: string;
}

const ChatView: React.FC<ChatViewProps> = ({ lang, mode, onClose, records, trainingDocUrl }) => {
  const t = translations[lang];
  const [messages, setMessages] = useState<ExtendedChatLogItem[]>([
    {
      id: 'welcome',
      timestamp: new Date().toLocaleTimeString(),
      sender: 'ai',
      message: mode === 'visual' ? t.chatWelcomeVisual : 
               mode === 'anomaly' ? t.chatWelcomeAnomaly : 
               mode === 'assistant' ? t.chatWelcomeAssistant : t.chatWelcome
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [attachment, setAttachment] = useState<AttachmentData | undefined>(undefined);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async () => {
    if ((!input.trim() && !attachment) || isLoading) return;

    const userMsg: ExtendedChatLogItem = {
      id: Date.now().toString(),
      timestamp: new Date().toLocaleTimeString(),
      sender: 'user',
      message: input,
      evidenceUrl: attachment ? (attachment.mimeType.startsWith('image/') ? attachment.data : undefined) : undefined
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const result = await getGeminiResponse(
        userMsg.message, 
        records, 
        lang, 
        attachment,
        trainingDocUrl
      );
      
      const aiMsg: ExtendedChatLogItem = {
        id: (Date.now() + 1).toString(),
        timestamp: new Date().toLocaleTimeString(),
        sender: 'ai',
        message: result.text,
        sources: result.sources
      };
      setMessages(prev => [...prev, aiMsg]);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
      setAttachment(undefined);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = (event) => {
         const base64String = event.target?.result as string;
         setAttachment({
           mimeType: file.type,
           data: base64String.split(',')[1],
           name: file.name
         });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="fixed bottom-24 right-6 w-80 h-[480px] bg-slate-900 rounded-3xl shadow-2xl flex flex-col overflow-hidden border border-cyan-500/30 z-50 animate-in slide-in-from-bottom-10 fade-in duration-300">
      <div className="bg-gradient-to-r from-slate-900 via-cyan-950 to-slate-900 p-4 text-cyan-50 flex items-center justify-between shadow-lg border-b border-cyan-500/30 relative z-10">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded-full flex items-center justify-center bg-cyan-950 border border-cyan-400 shadow-[0_0_15px_rgba(34,211,238,0.5)] overflow-hidden relative">
            <div className="absolute inset-0 bg-cyan-400 opacity-20 animate-pulse"></div>
            <i className="fa-solid fa-robot text-cyan-300 text-sm"></i>
          </div>
          <div>
            <h3 className="font-black text-[11px] leading-tight tracking-widest text-white uppercase">WGEA AI Assistant</h3>
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse"></span>
              <span className="text-[8px] text-cyan-300/70 font-bold uppercase tracking-widest">Connected</span>
            </div>
          </div>
        </div>
        <button onClick={onClose} className="w-8 h-8 rounded-full bg-white/5 hover:bg-rose-500 hover:text-white transition-all flex items-center justify-center border border-white/10">
            <i className="fa-solid fa-xmark text-sm"></i>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-900 custom-scrollbar relative">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-5 pointer-events-none"></div>
        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[90%] p-3.5 rounded-2xl text-[12px] leading-relaxed shadow-lg ${
              msg.sender === 'user' ? 'bg-cyan-700 text-white rounded-tr-none border border-cyan-600' : 'bg-slate-800 text-slate-100 border border-slate-700 rounded-tl-none'
            }`}>
              {msg.evidenceUrl && (
                  <div className="mb-2 rounded-xl overflow-hidden border border-white/20">
                     <img src={`data:image/jpeg;base64,${msg.evidenceUrl}`} alt="Evidence" className="w-full h-auto" />
                  </div>
              )}
              <div className="whitespace-pre-wrap font-medium">{msg.message}</div>
              
              {msg.sources && (
                <div className="mt-3 pt-2 border-t border-white/10 space-y-1">
                  <p className="text-[8px] font-black text-amber-400 uppercase tracking-widest">Sources:</p>
                  {msg.sources.slice(0, 3).map((s, idx) => (
                    <a key={idx} href={s.uri} target="_blank" rel="noopener noreferrer" className="block text-[8px] text-cyan-400 hover:underline truncate">
                      <i className="fa-solid fa-link mr-1"></i> {s.title || s.uri}
                    </a>
                  ))}
                </div>
              )}

              <div className={`text-[8px] mt-2 text-right opacity-40 font-bold`}>{msg.timestamp}</div>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
             <div className="bg-slate-800 p-3 rounded-2xl rounded-tl-none border border-slate-700 flex gap-2 items-center">
                <span className="text-[9px] text-cyan-400 font-black animate-pulse uppercase tracking-widest">AI Searching News...</span>
                <div className="flex gap-1"><div className="w-1 h-1 bg-cyan-500 rounded-full animate-bounce"></div></div>
             </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 bg-slate-800 border-t border-cyan-900/50 relative z-10">
         {attachment && (
             <div className="absolute bottom-full left-0 w-full bg-slate-900 p-2 flex justify-between items-center border-t border-cyan-500/30 px-4">
                 <span className="text-[9px] text-cyan-400 font-bold truncate max-w-[80%]"><i className="fa-solid fa-paperclip mr-2"></i>{attachment.name}</span>
                 <button onClick={() => setAttachment(undefined)} className="text-rose-500 p-1"><i className="fa-solid fa-times-circle"></i></button>
             </div>
         )}
         <div className="flex items-end gap-2">
            <button onClick={() => fileInputRef.current?.click()} className="w-10 h-10 rounded-xl bg-slate-700 text-cyan-400 flex items-center justify-center shrink-0 border border-slate-600">
                <i className="fa-solid fa-camera text-sm"></i>
            </button>
            <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileSelect} />
            <textarea 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={t.chatPlaceholder}
                className="flex-1 bg-slate-900 text-white border border-slate-700 rounded-xl py-2.5 px-3 text-[12px] focus:outline-none focus:border-cyan-500 resize-none h-10 min-h-[40px] max-h-20 custom-scrollbar"
                rows={1}
            />
            <button onClick={handleSendMessage} disabled={isLoading || (!input.trim() && !attachment)} className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-600 to-blue-700 text-white flex items-center justify-center shrink-0 disabled:opacity-30">
                <i className="fa-solid fa-paper-plane text-xs"></i>
            </button>
         </div>
      </div>
    </div>
  );
};

export default ChatView;