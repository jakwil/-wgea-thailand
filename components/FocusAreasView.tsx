
import React, { useState, useEffect } from 'react';
import { Language, FocusAreaItem } from '../types';
import { translations } from '../translations';

interface FocusAreasViewProps {
  lang: Language;
  isAdmin?: boolean;
  items: FocusAreaItem[];
  onUpdateItems: (items: FocusAreaItem[]) => void;
}

const THEME_PRESETS = [
    { name: 'Emerald (Green)', value: 'from-emerald-700 to-teal-700' },
    { name: 'Amber (Orange)', value: 'from-amber-500 to-orange-500' },
    { name: 'Leaf (Light Green)', value: 'from-emerald-500 to-green-600' },
    { name: 'Purple (Indigo)', value: 'from-purple-500 to-indigo-500' },
    { name: 'Sky (Blue)', value: 'from-sky-500 to-blue-600' },
    { name: 'Rose (Red)', value: 'from-rose-500 to-pink-600' },
];

const FocusAreasView: React.FC<FocusAreasViewProps> = ({ lang, isAdmin, items, onUpdateItems }) => {
  const t = translations[lang];
  const [selectedArea, setSelectedArea] = useState<FocusAreaItem | null>(null);
  const [isImageLoading, setIsImageLoading] = useState(true);

  const [searchTerm, setSearchTerm] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | string | null>(null);
  const [formData, setFormData] = useState<FocusAreaItem>({
      id: '', title: '', desc: '', icon: 'fa-circle-dot', color: THEME_PRESETS[0].value, stats: '', image: '', type: 'General', link: '', imagePosition: 'center'
  });

  useEffect(() => {
    if (selectedArea) setIsImageLoading(true);
  }, [selectedArea]);

  const handleAddNew = () => {
      setEditingId(null);
      setFormData({
        id: '', title: '', desc: '', icon: 'fa-layer-group', color: THEME_PRESETS[0].value, stats: 'New', image: 'https://images.unsplash.com/photo-1518173946687-a4c8892bbd9f?q=80&w=800', type: 'Audit', link: '', imagePosition: 'center'
      });
      setShowForm(true);
  };

  const handleEdit = (item: FocusAreaItem) => {
      setEditingId(item.id);
      setFormData({ ...item });
      setShowForm(true);
  };

  const handleDelete = (id: number | string) => {
      if(window.confirm(lang === 'TH' ? 'ยืนยันการลบ?' : 'Confirm delete?')) onUpdateItems(items.filter(i => i.id !== id));
  };

  const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (editingId) onUpdateItems(items.map(i => i.id === editingId ? { ...formData, id: editingId } : i));
      else onUpdateItems([...items, { ...formData, id: Date.now() }]);
      setShowForm(false);
  };

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, index: number) => {
    if (searchTerm) return;
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>, index: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>, dropIndex: number) => {
    e.preventDefault();
    if (draggedIndex === null || searchTerm) return;
    if (draggedIndex !== dropIndex) {
      const newItems = [...items];
      const [draggedItem] = newItems.splice(draggedIndex, 1);
      newItems.splice(dropIndex, 0, draggedItem);
      onUpdateItems(newItems);
    }
    setDraggedIndex(null);
  };

  const displayItems = searchTerm ? items.filter(i => i.title.toLowerCase().includes(searchTerm.toLowerCase())) : items;

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-12">
      {/* Search & Actions Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pb-4 border-emerald-100">
        <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600 text-2xl border border-emerald-200">
                <i className="fa-solid fa-layer-group"></i>
            </div>
            <div>
                <h2 className="text-lg font-black text-emerald-900 leading-none">{lang === 'TH' ? 'ประเด็นการตรวจสอบ' : 'Strategic Focus'}</h2>
                <p className="text-[10px] text-slate-500 font-bold mt-1 uppercase tracking-widest">WGEA Priority Areas</p>
            </div>
        </div>
        
        <div className="flex items-center gap-2">
            <input 
                type="text" placeholder="Search..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
                className="bg-white border border-emerald-100 rounded-xl py-2 px-4 text-[11px] font-bold focus:ring-2 focus:ring-amber-400 outline-none w-full md:w-48 shadow-sm"
            />
            {isAdmin && (
                <button onClick={handleAddNew} className="bg-emerald-600 text-white px-4 py-2 rounded-xl font-black text-[10px] shadow-md shrink-0">
                    <i className="fa-solid fa-plus mr-1 text-amber-300"></i> ADD
                </button>
            )}
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {displayItems.map((area, index) => (
          <div 
            key={area.id} draggable={isAdmin && !searchTerm}
            onDragStart={(e) => isAdmin && handleDragStart(e, index)}
            onDragOver={(e) => isAdmin && handleDragOver(e, index)}
            onDrop={(e) => isAdmin && handleDrop(e, index)}
            className={`group bg-white rounded-2xl overflow-hidden shadow-md border border-slate-100 transition-all duration-300 flex flex-col h-full hover:shadow-xl hover:border-amber-400 relative ${isAdmin && !searchTerm ? 'cursor-move' : 'cursor-default'} ${draggedIndex === index ? 'opacity-40' : ''}`}
          >
            <div className="h-36 relative overflow-hidden bg-slate-100 cursor-pointer" onClick={() => setSelectedArea(area)}>
                <img src={area.image} alt={area.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" style={{ objectPosition: area.imagePosition || 'center' }} />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 to-transparent"></div>
                <div className={`absolute top-3 left-3 w-10 h-10 rounded-xl bg-gradient-to-br ${area.color} flex items-center justify-center text-white text-base shadow-lg border border-white/20`}>
                    <i className={`fa-solid ${area.icon}`}></i>
                </div>
                <div className="absolute bottom-3 left-3 right-3 text-white">
                    <span className="text-[8px] font-black uppercase tracking-widest bg-black/40 px-2 py-0.5 rounded-md mb-1 inline-block">{area.type}</span>
                    <h3 className="text-sm font-black leading-tight line-clamp-1">{area.title}</h3>
                </div>
            </div>

            <div className="p-4 flex flex-col flex-1 bg-slate-50/50">
                <p className="text-slate-600 text-[11px] leading-relaxed mb-4 flex-1 font-medium line-clamp-3">{area.desc}</p>
                <div className="flex items-center justify-between pt-3 border-t border-slate-200">
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-tight">{area.stats}</span>
                    <button onClick={() => setSelectedArea(area)} className="text-emerald-700 text-[9px] font-black uppercase tracking-widest hover:text-amber-600 transition-colors">VIEW IMAGE</button>
                </div>
            </div>

            {isAdmin && (
                <div className="absolute top-2 right-2 flex gap-1 z-10">
                    <button onClick={(e) => { e.stopPropagation(); handleEdit(area); }} className="w-6 h-6 bg-white/90 text-amber-500 rounded-lg flex items-center justify-center shadow-md hover:bg-amber-500 hover:text-white transition-all"><i className="fa-solid fa-pen text-[8px]"></i></button>
                    <button onClick={(e) => { e.stopPropagation(); handleDelete(area.id); }} className="w-6 h-6 bg-white/90 text-rose-500 rounded-lg flex items-center justify-center shadow-md hover:bg-rose-500 hover:text-white transition-all"><i className="fa-solid fa-trash text-[8px]"></i></button>
                </div>
            )}
          </div>
        ))}
      </div>

      {/* Form Modal */}
      {showForm && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-emerald-950/80 backdrop-blur-xl animate-in fade-in duration-300">
            <div className="bg-white w-full max-w-sm rounded-[2rem] p-8 shadow-2xl border border-amber-200 flex flex-col max-h-[90vh]">
                <h3 className="text-lg font-black text-emerald-900 mb-6 uppercase tracking-tight">{editingId ? 'Edit Area' : 'Add Area'}</h3>
                <form onSubmit={handleSubmit} className="space-y-4 overflow-y-auto custom-scrollbar flex-1 pr-1">
                    <div className="space-y-1">
                        <label className="text-[9px] font-black text-emerald-800 uppercase px-1">Title</label>
                        <input required type="text" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="w-full bg-emerald-50 border border-emerald-100 rounded-xl p-3 text-xs font-bold outline-none" />
                    </div>
                    <div className="space-y-1">
                        <label className="text-[9px] font-black text-emerald-800 uppercase px-1">Description</label>
                        <textarea required value={formData.desc} onChange={e => setFormData({...formData, desc: e.target.value})} className="w-full bg-emerald-50 border border-emerald-100 rounded-xl p-3 h-20 text-xs font-bold outline-none resize-none" />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                            <label className="text-[9px] font-black text-emerald-800 uppercase px-1">Stats/Label</label>
                            <input required type="text" value={formData.stats} onChange={e => setFormData({...formData, stats: e.target.value})} className="w-full bg-emerald-50 border border-emerald-100 rounded-xl p-3 text-xs font-bold" />
                        </div>
                        <div className="space-y-1">
                            <label className="text-[9px] font-black text-emerald-800 uppercase px-1">Image Pos</label>
                            <select value={formData.imagePosition} onChange={e => setFormData({...formData, imagePosition: e.target.value})} className="w-full bg-emerald-50 border border-emerald-100 rounded-xl p-3 text-xs font-bold">
                                <option value="center">Center</option><option value="top">Top</option><option value="bottom">Bottom</option>
                            </select>
                        </div>
                    </div>
                    <div className="space-y-1">
                        <label className="text-[9px] font-black text-emerald-800 uppercase px-1">Image URL</label>
                        <input required type="url" value={formData.image} onChange={e => setFormData({...formData, image: e.target.value})} className="w-full bg-emerald-50 border border-emerald-100 rounded-xl p-3 text-xs font-bold" />
                    </div>
                    <div className="flex gap-3 pt-4">
                        <button type="button" onClick={() => setShowForm(false)} className="flex-1 py-3 text-emerald-600 font-black text-[10px]">CANCEL</button>
                        <button type="submit" className="flex-1 py-3 bg-emerald-600 text-white font-black rounded-xl text-[10px] shadow-md">SAVE</button>
                    </div>
                </form>
            </div>
          </div>
      )}

      {/* Lightbox */}
      {selectedArea && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/90 backdrop-blur-md animate-in fade-in duration-300" onClick={() => setSelectedArea(null)}>
           <button className="absolute top-6 right-6 z-50 w-10 h-10 rounded-full bg-white/10 hover:bg-rose-600 text-white flex items-center justify-center border border-white/20 transition-all"><i className="fa-solid fa-xmark"></i></button>
           <div className="relative max-w-[90vw] max-h-[85vh] flex items-center justify-center" onClick={(e) => e.stopPropagation()}>
              {isImageLoading && <div className="absolute inset-0 flex items-center justify-center"><div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div></div>}
              <img src={selectedArea.image} alt={selectedArea.title} className={`max-w-full max-h-[85vh] object-contain rounded-lg shadow-2xl transition-all duration-500 ${isImageLoading ? 'opacity-0' : 'opacity-100'}`} onLoad={() => setIsImageLoading(false)} />
              {!isImageLoading && (
                 <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/60 backdrop-blur-md px-4 py-2 rounded-full border border-white/10 text-white text-[10px] font-black uppercase tracking-wider">{selectedArea.title}</div>
              )}
           </div>
        </div>
      )}
    </div>
  );
};

export default FocusAreasView;
