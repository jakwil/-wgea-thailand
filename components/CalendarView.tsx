
import React, { useState, useMemo } from 'react';
import { Language, CalendarEvent } from '../types';
import { translations } from '../translations';

interface CalendarViewProps {
  lang: Language;
  events: CalendarEvent[];
  isAdmin: boolean;
  onAddEvent: (event: CalendarEvent) => void;
  onDeleteEvent: (id: string) => void;
}

const CalendarView: React.FC<CalendarViewProps> = ({ lang, events, isAdmin, onAddEvent, onDeleteEvent }) => {
  const t = translations[lang];
  const now = new Date();
  
  // State for current view
  const [viewMonth, setViewMonth] = useState(now.getMonth());
  const [viewYear, setViewYear] = useState(now.getFullYear());

  const [showAddModal, setShowAddModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    location: '',
    time: '',
    type: 'meeting' as 'start' | 'visit' | 'deadline' | 'meeting',
    featured: false,
    link: ''
  });

  // Search State
  const [searchTerm, setSearchTerm] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  // Calendar Logic
  const monthNames = useMemo(() => lang === 'TH' 
    ? ["มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน", "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม"]
    : ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]
  , [lang]);

  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstDayOfMonth = new Date(viewYear, viewMonth, 1).getDay();
  const calendarDays = Array.from({ length: 42 }, (_, i) => {
    const dayNum = i - firstDayOfMonth + 1;
    return dayNum > 0 && dayNum <= daysInMonth ? dayNum : null;
  });

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear(prev => prev - 1);
    } else {
      setViewMonth(prev => prev - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear(prev => prev + 1);
    } else {
      setViewMonth(prev => prev + 1);
    }
  };

  const handleDayClick = (dayNum: number | null) => {
    if (!dayNum) return;
    const dayEvents = events.filter(e => e.day === dayNum && e.month === viewMonth && e.year === viewYear);

    if (isAdmin) {
      setSelectedDay(dayNum);
      setFormData({ title: '', location: '', time: '', type: 'meeting', featured: false, link: '' });
      setShowAddModal(true);
    } else if (dayEvents.length > 0) {
      setSelectedDay(dayNum);
      setShowViewModal(true);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedDay === null) return;
    
    const newEvent: CalendarEvent = {
        id: Date.now().toString(),
        day: selectedDay,
        month: viewMonth,
        year: viewYear,
        title: formData.title,
        location: formData.location,
        time: formData.time,
        type: formData.type,
        featured: formData.featured,
        link: formData.link
    };
    onAddEvent(newEvent);
    setShowAddModal(false);
  };

  const viewEvents = selectedDay ? events.filter(e => e.day === selectedDay && e.month === viewMonth && e.year === viewYear) : [];
  const filteredEvents = events.filter(e => 
    searchTerm.trim() !== '' && (
        e.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
        e.location.toLowerCase().includes(searchTerm.toLowerCase())
    )
  );

  const handleSearchSelect = (event: CalendarEvent) => {
      setViewMonth(event.month);
      setViewYear(event.year);
      setSelectedDay(event.day);
      setSearchTerm('');
      setIsSearchFocused(false);
      setShowViewModal(true);
  };

  const availableYears = Array.from({ length: 10 }, (_, i) => now.getFullYear() + i);

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-amber-50 rounded-2xl flex items-center justify-center text-amber-500 text-xl border border-amber-200 shadow-sm shrink-0">
            <i className="fa-solid fa-calendar-check"></i>
            </div>
            <div>
            <h2 className="text-2xl font-black text-emerald-900 leading-none">{t.calTitle}</h2>
            <p className="text-xs text-slate-500 font-medium mt-1">
              {monthNames[viewMonth]} {viewYear} 
              {isAdmin 
                ? <span className="text-amber-600 font-bold ml-2 hidden sm:inline">(Admin Mode: Click day to add event)</span>
                : <span className="text-emerald-600 font-bold ml-2 hidden sm:inline">(Click highlighted days to view details)</span>
              }
            </p>
            </div>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
             <div className="relative flex-1 md:w-64 z-20">
                <i className="fa-solid fa-magnifying-glass absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs"></i>
                <input 
                    type="text" 
                    placeholder={lang === 'TH' ? 'ค้นหากิจกรรม...' : 'Search events...'}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    onFocus={() => setIsSearchFocused(true)}
                    onBlur={() => setTimeout(() => setIsSearchFocused(false), 200)}
                    className="w-full bg-white border border-emerald-100 rounded-xl py-2 pl-9 pr-3 text-xs font-bold focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 shadow-sm transition-all"
                />
                
                {isSearchFocused && searchTerm && (
                    <div className="absolute top-full left-0 w-full mt-2 bg-white rounded-xl shadow-xl border border-emerald-100 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200 max-h-60 overflow-y-auto custom-scrollbar">
                        {filteredEvents.length > 0 ? (
                            filteredEvents.map(event => (
                                <button 
                                    key={event.id}
                                    onClick={() => handleSearchSelect(event)}
                                    className="w-full text-left p-3 hover:bg-emerald-50 border-b border-emerald-50 last:border-0 transition-colors group"
                                >
                                    <div className="flex justify-between items-start">
                                        <span className="text-[10px] font-black text-amber-500 uppercase tracking-widest">
                                            {event.day} {monthNames[event.month]} {event.year}
                                        </span>
                                        <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded uppercase ${
                                            event.type === 'start' ? 'bg-emerald-100 text-emerald-700' :
                                            event.type === 'deadline' ? 'bg-rose-100 text-rose-700' :
                                            event.type === 'visit' ? 'bg-amber-100 text-amber-700' :
                                            'bg-blue-100 text-blue-700'
                                        }`}>{event.type}</span>
                                    </div>
                                    <div className="font-bold text-emerald-900 text-xs mt-1 group-hover:text-emerald-700 truncate">{event.title}</div>
                                    <div className="text-[10px] text-slate-400 mt-0.5 truncate"><i className="fa-solid fa-location-dot mr-1"></i>{event.location}</div>
                                </button>
                            ))
                        ) : (
                            <div className="p-4 text-center text-slate-400 text-xs font-medium">
                                {lang === 'TH' ? 'ไม่พบกิจกรรม' : 'No events found'}
                            </div>
                        )}
                    </div>
                )}
             </div>

             <div className="flex gap-2 shrink-0">
                 <button onClick={handlePrevMonth} className="w-8 h-8 rounded-full bg-white border border-emerald-200 text-emerald-600 hover:bg-emerald-50 flex items-center justify-center transition-colors"><i className="fa-solid fa-chevron-left text-xs"></i></button>
                 
                 <div className="flex gap-1 items-center bg-white border border-emerald-100 rounded-xl px-2">
                    <select value={viewMonth} onChange={(e) => setViewMonth(parseInt(e.target.value))} className="bg-transparent text-[10px] font-black uppercase text-emerald-800 outline-none">
                        {monthNames.map((name, i) => <option key={i} value={i}>{name}</option>)}
                    </select>
                    <select value={viewYear} onChange={(e) => setViewYear(parseInt(e.target.value))} className="bg-transparent text-[10px] font-black text-emerald-800 outline-none">
                        {availableYears.map(y => <option key={y} value={y}>{y}</option>)}
                    </select>
                 </div>

                 <button onClick={handleNextMonth} className="w-8 h-8 rounded-full bg-white border border-emerald-200 text-emerald-600 hover:bg-emerald-50 flex items-center justify-center transition-colors"><i className="fa-solid fa-chevron-right text-xs"></i></button>
            </div>
        </div>
      </div>

      <div className="bg-white rounded-[2rem] border border-emerald-100 shadow-xl overflow-hidden p-6">
        <div className="grid grid-cols-7 gap-2 mb-4 text-center">
            {['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map(day => (
                <div key={day} className="text-[10px] font-black text-amber-600 uppercase tracking-widest">{day}</div>
            ))}
        </div>
        <div className="grid grid-cols-7 gap-2 min-h-[400px]">
            {calendarDays.map((dayNum, i) => {
                const dayEvents = dayNum ? events.filter(e => e.day === dayNum && e.month === viewMonth && e.year === viewYear) : [];
                const hasEvents = dayEvents.length > 0;
                const isClickable = isAdmin || hasEvents;
                const isToday = dayNum === now.getDate() && viewMonth === now.getMonth() && viewYear === now.getFullYear();
                
                return (
                    <div 
                        key={i} 
                        onClick={() => handleDayClick(dayNum)}
                        className={`rounded-xl border border-slate-50 p-2 relative group transition-all min-h-[80px] flex flex-col gap-1 
                            ${isClickable ? 'cursor-pointer hover:border-amber-300 hover:bg-amber-50/20' : ''}
                            ${hasEvents ? 'bg-amber-50/10' : 'bg-white'}
                            ${!dayNum ? 'opacity-0 pointer-events-none' : ''}
                            ${isToday ? 'ring-2 ring-amber-400' : ''}
                        `}
                    >
                        <span className={`text-xs font-bold ${hasEvents ? 'text-amber-600' : 'text-slate-700'}`}>{dayNum}</span>
                        {dayEvents.map(event => (
                            <div key={event.id} className={`p-1.5 rounded-lg text-[8px] font-bold border shadow-sm relative group/event truncate ${
                                event.type === 'start' ? 'bg-emerald-100 text-emerald-800 border-emerald-200' :
                                event.type === 'deadline' ? 'bg-rose-100 text-rose-800 border-rose-200' :
                                event.type === 'visit' ? 'bg-amber-100 text-amber-800 border-amber-200' :
                                'bg-blue-100 text-blue-800 border-blue-200'
                            }`}>
                                {event.featured && <i className="fa-solid fa-star text-[6px] text-amber-500 mr-1"></i>}
                                {event.title}
                                {isAdmin && (
                                    <button 
                                        onClick={(e) => { e.stopPropagation(); onDeleteEvent(event.id); }}
                                        className="absolute -top-1 -right-1 w-4 h-4 bg-rose-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover/event:opacity-100 transition-opacity hover:scale-110 z-10"
                                    >
                                        <i className="fa-solid fa-xmark text-[8px]"></i>
                                    </button>
                                )}
                            </div>
                        ))}
                    </div>
                );
            })}
        </div>
      </div>

       {showAddModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-emerald-950/80 backdrop-blur-xl animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-md rounded-[2rem] p-8 shadow-2xl border border-amber-200 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-emerald-500 via-amber-400 to-emerald-500"></div>
            
            <h3 className="text-xl font-black text-emerald-900 mb-6">{t.addEvent} : {selectedDay} {monthNames[viewMonth]} {viewYear}</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-black text-emerald-800 uppercase tracking-widest px-1">{t.eventTitle}</label>
                <input required type="text" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})}
                    className="w-full bg-emerald-50 border-2 border-emerald-100 rounded-2xl p-4 text-xs font-bold outline-none focus:border-amber-400 focus:bg-white transition-all" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-emerald-800 uppercase tracking-widest px-1">{t.eventTime}</label>
                    <input required type="text" value={formData.time} onChange={e => setFormData({...formData, time: e.target.value})}
                        placeholder="09:00 AM"
                        className="w-full bg-emerald-50 border-2 border-emerald-100 rounded-2xl p-4 text-xs font-bold outline-none focus:border-amber-400 focus:bg-white transition-all" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-emerald-800 uppercase tracking-widest px-1">{t.eventType}</label>
                    <select value={formData.type} onChange={e => setFormData({...formData, type: e.target.value as any})}
                        className="w-full bg-emerald-50 border-2 border-emerald-100 rounded-2xl p-4 text-xs font-bold outline-none focus:border-amber-400 focus:bg-white transition-all">
                        <option value="meeting">Meeting</option>
                        <option value="start">Audit Start</option>
                        <option value="visit">Site Visit</option>
                        <option value="deadline">Deadline</option>
                    </select>
                  </div>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-emerald-800 uppercase tracking-widest px-1">{t.eventLocation}</label>
                <input required type="text" value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})}
                    className="w-full bg-emerald-50 border-2 border-emerald-100 rounded-2xl p-4 text-xs font-bold outline-none focus:border-amber-400 focus:bg-white transition-all" />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black text-emerald-800 uppercase tracking-widest px-1">{lang === 'TH' ? 'ลิงก์ภายนอก / Google Drive' : 'External Link / Google Drive'}</label>
                <input type="url" value={formData.link} onChange={e => setFormData({...formData, link: e.target.value})}
                    placeholder="https://drive.google.com/..."
                    className="w-full bg-emerald-50 border-2 border-emerald-100 rounded-2xl p-4 text-xs font-bold outline-none focus:border-blue-400 focus:bg-white transition-all" />
              </div>
              
              <div className="flex items-center gap-3 p-4 bg-emerald-50 rounded-2xl border border-emerald-100">
                <input 
                  type="checkbox" 
                  id="featuredToggle" 
                  checked={formData.featured}
                  onChange={e => setFormData({...formData, featured: e.target.checked})}
                  className="w-5 h-5 accent-emerald-600 rounded-lg cursor-pointer"
                />
                <label htmlFor="featuredToggle" className="text-xs font-bold text-emerald-900 cursor-pointer">
                  {lang === 'TH' ? 'แสดงข้อมูลที่หน้าแรก ( Featured Alert )' : 'Show on Home Page ( Featured Alert )'}
                </label>
              </div>

              <div className="flex gap-4 pt-4">
                <button type="button" onClick={() => setShowAddModal(false)} className="flex-1 py-4 text-emerald-600 font-black text-xs hover:bg-emerald-50 rounded-2xl transition-all">
                  {t.cancel}
                </button>
                <button type="submit" className="flex-1 py-4 bg-emerald-600 text-white font-black rounded-2xl text-xs shadow-xl shadow-emerald-100 hover:bg-emerald-700 transition-all active:scale-95 border-b-4 border-emerald-800">
                  {t.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showViewModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-emerald-950/60 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-md rounded-[2.5rem] p-0 shadow-2xl border border-amber-200 relative overflow-hidden flex flex-col max-h-[80vh]">
            <div className="bg-emerald-600 p-6 relative overflow-hidden">
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/gold-scale.png')] opacity-10"></div>
                <div className="relative z-10 flex justify-between items-start">
                    <div>
                        <h3 className="text-xl font-black text-white">{lang === 'TH' ? 'รายละเอียดกิจกรรม' : 'Event Details'}</h3>
                        <p className="text-emerald-100 text-xs font-bold uppercase tracking-widest mt-1">
                            {selectedDay} {monthNames[viewMonth]} {viewYear}
                        </p>
                    </div>
                    <button onClick={() => setShowViewModal(false)} className="w-8 h-8 rounded-full bg-white/20 text-white hover:bg-white/30 transition-all flex items-center justify-center backdrop-blur-md">
                        <i className="fa-solid fa-xmark"></i>
                    </button>
                </div>
            </div>

            <div className="p-6 overflow-y-auto space-y-3 custom-scrollbar bg-slate-50 flex-1">
                {viewEvents.length > 0 ? viewEvents.map(event => (
                    <div key={event.id} className="p-5 rounded-2xl bg-white border border-emerald-50 shadow-sm flex flex-col gap-3 relative overflow-hidden group hover:shadow-md transition-all">
                        <div className={`absolute top-0 left-0 bottom-0 w-1.5 ${
                                event.type === 'start' ? 'bg-emerald-500' :
                                event.type === 'deadline' ? 'bg-rose-500' :
                                event.type === 'visit' ? 'bg-amber-500' :
                                'bg-blue-500'
                            }`}></div>
                        
                        <div className="pl-2">
                             <div className="flex justify-between items-start mb-1">
                                <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-md border ${
                                    event.type === 'start' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
                                    event.type === 'deadline' ? 'bg-rose-50 text-rose-600 border-rose-100' :
                                    event.type === 'visit' ? 'bg-amber-50 text-amber-600 border-amber-100' :
                                    'bg-blue-50 text-blue-600 border-blue-100'
                                }`}>
                                    {event.type.toUpperCase()}
                                </span>
                             </div>
                            <h4 className="font-black text-emerald-900 text-base leading-tight mb-2">
                                {event.featured && <i className="fa-solid fa-star text-amber-500 mr-2"></i>}
                                {event.title}
                            </h4>
                            <div className="space-y-1.5 mb-4">
                                <div className="flex items-center gap-2 text-slate-500 text-xs font-bold">
                                    <div className="w-5 h-5 rounded-full bg-slate-100 flex items-center justify-center text-amber-500">
                                        <i className="fa-regular fa-clock text-[10px]"></i>
                                    </div>
                                    {event.time}
                                </div>
                                <div className="flex items-center gap-2 text-slate-500 text-xs font-bold">
                                    <div className="w-5 h-5 rounded-full bg-slate-100 flex items-center justify-center text-emerald-500">
                                        <i className="fa-solid fa-location-dot text-[10px]"></i>
                                    </div>
                                    {event.location}
                                </div>
                            </div>

                            {event.link && (
                                <a 
                                  href={event.link} 
                                  target="_blank" 
                                  rel="noopener noreferrer"
                                  className="w-full py-3 bg-blue-50 text-blue-600 border border-blue-100 rounded-xl font-black text-[10px] flex items-center justify-center gap-2 hover:bg-blue-600 hover:text-white transition-all shadow-sm"
                                >
                                    <i className="fa-solid fa-up-right-from-square"></i>
                                    {lang === 'TH' ? 'เปิดลิงก์ข้อมูลเพิ่มเติม' : 'OPEN EXTERNAL LINK'}
                                </a>
                            )}
                        </div>
                    </div>
                )) : (
                    <div className="text-center py-10 text-slate-400 font-bold">No events</div>
                )}
            </div>

            <div className="p-4 bg-white border-t border-emerald-50">
                <button onClick={() => setShowViewModal(false)} className="w-full py-3 bg-emerald-600 text-white font-black text-xs rounded-xl hover:bg-emerald-700 shadow-lg shadow-emerald-100 transition-all uppercase tracking-widest">
                  {lang === 'TH' ? 'ปิด' : 'Close'}
                </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CalendarView;
