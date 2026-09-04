import React from 'react';
import { useMess } from '../context/MessContext';
import { BedDouble, Wallet, AlertCircle, UserCheck, TrendingUp } from 'lucide-react';

export const StatsOverview = () => {
  const { metrics } = useMess();

  const occupancyPercentage = Math.round((metrics.occupiedBedsCount / metrics.totalBedsCapacity) * 100) || 0;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      
      {/* Card 1: Bed Occupancy */}
      <div className="relative overflow-hidden p-5 rounded-2xl bg-white border border-slate-200 shadow-sm hover:shadow-md transition">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">বেড অকুপেন্সি</p>
            <h3 className="text-2xl font-extrabold text-slate-900 mt-1">
              {metrics.occupiedBedsCount} <span className="text-sm font-semibold text-slate-400">/ {metrics.totalBedsCapacity}</span>
            </h3>
          </div>
          <div className="w-12 h-12 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center">
            <BedDouble className="w-6 h-6" />
          </div>
        </div>

        {/* Progress bar */}
        <div className="mt-4">
          <div className="flex justify-between text-xs text-slate-600 mb-1 font-medium">
            <span>ফাঁকা বেড: <strong className="text-emerald-600">{metrics.vacantBedsCount}টি</strong></span>
            <span>{occupancyPercentage}% বুকড</span>
          </div>
          <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-indigo-500 to-emerald-500 rounded-full transition-all duration-500"
              style={{ width: `${occupancyPercentage}%` }}
            />
          </div>
        </div>
      </div>

      {/* Card 2: Total Advance Collected */}
      <div className="relative overflow-hidden p-5 rounded-2xl bg-white border border-slate-200 shadow-sm hover:shadow-md transition">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">সংগৃহীত এডভান্স (Advance)</p>
            <h3 className="text-2xl font-extrabold text-emerald-600 mt-1">
              ৳{metrics.totalAdvanceCollected.toLocaleString()}
            </h3>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-600 flex items-center justify-center">
            <Wallet className="w-6 h-6" />
          </div>
        </div>
        <div className="mt-4 flex items-center gap-1.5 text-xs text-slate-500 font-medium">
          <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
          <span>মোট জামানত সেভ করা আছে</span>
        </div>
      </div>

      {/* Card 3: Pending Dues */}
      <div className="relative overflow-hidden p-5 rounded-2xl bg-white border border-slate-200 shadow-sm hover:shadow-md transition">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">মোট বকেয়া (Pending Due)</p>
            <h3 className={`text-2xl font-extrabold mt-1 ${metrics.totalDueAmount > 0 ? 'text-rose-600' : 'text-slate-800'}`}>
              ৳{metrics.totalDueAmount.toLocaleString()}
            </h3>
          </div>
          <div className={`w-12 h-12 rounded-xl border flex items-center justify-center ${
            metrics.totalDueAmount > 0
              ? 'bg-rose-50 border-rose-100 text-rose-600'
              : 'bg-slate-50 border-slate-100 text-slate-400'
          }`}>
            <AlertCircle className="w-6 h-6" />
          </div>
        </div>
        <div className="mt-4 flex items-center justify-between text-xs text-slate-500 font-medium">
          <span>ভাড়া ক্যাপাসিটি:</span>
          <strong className="text-slate-800">৳{metrics.maxMonthlyRevenue.toLocaleString()}/মাস</strong>
        </div>
      </div>

      {/* Card 4: Unpaid Boarders Count */}
      <div className="relative overflow-hidden p-5 rounded-2xl bg-white border border-slate-200 shadow-sm hover:shadow-md transition">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">বকেয়া / Unpaid বোর্ডার</p>
            <h3 className={`text-2xl font-extrabold mt-1 ${metrics.unpaidCount > 0 ? 'text-amber-600' : 'text-emerald-600'}`}>
              {metrics.unpaidCount} <span className="text-xs font-normal text-slate-500">জন</span>
            </h3>
          </div>
          <div className={`w-12 h-12 rounded-xl border flex items-center justify-center ${
            metrics.unpaidCount > 0
              ? 'bg-amber-50 border-amber-100 text-amber-600'
              : 'bg-emerald-50 border-emerald-100 text-emerald-600'
          }`}>
            <UserCheck className="w-6 h-6" />
          </div>
        </div>
        <div className="mt-4 text-xs font-medium flex items-center gap-1">
          {metrics.unpaidCount > 0 ? (
            <span className="text-amber-700">⚠️ এডভান্স অথবা বকেয়া জমা বাকি</span>
          ) : (
            <span className="text-emerald-700">✓ সকল বোর্ডার পেইড</span>
          )}
        </div>
      </div>

    </div>
  );
};
