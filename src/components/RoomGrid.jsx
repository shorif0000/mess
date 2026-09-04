import React, { useState } from 'react';
import { useMess } from '../context/MessContext';
import { Bed, Phone, Plus, Sparkles, ShieldCheck, CheckCircle2, AlertCircle, Edit, Lock, Unlock } from 'lucide-react';
import { RoomEditModal } from './RoomEditModal';

export const RoomGrid = ({ onSelectBedForAdd }) => {
  const { rooms, setActiveRoomId, searchQuery, toggleLockRoom } = useMess();
  const [editingRoom, setEditingRoom] = useState(null);

  const filteredRooms = rooms.filter(room => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    const matchesRoomNumber = room.number.toLowerCase().includes(query);
    const matchesBoarder = room.boarders.some(b => 
      b.name.toLowerCase().includes(query) || (b.phone && b.phone.includes(query))
    );
    return matchesRoomNumber || matchesBoarder;
  });

  const rooms3Bed = filteredRooms.filter(r => r.type?.startsWith('3-Bed'));
  const rooms2Bed = filteredRooms.filter(r => r.type?.startsWith('2-Bed') || (!r.type && r.capacity >= 2));
  const rooms1Bed = filteredRooms.filter(r => r.type?.startsWith('1-Bed') || (!r.type && r.capacity === 1));

  const renderRoomSection = (title, icon, priceTag, roomList) => {
    if (roomList.length === 0) return null;

    return (
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4 border-b border-indigo-100 pb-2.5">
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-xl bg-indigo-100 text-indigo-700">{icon}</span>
            <div>
              <h2 className="text-lg font-bold text-slate-900 tracking-tight">{title}</h2>
              <p className="text-xs text-slate-600 font-semibold">প্রতি বেড ভাড়া: <strong className="text-emerald-700 text-sm">{priceTag}</strong></p>
            </div>
          </div>
          <span className="text-xs font-bold px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
            {roomList.length}টি রুম
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-2 items-start">
          {roomList.map((room) => {
            const isFull = room.occupied === room.capacity;
            const hasUnpaid = room.roomUnpaidCount > 0;
            const isLocked = Boolean(room.isLocked);

            let cardStyle = "border-slate-200 bg-white shadow-sm hover:shadow-md";
            if (isLocked) {
              cardStyle = "border-amber-400 bg-gradient-to-b from-amber-50/80 via-white to-white shadow-md shadow-amber-100/50 ring-1 ring-amber-300";
            } else if (hasUnpaid) {
              cardStyle = "border-rose-400 bg-gradient-to-b from-rose-50/70 via-white to-white shadow-md shadow-rose-100/50 ring-1 ring-rose-300";
            } else if (isFull) {
              cardStyle = "border-emerald-400 bg-gradient-to-b from-emerald-50/70 via-white to-white shadow-md shadow-emerald-100/50 ring-1 ring-emerald-300";
            } else if (room.occupied > 0) {
              cardStyle = "border-indigo-200 bg-gradient-to-b from-indigo-50/30 via-white to-white shadow-sm hover:border-indigo-300";
            }

            return (
              <div
                key={room.id}
                className={`relative flex flex-col justify-between rounded-2xl border-2 transition-all duration-300 p-5 ${cardStyle}`}
              >
                {/* Top Corner Fixed Pill Badge */}
                {isLocked ? (
                  <div className="absolute -top-3.5 right-4 z-10 flex items-center gap-1.5 bg-gradient-to-r from-amber-600 to-amber-700 text-white text-xs font-black px-3.5 py-1 rounded-full shadow-md border-2 border-white">
                    <Lock className="w-3.5 h-3.5" />
                    🔒 রুম লকড (Pre-booked)
                  </div>
                ) : isFull && !hasUnpaid ? (
                  <div className="absolute -top-3.5 right-4 z-10 flex items-center gap-1.5 bg-gradient-to-r from-emerald-600 to-green-600 text-white text-xs font-black px-3.5 py-1 rounded-full shadow-md border-2 border-white">
                    <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                    🟢 রুম ফুল ({room.capacity}/{room.capacity})
                  </div>
                ) : hasUnpaid ? (
                  <div className="absolute -top-3.5 right-4 z-10 flex items-center gap-1.5 bg-gradient-to-r from-rose-600 to-red-600 text-white text-xs font-black px-3.5 py-1 rounded-full shadow-md border-2 border-white">
                    <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                    এডভান্স বাকি ({room.roomUnpaidCount}জন)
                  </div>
                ) : null}

                {/* Room Header */}
                <div>
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <h3 className="text-xl font-bold text-slate-900 tracking-tight">রুম নং {room.number}</h3>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditingRoom(room);
                          }}
                          className="p-1 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition"
                          title="রুম নম্বর এডিট করুন"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleLockRoom(room.id);
                          }}
                          className={`p-1 rounded-lg transition ${
                            isLocked ? 'text-amber-700 bg-amber-100 hover:bg-amber-200' : 'text-slate-400 hover:text-amber-600 hover:bg-amber-50'
                          }`}
                          title={isLocked ? "রুম আনলক করুন" : "রুম লকড (Pre-booked) করুন"}
                        >
                          {isLocked ? <Lock className="w-3.5 h-3.5 text-amber-700" /> : <Unlock className="w-3.5 h-3.5 text-slate-400" />}
                        </button>

                        <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
                          {room.floor}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 font-medium mt-0.5">{room.description}</p>
                    </div>

                    <div className="text-right">
                      <span className="inline-block text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg">
                        ৳{room.ratePerBed}/বেড
                      </span>
                    </div>
                  </div>

                  {/* Locked Notice Banner if locked */}
                  {isLocked && (
                    <div className="mb-4 p-2.5 rounded-xl bg-amber-100/90 border border-amber-300 text-amber-900 text-xs font-extrabold flex items-center justify-between shadow-xs">
                      <span className="flex items-center gap-1.5">
                        <Lock className="w-4 h-4 text-amber-700" />
                        এই রুমটি বুকড হিসেবে লকড আছে
                      </span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleLockRoom(room.id);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-[11px] font-black transition shadow-xs flex items-center gap-1"
                      >
                        <Unlock className="w-3 h-3" /> আনলক করুন
                      </button>
                    </div>
                  )}

                  {/* Room Progress Summary */}
                  <div className={`flex items-center justify-between text-xs p-2.5 rounded-xl border font-bold mb-4 ${
                    isLocked
                      ? 'bg-amber-50/70 border-amber-200 text-amber-900'
                      : hasUnpaid
                      ? 'bg-rose-100/70 border-rose-300 text-rose-900'
                      : isFull
                      ? 'bg-emerald-100/80 border-emerald-300 text-emerald-900'
                      : 'bg-indigo-50/50 border-indigo-100 text-slate-700'
                  }`}>
                    <span className="flex items-center gap-1.5">
                      <Bed className={`w-3.5 h-3.5 ${isLocked ? 'text-amber-600' : hasUnpaid ? 'text-rose-600' : isFull ? 'text-emerald-600' : 'text-indigo-600'}`} />
                      বুকড: <strong className={isLocked ? 'text-amber-800 font-black' : hasUnpaid ? 'text-rose-700 font-black' : isFull ? 'text-emerald-700 font-extrabold' : 'text-indigo-700 font-bold'}>{isLocked ? `${room.capacity}/${room.capacity} (LOCKED)` : `${room.occupied}/${room.capacity} ${isFull ? '(FULL)' : ''}`}</strong>
                    </span>
                    <span className="text-slate-700 font-bold">
                      এডভান্স জমা: <strong className="text-emerald-700">৳{room.roomAdvance}</strong>
                    </span>
                  </div>

                  {/* Beds List */}
                  <div className="space-y-2 mb-4">
                    {Array.from({ length: room.capacity }).map((_, index) => {
                      const bedNum = index + 1;
                      const boarder = room.boarders.find(b => b.bedIndex === bedNum);
                      const isBedOccupied = !!boarder;

                      let statusBadge = null;
                      if (boarder) {
                        const advance = Number(boarder.advancePaid) || 0;
                        const paid = Number(boarder.rentPaid) || 0;

                        if (advance > 0 || paid > 0) {
                          statusBadge = (
                            <span className="text-[11px] bg-emerald-600 text-white font-extrabold px-2.5 py-0.5 rounded-md shadow-xs flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3" /> পেইড ✓
                            </span>
                          );
                        } else {
                          statusBadge = (
                            <span className="text-[11px] bg-rose-600 text-white font-extrabold px-2.5 py-0.5 rounded-md shadow-xs flex items-center gap-1">
                              এডভান্স বাকি
                            </span>
                          );
                        }
                      }

                      return (
                        <div
                          key={bedNum}
                          className={`flex items-center justify-between p-2.5 rounded-xl border transition ${
                            isBedOccupied
                              ? boarder.advancePaid === 0 && boarder.rentPaid === 0
                                ? 'bg-rose-50/80 border-rose-300 text-slate-900'
                                : 'bg-slate-50/80 border-slate-200 text-slate-900'
                              : isLocked
                              ? 'bg-amber-50/40 border-amber-200 text-slate-700'
                              : 'bg-emerald-50/30 border-dashed border-emerald-200 text-slate-600 hover:border-indigo-400 hover:bg-indigo-50/40'
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <span className={`w-6 h-6 rounded-lg flex items-center justify-center text-[11px] font-bold ${
                              isBedOccupied ? 'bg-indigo-600 text-white' : isLocked ? 'bg-amber-600 text-white' : 'bg-slate-200 text-slate-600'
                            }`}>
                              #{bedNum}
                            </span>

                            {isBedOccupied ? (
                              <div>
                                <div className="text-sm font-bold text-slate-900">
                                  {boarder.name}
                                </div>
                                {boarder.phone && (
                                  <div className="text-[11px] text-slate-500 flex items-center gap-1 font-medium">
                                    <Phone className="w-3 h-3 text-slate-400" /> {boarder.phone}
                                  </div>
                                )}
                              </div>
                            ) : isLocked ? (
                              <span className="text-amber-800 font-extrabold text-xs flex items-center gap-1">
                                <Lock className="w-3 h-3 text-amber-600" /> পূর্বে বুকড (লকড)
                              </span>
                            ) : (
                              <span className="text-slate-500 font-medium text-xs italic">খালি বেড {bedNum}</span>
                            )}
                          </div>

                          <div>
                            {isBedOccupied ? (
                              <div className="flex items-center gap-2">
                                {statusBadge}
                              </div>
                            ) : isLocked ? (
                              <button
                                onClick={() => toggleLockRoom(room.id)}
                                className="flex items-center gap-1 text-[11px] font-extrabold text-amber-800 bg-amber-100 hover:bg-amber-600 hover:text-white px-2.5 py-1 rounded-lg border border-amber-300 transition shadow-xs"
                              >
                                <Unlock className="w-3 h-3" /> আনলক
                              </button>
                            ) : (
                              <button
                                onClick={() => onSelectBedForAdd(room.id, bedNum)}
                                className="flex items-center gap-1 text-[11px] font-bold text-indigo-700 hover:text-white bg-indigo-50 hover:bg-indigo-600 px-2.5 py-1 rounded-lg border border-indigo-200 transition shadow-xs"
                              >
                                <Plus className="w-3 h-3" /> বোর্ডার তুলুন
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Card Action Footer */}
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                  <button
                    onClick={() => setActiveRoomId(room.id)}
                    className="w-full text-center py-2 px-3 rounded-xl bg-slate-100 hover:bg-indigo-600 text-xs font-bold text-slate-700 hover:text-white border border-slate-200 hover:border-indigo-600 transition flex items-center justify-center gap-1.5 shadow-xs"
                  >
                    ম্যানেজ রুম #{room.number}
                  </button>
                </div>

              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="mt-4">
      {renderRoomSection('৩-বেডের রুম সমুহ (৩টি রুম)', <Sparkles className="w-5 h-5 text-indigo-600" />, '৳৮০০', rooms3Bed)}
      {renderRoomSection('২-বেডের রুম সমুহ (৬টি রুম)', <Bed className="w-5 h-5 text-indigo-600" />, '৳১,০০০', rooms2Bed)}
      {renderRoomSection('১-বেডের সিঙ্গেল রুম (১টি রুম)', <ShieldCheck className="w-5 h-5 text-indigo-600" />, '৳১,২০০', rooms1Bed)}

      {editingRoom && (
        <RoomEditModal
          room={editingRoom}
          isOpen={!!editingRoom}
          onClose={() => setEditingRoom(null)}
        />
      )}
    </div>
  );
};
