import React, { useState } from 'react';
import { useMess } from '../context/MessContext';
import { X, Phone, Plus, Edit, Trash2, CheckCircle2, Lock, Unlock } from 'lucide-react';
import { RoomEditModal } from './RoomEditModal';

export const RoomDetailModal = ({ roomId, onClose, onEditBoarder, onAddBoarder }) => {
  const { rooms, vacateBed, toggleLockRoom } = useMess();
  const [isEditingRoom, setIsEditingRoom] = useState(false);
  const room = rooms.find(r => r.id === roomId);

  if (!room) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
      <div className="relative w-full max-w-2xl bg-white border-2 border-slate-200 rounded-3xl shadow-2xl overflow-hidden">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b-2 border-slate-200 bg-slate-50">
          <div>
            <div className="flex items-center gap-3">
              <h3 className="text-2xl font-black text-slate-900 flex items-center gap-2">
                রুম নম্বর #{room.number}
                <button
                  onClick={() => setIsEditingRoom(true)}
                  className="px-2.5 py-1 rounded-xl bg-indigo-50 hover:bg-indigo-600 text-indigo-600 hover:text-white border border-indigo-200 transition text-xs font-black flex items-center gap-1 shadow-xs"
                  title="রুম নম্বর ও তথ্য এডিট করুন"
                >
                  <Edit className="w-3.5 h-3.5" /> এডিট
                </button>
                <button
                  onClick={() => toggleLockRoom(room.id)}
                  className={`px-2.5 py-1 rounded-xl transition text-xs font-black flex items-center gap-1 shadow-xs border ${
                    room.isLocked
                      ? 'bg-amber-600 text-white border-amber-700 hover:bg-amber-700'
                      : 'bg-slate-100 text-slate-700 border-slate-300 hover:bg-amber-500 hover:text-white'
                  }`}
                  title={room.isLocked ? "রুম আনলক করুন" : "রুম লক করুন"}
                >
                  {room.isLocked ? (
                    <>
                      <Lock className="w-3.5 h-3.5" /> 🔒 লকড (আনলক)
                    </>
                  ) : (
                    <>
                      <Unlock className="w-3.5 h-3.5" /> 🔓 লক করুন
                    </>
                  )}
                </button>
              </h3>
              <span className="text-xs font-black px-3 py-1 rounded-full bg-indigo-100 text-indigo-800 border border-indigo-200">
                {room.type} ({room.floor})
              </span>
            </div>
            <p className="text-sm text-slate-600 font-bold mt-1">
              প্রতি বেড ভাড়া: <strong className="text-emerald-700 text-base">৳{room.ratePerBed}</strong> • মোট ক্যাপাসিটি: {room.capacity} জন
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-2xl text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Lock Banner if locked */}
        {room.isLocked && (
          <div className="p-4 bg-amber-100/90 border-b-2 border-amber-300 text-amber-900 text-xs font-bold flex items-center justify-between shadow-xs">
            <div className="flex items-center gap-2.5">
              <Lock className="w-5 h-5 text-amber-700 flex-shrink-0" />
              <div>
                <strong className="block text-sm font-black">🔒 এই রুমটি পূর্বে বুকড হিসেবে লক করা আছে।</strong>
                <span>আপনি যেকোনো সময় নিচে বা উপরে থাকা আনলক বাটনে চেপে এটি আবার খুলতে পারবেন।</span>
              </div>
            </div>
            <button
              onClick={() => toggleLockRoom(room.id)}
              className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-extrabold text-xs transition shadow-sm flex items-center gap-1.5 flex-shrink-0"
            >
              <Unlock className="w-4 h-4" /> আনলক করুন
            </button>
          </div>
        )}

        {/* Room Financial Summary Bar */}
        <div className="grid grid-cols-2 gap-4 p-5 bg-slate-50/60 border-b-2 border-slate-200 text-sm font-bold">
          <div className="p-4 rounded-2xl bg-white border-2 border-slate-200 shadow-xs">
            <span className="text-slate-500 block text-xs font-bold">বর্তমান অকুপেন্সি</span>
            <strong className="text-lg font-black text-slate-900">{room.occupied} / {room.capacity} বেড</strong>
          </div>
          <div className="p-4 rounded-2xl bg-white border-2 border-slate-200 shadow-xs">
            <span className="text-slate-500 block text-xs font-bold">সংগৃহীত এডভান্স</span>
            <strong className="text-lg font-black text-emerald-700">৳{room.roomAdvance}</strong>
          </div>
        </div>

        {/* Beds View */}
        <div className="p-6 space-y-4 max-h-[60vh] overflow-y-auto">
          <h4 className="text-xs font-black uppercase tracking-wider text-slate-500 mb-2">
            বেড অনুযায়ী বোর্ডের বিস্তারিত তালিকা
          </h4>

          {Array.from({ length: room.capacity }).map((_, index) => {
            const bedNum = index + 1;
            const boarder = room.boarders.find(b => b.bedIndex === bedNum);
            const isOccupied = !!boarder;

            const advance = boarder ? (Number(boarder.advancePaid) || 0) : 0;
            const paid = boarder ? (Number(boarder.rentPaid) || 0) : 0;
            const isPaid = advance > 0 || paid > 0;

            return (
              <div
                key={bedNum}
                className={`p-4 rounded-2xl border-2 transition ${
                  isOccupied
                    ? 'bg-slate-50 border-slate-200 shadow-xs'
                    : 'bg-emerald-50/30 border-dashed border-emerald-300'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-4">
                  {/* Bed Title & Occupant */}
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-2xl flex items-center justify-center font-black text-base ${
                      isOccupied ? 'bg-indigo-600 text-white shadow-xs' : 'bg-slate-200 text-slate-700'
                    }`}>
                      #{bedNum}
                    </div>

                    <div>
                      {isOccupied ? (
                        <div>
                          <h5 className="text-base font-black text-slate-900 flex items-center gap-2">
                            {boarder.name}
                          </h5>
                          <p className="text-xs text-slate-600 font-bold flex items-center gap-2 mt-0.5">
                            {boarder.phone ? (
                              <span className="flex items-center gap-1"><Phone className="w-3.5 h-3.5 text-slate-400" /> {boarder.phone}</span>
                            ) : (
                              <span className="text-slate-400 italic">ফোন নম্বর নাই</span>
                            )}
                            • <span>উ ওঠার তারিখ: {boarder.joiningDate}</span>
                          </p>
                        </div>
                      ) : (
                        <div>
                          <h5 className="text-base font-extrabold text-slate-800">বেড নম্বর #{bedNum} ফাঁকা আছে</h5>
                          <p className="text-xs text-slate-500 font-bold">ভাড়া: ৳{room.ratePerBed} / মাস</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Financial details if occupied */}
                  {isOccupied && (
                    <div className="flex items-center gap-4 text-sm font-bold">
                      <div>
                        <span className="text-slate-500 block text-xs">এডভান্স জমা</span>
                        <strong className="text-emerald-700 font-black text-base">৳{advance}</strong>
                      </div>
                      <div>
                        {isPaid ? (
                          <span className="px-3 py-1 rounded-xl bg-emerald-600 text-white text-xs font-black shadow-xs inline-flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" /> পেইড ✓
                          </span>
                        ) : (
                          <span className="px-3 py-1 rounded-xl bg-rose-100 text-rose-800 text-xs font-black border border-rose-300">
                            এডভান্স বাকি
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Actions */}
                  <div>
                    {isOccupied ? (
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            onClose();
                            onEditBoarder(boarder);
                          }}
                          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-600 text-indigo-700 hover:text-white border border-indigo-200 text-xs font-black transition"
                        >
                          <Edit className="w-4 h-4" /> এডিট
                        </button>
                        <button
                          onClick={() => {
                            if (window.confirm(`আপনি কি ${boarder.name}-কে খালি করতে চান?`)) {
                              vacateBed(room.id, bedNum);
                            }
                          }}
                          className="p-2 rounded-xl bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white border border-rose-200 transition"
                          title="বেড খালি করুন"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => {
                          onClose();
                          onAddBoarder(room.id, bedNum);
                        }}
                        className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black shadow-sm transition"
                      >
                        <Plus className="w-4 h-4" /> বোর্ডার তুলুন
                      </button>
                    )}
                  </div>
                </div>

                {boarder?.notes && (
                  <div className="mt-3 text-xs text-slate-700 bg-slate-100 p-2.5 rounded-xl border border-slate-200 font-bold">
                    📝 নোট: {boarder.notes}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="p-4 border-t-2 border-slate-200 bg-slate-50 flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2.5 rounded-xl bg-slate-200 hover:bg-slate-300 text-xs font-black text-slate-800 transition"
          >
            বন্ধ করুন
          </button>
        </div>

      </div>

      {/* Room Edit Sub-Modal */}
      {isEditingRoom && (
        <RoomEditModal
          room={room}
          isOpen={isEditingRoom}
          onClose={() => setIsEditingRoom(false)}
        />
      )}
    </div>
  );
};
