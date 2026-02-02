
import React, { useState, useRef } from 'react';
import { Language, DocumentItem } from '../types';
import { translations } from '../translations';

interface DocumentsViewProps {
  lang: Language;
  documents: DocumentItem[];
  isAdmin: boolean;
  onAdd: (doc: DocumentItem) => void;
  onDelete: (id: number | string) => void;
  onMoveDocument?: (index: number, direction: 'up' | 'down') => void;
  onReorderDocuments?: (items: DocumentItem[]) => void;
  onPublish?: () => void;
  isSyncing?: boolean;
}

const DocumentsView: React.FC<DocumentsViewProps> = ({ 
  lang, 
  documents, 
  isAdmin, 
  onAdd, 
  onDelete, 
  onMoveDocument,
  onReorderDocuments,
  onPublish,
  isSyncing
}) => {
  const t = translations[lang];
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState<DocumentItem | null>(null); // State for selected document modal
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Search State
  const [searchTerm, setSearchTerm] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  
  const [formData, setFormData] = useState({
    title: '',
    category: '',
    type: 'PDF'
  });

  const getBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        // Remove data:application/pdf;base64, prefix
        const result = reader.result as string;
        const base64 = result.split(',')[1];
        resolve(base64);
      };
      reader.onerror = error => reject(error);
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const gasUrl = localStorage.getItem('wgea_gas_url');
    const file = fileInputRef.current?.files?.[0];

    if (!file && !gasUrl) {
       // Offline Mode or No File: Just add mock data
       const newDoc: DocumentItem = {
          id: Date.now(),
          title: formData.title,
          category: formData.category,
          type: formData.type,
          size: file ? `${(file.size / 1024 / 1024).toFixed(2)} MB` : '0.0 MB',
          date: new Date().toISOString().split('T')[0],
          url: '#'
       };
       onAdd(newDoc);
       setFormData({ title: '', category: '', type: 'PDF' });
       setShowAddModal(false);
       return;
    }

    if (file && gasUrl) {
       setIsUploading(true);
       try {
         const base64 = await getBase64(file);
         
         // Upload to Google Drive via GAS
         const response = await fetch(gasUrl, {
            method: 'POST',
            body: JSON.stringify({
                action: 'upload',
                folderType: 'documents',
                fileData: base64,
                fileName: file.name,
                mimeType: file.type
            })
         });
         
         const result = await response.json();
         
         if (result.status === 'success') {
            const newDoc: DocumentItem = {
                id: Date.now(),
                title: formData.title,
                category: formData.category,
                type: formData.type,
                size: `${(file.size / 1024 / 1024).toFixed(2)} MB`,
                date: new Date().toISOString().split('T')[0],
                url: result.fileUrl // Store the Drive Link
            };
            onAdd(newDoc);
            setFormData({ title: '', category: '', type: 'PDF' });
            setShowAddModal(false);
            
            // Auto sync to save metadata immediately
            if (onPublish) onPublish();
         } else {
            alert('Upload failed: ' + result.message);
         }
       } catch (error) {
         alert('Error uploading file. Please check your internet connection.');
         console.error(error);
       } finally {
         setIsUploading(false);
       }
    }
  };

  // Drag and Drop Handlers
  const handleDragStart = (e: React.DragEvent<HTMLTableRowElement>, index: number) => {
    if (searchTerm) return; // Disable DnD when searching
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e: React.DragEvent<HTMLTableRowElement>, index: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  const handleDrop = (e: React.DragEvent<HTMLTableRowElement>, dropIndex: number) => {
    e.preventDefault();
    if (draggedIndex === null || searchTerm) return;
    
    if (draggedIndex !== dropIndex && onReorderDocuments) {
       const newItems = [...documents];
       const [draggedItem] = newItems.splice(draggedIndex, 1);
       newItems.splice(dropIndex, 0, draggedItem);
       onReorderDocuments(newItems);
    }
    setDraggedIndex(null);
  };

  // Filter documents for search
  const filteredDocs = documents.filter(doc => 
    searchTerm.trim() !== '' && (
        doc.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
        doc.category.toLowerCase().includes(searchTerm.toLowerCase())
    )
  );

  const handleSearchSelect = (doc: DocumentItem) => {
      setSelectedDoc(doc);
      setSearchTerm('');
      setIsSearchFocused(false);
  };

  // Decide display items
  const displayDocs = searchTerm ? filteredDocs : documents;

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-amber-50 rounded-2xl flex items-center justify-center text-amber-500 text-xl border border-amber-200 shadow-sm shrink-0">
            <i className="fa-solid fa-folder-open"></i>
          </div>
          <div>
            <h2 className="text-2xl font-black text-emerald-900 leading-none">{t.docTitle}</h2>
            <p className="text-xs text-slate-500 font-medium mt-1">
              {t.docSubtitle} 
              {isAdmin && !searchTerm && <span className="text-amber-600 ml-2 font-bold hidden sm:inline">(Admin: Drag rows to reorder)</span>}
            </p>
          </div>
        </div>
        
        {/* Right Controls: Search + Actions */}
        <div className="flex items-center gap-3 w-full md:w-auto">
             {/* Search Bar */}
             <div className="relative flex-1 md:w-64 z-20">
                <i className="fa-solid fa-magnifying-glass absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs"></i>
                <input 
                    type="text" 
                    placeholder={lang === 'TH' ? 'ค้นหาเอกสาร...' : 'Search documents...'}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    onFocus={() => setIsSearchFocused(true)}
                    onBlur={() => setTimeout(() => setIsSearchFocused(false), 200)}
                    className="w-full bg-white border border-emerald-100 rounded-xl py-2 pl-9 pr-3 text-xs font-bold focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 shadow-sm transition-all"
                />
                
                {/* Search Dropdown Results */}
                {isSearchFocused && searchTerm && (
                    <div className="absolute top-full left-0 w-full mt-2 bg-white rounded-xl shadow-xl border border-emerald-100 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200 max-h-60 overflow-y-auto custom-scrollbar">
                        {filteredDocs.length > 0 ? (
                            filteredDocs.map(doc => (
                                <button 
                                    key={doc.id}
                                    onClick={() => handleSearchSelect(doc)}
                                    className="w-full text-left p-3 hover:bg-emerald-50 border-b border-emerald-50 last:border-0 transition-colors group"
                                >
                                    <div className="flex justify-between items-start">
                                        <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded uppercase ${
                                            doc.type === 'PDF' ? 'bg-rose-100 text-rose-700' :
                                            'bg-blue-100 text-blue-700'
                                        }`}>{doc.type}</span>
                                        <span className="text-[9px] text-slate-400 font-mono">{doc.size}</span>
                                    </div>
                                    <div className="font-bold text-emerald-900 text-xs mt-1 group-hover:text-emerald-700 truncate">{doc.title}</div>
                                    <div className="text-[10px] text-slate-400 mt-0.5 truncate">{doc.category}</div>
                                </button>
                            ))
                        ) : (
                            <div className="p-4 text-center text-slate-400 text-xs font-medium">
                                {lang === 'TH' ? 'ไม่พบเอกสาร' : 'No documents found'}
                            </div>
                        )}
                    </div>
                )}
             </div>

            {isAdmin && (
            <div className="flex gap-2 shrink-0">
                <button 
                    onClick={() => setShowAddModal(true)}
                    className="bg-emerald-600 text-white w-9 h-9 md:w-auto md:px-5 md:py-2 rounded-2xl font-black text-xs hover:bg-emerald-700 shadow-lg shadow-emerald-100 flex items-center justify-center transition-all active:scale-95 border-b-2 border-emerald-800"
                    title={t.addDoc}
                >
                    <i className="fa-solid fa-plus md:mr-2 text-amber-300"></i> <span className="hidden md:inline">{t.addDoc}</span>
                </button>
            </div>
            )}
        </div>
      </div>

      <div className="bg-white rounded-[2rem] border border-emerald-100 shadow-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-emerald-50/80 text-emerald-900 uppercase text-[10px] font-black tracking-widest border-b-2 border-amber-400/50">
              <tr>
                <th className="px-8 py-5">Document Name</th>
                <th className="px-8 py-5">Category</th>
                <th className="px-8 py-5">Date</th>
                <th className="px-8 py-5 text-right">Size</th>
                <th className="px-8 py-5 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-emerald-50">
              {displayDocs.map((doc, index) => (
                <tr 
                  key={doc.id} 
                  draggable={isAdmin && !searchTerm}
                  onDragStart={(e) => isAdmin && handleDragStart(e, index)}
                  onDragOver={(e) => isAdmin && handleDragOver(e, index)}
                  onDrop={(e) => isAdmin && handleDrop(e, index)}
                  className={`hover:bg-amber-50/40 transition-colors group ${
                    isAdmin && !searchTerm ? 'cursor-move' : ''
                  } ${draggedIndex === index ? 'opacity-40 bg-amber-100' : ''}`}
                >
                  <td className="px-8 py-5">
                    <div 
                      className="flex items-center gap-3 cursor-pointer group/title"
                      onClick={() => setSelectedDoc(doc)} 
                    >
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold border transition-transform group-hover/title:scale-110 ${
                        doc.type === 'PDF' ? 'bg-rose-50 text-rose-600 border-rose-100' : 
                        doc.category === 'Newsletter' ? 'bg-green-50 text-green-600 border-green-100' :
                        'bg-blue-50 text-blue-600 border-blue-100'
                      }`}>
                        {doc.type === 'PDF' ? 'PDF' : 'DOC'}
                      </div>
                      <span className="font-bold text-emerald-900 text-sm group-hover/title:text-emerald-600 group-hover/title:underline decoration-amber-400 decoration-2 underline-offset-4 transition-all">
                        {doc.title}
                      </span>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <span className="px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest bg-emerald-100 text-emerald-700 border border-emerald-200">
                      {doc.category}
                    </span>
                  </td>
                  <td className="px-8 py-5 text-xs text-slate-500 font-medium">{doc.date}</td>
                  <td className="px-8 py-5 text-xs text-slate-400 font-mono text-right">{doc.size}</td>
                  <td className="px-8 py-5 text-center">
                    <div className="flex justify-center gap-2">
                        {doc.url ? (
                            <button 
                                onClick={() => setSelectedDoc(doc)}
                                className="w-8 h-8 rounded-full bg-white border border-emerald-200 text-emerald-600 hover:bg-emerald-600 hover:text-white hover:border-emerald-600 transition-all shadow-sm flex items-center justify-center"
                                title="View Details"
                            >
                                <i className="fa-solid fa-eye text-xs"></i>
                            </button>
                        ) : (
                             <button className="w-8 h-8 rounded-full bg-slate-50 border border-slate-200 text-slate-300 cursor-not-allowed">
                                <i className="fa-solid fa-eye-slash text-xs"></i>
                             </button>
                        )}

                        {isAdmin && (
                            <>
                                <button 
                                    onClick={() => onDelete(doc.id)}
                                    className="w-8 h-8 rounded-full bg-white border border-rose-200 text-rose-500 hover:bg-rose-500 hover:text-white transition-all shadow-sm"
                                >
                                    <i className="fa-solid fa-trash text-xs"></i>
                                </button>
                            </>
                        )}
                    </div>
                  </td>
                </tr>
              ))}
              {displayDocs.length === 0 && (
                <tr>
                    <td colSpan={5} className="text-center py-10 text-slate-400 font-bold text-xs uppercase tracking-widest">No Documents Found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Document Detail Modal (New) */}
      {selectedDoc && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-emerald-950/80 backdrop-blur-xl animate-in fade-in duration-300">
           <div className="bg-white w-full max-w-lg rounded-[2.5rem] p-0 shadow-2xl border-2 border-amber-200 relative overflow-hidden flex flex-col">
              {/* Header */}
              <div className="bg-emerald-50 p-8 flex flex-col items-center justify-center relative border-b border-emerald-100">
                  <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-400 via-amber-400 to-emerald-400"></div>
                  
                  <div className={`w-20 h-20 rounded-3xl flex items-center justify-center text-3xl font-bold shadow-lg mb-4 ${
                     selectedDoc.type === 'PDF' ? 'bg-rose-100 text-rose-500 border-2 border-rose-200' :
                     selectedDoc.category === 'Newsletter' ? 'bg-green-100 text-green-500 border-2 border-green-200' :
                     'bg-blue-100 text-blue-500 border-2 border-blue-200'
                  }`}>
                      {selectedDoc.type === 'PDF' ? <i className="fa-solid fa-file-pdf"></i> : <i className="fa-solid fa-file-lines"></i>}
                  </div>
                  <div className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">{selectedDoc.category}</div>
                  <h3 className="text-xl font-black text-emerald-900 text-center leading-tight px-4">{selectedDoc.title}</h3>
              </div>
              
              {/* Details Body */}
              <div className="p-8 space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                      <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                          <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-1">File Type</label>
                          <span className="text-sm font-bold text-emerald-800">{selectedDoc.type}</span>
                      </div>
                      <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                          <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-1">File Size</label>
                          <span className="text-sm font-bold text-emerald-800">{selectedDoc.size}</span>
                      </div>
                      <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                          <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-1">Uploaded Date</label>
                          <span className="text-sm font-bold text-emerald-800">{selectedDoc.date}</span>
                      </div>
                      <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                          <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-1">ID Ref</label>
                          <span className="text-sm font-bold text-emerald-800">#{selectedDoc.id}</span>
                      </div>
                  </div>
                  
                  <div className="flex gap-3 pt-4">
                      <button 
                         onClick={() => setSelectedDoc(null)}
                         className="flex-1 py-4 bg-white text-slate-500 font-bold text-xs rounded-2xl hover:bg-slate-50 border border-slate-200 transition-all"
                      >
                          Close
                      </button>
                      <a 
                         href={selectedDoc.url}
                         target="_blank"
                         rel="noopener noreferrer"
                         className="flex-1 py-4 bg-emerald-600 text-white font-black text-xs rounded-2xl shadow-xl shadow-emerald-200 hover:bg-emerald-700 hover:shadow-2xl transition-all border-b-4 border-emerald-800 flex items-center justify-center gap-2 active:scale-95"
                      >
                          <i className="fa-solid fa-cloud-arrow-down"></i> Open / Download
                      </a>
                  </div>
              </div>
           </div>
        </div>
      )}

      {/* Add Document Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-emerald-950/80 backdrop-blur-xl animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-md rounded-[2rem] p-8 shadow-2xl border border-amber-200 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-emerald-500 via-amber-400 to-emerald-500"></div>
            
            <h3 className="text-xl font-black text-emerald-900 mb-6">{t.addDoc}</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-black text-emerald-800 uppercase tracking-widest px-1">{t.docName}</label>
                <input required type="text" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})}
                    className="w-full bg-emerald-50 border-2 border-emerald-100 rounded-2xl p-4 text-xs font-bold outline-none focus:border-amber-400 focus:bg-white transition-all" />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-emerald-800 uppercase tracking-widest px-1">{t.docCategory}</label>
                <input required type="text" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})}
                    placeholder="e.g. Standard, Report, Newsletter"
                    className="w-full bg-emerald-50 border-2 border-emerald-100 rounded-2xl p-4 text-xs font-bold outline-none focus:border-amber-400 focus:bg-white transition-all" />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-emerald-800 uppercase tracking-widest px-1">{t.docType}</label>
                <select value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})}
                    className="w-full bg-emerald-50 border-2 border-emerald-100 rounded-2xl p-4 text-xs font-bold outline-none focus:border-amber-400 focus:bg-white transition-all">
                    <option value="PDF">PDF Document</option>
                    <option value="DOCX">Word Document</option>
                    <option value="XLSX">Excel Sheet</option>
                </select>
              </div>
              
              {/* File Input */}
              <div className="space-y-1 pt-2">
                <label className="text-[10px] font-black text-emerald-800 uppercase tracking-widest px-1">Upload File (PDF/DOC)</label>
                <input 
                    type="file" 
                    accept=".pdf,.doc,.docx,.xls,.xlsx"
                    ref={fileInputRef}
                    required
                    className="w-full text-xs file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-black file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100"
                />
                <p className="text-[9px] text-amber-600 mt-1">* File will be uploaded to Google Drive folder</p>
              </div>

              <div className="flex gap-4 pt-4">
                <button type="button" onClick={() => setShowAddModal(false)} disabled={isUploading} className="flex-1 py-4 text-emerald-600 font-black text-xs hover:bg-emerald-50 rounded-2xl transition-all disabled:opacity-50">
                  {t.cancel}
                </button>
                <button type="submit" disabled={isUploading} className="flex-1 py-4 bg-emerald-600 text-white font-black rounded-2xl text-xs shadow-xl shadow-emerald-100 hover:bg-emerald-700 transition-all active:scale-95 border-b-4 border-emerald-800 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-wait">
                  {isUploading ? <i className="fa-solid fa-circle-notch animate-spin"></i> : t.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DocumentsView;
