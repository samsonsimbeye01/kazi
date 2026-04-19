import { motion } from 'motion/react';
import { TrendingUp, Users, LayoutDashboard, Download, Filter, CheckCircle2, AlertTriangle, Loader2 } from 'lucide-react';
import { cn } from '../lib/utils';
import { useState, useEffect } from 'react';
import { db } from '../lib/firebase';
import { collection, getDocs, query, orderBy, limit } from 'firebase/firestore';

export default function AdminPage() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalGigs: 0,
    totalTransactions: 0,
    activeDisputes: 0,
    loading: true
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const usersSnap = await getDocs(collection(db, 'users'));
        const gigsSnap = await getDocs(collection(db, 'gigs'));
        const transSnap = await getDocs(collection(db, 'transactions'));
        
        let totalVal = 0;
        transSnap.forEach(doc => {
          totalVal += doc.data().amount || 0;
        });

        setStats({
          totalUsers: usersSnap.size,
          totalGigs: gigsSnap.size,
          totalTransactions: totalVal,
          activeDisputes: 2, // Mocked for now as we don't have a disputes collection yet
          loading: false
        });
      } catch (err) {
        console.error('Error fetching admin stats:', err);
        setStats(s => ({ ...s, loading: false }));
      }
    };

    fetchStats();
  }, []);

  if (stats.loading) {
    return (
      <div className="h-[60vh] flex flex-col items-center justify-center gap-4">
        <Loader2 className="animate-spin text-[#1E2A78]" size={40} />
        <p className="text-sm font-bold text-gray-500 uppercase tracking-widest">Loading Executive Data...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-10">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-bold text-gray-900">Executive Dashboard</h3>
          <p className="text-[10px] text-gray-400 font-medium">Linka Platform · Venture-scale analytics</p>
        </div>
        <div className="flex gap-2">
          <button className="h-9 px-4 bg-white border border-gray-200 rounded-xl text-xs font-bold hover:bg-gray-50 transition-all flex items-center gap-2">
            <Filter size={14} /> Filter
          </button>
          <button className="h-9 px-4 bg-[#1E2A78] text-white rounded-xl text-xs font-bold hover:bg-[#16207a] transition-all flex items-center gap-2 shadow-lg">
            <Download size={14} /> Export
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total GMV', value: stats.totalTransactions.toLocaleString() + ' TZS', trend: '▲ Live', color: 'text-green-600' },
          { label: 'Total Gigs', value: stats.totalGigs.toString(), trend: 'Active', color: 'text-gray-500' },
          { label: 'Total Users', value: stats.totalUsers.toString(), trend: '▲ Verified', color: 'text-green-600' },
          { label: 'Disputes', value: stats.activeDisputes.toString(), trend: '▼ Low', color: 'text-green-600' },
        ].map((stat, i) => (
          <div key={i} className="bg-white border border-gray-100 rounded-[24px] p-5 shadow-sm">
            <div className="text-[10px] text-gray-400 font-bold tracking-wider uppercase mb-1">{stat.label}</div>
            <div className="text-2xl font-bold text-gray-900 truncate">{stat.value}</div>
            <div className={cn("text-[10px] font-bold mt-1", stat.color)}>{stat.trend}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-6">
          <div>
            <div className="text-[10px] text-gray-400 font-bold tracking-widest uppercase mb-4">GMV trend — 7 cycles</div>
            <div className="bg-white border border-gray-100 rounded-[32px] p-8 shadow-sm">
              <div className="flex items-end justify-between h-32 gap-3">
                {[30, 43, 57, 50, 76, 88, 100].map((h, i) => (
                  <div key={i} className="flex-1 flex flex-col items-center gap-3">
                    <motion.div 
                      initial={{ height: 0 }}
                      animate={{ height: `${h}%` }}
                      transition={{ duration: 1, delay: i * 0.1 }}
                      className={cn(
                        "w-full rounded-t-lg transition-all hover:opacity-80",
                        i === 6 ? "bg-amber-500" : i === 5 ? "bg-teal-500" : "bg-[#1E2A78]"
                      )}
                    />
                    <span className="text-[10px] text-gray-400 font-bold uppercase tracking-tighter">
                      {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'][i]}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div>
            <div className="text-[10px] text-gray-400 font-bold tracking-widest uppercase mb-4">Category heatmap</div>
            <div className="bg-white border border-gray-100 rounded-[32px] p-6 shadow-sm space-y-4">
              <HeatmapRow label="Cleaning" value={45} color="bg-[#1E2A78]" />
              <HeatmapRow label="Delivery" value={30} color="bg-teal-500" />
              <HeatmapRow label="Technical" value={15} color="bg-amber-500" />
              <HeatmapRow label="Creative" value={10} color="bg-indigo-500" />
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div>
            <div className="text-[10px] text-gray-400 font-bold tracking-widest uppercase mb-4">Regional hubs</div>
            <div className="bg-white border border-gray-100 rounded-[32px] p-6 shadow-sm space-y-4">
              <HubRow label="Dar es Salaam" value={92} status="Mature" statusColor="bg-teal-50 text-teal-600" barColor="bg-[#1E2A78]" />
              <HubRow label="Arusha" value={64} status="Growing" statusColor="bg-[#eef0fc] text-[#1E2A78]" barColor="bg-[#1E2A78]" />
              <HubRow label="Mwanza" value={38} status="Emerging" statusColor="bg-gray-50 text-gray-500" barColor="bg-gray-300" />
              <HubRow label="Dodoma" value={22} status="Seed" statusColor="bg-gray-50 text-gray-500" barColor="bg-gray-300" />
            </div>
          </div>

          <div>
            <div className="text-[10px] text-gray-400 font-bold tracking-widest uppercase mb-4">Dispute & trust log <span className="bg-teal-50 text-teal-600 px-2 py-0.5 rounded-full ml-2">99.8%</span></div>
            <div className="bg-white border border-gray-100 rounded-[32px] overflow-hidden shadow-sm">
              <AdminLogEntry title="Payment Delay" id="#DIS-102" time="2h ago" status="Resolved" statusColor="bg-green-50 text-green-600" icon="✓" iconColor="bg-green-50 text-green-600" />
              <AdminLogEntry title="Scope Mismatch" id="#DIS-101" time="5h ago" status="In Review" statusColor="bg-amber-50 text-amber-600" icon="⚠" iconColor="bg-amber-50 text-amber-600" />
              <AdminLogEntry title="ID Verification" id="#DIS-100" time="1d ago" status="Approved" statusColor="bg-green-50 text-green-600" icon="✓" iconColor="bg-green-50 text-green-600" isLast />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function HeatmapRow({ label, value, color }: any) {
  return (
    <div>
      <div className="flex justify-between text-[11px] font-bold text-gray-900 mb-1.5">
        <span>{label}</span>
        <span>{value}%</span>
      </div>
      <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
        <div className={cn("h-full rounded-full", color)} style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}

function HubRow({ label, value, status, statusColor, barColor }: any) {
  return (
    <div className="flex items-center gap-4">
      <span className="text-[11px] font-bold text-gray-900 w-24 truncate">{label}</span>
      <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
        <div className={cn("h-full rounded-full", barColor)} style={{ width: `${value}%` }} />
      </div>
      <span className="text-[10px] text-gray-400 font-bold w-8">{value}%</span>
      <span className={cn("text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider", statusColor)}>{status}</span>
    </div>
  );
}

function AdminLogEntry({ title, id, time, status, statusColor, icon, iconColor, isLast }: any) {
  return (
    <div className={cn(
      "flex items-center justify-between p-4 hover:bg-gray-50 transition-colors cursor-pointer",
      !isLast && "border-b border-gray-100"
    )}>
      <div className="flex items-center gap-3">
        <div className={cn("w-8 h-8 rounded-xl flex items-center justify-center font-bold text-sm", iconColor)}>
          {icon}
        </div>
        <div>
          <div className="text-[11px] font-bold text-gray-900">{title}</div>
          <div className="text-[9px] text-gray-400">{id} · {time}</div>
        </div>
      </div>
      <span className={cn("text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider", statusColor)}>{status}</span>
    </div>
  );
}
