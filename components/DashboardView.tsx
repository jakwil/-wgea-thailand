
import React, { useState } from 'react';
import { WGEARecord, Language } from '../types';
import { translations } from '../translations';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie, Legend } from 'recharts';
import { analyzeAuditData } from '../services/geminiService';

interface DashboardViewProps {
  lang: Language;
  records: WGEARecord[];
}

const DashboardView: React.FC<DashboardViewProps> = ({ lang, records }) => {
  const t = translations[lang];
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<string | null>(null);
  const [showAnalysisModal, setShowAnalysisModal] = useState(false);

  const COLORS = ['#10b981', '#f59e0b', '#3b82f6', '#8b5cf6', '#ef4444'];
  
  const chartData = records.map(r => ({
    name: r.department,
    amount: r.amount / 1000000
  }));

  const categoryDataMap = records.reduce((acc, curr) => {
    acc[curr.category] = (acc[curr.category] || 0) + curr.amount;
    return acc;
  }, {} as Record<string, number>);
  
  const pieChartData = Object.keys(categoryDataMap).map(key => ({
    name: key,
    value: categoryDataMap[key]
  }));

  const handleAuditScan = async () => {
    setIsAnalyzing(true);
    setShowAnalysisModal(true);
    setAnalysisResult(null);
    
    setTimeout(async () => {
      const result = await analyzeAuditData(records, lang);
      setAnalysisResult(result);
      setIsAnalyzing(false);
    }, 1500);
  };

  const handleDownloadPDF = () => {
    if (!analysisResult) return;
    
    // Open a new window for printing to simulate PDF generation
    const printWindow = window.open('', '', 'width=900,height=1200');
    if (printWindow) {
        printWindow.document.write(`
            <html>
            <head>
                <title>WGEA AI Audit Report</title>
                <link href="https://fonts.googleapis.com/css2?family=Sarabun:wght@300;400;600;700&display=swap" rel="stylesheet">
                <style>
                    body { 
                        font-family: 'Sarabun', sans-serif; 
                        padding: 60px; 
                        line-height: 1.8; 
                        color: #1e293b; 
                        max-width: 800px;
                        margin: 0 auto;
                    }
                    .header {
                        border-bottom: 3px solid #d97706;
                        padding-bottom: 20px;
                        margin-bottom: 40px;
                        display: flex;
                        justify-content: space-between;
                        align-items: flex-end;
                    }
                    h1 { 
                        color: #064e3b; 
                        margin: 0;
                        font-size: 24px;
                        font-weight: 700;
                    }
                    .meta { 
                        font-size: 12px; 
                        color: #64748b; 
                        text-align: right;
                    }
                    .content { 
                        white-space: pre-wrap; 
                        font-size: 14px;
                    }
                    strong { color: #064e3b; }
                    /* Markdown-like styling for the raw text */
                    h2 { color: #d97706; margin-top: 30px; border-bottom: 1px solid #e2e8f0; }
                    ul { margin-bottom: 20px; }
                    li { margin-bottom: 8px; }
                    
                    @media print { 
                        body { padding: 0; }
                        @page { margin: 2cm; }
                    }
                </style>
            </head>
            <body>
                <div class="header">
                    <div>
                        <h1>AI Audit Inspector Report</h1>
                        <div style="font-size: 14px; color: #059669; font-weight: bold;">INTOSAI WGEA - Data Analytics</div>
                    </div>
                    <div class="meta">
                        Generated on: ${new Date().toLocaleString('th-TH')}<br>
                        Confidentiality: Internal Use Only
                    </div>
                </div>
                <div class="content">${analysisResult.replace(/\n/g, '<br>').replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/## (.*?)(<br>|$)/g, '<h2>$1</h2>')}</div>
                <script>
                    setTimeout(() => {
                        window.print();
                        window.close();
                    }, 500);
                </script>
            </body>
            </html>
        `);
        printWindow.document.close();
    }
  };

  const handleShare = async () => {
    if (!analysisResult) return;
    
    try {
        if (navigator.share) {
            await navigator.share({
                title: 'WGEA AI Audit Report',
                text: analysisResult,
            });
        } else {
            await navigator.clipboard.writeText(analysisResult);
            alert(lang === 'TH' ? 'คัดลอกรายงานลงคลิปบอร์ดแล้ว' : 'Report copied to clipboard');
        }
    } catch (err) {
        console.error('Share failed:', err);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-12">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-emerald-900 border-l-4 border-amber-400 pl-3 leading-none flex items-center gap-2">
            {t.aiScanTitle}
          </h2>
          <p className="text-xs text-slate-500 font-medium mt-1 pl-4">Real-time budget tracking and anomaly detection</p>
        </div>
        <button 
            onClick={handleAuditScan}
            className="group bg-gradient-to-r from-amber-500 to-amber-600 text-white px-6 py-3 rounded-2xl font-black text-xs shadow-lg shadow-amber-200 hover:scale-105 transition-all flex items-center gap-2 border border-amber-400 ring-2 ring-transparent hover:ring-amber-300/50"
        >
            <i className="fa-solid fa-magnifying-glass-chart group-hover:animate-bounce"></i>
            {t.aiScanBtn}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
        {/* Bar Chart */}
        <div className="bg-white p-6 rounded-[2rem] border border-emerald-100 shadow-xl relative overflow-hidden group hover:shadow-2xl transition-shadow">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500 via-amber-400 to-emerald-500"></div>
          <h3 className="text-xs font-black text-emerald-900 mb-6 uppercase tracking-[0.2em] flex items-center gap-2">
            <span className="w-2 h-2 bg-emerald-500 rounded-full ring-2 ring-emerald-200"></span>
            {lang === 'TH' ? 'งบประมาณรายหน่วยงาน (ล้านบาท)' : 'Budget by Department (M THB)'}
          </h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" fontSize={10} stroke="#64748b" tickMargin={10} />
                <YAxis fontSize={10} stroke="#94a3b8" />
                <Tooltip 
                  contentStyle={{ 
                    fontSize: '10px', 
                    borderRadius: '12px', 
                    border: '1px solid #fbbf24', 
                    boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' 
                  }} 
                  cursor={{fill: '#ecfdf5'}}
                />
                <Bar dataKey="amount" radius={[6, 6, 0, 0]} barSize={32}>
                   {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie Chart */}
        <div className="bg-white p-6 rounded-[2rem] border border-emerald-100 shadow-xl relative overflow-hidden group hover:shadow-2xl transition-shadow">
           <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-amber-400 to-blue-500"></div>
           <h3 className="text-xs font-black text-emerald-900 mb-6 uppercase tracking-[0.2em] flex items-center gap-2">
             <span className="w-2 h-2 bg-blue-500 rounded-full ring-2 ring-blue-200"></span>
             {lang === 'TH' ? 'สัดส่วนงบประมาณตามหมวดหมู่' : 'Budget Distribution by Category'}
           </h3>
           <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieChartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {pieChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                      formatter={(value: number) => `฿${value.toLocaleString()}`}
                      contentStyle={{ 
                        fontSize: '10px', 
                        borderRadius: '12px', 
                        border: '1px solid #fbbf24', 
                        boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' 
                      }} 
                  />
                  <Legend 
                    layout="vertical" 
                    verticalAlign="middle" 
                    align="right"
                    iconType="circle"
                    wrapperStyle={{ fontSize: '10px', fontWeight: 'bold' }}
                  />
                </PieChart>
              </ResponsiveContainer>
           </div>
        </div>
      </div>

      {/* AI Analysis Modal */}
      {showAnalysisModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-emerald-950/80 backdrop-blur-xl animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-2xl rounded-[2.5rem] p-0 shadow-2xl border-2 border-amber-200 relative overflow-hidden flex flex-col max-h-[80vh]">
             <div className="bg-gradient-to-r from-emerald-900 to-emerald-800 p-6 flex items-center justify-between relative overflow-hidden shrink-0">
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/gold-scale.png')] opacity-20"></div>
                <div className="relative z-10 flex items-center gap-4">
                  <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center border border-amber-400/30 backdrop-blur-md">
                     <i className={`fa-solid fa-robot text-xl text-amber-300 ${isAnalyzing ? 'animate-bounce' : ''}`}></i>
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-white tracking-tight">AI Audit Inspector</h3>
                    <p className="text-[10px] text-emerald-200 uppercase tracking-widest">Intelligent Risk Assessment</p>
                  </div>
                </div>
                <button onClick={() => setShowAnalysisModal(false)} className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-all relative z-10">
                   <i className="fa-solid fa-xmark"></i>
                </button>
             </div>

             <div className="p-8 overflow-y-auto custom-scrollbar flex-1 bg-slate-50">
                {isAnalyzing ? (
                   <div className="flex flex-col items-center justify-center h-48 space-y-6">
                      <div className="relative w-20 h-20">
                         <div className="absolute inset-0 border-4 border-emerald-100 rounded-full"></div>
                         <div className="absolute inset-0 border-4 border-amber-400 rounded-full border-t-transparent animate-spin"></div>
                         <i className="fa-solid fa-magnifying-glass absolute inset-0 flex items-center justify-center text-emerald-600 text-2xl animate-pulse"></i>
                      </div>
                      <p className="text-emerald-800 font-bold text-sm animate-pulse uppercase tracking-widest">
                         {lang === 'TH' ? 'กำลังวิเคราะห์ข้อมูล...' : 'Analyzing Audit Data...'}
                      </p>
                   </div>
                ) : (
                   <div className="prose prose-sm max-w-none">
                      <div className="bg-amber-50 border-l-4 border-amber-400 p-4 rounded-r-xl mb-6 shadow-sm">
                         <p className="text-amber-800 text-xs font-bold m-0 flex items-center gap-2">
                            <i className="fa-solid fa-circle-info"></i>
                            {lang === 'TH' ? 'รายงานนี้สร้างโดย AI (Gemini 3) เพื่อประกอบการตัดสินใจเบื้องต้น' : 'Generated by AI (Gemini 3) for preliminary assessment.'}
                         </p>
                      </div>
                      <div className="markdown-content text-slate-700 leading-relaxed font-medium whitespace-pre-line">
                         {analysisResult}
                      </div>
                   </div>
                )}
             </div>

             <div className="p-4 bg-white border-t border-emerald-100 flex justify-between items-center shrink-0">
                <div className="flex gap-2">
                    <button 
                        onClick={handleDownloadPDF}
                        disabled={isAnalyzing || !analysisResult}
                        className="px-4 py-3 bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-emerald-700 font-bold text-xs rounded-xl shadow-sm transition-all flex items-center gap-2 disabled:opacity-50"
                        title="Save as PDF"
                    >
                        <i className="fa-solid fa-file-pdf text-rose-500"></i> PDF
                    </button>
                    <button 
                        onClick={handleShare}
                        disabled={isAnalyzing || !analysisResult}
                        className="px-4 py-3 bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-blue-600 font-bold text-xs rounded-xl shadow-sm transition-all flex items-center gap-2 disabled:opacity-50"
                        title="Share Report"
                    >
                        <i className="fa-solid fa-share-nodes text-blue-500"></i> Share
                    </button>
                </div>
                <button 
                  onClick={() => setShowAnalysisModal(false)}
                  className="px-8 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs rounded-xl shadow-lg shadow-emerald-200 transition-all border-b-4 border-emerald-800 active:scale-95 uppercase tracking-widest"
                >
                  {lang === 'TH' ? 'ปิดหน้ารายงาน' : 'Close Report'}
                </button>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardView;
