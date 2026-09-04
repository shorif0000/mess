import React, { useState, useRef } from 'react';
import { MessProvider, useMess } from './context/MessContext';
import { Header } from './components/Header';
import { StatsOverview } from './components/StatsOverview';
import { RoomGrid } from './components/RoomGrid';
import { BoardersList } from './components/BoardersList';
import { RoomDetailModal } from './components/RoomDetailModal';
import { BoarderModal } from './components/BoarderModal';
import { SettingsModal } from './components/SettingsModal';
import { UserPlus, Sparkles, Download, Upload, ShieldCheck } from 'lucide-react';

const DashboardContent = () => {
  const { activeRoomId, setActiveRoomId, boarders, rooms, importJSONData } = useMess();
  
  const [activeTab, setActiveTab] = useState('rooms');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isBoarderModalOpen, setIsBoarderModalOpen] = useState(false);
  
  const [selectedRoomForAdd, setSelectedRoomForAdd] = useState(null);
  const [selectedBedForAdd, setSelectedBedForAdd] = useState(null);
  const [editingBoarder, setEditingBoarder] = useState(null);
  
  const bannerFileInputRef = useRef(null);

  const handleOpenAddBoarder = (roomId, bedIndex) => {
    setSelectedRoomForAdd(roomId);
    setSelectedBedForAdd(bedIndex);
    setEditingBoarder(null);
    setIsBoarderModalOpen(true);
  };

  const handleOpenEditBoarder = (boarder) => {
    setEditingBoarder(boarder);
    setSelectedRoomForAdd(boarder.roomId);
    setSelectedBedForAdd(boarder.bedIndex);
    setIsBoarderModalOpen(true);
  };

  const handleExportBackup = () => {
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
        const dataToImport = Array.isArray(parsed) ? parsed : (parsed.boarders || []);
        const success = importJSONData(dataToImport);
        if (success) {
          alert('🎉 সাফল্য! আপনার ফাইল থেকে সমস্ত মেস ডেটা অবিকল রিস্টোর করা হয়েছে!');
        } else {
          alert('⚠️ ভুল ফাইল ফরম্যাট!');
        }
      } catch (err) {
        alert('⚠️ ফাইল পড়া সম্ভব হয়নি!');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-indigo-500 selection:text-white pb-12">
      
      {/* Header Navigation */}
      <Header
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenAddBoarder={() => handleOpenAddBoarder(null, 1)}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        
        {/* Top Banner Quick Actions */}
        <div className="flex flex-wrap items-center justify-between gap-4 p-5 rounded-2xl bg-gradient-to-r from-indigo-600 via-indigo-700 to-blue-600 text-white shadow-md">
          <div>
            <h2 className="text-lg font-extrabold flex items-center gap-2">
              👋 মেস কন্ট্রোল ড্যাশবোর্ডে স্বাগতম <Sparkles className="w-5 h-5 text-amber-300" />
            </h2>
            <p className="text-xs text-indigo-100 mt-1 font-medium flex items-center gap-2 flex-wrap">
              <span>সব ডেটা অটো সেভ হচ্ছে। যেকোনো সময় কম্পিউটারে ফাইল হিসেবে সেভ বা ব্যাকআপ রিস্টোর করতে ডানদিকের বাটনগুলো ব্যবহার করুন।</span>
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Export Button */}
            <button
              onClick={handleExportBackup}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-xs font-black text-white shadow-sm transition"
              title="কম্পিউটারে ব্যাকআপ ফাইল ডাউনলোড করুন"
            >
              <Download className="w-4 h-4" />
              ব্যাকআপ ডাউনলোড (Export)
            </button>

            {/* Import Button */}
            <button
              onClick={() => bannerFileInputRef.current?.click()}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-900/40 hover:bg-indigo-900/60 border border-indigo-300/40 text-xs font-black text-white shadow-sm transition"
              title="ফাইল থেকে ব্যাকআপ ফেরত আনুন"
            >
              <Upload className="w-4 h-4" />
              ব্যাকআপ রিস্টোর (Import)
            </button>
            <input
              type="file"
              ref={bannerFileInputRef}
              onChange={handleFileChange}
              accept=".json"
              className="hidden"
            />

            {/* Add Boarder Button */}
            <button
              onClick={() => handleOpenAddBoarder(null, 1)}
              className="flex items-center gap-2 px-5 py-2 rounded-xl bg-white hover:bg-slate-100 text-xs font-extrabold text-indigo-700 shadow-md transition transform hover:-translate-y-0.5"
            >
              <UserPlus className="w-4 h-4 text-indigo-600" />
              নতুন বোর্ডার তুলুন
            </button>
          </div>
        </div>

        {/* Financial & Mess Stats Overview */}
        <StatsOverview />

        {/* Main View Tabs */}
        {activeTab === 'rooms' ? (
          <RoomGrid onSelectBedForAdd={handleOpenAddBoarder} />
        ) : (
          <BoardersList onEditBoarder={handleOpenEditBoarder} />
        )}

      </main>

      {/* Modals */}
      {activeRoomId && (
        <RoomDetailModal
          roomId={activeRoomId}
          onClose={() => setActiveRoomId(null)}
          onEditBoarder={handleOpenEditBoarder}
          onAddBoarder={handleOpenAddBoarder}
        />
      )}

      {isBoarderModalOpen && (
        <BoarderModal
          isOpen={isBoarderModalOpen}
          onClose={() => setIsBoarderModalOpen(false)}
          initialRoomId={selectedRoomForAdd}
          initialBedIndex={selectedBedForAdd}
          existingBoarder={editingBoarder}
        />
      )}

      {isSettingsOpen && (
        <SettingsModal
          isOpen={isSettingsOpen}
          onClose={() => setIsSettingsOpen(false)}
        />
      )}

    </div>
  );
};

export default function App() {
  return (
    <MessProvider>
      <DashboardContent />
    </MessProvider>
  );
}
