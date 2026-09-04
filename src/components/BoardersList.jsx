import React, { useState } from 'react';
import { useMess } from '../context/MessContext';
import { Users, Phone, Edit, Trash2, CheckCircle2 } from 'lucide-react';

export const BoardersList = ({ onEditBoarder }) => {
  const { boarders, rooms, searchQuery, vacateBed } = useMess();
  const [filterType, setFilterType] = useState('ALL');

  const boardersWithRoomInfo = boarders.map(b => {
    const room = rooms.find(r => r.id === b.roomId);
    const rent = Number(b.monthlyRent) || (room ? room.ratePerBed : 800);
    const advance = Number(b.advancePaid) || 0;
    const paid = Number(b.rentPaid) || 0;
    const isPaid = advance > 0 || paid > 0;

    return {
      ...b,
      roomNumber: room ? room.number : 'Unknown',
      roomType: room ? room.type : '',
      rent,
      advance,
      paid,
      isPaid,
      isUnpaidAdvance: advance === 0 && paid === 0
    };
  });

  const filteredList = boardersWithRoomInfo.filter(b => {
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const matchName = b.name.toLowerCase().includes(q);
      const matchPhone = b.phone && b.phone.includes(q);
      const matchRoom = b.roomNumber.toLowerCase().includes(q);
      if (!matchName && !matchPhone && !matchRoom) return false;
    }

    if (filterType === 'UNPAID_ADVANCE') return b.isUnpaidAdvance;
    if (filterType === 'PAID') return b.isPaid;

    return true;
  });

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
      
      {/* Header & Filter Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-5 pb-4 border-b border-slate-200">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center shadow-xs">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">মেসের সকল বোর্ডার ও হিসাব তালিকা</h2>
            <p className="text-xs text-slate-500 font-medium">মোট বর্তমানে {boarders.length} জন বোর্ডার আছেন</p>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 p-1.5 rounded-xl border border-slate-200 text-xs font-bold">
          <button
            onClick={() => setFilterType('ALL')}
            className={`px-3 py-1.5 rounded-lg transition ${
              filterType === 'ALL' ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            সবাই ({boarders.length})
          </button>
          <button
            onClick={() => setFilterType('PAID')}
            className={`px-3 py-1.5 rounded-lg transition ${
              filterType === 'PAID' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            পেইড বোর্ডার ({boardersWithRoomInfo.filter(b => b.isPaid).length})
          </button>
          <button
            onClick={() => setFilterType('UNPAID_ADVANCE')}
            className={`px-3 py-1.5 rounded-lg transition ${
              filterType === 'UNPAID_ADVANCE' ? 'bg-rose-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            এডভান্স বাকি ({boardersWithRoomInfo.filter(b => b.isUnpaidAdvance).length})
          </button>
        </div>
      </div>

      {/* Table */}
      {filteredList.length === 0 ? (
        <div className="text-center py-12 text-slate-400">
          <Users className="w-10 h-10 mx-auto mb-2 opacity-40 text-slate-400" />
          <p className="text-sm font-bold text-slate-600">কোনো বোর্ডার রেকর্ড পাওয়া যায়নি!</p>
          <p className="text-xs text-slate-400 font-medium mt-1">উপরে "+ নতুন বোর্ডার" বাটনে ক্লিক করে বোর্ডার যুক্ত করতে পারেন</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider bg-slate-50">
                <th className="py-3 px-4">বোর্ডার নাম</th>
                <th className="py-3 px-4">রুম & বেড</th>
                <th className="py-3 px-4">ফোন নম্বর</th>
                <th className="py-3 px-4">মাসিক ভাড়া</th>
                <th className="py-3 px-4">এডভান্স জমা</th>
                <th className="py-3 px-4 text-center">স্ট্যাটাস</th>
                <th className="py-3 px-4 text-right">অ্যাকশন</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredList.map((b) => (
                <tr key={b.id} className="hover:bg-slate-50 transition">
                  <td className="py-3.5 px-4 font-bold text-slate-900 text-sm">
                    {b.name}
                    {b.notes && <span className="block text-[10px] font-normal text-slate-500">{b.notes}</span>}
                  </td>
                  <td className="py-3.5 px-4 font-bold text-indigo-700">
                    রুম #{b.roomNumber} <span className="text-slate-500 text-[10px] font-semibold">(বেড {b.bedIndex})</span>
                  </td>
                  <td className="py-3.5 px-4 text-slate-700 font-medium">
                    {b.phone ? (
                      <span className="flex items-center gap-1"><Phone className="w-3 h-3 text-slate-400" /> {b.phone}</span>
                    ) : (
                      <span className="text-slate-400 italic">নাই</span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 font-bold text-slate-800">৳{b.rent}</td>
                  <td className="py-3.5 px-4 font-bold text-emerald-700">
                    ৳{b.advance}
                  </td>
                  <td className="py-3.5 px-4 text-center">
                    {b.isPaid ? (
                      <span className="px-2.5 py-1 rounded-md bg-emerald-600 text-white text-[11px] font-extrabold shadow-xs inline-flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> পেইড ✓
                      </span>
                    ) : (
                      <span className="px-2.5 py-1 rounded-md bg-rose-50 text-rose-800 text-[11px] font-bold border border-rose-200">
                        এডভান্স বাকি
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => onEditBoarder(b)}
                        className="p-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-600 text-indigo-700 hover:text-white border border-indigo-200 transition shadow-xs"
                        title="এডিট বোর্ডার"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          if (window.confirm(`আপনি কি নিশ্চিত যে ${b.name}-কে খালি করবেন?`)) {
                            vacateBed(b.roomId, b.bedIndex);
                          }
                        }}
                        className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white border border-rose-200 transition shadow-xs"
                        title="বেড খালি করুন"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

    </div>
  );
};
