import React, { useRef } from 'react';
import { useMess } from '../context/MessContext';
import { Home, Users, Search, RefreshCw, UserPlus, Download, Upload, ShieldCheck } from 'lucide-react';

export const Header = ({ onOpenSettings, onOpenAddBoarder, activeTab, setActiveTab }) => {
  const { searchQuery, setSearchQuery, metrics, lastSavedTime, boarders, importJSONData, cloudStatus, syncWithCloud } = useMess();
  const fileInputRef = useRef(null);

  // Quick Export JSON Backup
  const handleExportBackup = () => {
    const backupData = {
      app: 'Mess Control System',
      export_date: new Date().toLocaleString('bn-BD'),
      total_boarders: boarders.length,
      boarders
    };
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(backupData, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `mess_backup_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Quick Import JSON Backup
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const parsed = JSON.parse(evt.target.result);
        const dataToImport = Array.isArray(parsed) ? parsed : (parsed.boarders || []);
        const success = importJSONData(dataToImport);
        if (success) {
          alert('🎉 সাফল্য! আপনার ব্যাকআপ ফাইল থেকে সমস্ত বোর্ডার তথ্য অবিকল রিস্টোর করা হয়েছে!');
        } else {
          alert('⚠️ অকার্যকর ফাইল ফরম্যাট!');
        }
      } catch (err) {
        alert('⚠️ ফাইলটি পড়া সম্ভব হয়নি!');
      }
    };
    reader.readAsText(file);
    e.target.value = ''; // Reset input
  };

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 text-slate-800 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
        
        {/* Logo & Mess Title */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-blue-600 flex items-center justify-center shadow-md text-white">
            <Home className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
              মেস কন্ট্রোল সিস্টেম <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">v1.0</span>
            </h1>
            <div className="flex items-center gap-2 text-xs text-slate-500 font-medium flex-wrap">
              <span>১০টি রুম • ২২টি বেড</span>
              <span className="text-slate-300">•</span>
              <button
                onClick={syncWithCloud}
                className={`flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[11px] font-extrabold transition ${
                  cloudStatus === 'syncing'
                    ? 'bg-amber-50 text-amber-800 border-amber-300'
                    : cloudStatus === 'synced'
                    ? 'bg-blue-50 text-blue-800 border-blue-300 hover:bg-blue-100'
                    : 'bg-emerald-50 text-emerald-800 border-emerald-300'
                }`}
                title="ক্লিক করে অনলাইনের সাথে সিঙ্ক বা আপডেট করুন"
              >
                <span className={`w-2 h-2 rounded-full ${cloudStatus === 'syncing' ? 'bg-amber-500 animate-ping' : 'bg-blue-600 animate-pulse'}`}></span>
                ☁️ {cloudStatus === 'syncing' ? 'ক্লাউডে সিঙ্ক হচ্ছে...' : 'অনলাইন ক্লাউড সক্রিয় (JSONBin)'}
              </button>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-1 bg-slate-100 p-1.5 rounded-xl border border-slate-200">
          <button
            onClick={() => setActiveTab('rooms')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-bold transition ${
              activeTab === 'rooms'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
            }`}
          >
            <Home className="w-3.5 h-3.5" />
            রুম ও বেড ভিউ
          </button>
          <button
            onClick={() => setActiveTab('boarders')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-bold transition ${
              activeTab === 'boarders'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            বোর্ডার তালিকা ({metrics.occupiedBedsCount})
            {metrics.unpaidCount > 0 && (
              <span className="w-4 h-4 rounded-full bg-rose-500 text-[10px] font-extrabold flex items-center justify-center text-white">
                {metrics.unpaidCount}
              </span>
            )}
          </button>
        </div>

        {/* Action Buttons: Search, Export, Import */}
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="বোর্ডার বা ফোন খুঁজুন..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-36 sm:w-48 pl-9 pr-3 py-1.5 bg-slate-50 text-xs text-slate-900 placeholder-slate-400 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-500 focus:bg-white focus:ring-1 focus:ring-indigo-500 transition font-medium"
            />
          </div>

          {/* Export Button */}
          <button
            onClick={handleExportBackup}
            className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-600 text-emerald-800 hover:text-white border border-emerald-300 text-xs font-extrabold transition shadow-xs"
            title="সমস্ত মেস ডেটা ফাইল সেভ করুন"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">ব্যাকআপ ফাইল সেভ</span>
          </button>

          {/* Import Button */}
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-600 text-indigo-700 hover:text-white border border-indigo-200 text-xs font-extrabold transition shadow-xs"
            title="ফাইল থেকে মেস ডেটা আনুন"
          >
            <Upload className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">ব্যাকআপ রিস্টোর</span>
          </button>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept=".json"
            className="hidden"
          />

          <button
            onClick={onOpenAddBoarder}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition shadow-xs"
            title="নতুন বোর্ডার তুলুন"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">নতুন বোর্ডার</span>
          </button>
        </div>
      </div>
    </header>
  );
};
