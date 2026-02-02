
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Language } from '../types';
import { translations } from '../translations';

interface SiteSurveyViewProps {
  lang: Language;
  onBack: () => void;
}

// Global declaration for Google Maps to avoid TS errors
declare global {
  interface Window {
    google: any;
    initMap: () => void;
  }
}

const SiteSurveyView: React.FC<SiteSurveyViewProps> = ({ lang, onBack }) => {
  const t = translations[lang];
  const mapRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  
  // State
  const [map, setMap] = useState<any>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [markers, setMarkers] = useState<any[]>([]);
  const [polyPath, setPolyPath] = useState<any[]>([]); // Array of {lat, lng}
  const [polygon, setPolygon] = useState<any>(null);
  const [areaSqM, setAreaSqM] = useState<number>(0);
  const [isMapLoaded, setIsMapLoaded] = useState(false);
  const [mapError, setMapError] = useState<string | null>(null);

  // --- CONFIG: ENTER YOUR GOOGLE MAPS API KEY HERE ---
  // Ensure enabled APIs: Maps JavaScript API, Places API, Geometry API
  const GOOGLE_MAPS_API_KEY = ""; 

  // Load Google Maps Script
  useEffect(() => {
    if (!GOOGLE_MAPS_API_KEY) {
        setMapError("Please configure Google Maps API Key in SiteSurveyView.tsx");
        return;
    }

    if (window.google && window.google.maps) {
      setIsMapLoaded(true);
      return;
    }

    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${GOOGLE_MAPS_API_KEY}&libraries=places,geometry`;
    script.async = true;
    script.defer = true;
    script.onload = () => setIsMapLoaded(true);
    script.onerror = () => setMapError("Failed to load Google Maps API");
    document.body.appendChild(script);

    return () => {
      // Cleanup script if needed (usually leave it for SPA)
    };
  }, []);

  // Initialize Map
  useEffect(() => {
    if (isMapLoaded && mapRef.current && !map) {
      const initMap = new window.google.maps.Map(mapRef.current, {
        center: { lat: 13.7563, lng: 100.5018 }, // Bangkok
        zoom: 16,
        mapTypeId: 'hybrid', // Hybrid View
        disableDefaultUI: true, // We will build custom UI
        tilt: 0, // Start in 2D
      });

      setMap(initMap);

      // Search Box
      if (searchInputRef.current) {
        const autocomplete = new window.google.maps.places.Autocomplete(searchInputRef.current);
        autocomplete.bindTo("bounds", initMap);

        autocomplete.addListener("place_changed", () => {
          const place = autocomplete.getPlace();
          if (!place.geometry || !place.geometry.location) return;

          if (place.geometry.viewport) {
            initMap.fitBounds(place.geometry.viewport);
          } else {
            initMap.setCenter(place.geometry.location);
            initMap.setZoom(17);
          }
        });
      }

      // Map Click Listener for Drawing
      initMap.addListener("click", (e: any) => {
        // We handle click logic via a ref to access current isDrawing state inside listener?
        // Actually, better to use the effect hook dependent on isDrawing, 
        // OR simply check a ref. Let's use a mutable ref for the listener logic or simple state check in scope.
      });
    }
  }, [isMapLoaded, map]);

  // Handle Drawing Logic
  useEffect(() => {
    if (!map) return;

    const listener = map.addListener("click", (e: any) => {
      if (!isDrawing) return;

      const lat = e.latLng.lat();
      const lng = e.latLng.lng();
      const newPoint = { lat, lng };

      // Add Marker
      const marker = new window.google.maps.Marker({
        position: newPoint,
        map: map,
        icon: {
            path: window.google.maps.SymbolPath.CIRCLE,
            scale: 5,
            fillColor: "#fbbf24", // Amber-400
            fillOpacity: 1,
            strokeWeight: 2,
            strokeColor: "#ffffff",
        },
      });

      setMarkers(prev => [...prev, marker]);
      setPolyPath(prev => {
        const newPath = [...prev, newPoint];
        updatePolygon(newPath);
        return newPath;
      });
    });

    return () => {
      window.google.maps.event.removeListener(listener);
    };
  }, [map, isDrawing]);

  const updatePolygon = (path: any[]) => {
    // Remove old polygon
    if (polygon) polygon.setMap(null);

    if (path.length > 0) {
      const newPoly = new window.google.maps.Polygon({
        paths: path,
        strokeColor: "#10b981", // Emerald-500
        strokeOpacity: 0.8,
        strokeWeight: 3,
        fillColor: "#10b981",
        fillOpacity: 0.35,
        map: map,
      });
      setPolygon(newPoly);

      // Calculate Area (if closed loop >= 3 points)
      if (path.length >= 3) {
         const area = window.google.maps.geometry.spherical.computeArea(newPoly.getPath());
         setAreaSqM(area);
      } else {
         setAreaSqM(0);
      }
    }
  };

  const clearAll = () => {
    markers.forEach(m => m.setMap(null));
    if (polygon) polygon.setMap(null);
    setMarkers([]);
    setPolyPath([]);
    setPolygon(null);
    setAreaSqM(0);
    setIsDrawing(false);
  };

  const toggleTilt = () => {
      if(!map) return;
      const currentTilt = map.getTilt();
      map.setTilt(currentTilt === 0 ? 45 : 0);
  };

  // Unit Conversion
  const formatRai = (sqm: number) => {
      const rai = Math.floor(sqm / 1600);
      const rem1 = sqm % 1600;
      const ngan = Math.floor(rem1 / 400);
      const rem2 = rem1 % 400;
      const wah = rem2 / 4;
      return `${rai}-${ngan}-${wah.toFixed(1)}`;
  };

  const exportData = () => {
      if (polyPath.length === 0) return;
      
      const csvContent = "data:text/csv;charset=utf-8," 
          + "Latitude,Longitude\n"
          + polyPath.map(p => `${p.lat},${p.lng}`).join("\n");
      
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", "site_survey_coordinates.csv");
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
  };

  if (mapError) {
      return (
          <div className="flex flex-col items-center justify-center h-full bg-slate-900 text-white rounded-[2.5rem] p-10">
              <i className="fa-solid fa-map-location-dot text-6xl text-rose-500 mb-6"></i>
              <h2 className="text-2xl font-black mb-2">Google Maps API Error</h2>
              <p className="text-slate-400 text-center max-w-md">{mapError}</p>
              <button onClick={onBack} className="mt-8 px-6 py-2 bg-slate-700 rounded-xl hover:bg-slate-600 transition-all">Go Back</button>
          </div>
      );
  }

  return (
    <div className="relative h-full w-full flex flex-col md:flex-row bg-slate-900 rounded-[2.5rem] overflow-hidden shadow-2xl border border-cyan-900">
        
        {/* Sidebar / Dashboard */}
        <div className="w-full md:w-80 bg-slate-800/95 backdrop-blur-md p-6 flex flex-col border-r border-slate-700 z-20">
            <div className="flex items-center gap-3 mb-6">
                <button onClick={onBack} className="w-8 h-8 rounded-full bg-slate-700 text-slate-300 hover:bg-cyan-600 hover:text-white transition-all flex items-center justify-center">
                    <i className="fa-solid fa-arrow-left"></i>
                </button>
                <h2 className="text-lg font-black text-white leading-none">
                    {t.surveyTitle}
                </h2>
            </div>

            {/* Area Summary */}
            <div className="bg-gradient-to-br from-emerald-900 to-slate-900 p-5 rounded-2xl border border-emerald-500/30 mb-6 shadow-lg">
                <h3 className="text-[10px] font-black text-emerald-400 uppercase tracking-widest mb-1">{t.surveyArea}</h3>
                <div className="text-3xl font-black text-white mb-2">
                    {areaSqM.toLocaleString(undefined, {maximumFractionDigits: 2})} <span className="text-sm font-medium text-slate-400">{t.surveyUnitSqM}</span>
                </div>
                <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-emerald-500/20">
                    <div>
                        <div className="text-[9px] text-slate-400 uppercase">{t.surveyUnitRai}</div>
                        <div className="text-sm font-bold text-emerald-200">{formatRai(areaSqM)}</div>
                    </div>
                    <div>
                        <div className="text-[9px] text-slate-400 uppercase">{t.surveyUnitHectare}</div>
                        <div className="text-sm font-bold text-emerald-200">{(areaSqM / 10000).toFixed(4)}</div>
                    </div>
                </div>
            </div>

            {/* Vertices List */}
            <div className="flex-1 overflow-hidden flex flex-col">
                <div className="flex justify-between items-center mb-2">
                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">{t.surveyPoints} ({polyPath.length})</h3>
                    <button onClick={exportData} disabled={polyPath.length === 0} className="text-xs text-cyan-400 hover:text-cyan-300 font-bold flex items-center gap-1 disabled:opacity-30">
                        <i className="fa-solid fa-file-export"></i> {t.surveyExport}
                    </button>
                </div>
                <div className="flex-1 overflow-y-auto custom-scrollbar bg-slate-900/50 rounded-xl p-2 space-y-2 border border-slate-700/50">
                    {polyPath.map((p, i) => (
                        <div key={i} className="flex items-center justify-between p-3 bg-slate-800 rounded-lg border border-slate-700 text-xs text-slate-300">
                             <span className="font-mono text-amber-500 font-bold">P{i+1}</span>
                             <span className="font-mono">{p.lat.toFixed(6)}, {p.lng.toFixed(6)}</span>
                        </div>
                    ))}
                    {polyPath.length === 0 && (
                        <div className="text-center py-10 text-slate-600 text-xs italic">
                            No points marked. Click "Start Drawing" and tap on map.
                        </div>
                    )}
                </div>
            </div>
        </div>

        {/* Map Container */}
        <div className="flex-1 relative">
            {/* Map Element */}
            <div ref={mapRef} className="w-full h-full bg-slate-900" />
            
            {/* Loading Overlay */}
            {!isMapLoaded && (
                <div className="absolute inset-0 bg-slate-900 flex items-center justify-center z-50">
                     <div className="flex flex-col items-center">
                         <div className="w-8 h-8 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                         <div className="text-cyan-500 text-xs font-black uppercase tracking-widest">Loading Satellite Link...</div>
                     </div>
                </div>
            )}

            {/* Top Controls Overlay */}
            <div className="absolute top-4 left-4 right-4 z-10 flex flex-col md:flex-row gap-3 pointer-events-none">
                <div className="pointer-events-auto shadow-xl">
                    <div className="relative">
                        <i className="fa-solid fa-magnifying-glass absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"></i>
                        <input 
                            ref={searchInputRef}
                            type="text" 
                            placeholder={t.surveySearchPlaceholder}
                            className="w-full md:w-80 bg-white/90 backdrop-blur-md text-slate-800 pl-10 pr-4 py-3 rounded-2xl text-sm font-bold shadow-lg outline-none focus:ring-2 focus:ring-cyan-400"
                        />
                    </div>
                </div>
                
                <div className="flex gap-2 ml-auto pointer-events-auto">
                    <button 
                        onClick={() => setIsDrawing(!isDrawing)}
                        className={`px-5 py-2.5 rounded-xl font-black text-xs uppercase tracking-wider shadow-lg transition-all flex items-center gap-2 border ${
                            isDrawing 
                            ? 'bg-amber-500 text-white border-amber-400 animate-pulse' 
                            : 'bg-white/90 text-slate-700 border-white hover:bg-amber-500 hover:text-white'
                        }`}
                    >
                        <i className={`fa-solid ${isDrawing ? 'fa-pen-nib' : 'fa-pen'}`}></i> {isDrawing ? 'Drawing...' : t.surveyStartDraw}
                    </button>
                    
                    <button 
                        onClick={clearAll}
                        className="px-4 py-2.5 bg-white/90 text-rose-600 rounded-xl font-black text-xs uppercase tracking-wider shadow-lg hover:bg-rose-500 hover:text-white transition-all border border-white"
                        title={t.surveyClear}
                    >
                        <i className="fa-solid fa-trash-can"></i>
                    </button>

                    <button 
                        onClick={toggleTilt}
                        className="px-4 py-2.5 bg-white/90 text-slate-700 rounded-xl font-black text-xs uppercase tracking-wider shadow-lg hover:bg-slate-800 hover:text-white transition-all border border-white"
                        title="Toggle 3D"
                    >
                        <i className="fa-solid fa-cube"></i> 3D
                    </button>
                </div>
            </div>
            
            {/* Attribution / Watermark */}
            <div className="absolute bottom-4 left-4 pointer-events-none bg-black/30 backdrop-blur-md px-3 py-1 rounded-full border border-white/10">
                <div className="text-[9px] font-bold text-white/70">WGEA Satellite Survey Tool</div>
            </div>
        </div>
    </div>
  );
};

export default SiteSurveyView;
