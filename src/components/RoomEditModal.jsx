import React, { useState } from 'react';
import { useMess } from '../context/MessContext';
import { X, Edit, Save, Home, DollarSign, Layers, FileText, Lock, Unlock, Users } from 'lucide-react';

export const RoomEditModal = ({ room, isOpen, onClose }) => {
  const { updateRoom } = useMess();

  if (!isOpen || !room) return null;

  const [roomNumber, setRoomNumber] = useState(room.number || '');
  const [ratePerBed, setRatePerBed] = useState(room.ratePerBed || '');
  const [capacity, setCapacity] = useState(room.capacity || 2);
  const [floor, setFloor] = useState(room.floor || '');
  const [description, setDescription] = useState(room.description || '');
  const [isLocked, setIsLocked] = useState(room.isLocked || false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!roomNumber.trim()) {
      alert('দয়া করে রুম নম্বর লিখুন!');
      return;
    }

    updateRoom(room.id, {
      number: roomNumber.trim(),
      ratePerBed: Number(ratePerBed) || 0,
      capacity: Number(capacity) || 1,
      floor: floor.trim(),
      description: description.trim(),
      isLocked: Boolean(isLocked)
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
      <div className="relative w-full max-w-lg bg-white border-2 border-indigo-100 rounded-3xl shadow-2xl overflow-hidden">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-100 bg-gradient-to-r from-indigo-50 to-blue-50">
          <div className="flex items-center gap-2.5">
            <span className="p-2.5 rounded-2xl bg-indigo-600 text-white shadow-xs">
              <Edit className="w-5 h-5" />
            </span>
            <div>
              <h3 className="text-lg font-black text-slate-900">রুম তথ্য এডিট করুন</h3>
              <p className="text-xs font-semibold text-slate-500">আইডি: {room.id} ({room.type})</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-2xl text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          
          {/* Room Number Field */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
              <Home className="w-4 h-4 text-indigo-600" />
              রুম নম্বর <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={roomNumber}
              onChange={(e) => setRoomNumber(e.target.value)}
              placeholder="যেমন: 101, 101-A, VIP-1"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm font-bold text-slate-900 bg-slate-50 focus:bg-white transition"
            />
          </div>

          {/* Rate Per Bed Field */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
              <DollarSign className="w-4 h-4 text-emerald-600" />
              প্রতি বেড ভাড়া (টাকা ৳)
            </label>
            <input
              type="number"
              min="0"
              value={ratePerBed}
              onChange={(e) => setRatePerBed(e.target.value)}
              placeholder="যেমন: 800"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm font-bold text-slate-900 bg-slate-50 focus:bg-white transition"
            />
          </div>

          {/* Capacity Field */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
              <Users className="w-4 h-4 text-indigo-600" />
              মোট আসন / বেড সংখ্যা (ক্যাপাসিটি)
            </label>
            <select
              value={capacity}
              onChange={(e) => setCapacity(Number(e.target.value))}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm font-bold text-slate-900 bg-slate-50 focus:bg-white transition"
            >
              <option value={1}>১ বেড (১ জন)</option>
              <option value={2}>২ বেড (২ জন)</option>
              <option value={3}>৩ বেড (৩ জন - জবরদস্তি/অতিরিক্ত বেড)</option>
              <option value={4}>৪ বেড (৪ জন)</option>
            </select>
          </div>

          {/* Floor Field */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-amber-600" />
              ফ্লোর / তলা
            </label>
            <input
              type="text"
              value={floor}
              onChange={(e) => setFloor(e.target.value)}
              placeholder="যেমন: 1st Floor, ২য় তলা"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm font-bold text-slate-900 bg-slate-50 focus:bg-white transition"
            />
          </div>

          {/* Description Field */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-slate-600" />
              রুম বিবরণ / বিবরণী
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="যেমন: ৩ জনের রুম (প্রতি বেড ৳৮০০)"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm font-bold text-slate-900 bg-slate-50 focus:bg-white transition"
            />
          </div>

          {/* Lock Option */}
          <div className="p-3.5 rounded-2xl bg-amber-50/80 border border-amber-200 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              {isLocked ? <Lock className="w-5 h-5 text-amber-700" /> : <Unlock className="w-5 h-5 text-slate-500" />}
              <div>
                <span className="block text-xs font-black text-slate-900">🔒 রুমটি লকড / রিজার্ভড রাখুন</span>
                <span className="text-[11px] text-slate-600 font-bold">অন রাখলে রুমটি সব সময় বুকড / লক দেখাবে</span>
              </div>
            </div>
            <input
              type="checkbox"
              checked={isLocked}
              onChange={(e) => setIsLocked(e.target.checked)}
              className="w-5 h-5 accent-indigo-600 rounded cursor-pointer"
            />
          </div>

          {/* Modal Footer Actions */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition"
            >
              বাতিল
            </button>
            <button
              type="submit"
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold shadow-md hover:shadow-lg transition transform hover:-translate-y-0.5"
            >
              <Save className="w-4 h-4" />
              সেভ করুন
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
