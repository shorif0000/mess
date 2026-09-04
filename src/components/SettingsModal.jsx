import React, { useRef } from 'react';
import { useMess } from '../context/MessContext';
import { X, Download, Upload, Trash2, Database, ShieldCheck } from 'lucide-react';

export const SettingsModal = ({ isOpen, onClose }) => {
  const { boarders, rooms, clearAllData, importJSONData } = useMess();
  const fileInputRef = useRef(null);

  if (!isOpen) return null;

  const handleExport = () => {
    const backupData = {
      app: 'Mess Control System',
      export_date: new Date().toLocaleString('bn-BD'),
      total_boarders: boarders.length,
      boarders,
      rooms
    };
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(backupData, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `mess_backup_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const parsed = JSON.parse(evt.target.result);
        const success = importJSONData(parsed);
        if (success) {
          alert('ডেটা সফলভাবে রিস্টোর করা হয়েছে!');
          onClose();
        } else {
          alert('ভুল ফাইল ফরম্যাট!');
        }
      } catch (err) {
        alert('ফাইল রিড করতে সমস্যা হয়েছে!');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
      <div className="relative w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-200 bg-slate-50">
          <div className="flex items-center gap-2">
            <Database className="w-5 h-5 text-indigo-600" />
            <h3 className="text-base font-extrabold text-slate-900">মেস ডেটা ম্যানেজমেন্ট ও সেটিংস</h3>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-4 text-xs font-medium">
          
          {/* Backup Options */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
            <h4 className="font-extrabold text-slate-900 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600" /> ডেটা ব্যাকআপ ও রিস্টোর
            </h4>
            <p className="text-slate-600">
              আপনার সমস্ত মেস হিসাব (বোর্ডার নাম, ফোন, এডভান্স ও বাকি) ব্রাউজারে সংরক্ষিত আছে। আপনি ফাইল ডাউনলোড করে সেভ রাখতে পারেন।
            </p>

            <div className="flex gap-2">
              <button
                onClick={handleExport}
                className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold transition shadow-xs"
              >
                <Download className="w-3.5 h-3.5" /> ব্যাকআপ ডাউনলোড
              </button>

              <button
                onClick={() => fileInputRef.current?.click()}
                className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-white hover:bg-slate-100 text-slate-700 font-bold border border-slate-300 transition shadow-xs"
              >
                <Upload className="w-3.5 h-3.5" /> ফাইল আপলোড
              </button>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept=".json"
                className="hidden"
              />
            </div>
          </div>

          {/* Reset Controls */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
            <h4 className="font-extrabold text-slate-800">ডেটা ডিলিট অপশন</h4>

            <button
              onClick={() => {
                if (window.confirm('আপনি কি সমস্ত বোর্ডার ডেটা সম্পূর্ণ মুছে ফেলতে নিশ্চিত?')) {
                  clearAllData();
                  onClose();
                }
              }}
              className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white font-bold border border-rose-200 transition"
            >
              <Trash2 className="w-3.5 h-3.5" /> সমস্ত বোর্ডার ডেটা ক্লিয়ার করুন
            </button>
          </div>

        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold transition"
          >
            বন্ধ করুন
          </button>
        </div>

      </div>
    </div>
  );
};
