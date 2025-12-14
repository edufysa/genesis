import React, { useState, useEffect } from 'react';
import { RefreshCw, Trash2, Copy, Check, Users, ClipboardList, FileSpreadsheet, X, SlidersHorizontal, BadgeCheck, Info } from 'lucide-react';

const App = () => {
  // --- STATE PENGATURAN GLOBAL ---
  const [threshold, setThreshold] = useState(85);     // Patokan
  const [minLimit, setMinLimit] = useState(0);        // Min Absolut
  const [maxLimit, setMaxLimit] = useState(100);      // Max Absolut
  const [variance, setVariance] = useState(3);        // Variasi Random (Jarak)
  const [studentCount, setStudentCount] = useState(5); // Jumlah Baris

  // --- STATE IMPORT ---
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [importText, setImportText] = useState('');

  // --- STATE DATA SISWA ---
  const [data, setData] = useState([]);

  // --- INIT DATA ---
  useEffect(() => {
    setData(prev => {
      const adjusted = [...prev];
      if (studentCount > prev.length) {
        for (let i = prev.length; i < studentCount; i++) {
          adjusted.push({ id: i + 1, actual: '', low: null, high: null, error: '' });
        }
      } else {
        if (prev.length > studentCount) {
             adjusted.length = studentCount;
        }
      }
      return adjusted;
    });
  }, [studentCount]);

  // --- HANDLERS ---
  const handleValueChange = (index, val) => {
    const newData = [...data];
    newData[index].actual = val;
    newData[index].low = null;
    newData[index].high = null;
    newData[index].error = '';
    setData(newData);
  };

  const calculateRow = (actualStr, patokan, min, max, maxVar) => {
    const actual = parseFloat(actualStr);
    
    if (isNaN(actual)) return { error: 'Kosong' };
    if (actual < min || actual > max) return { error: 'Diluar Batas' };

    const lowerBoundH = Math.max(patokan, 2 * actual - patokan);
    const upperBoundH = Math.min(max, 2 * actual - min);
    
    const epsilon = 1; 

    if (upperBoundH < lowerBoundH + epsilon) {
      return { error: 'Gagal' }; 
    }

    const validMinH = lowerBoundH + epsilon;
    const validMaxH = upperBoundH;
    const range = validMaxH - validMinH;
    
    const effectiveRange = Math.min(range, maxVar); 
    
    const randomH = Math.floor(Math.random() * (effectiveRange + 1)) + validMinH;
    const calculatedL = (2 * actual) - randomH;

    return { low: calculatedL, high: randomH, error: '' };
  };

  const processAll = () => {
    const newData = data.map(item => {
      const result = calculateRow(
        item.actual, 
        parseFloat(threshold), 
        parseFloat(minLimit), 
        parseFloat(maxLimit),
        parseInt(variance) || 3
      );
      return { ...item, ...result };
    });
    setData(newData);
  };

  const clearAll = () => {
    const newData = data.map(item => ({ ...item, actual: '', low: null, high: null, error: '' }));
    setData(newData);
  };

  const handleImport = () => {
    const lines = importText.split(/\r?\n/).map(l => l.trim()).filter(l => l !== '');
    
    if (lines.length === 0) {
      setIsImportModalOpen(false);
      return;
    }

    const importedData = lines.map((val, i) => ({
      id: i + 1,
      actual: val, 
      low: null, 
      high: null, 
      error: ''
    }));

    setData(importedData);
    setStudentCount(lines.length);
    setImportText('');
    setIsImportModalOpen(false);
  };

  const [copiedCol, setCopiedCol] = useState(null);

  const copyColumn = (type) => {
    const textToCopy = data.map(item => item[type] !== null ? item[type] : '').join('\n');
    
    const textarea = document.createElement("textarea");
    textarea.value = textToCopy;
    document.body.appendChild(textarea);
    textarea.select();
    try {
      document.execCommand('copy');
      setCopiedCol(type);
      setTimeout(() => setCopiedCol(null), 2000);
    } catch (err) {
      console.error('Gagal copy', err);
    }
    document.body.removeChild(textarea);
  };

  return (
    <div className="min-h-screen bg-slate-100 p-3 sm:p-4 font-sans text-slate-800 flex flex-col items-center">
      
      {/* --- MODAL IMPORT --- */}
      {isImportModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col max-h-[90vh]">
            <div className="bg-slate-900 p-5 text-white flex justify-between items-center shrink-0">
              <h3 className="font-bold flex items-center gap-2 text-lg">
                <FileSpreadsheet className="w-5 h-5 text-green-400"/> Import Data
              </h3>
              <button onClick={() => setIsImportModalOpen(false)} className="text-slate-400 hover:text-white transition-colors">
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <div className="p-6 flex flex-col flex-1 overflow-hidden">
              <div className="bg-blue-50 border border-blue-100 p-3 rounded-lg mb-4 text-sm text-blue-800">
                <strong>Cara Pakai:</strong> Copy satu kolom nilai dari Excel, lalu Paste di kotak di bawah ini.
              </div>
              <textarea
                value={importText}
                onChange={(e) => setImportText(e.target.value)}
                className="w-full flex-1 p-4 bg-slate-50 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none font-mono text-sm resize-none"
                placeholder={`Contoh:\n80\n85\n78\n90\n...`}
                autoFocus
              />
            </div>
            
            <div className="p-5 border-t border-slate-100 bg-slate-50 flex gap-3 shrink-0">
              <button 
                onClick={() => setIsImportModalOpen(false)}
                className="flex-1 px-4 py-3 text-slate-600 font-bold hover:bg-slate-200 rounded-xl transition-colors"
              >
                Batal
              </button>
              <button 
                onClick={handleImport}
                disabled={!importText.trim()}
                className="flex-1 px-4 py-3 bg-blue-600 disabled:bg-slate-300 disabled:text-slate-500 text-white font-bold rounded-xl hover:bg-blue-700 shadow-lg shadow-blue-200 transition-all flex justify-center items-center gap-2"
              >
                <FileSpreadsheet className="w-4 h-4"/>
                Proses
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="w-full max-w-5xl bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-200 mb-6">
        
        {/* Header Config */}
        <div className="bg-slate-900 p-6 text-white text-center md:text-left">
          <div className="flex flex-col items-center md:items-start">
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <ClipboardList className="w-6 h-6 text-blue-400" />
              Genesis
              <span className="text-sm font-normal text-slate-400 bg-slate-800 px-2 py-0.5 rounded-full border border-slate-700">v1.0</span>
            </h1>
            <p className="text-slate-400 text-sm mt-1">
              Generator Nilai Siswa: Pecah nilai rata-rata menjadi komponen Tinggi & Rendah.
            </p>
          </div>
        </div>

        {/* Global Settings Inputs - MOVED DOWN & RESPONSIVE GRID */}
        <div className="bg-slate-800 border-t border-slate-700 p-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {/* Patokan */}
              <div className="bg-slate-700/50 p-2 rounded-lg border border-slate-600 flex flex-col">
                <label className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">Patokan</label>
                <input 
                  type="number" 
                  value={threshold}
                  onChange={(e) => setThreshold(e.target.value)}
                  className="bg-transparent border-b border-blue-500 w-full text-lg font-mono font-bold focus:outline-none text-blue-400"
                />
              </div>
              
              {/* Variance */}
              <div className="bg-slate-700/50 p-2 rounded-lg border border-slate-600 flex flex-col">
                <label className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1 flex items-center gap-1">
                  Var <SlidersHorizontal className="w-3 h-3"/>
                </label>
                <input 
                  type="number" 
                  value={variance}
                  onChange={(e) => setVariance(e.target.value)}
                  title="Maksimal variasi acak"
                  className="bg-transparent border-b border-yellow-500 w-full text-lg font-mono font-bold focus:outline-none text-yellow-400"
                />
              </div>

              {/* Min */}
               <div className="bg-slate-700/50 p-2 rounded-lg border border-slate-600 flex flex-col">
                <label className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">Min</label>
                <input 
                  type="number" 
                  value={minLimit}
                  onChange={(e) => setMinLimit(e.target.value)}
                  className="bg-transparent border-b border-slate-500 w-full text-lg font-mono focus:outline-none text-white"
                />
              </div>

              {/* Max */}
              <div className="bg-slate-700/50 p-2 rounded-lg border border-slate-600 flex flex-col">
                <label className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">Max</label>
                <input 
                  type="number" 
                  value={maxLimit}
                  onChange={(e) => setMaxLimit(e.target.value)}
                  className="bg-transparent border-b border-slate-500 w-full text-lg font-mono focus:outline-none text-white"
                />
              </div>
            </div>
        </div>

        {/* Info & Penjelasan */}
        <div className="bg-blue-50/50 border-b border-blue-100 px-4 sm:px-6 py-4 text-sm text-slate-700 flex flex-col sm:flex-row gap-3">
          <div className="flex gap-2">
            <Info className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-semibold text-blue-900">Cara Kerja:</p>
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-slate-600 text-xs mt-1">
                <span className="flex items-center gap-1">• Nilai Rendah &lt; Patokan</span>
                <span className="flex items-center gap-1">• Nilai Tinggi &gt; Patokan</span>
                <span className="flex items-center gap-1">• Rata-rata tetap sama</span>
              </div>
            </div>
          </div>
        </div>

        {/* Controls Toolbar - Responsive Stack */}
        <div className="p-4 bg-slate-100 border-b border-slate-200 flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 sticky top-0 z-20 shadow-sm">
          
          <button
            onClick={() => setIsImportModalOpen(true)}
            className="flex justify-center items-center gap-2 px-4 py-3 sm:py-2 text-sm font-bold text-slate-700 bg-white border border-slate-300 hover:border-green-500 hover:text-green-700 hover:bg-green-50 rounded-lg transition-all shadow-sm order-1 sm:order-none"
          >
            <FileSpreadsheet className="w-4 h-4 text-green-600" /> Import Excel
          </button>

          <div className="hidden sm:block h-6 w-px bg-slate-300 mx-2"></div>

          <div className="flex items-center gap-2 bg-white px-3 py-3 sm:py-2 rounded-lg border border-slate-300 shadow-sm order-3 sm:order-none">
            <Users className="w-4 h-4 text-slate-500" />
            <span className="text-sm font-semibold text-slate-600 whitespace-nowrap">Siswa:</span>
            <input 
              type="number" 
              min="1" max="500"
              value={studentCount}
              onChange={(e) => setStudentCount(parseInt(e.target.value) || 0)}
              className="w-16 bg-slate-50 border border-slate-200 rounded px-2 py-1 text-center font-bold focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>

          <div className="flex-1 hidden sm:block"></div>

          <div className="flex gap-3 order-2 sm:order-none w-full sm:w-auto">
            <button 
              onClick={clearAll}
              className="flex-1 sm:flex-none justify-center flex items-center gap-2 px-4 py-3 sm:py-2 text-sm font-bold text-slate-500 bg-white border border-slate-300 sm:border-transparent hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            >
              <Trash2 className="w-4 h-4" /> Reset
            </button>

            <button 
              onClick={processAll}
              className="flex-1 sm:flex-none justify-center flex items-center gap-2 px-6 py-3 sm:py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg shadow-lg shadow-blue-200 active:scale-95 transition-all"
            >
              <RefreshCw className="w-4 h-4" /> Hitung Semua
            </button>
          </div>
        </div>

        {/* Table Area */}
        <div className="overflow-x-auto p-4 md:p-8 bg-white min-h-[400px]">
          <div className="border border-slate-200 rounded-lg overflow-hidden shadow-sm min-w-[600px] md:min-w-full">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 text-slate-600 font-bold uppercase tracking-wider text-xs border-b border-slate-200">
                  <th className="py-4 px-4 text-center w-16 bg-slate-100">No</th>
                  <th className="py-4 px-4 text-left border-r border-slate-200">
                    Nilai Asli <span className="text-slate-400 font-normal normal-case">(Input)</span>
                  </th>
                  
                  {/* Header Hasil Low */}
                  <th className="py-4 px-4 text-center bg-red-50/50 w-32 border-r border-red-100 relative group">
                    <div className="flex flex-col items-center">
                      <span className="text-red-600">Rendah</span>
                      <span className="text-[10px] text-red-400 normal-case">&lt; {threshold}</span>
                    </div>
                    <button 
                      onClick={() => copyColumn('low')}
                      className="absolute top-2 right-2 p-1 text-red-300 hover:text-red-600 hover:bg-red-100 rounded transition-colors"
                      title="Copy Kolom Ini"
                    >
                      {copiedCol === 'low' ? <Check className="w-4 h-4"/> : <Copy className="w-4 h-4"/>}
                    </button>
                  </th>

                  {/* Header Hasil High */}
                  <th className="py-4 px-4 text-center bg-green-50/50 w-32 relative group">
                    <div className="flex flex-col items-center">
                      <span className="text-green-600">Tinggi</span>
                      <span className="text-[10px] text-green-400 normal-case">&gt; {threshold}</span>
                    </div>
                    <button 
                      onClick={() => copyColumn('high')}
                      className="absolute top-2 right-2 p-1 text-green-300 hover:text-green-600 hover:bg-green-100 rounded transition-colors"
                      title="Copy Kolom Ini"
                    >
                      {copiedCol === 'high' ? <Check className="w-4 h-4"/> : <Copy className="w-4 h-4"/>}
                    </button>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.map((row, idx) => (
                  <tr key={row.id} className="hover:bg-slate-50 transition-colors group">
                    <td className="py-2 px-4 text-center font-mono text-slate-400 bg-slate-50/50">
                      {row.id}
                    </td>
                    
                    {/* Input Actual */}
                    <td className="py-2 px-4 border-r border-slate-200">
                      <input
                        type="number"
                        value={row.actual}
                        onChange={(e) => handleValueChange(idx, e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 rounded-md outline-none font-bold text-slate-700 placeholder-slate-200"
                        placeholder="0"
                      />
                    </td>

                    {/* Result Low */}
                    <td className="py-2 px-4 text-center border-r border-slate-100 bg-red-50/10">
                      {row.error ? (
                         <span className="text-[10px] text-red-400 font-bold">{row.error === 'Diluar Batas' ? 'X' : '-'}</span>
                      ) : row.low !== null ? (
                        <span className="font-mono font-bold text-red-600 text-lg">{row.low}</span>
                      ) : (
                        <span className="text-slate-200 text-2xl">·</span>
                      )}
                    </td>

                    {/* Result High */}
                    <td className="py-2 px-4 text-center bg-green-50/10">
                       {row.error ? (
                         <span className="text-[10px] text-red-400 font-bold">{row.error}</span>
                      ) : row.high !== null ? (
                        <span className="font-mono font-bold text-green-600 text-lg">{row.high}</span>
                      ) : (
                        <span className="text-slate-200 text-2xl">·</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            
            {/* Empty State / Helper */}
            {data.length === 0 && (
              <div className="p-8 text-center text-slate-400">
                <p>Belum ada data siswa.</p>
              </div>
            )}
          </div>
          
          <div className="mt-4 text-xs text-slate-400 flex items-center gap-2">
            <span className="text-yellow-600 font-semibold bg-yellow-50 px-2 py-1 rounded border border-yellow-200">Tip: Kecilkan angka "Var" di atas untuk hasil yang lebih rapat.</span>
          </div>
        </div>

        {/* FOOTER */}
        <div className="bg-slate-50 border-t border-slate-200 p-6 flex flex-col items-center justify-center gap-2">
            <div className="flex items-center gap-1.5 text-slate-500 text-xs sm:text-sm font-medium">
                <span>&copy; {new Date().getFullYear()}</span>
                <span className="text-slate-300">|</span>
                <span className="font-semibold text-slate-700">Genesis</span>
                <span>(Generator Nilai Siswa) by Mas Alfy</span>
                <BadgeCheck className="w-4 h-4 text-blue-500 fill-blue-50" />
            </div>
        </div>
        
      </div>
    </div>
  );
};

export default App;
