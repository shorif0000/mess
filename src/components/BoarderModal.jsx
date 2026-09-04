import React, { useState, useEffect } from 'react';
import { useMess } from '../context/MessContext';
import { X, Save, Trash2, User, Phone, Wallet } from 'lucide-react';

export const BoarderModal = ({ isOpen, onClose, initialRoomId, initialBedIndex, existingBoarder }) => {
  const { rooms, saveBoarder, vacateBed } = useMess();

  const [roomId, setRoomId] = useState(initialRoomId || rooms[0]?.id || '');
  const [bedIndex, setBedIndex] = useState(initialBedIndex || 1);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [monthlyRent, setMonthlyRent] = useState(800);
  const [advancePaid, setAdvancePaid] = useState(0);
  const [rentPaid, setRentPaid] = useState(0);
  const [joiningDate, setJoiningDate] = useState(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (existingBoarder) {
      setRoomId(existingBoarder.roomId);
      setBedIndex(existingBoarder.bedIndex);
      setName(existingBoarder.name || '');
      setPhone(existingBoarder.phone || '');
      setMonthlyRent(existingBoarder.monthlyRent || 800);
      setAdvancePaid(existingBoarder.advancePaid || 0);
      setRentPaid(existingBoarder.rentPaid || 0);
      setJoiningDate(existingBoarder.joiningDate || new Date().toISOString().split('T')[0]);
      setNotes(existingBoarder.notes || '');
    } else {
      const currentRoom = rooms.find(r => r.id === (initialRoomId || roomId));
      const defaultRate = currentRoom ? currentRoom.ratePerBed : 800;
      
      setRoomId(initialRoomId || rooms[0]?.id || '');
      setBedIndex(initialBedIndex || 1);
      setName('');
      setPhone('');
      setMonthlyRent(defaultRate);
      setAdvancePaid(defaultRate);
      setRentPaid(defaultRate);
      setJoiningDate(new Date().toISOString().split('T')[0]);
      setNotes('');
    }
  }, [existingBoarder, initialRoomId, initialBedIndex, isOpen, rooms]);

  const handleRoomChange = (e) => {
    const selectedRoomId = e.target.value;
    setRoomId(selectedRoomId);
    const selectedRoom = rooms.find(r => r.id === selectedRoomId);
    if (selectedRoom) {
      setMonthlyRent(selectedRoom.ratePerBed);
      if (!existingBoarder) {
        setAdvancePaid(selectedRoom.ratePerBed);
        setRentPaid(selectedRoom.ratePerBed);
      }
    }
  };

  if (!isOpen) return null;

  const selectedRoom = rooms.find(r => r.id === roomId);
  const calculatedDue = Math.max(0, Number(monthlyRent) - Number(rentPaid));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    saveBoarder({
      id: existingBoarder?.id,
      roomId,
      bedIndex: Number(bedIndex),
      name: name.trim(),
      phone: phone.trim(),
      monthlyRent: Number(monthlyRent),
      advancePaid: Number(advancePaid),
      rentPaid: Number(rentPaid),
      joiningDate,
      notes: notes.trim()
    });

    onClose();
  };

  const handleVacate = () => {
    if (window.confirm(`আপনি কি নিশ্চিত যে ${existingBoarder.name}-কে বেড থেকে খালি করতে চান?`)) {
      vacateBed(existingBoarder.roomId, existingBoarder.bedIndex);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
      <div className="relative w-full max-w-lg bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-200 bg-slate-50">
          <div>
            <h3 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <User className="w-5 h-5 text-indigo-600" />
              {existingBoarder ? 'বোর্ডার তথ্য এডিট করুন' : 'নতুন বোর্ডার তুলুন (বেডে যুক্ত করুন)'}
            </h3>
            <p className="text-xs text-slate-500 font-medium">রুম নং {selectedRoom?.number || ''} • বেড #{bedIndex}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 max-h-[80vh] overflow-y-auto">
          
          {/* Room & Bed Selector */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">রুম সিলেক্ট করুন</label>
              <select
                value={roomId}
                onChange={handleRoomChange}
                disabled={!!existingBoarder}
                className="w-full px-3 py-2 bg-slate-50 text-xs text-slate-900 font-medium rounded-xl border border-slate-300 focus:outline-none focus:border-indigo-600 focus:bg-white"
              >
                {rooms.map(r => (
                  <option key={r.id} value={r.id}>
                    রুম {r.number} ({r.type} - ৳{r.ratePerBed})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">বেড নম্বর</label>
              <select
                value={bedIndex}
                onChange={(e) => setBedIndex(Number(e.target.value))}
                disabled={!!existingBoarder}
                className="w-full px-3 py-2 bg-slate-50 text-xs text-slate-900 font-medium rounded-xl border border-slate-300 focus:outline-none focus:border-indigo-600 focus:bg-white"
              >
                {Array.from({ length: selectedRoom?.capacity || 1 }).map((_, i) => (
                  <option key={i + 1} value={i + 1}>
                    বেড #{i + 1}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Name & Phone */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              বোর্ডার এর নাম <span className="text-rose-600">*</span>
            </label>
            <div className="relative">
              <User className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                required
                placeholder="যেমন: তানভীর আহমেদ"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-slate-50 text-xs text-slate-900 font-medium placeholder-slate-400 rounded-xl border border-slate-300 focus:outline-none focus:border-indigo-600 focus:bg-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              ফোন নম্বর (ঐচ্ছিক)
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="যেমন: 01712345678"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-slate-50 text-xs text-slate-900 font-medium placeholder-slate-400 rounded-xl border border-slate-300 focus:outline-none focus:border-indigo-600 focus:bg-white"
              />
            </div>
          </div>

          {/* Financial Inputs: Rate, Advance, Paid */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
            <h4 className="text-xs font-extrabold text-indigo-700 flex items-center gap-1.5">
              <Wallet className="w-4 h-4 text-indigo-600" /> টাকার হিসাব ও জামানত (Financials)
            </h4>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">মাসিক ভাড়া (৳)</label>
                <input
                  type="number"
                  value={monthlyRent}
                  onChange={(e) => setMonthlyRent(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-white text-xs text-slate-900 font-bold rounded-lg border border-slate-300 focus:border-indigo-600"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-emerald-700 mb-1">এডভান্স জমা (৳)</label>
                <input
                  type="number"
                  value={advancePaid}
                  onChange={(e) => setAdvancePaid(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-white text-xs text-emerald-800 font-bold rounded-lg border border-emerald-300 focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-indigo-700 mb-1">চলতি জমা (৳)</label>
                <input
                  type="number"
                  value={rentPaid}
                  onChange={(e) => setRentPaid(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-white text-xs text-indigo-900 font-bold rounded-lg border border-indigo-300 focus:border-indigo-500"
                />
              </div>
            </div>

            {/* Calculated Dues Preview */}
            <div className="flex items-center justify-between pt-2 border-t border-slate-200 text-xs">
              <span className="text-slate-600 font-medium">হিসাবকৃত বকেয়া (Due):</span>
              <span className={`font-extrabold px-2 py-0.5 rounded ${
                calculatedDue > 0 ? 'bg-rose-100 text-rose-800 border border-rose-300' : 'bg-emerald-100 text-emerald-800'
              }`}>
                {calculatedDue > 0 ? `৳${calculatedDue} বাকি` : 'পরিশোধিত ✓'}
              </span>
            </div>
          </div>

          {/* Joining Date & Notes */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">উ ওঠার তারিখ</label>
              <input
                type="date"
                value={joiningDate}
                onChange={(e) => setJoiningDate(e.target.value)}
                className="w-full px-3 py-1.5 bg-slate-50 text-xs text-slate-900 rounded-xl border border-slate-300"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">অন্যান্য নোট</label>
              <input
                type="text"
                placeholder="যেমন: অর্ধেক জমা দিয়েছে"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3 py-1.5 bg-slate-50 text-xs text-slate-900 rounded-xl border border-slate-300"
              />
            </div>
          </div>

          {/* Buttons Footer */}
          <div className="pt-4 border-t border-slate-200 flex items-center justify-between gap-3">
            {existingBoarder ? (
              <button
                type="button"
                onClick={handleVacate}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white border border-rose-200 text-xs font-bold transition"
              >
                <Trash2 className="w-3.5 h-3.5" /> বেড খালি করুন
              </button>
            ) : <div />}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 transition"
              >
                বাতিল
              </button>
              <button
                type="submit"
                className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-xs font-extrabold text-white shadow-md transition"
              >
                <Save className="w-3.5 h-3.5" /> সেভ করুন
              </button>
            </div>
          </div>

        </form>
      </div>
    </div>
  );
};
