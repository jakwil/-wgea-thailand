
import React, { useState, useEffect } from 'react';
import { WGEARecord, Language, HighlightItem, CalendarEvent } from '../types';
import { translations } from '../translations';

interface HomeViewProps {
  lang: Language;
  records: WGEARecord[];
  highlights: HighlightItem[];
  featuredEvents?: CalendarEvent[];
  onAddHighlight: (item: HighlightItem) => void;
  onUpdateHighlight: (item: HighlightItem) => void;
  onDeleteHighlight: (id: string) => void;
  onMoveHighlight?: (index: number, direction: 'up' | 'down') => void;
  onReorderHighlights?: (items: HighlightItem[]) => void;
  isAdmin: boolean;
  heroHighlightId: string;
  onSetHero: (id: string) => void;
  onPublish?: () => void;
  isSyncing?: boolean;
}

const HomeView: React.FC<HomeViewProps> = ({ 
  lang, 
  records, 
  highlights, 
  featuredEvents = [],
  onAddHighlight, 
  onUpdateHighlight,
  onDeleteHighlight,
  onMoveHighlight,
  onReorderHighlights,
  isAdmin,
  heroHighlightId,
  onSetHero,
  onPublish,
  isSyncing
}) => {
  const t = translations[lang];
  const [selectedHighlight, setSelectedHighlight] = useState<HighlightItem | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState<HighlightItem | null>(null);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    imageUrl: '',
    galleryUrl: '',
    docLink: '',
    details: ''
  });

  const carouselItems = Array.from({ length: Math.max(highlights.length, 5) }).map((_, i) => {
    return highlights[i % highlights.length];
  }).slice(0, 5);

  useEffect(() => {
    if (carouselItems.length === 0) return;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % carouselItems.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [carouselItems.length]);

  const handleOpenAddForm = () => {
    setEditingItem(null);
    setFormData({ 
      title: '', 
      description: '', 
      imageUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=800', 
      galleryUrl: '',
      docLink: '',
      details: '' 
    });
    setShowForm(true);
  };

  const handleOpenEditForm = (item: HighlightItem) => {
    setEditingItem(item);
    setFormData({
      title: item.title,
      description: item.description,
      imageUrl: item.imageUrl,
      galleryUrl: item.galleryUrl || '',
      docLink: item.docLink || '',
      details: item.details
    });
    setShowForm(true);
  };

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, index: number) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>, index: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>, dropIndex: number) => {
    e.preventDefault();
    if (draggedIndex === null) return;
    
    if (draggedIndex !== dropIndex) {
      const newItems = [...highlights];
      const [draggedItem] = newItems.splice(draggedIndex, 1);
      newItems.splice(dropIndex, 0, draggedItem);
      
      if (onReorderHighlights) {
        onReorderHighlights(newItems);
      }
    }
    setDraggedIndex(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingItem) {
      onUpdateHighlight({ ...formData, id: editingItem.id });
    } else {
      onAddHighlight({ ...formData, id: Date.now().toString() });
    }
    setShowForm(false);
  };

  const activeItem = carouselItems[currentSlide];

  // Map Month Logic for featured events display
  const monthNames = lang === 'TH' 
    ? ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."]
    : ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-12">
      <div className="relative group overflow-hidden rounded-[2rem] shadow-xl border-2 border-emerald-500/10 bg-emerald-900 h-[260px] md:h-[340px] transition-all duration-700">
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-30 flex gap-2.5 bg-black/30 backdrop-blur-md px-4 py-2 rounded-full border border-white/10">
          {carouselItems.map((_, idx) => (
            <button
              key={idx}
              onClick={(e) => { e.stopPropagation(); setCurrentSlide(idx); }}
              className={`w-2 h-2 rounded-full transition-all duration-500 ${
                currentSlide === idx ? 'bg-amber-400 scale-125' : 'bg-white/30 hover:bg-white/60'
              }`}
            />
          ))}
        </div>

        <div 
          onClick={() => setSelectedHighlight(activeItem)} 
          className="w-full h-full relative cursor-pointer group/banner"
        >
          <div 
            className="absolute inset-0 bg-cover bg-center transition-all duration-1000 opacity-70 group-hover/banner:scale-105 group-hover/banner:opacity-80" 
            style={{ backgroundImage: `url(${activeItem.imageUrl})` }}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-emerald-950 via-emerald-900/40 to-transparent"></div>
          </div>

          <div className="relative z-10 px-8 md:px-12 flex flex-col justify-center h-full">
             <div className="flex flex-col gap-3 max-w-[95%] md:max-w-[75%]">
               <div className="flex items-center gap-2">
                 <span className="bg-amber-500 text-white px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest shadow-lg">WGEA UPDATES</span>
                 {isAdmin && (
                   <button 
                     onClick={(e) => { e.stopPropagation(); handleOpenEditForm(activeItem); }} 
                     className="bg-black/40 hover:bg-amber-500 text-white border border-white/10 px-2.5 py-1 rounded-lg text-[9px] font-bold transition-all z-20"
                   >
                     <i className="fa-solid fa-pen mr-1"></i> Edit
                   </button>
                 )}
               </div>
               <h2 className="text-xl md:text-3xl font-black text-white leading-tight drop-shadow-lg group-hover/banner:text-amber-400 transition-colors">{activeItem.title}</h2>
               <p className="text-emerald-50 text-xs md:text-sm opacity-90 line-clamp-2 max-w-xl font-medium border-l-2 border-amber-400 pl-3">{activeItem.description}</p>
               <div className="mt-2">
                  <button className="bg-white text-emerald-900 px-6 py-2 rounded-xl text-[10px] font-black shadow-lg group-hover/banner:bg-amber-500 group-hover/banner:text-white transition-all transform group-hover/banner:translate-x-2">
                    {lang === 'TH' ? 'อ่านเพิ่มเติม' : 'READ MORE'}
                  </button>
               </div>
             </div>
          </div>
        </div>
      </div>

      {/* Featured Upcoming Events Section */}
      {featuredEvents.length > 0 && (
        <section className="space-y-4 px-1 animate-in slide-in-from-bottom-2 duration-500">
          <div className="flex items-center justify-between">
              <h3 className="text-lg font-black text-emerald-900 flex items-center gap-2 uppercase tracking-tight">
                <i className="fa-solid fa-bullhorn text-amber-500 animate-bounce"></i> 
                {lang === 'TH' ? 'ประกาศกิจกรรมล่าสุด' : 'UPCOMING EVENTS'}
              </h3>
          </div>
          <div className="flex overflow-x-auto no-scrollbar gap-4 pb-2">
             {featuredEvents.map((event) => (
                <div 
                  key={event.id} 
                  onClick={() => event.link && window.open(event.link, '_blank')}
                  className={`min-w-[280px] bg-white border-2 border-emerald-50 rounded-2xl p-4 shadow-md hover:border-amber-400 transition-all group flex items-start gap-4 shrink-0 ${event.link ? 'cursor-pointer' : ''}`}
                >
                    <div className="w-12 h-12 bg-emerald-50 rounded-xl flex flex-col items-center justify-center shrink-0 border border-emerald-100 group-hover:bg-amber-500 group-hover:text-white transition-colors">
                        <span className="text-[10px] font-black uppercase leading-none">{monthNames[event.month]}</span>
                        <span className="text-lg font-black leading-none mt-1">{event.day}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                            <span className={`text-[7px] font-black uppercase px-1.5 py-0.5 rounded-md border ${
                                event.type === 'start' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
                                event.type === 'deadline' ? 'bg-rose-50 text-rose-600 border-rose-100' :
                                event.type === 'visit' ? 'bg-amber-50 text-amber-600 border-amber-100' :
                                'bg-blue-50 text-blue-600 border-blue-100'
                            }`}>
                                {event.type}
                            </span>
                            {event.link && <i className="fa-solid fa-link text-[8px] text-blue-500"></i>}
                        </div>
                        <h4 className="text-xs font-black text-emerald-900 truncate group-hover:text-amber-600 transition-colors">{event.title}</h4>
                        <div className="flex flex-col gap-0.5 mt-1.5">
                            <div className="flex items-center gap-2 text-[9px] text-slate-500 font-bold">
                                <i className="fa-solid fa-clock text-amber-400"></i> {event.time}
                            </div>
                            <div className="flex items-center gap-2 text-[9px] text-slate-500 font-bold">
                                <i className="fa-solid fa-location-dot text-emerald-500"></i> {event.location}
                            </div>
                        </div>
                    </div>
                </div>
             ))}
          </div>
        </section>
      )}

      <section className="space-y-4">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-3">
            <h3 className="text-lg font-black text-emerald-900 flex items-center gap-2 uppercase tracking-tight">
              <i className="fa-solid fa-star text-amber-500"></i> {lang === 'TH' ? 'ความรู้เด่น' : 'Highlights'}
            </h3>
            <span className="bg-emerald-100 text-emerald-700 px-2.5 py-0.5 rounded-full text-[10px] font-black border border-emerald-200">
               {highlights.length}
            </span>
          </div>
          {isAdmin && (
            <button onClick={handleOpenAddForm} className="bg-emerald-600 text-white font-black text-[10px] px-3 py-1.5 rounded-xl shadow-md border-b-2 border-emerald-800 transition-all active:scale-95">
                <i className="fa-solid fa-plus mr-1 text-amber-300"></i> {t.addHighlight}
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
          {highlights.map((item, index) => (
            <div 
              key={item.id}
              onClick={() => setSelectedHighlight(item)}
              draggable={isAdmin}
              onDragStart={(e) => isAdmin && handleDragStart(e, index)}
              onDragOver={(e) => isAdmin && handleDragOver(e, index)}
              onDrop={(e) => isAdmin && handleDrop(e, index)}
              className={`group bg-white rounded-2xl overflow-hidden border-2 transition-all duration-300 relative ${
                item.id === heroHighlightId ? 'border-amber-400 ring-2 ring-amber-400/10' : 'border-emerald-50 hover:border-amber-400'
              } ${isAdmin ? 'cursor-move' : 'cursor-pointer hover:shadow-lg hover:-translate-y-1'} ${draggedIndex === index ? 'opacity-40 scale-95' : ''}`}
            >
              <div className="h-32 overflow-hidden relative pointer-events-none">
                <img src={item.imageUrl} alt={item.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                {isAdmin && (
                  <div className="absolute top-2 right-2 flex flex-col gap-1 z-20 pointer-events-auto">
                    <button onClick={(e) => { e.stopPropagation(); onSetHero(item.id); }} className={`w-6 h-6 rounded-lg flex items-center justify-center shadow-md ${item.id === heroHighlightId ? 'bg-amber-500 text-white' : 'bg-white/90 text-slate-400'}`}><i className="fa-solid fa-crown text-[8px]"></i></button>
                    <button onClick={(e) => { e.stopPropagation(); handleOpenEditForm(item); }} className="w-6 h-6 rounded-lg bg-white/90 text-emerald-600 flex items-center justify-center shadow-md"><i className="fa-solid fa-pen text-[8px]"></i></button>
                    <button onClick={(e) => { e.stopPropagation(); onDeleteHighlight(item.id); }} className="w-6 h-6 rounded-lg bg-white/90 text-rose-500 flex items-center justify-center shadow-md"><i className="fa-solid fa-trash text-[8px]"></i></button>
                  </div>
                )}
                {item.docLink && (
                  <div className="absolute bottom-2 right-2 bg-blue-600 text-white w-5 h-5 rounded-full flex items-center justify-center shadow-md text-[8px] border border-white/20">
                    <i className="fa-brands fa-google-drive"></i>
                  </div>
                )}
              </div>
              <div className="p-3 pointer-events-none">
                <h4 className="font-black text-emerald-900 text-[11px] mb-1 line-clamp-1 group-hover:text-amber-600 transition-colors uppercase tracking-tight">{item.title}</h4>
                <p className="text-slate-500 text-[9px] line-clamp-2 h-6 font-medium leading-tight">{item.description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {selectedHighlight && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-emerald-950/70 backdrop-blur-xl animate-in fade-in duration-300" onClick={() => setSelectedHighlight(null)}>
          <div 
            className="bg-white w-full max-w-md rounded-[2rem] shadow-2xl overflow-hidden border-2 border-amber-400/20"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-56">
              <img src={selectedHighlight.imageUrl} alt={selectedHighlight.title} className="w-full h-full object-cover" />
              <button 
                onClick={() => setSelectedHighlight(null)} 
                className="absolute top-4 right-4 bg-black/30 hover:bg-rose-500 text-white w-8 h-8 rounded-full flex items-center justify-center transition-all backdrop-blur-sm"
              >
                <i className="fa-solid fa-xmark"></i>
              </button>
              <div className="absolute bottom-0 left-0 p-6 w-full bg-gradient-to-t from-black/80 to-transparent">
                <h3 className="text-lg font-black text-white border-l-4 border-amber-400 pl-3 uppercase tracking-tight">{selectedHighlight.title}</h3>
              </div>
            </div>
            <div className="p-6 max-h-[50vh] overflow-y-auto custom-scrollbar bg-slate-50 text-[12px] text-slate-600 leading-relaxed font-medium">
                <div className="mb-4 text-emerald-700 font-black flex items-center gap-2">
                    <i className="fa-solid fa-circle-info"></i> {lang === 'TH' ? 'รายละเอียดข้อมูล' : 'DETAILED INFORMATION'}
                </div>
                {selectedHighlight.details}
                
                {selectedHighlight.docLink && (
                  <div className="mt-6 pt-4 border-t border-emerald-100">
                    <a href={selectedHighlight.docLink} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 w-full bg-emerald-600 hover:bg-emerald-700 text-white py-3 rounded-xl font-black text-[10px] shadow-md transition-all uppercase tracking-widest border-b-4 border-emerald-800 active:scale-95">
                      <i className="fa-brands fa-google-drive text-amber-300"></i> {lang === 'TH' ? 'ดูข้อมูลฉบับเต็ม (Google Drive)' : 'VIEW FULL DOCUMENT (DRIVE)'}
                    </a>
                  </div>
                )}

                {selectedHighlight.galleryUrl && (
                  <div className={`mt-2 ${selectedHighlight.docLink ? '' : 'mt-6 pt-4 border-t border-emerald-100'}`}>
                    <a href={selectedHighlight.galleryUrl} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-black text-[10px] shadow-md transition-all uppercase tracking-widest">
                      <i className="fa-brands fa-google-drive"></i> {lang === 'TH' ? 'ดูแกลเลอรี่รูปภาพ' : 'VIEW IMAGE GALLERY'}
                    </a>
                  </div>
               )}
            </div>
          </div>
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-emerald-950/80 backdrop-blur-xl animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-sm rounded-[2rem] p-8 shadow-2xl border border-amber-200 overflow-y-auto max-h-[90vh] custom-scrollbar">
            <h3 className="text-lg font-black text-emerald-900 mb-6">{editingItem ? 'Edit Highlight' : t.addHighlight}</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[9px] font-black text-emerald-800 uppercase tracking-widest px-1">Title</label>
                <input required type="text" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="w-full bg-emerald-50 border border-emerald-100 rounded-xl p-3 text-xs font-bold outline-none focus:border-amber-400" />
              </div>
              <div className="space-y-1">
                <label className="text-[9px] font-black text-emerald-800 uppercase tracking-widest px-1">Description</label>
                <input required type="text" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full bg-emerald-50 border border-emerald-100 rounded-xl p-3 text-xs font-bold outline-none focus:border-amber-400" />
              </div>
              <div className="space-y-1">
                <label className="text-[9px] font-black text-emerald-800 uppercase tracking-widest px-1">Image URL</label>
                <input required type="url" value={formData.imageUrl} onChange={e => setFormData({...formData, imageUrl: e.target.value})} className="w-full bg-emerald-50 border border-emerald-100 rounded-xl p-3 text-xs font-bold outline-none focus:border-amber-400" />
              </div>
              <div className="space-y-1">
                <label className="text-[9px] font-black text-emerald-800 uppercase tracking-widest px-1">External Info URL (Google Drive)</label>
                <input type="url" placeholder="https://drive.google.com/..." value={formData.docLink} onChange={e => setFormData({...formData, docLink: e.target.value})} className="w-full bg-emerald-50 border border-emerald-100 rounded-xl p-3 text-xs font-bold outline-none focus:border-blue-400" />
              </div>
              <div className="space-y-1">
                <label className="text-[9px] font-black text-emerald-800 uppercase tracking-widest px-1">Details</label>
                <textarea required value={formData.details} onChange={e => setFormData({...formData, details: e.target.value})} className="w-full bg-emerald-50 border border-emerald-100 rounded-xl p-3 h-20 text-xs font-bold outline-none focus:border-amber-400 resize-none" />
              </div>
              <div className="flex gap-3 pt-4">
                <button type="button" onClick={() => setShowForm(false)} className="flex-1 py-3 text-emerald-600 font-black text-[10px] uppercase">Cancel</button>
                <button type="submit" className="flex-1 py-3 bg-emerald-600 text-white font-black rounded-xl text-[10px] uppercase shadow-md active:scale-95">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default HomeView;
