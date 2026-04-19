import { motion } from 'motion/react';
import { 
  Wallet, ArrowUpRight, ArrowDownLeft, Shield, AlertTriangle, 
  Loader2, History, TrendingUp, Gavel, ArrowRight, ShieldCheck,
  CreditCard, Activity, Clock
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { collection, query, onSnapshot, orderBy, doc, updateDoc, increment, addDoc, serverTimestamp } from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import { cn } from '../lib/utils';
import type { UserProfile, Transaction } from '../types';

interface WalletPageProps {
  userProfile: UserProfile | null;
}

export default function WalletPage({ userProfile }: WalletPageProps) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);

  // Mock data for the chart
  const weeklyVolume = [
    { label: 'Mon', val: 45000 },
    { label: 'Tue', val: 120000 },
    { label: 'Wed', val: 85000 },
    { label: 'Thu', val: 210000 },
    { label: 'Fri', val: 155000 },
    { label: 'Sat', val: 95000 },
    { label: 'Sun', val: 40000 },
  ];
  const maxVal = Math.max(...weeklyVolume.map(v => v.val));

  useEffect(() => {
    const fetchTransactions = async () => {
      if (!auth.currentUser) return;
      try {
        const idToken = await auth.currentUser.getIdToken();
        const res = await fetch('/api/v1/wallet/transactions', {
          headers: {
            'Authorization': `Bearer ${idToken}`
          }
        });
        if (res.ok) {
          const data = await res.json();
          setTransactions(data);
        }
      } catch (err) {
        console.error('Error fetching transactions:', err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchTransactions();
  }, []);

  const handleAction = async (type: 'in' | 'out', amount: number, desc: string) => {
    if (!auth.currentUser || !userProfile) return;
    if (type === 'out' && userProfile.walletBalance < amount) {
      alert('Insufficient balance');
      return;
    }

    setIsProcessing(true);
    try {
      const userRef = doc(db, 'users', auth.currentUser.uid);
      
      // Update balance
      await updateDoc(userRef, {
        walletBalance: increment(type === 'in' ? amount : -amount)
      });

      // Add transaction record
      await addDoc(collection(db, 'users', auth.currentUser.uid, 'transactions'), {
        userUid: auth.currentUser.uid,
        type,
        amount,
        description: desc,
        status: 'completed',
        timestamp: serverTimestamp()
      });

    } catch (err) {
      console.error('Wallet action error:', err);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-8 pb-20 md:pb-10">
      <div className="bg-brand text-white rounded-[40px] p-10 relative overflow-hidden shadow-2xl shadow-brand/20">
        <div className="relative z-10">
          <div className="text-[10px] opacity-60 font-black tracking-[0.2em] uppercase mb-3">Available Liquidity</div>
          <div className="text-5xl font-black mb-2 font-display">{(userProfile?.walletBalance || 0).toLocaleString()} <span className="text-xl opacity-60">TZS</span></div>
          <p className="text-xs text-blue-100 opacity-60 mb-10 max-w-sm font-medium">Commission paid: 45,200 TZS (10%) · System fees: 8,400 TZS · Last reconciliation: Today 10:45 AM</p>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-10">
            <div className="bg-white/10 border border-white/20 rounded-3xl p-6 backdrop-blur-md shadow-inner">
              <div className="text-[10px] opacity-60 font-black tracking-[0.2em] uppercase mb-2">Locked in Escrow</div>
              <div className="text-2xl font-black font-display">{(userProfile?.escrowBalance || 0).toLocaleString()} <span className="text-sm opacity-60">TZS</span></div>
            </div>
            <div className="bg-white/10 border border-white/20 rounded-3xl p-6 backdrop-blur-md shadow-inner">
              <div className="text-[10px] opacity-60 font-black tracking-[0.2em] uppercase mb-2">Pending Internal Release</div>
              <div className="text-2xl font-black font-display">35,000 <span className="text-sm opacity-60">TZS</span></div>
            </div>
          </div>

          <div className="flex flex-wrap gap-4">
            <button 
              onClick={() => handleAction('in', 50000, 'Manual Deposit')}
              disabled={isProcessing}
              className="px-8 py-3.5 bg-white text-brand rounded-2xl text-xs font-black shadow-xl hover:bg-white/90 transition-all flex items-center gap-3 active:translate-y-0.5 disabled:opacity-50"
            >
              {isProcessing ? <Loader2 size={16} className="animate-spin" /> : <><ArrowDownLeft size={16} strokeWidth={3} /> Deposit Funds</>}
            </button>
            <button 
              onClick={() => handleAction('out', 20000, 'Manual Withdrawal')}
              disabled={isProcessing}
              className="px-8 py-3.5 bg-white/10 border border-white/20 rounded-2xl text-xs font-black hover:bg-white/20 transition-all flex items-center gap-3 active:translate-y-0.5 disabled:opacity-50 backdrop-blur-md"
            >
              {isProcessing ? <Loader2 size={16} className="animate-spin" /> : <><ArrowUpRight size={16} strokeWidth={3} /> Withdraw to Mobile</>}
            </button>
          </div>
        </div>
        <div className="absolute -right-20 -top-20 w-96 h-96 bg-white/5 rounded-full blur-[120px]" />
        <Wallet className="absolute -right-16 -top-16 w-80 h-80 opacity-5 shadow-2xl" strokeWidth={1} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <div>
            <div className="text-[10px] text-gray-400 font-black tracking-[0.2em] uppercase mb-6 flex items-center gap-3">
              <History size={14} className="text-brand" /> Transaction Activity
            </div>
            <div className="bg-white border border-gray-100 rounded-[32px] overflow-hidden shadow-sm">
              {loading ? (
                <div className="flex flex-col items-center justify-center py-20 text-gray-400 gap-4">
                  <Loader2 className="animate-spin text-brand" size={32} />
                  <span className="text-xs font-bold uppercase tracking-widest text-brand/40">Syncing ledger...</span>
                </div>
              ) : transactions.length > 0 ? (
                transactions.map((tx, i) => (
                  <TransactionRow 
                    key={tx.id}
                    type={tx.type} 
                    title={tx.description} 
                    timestamp={tx.timestamp ? (typeof tx.timestamp === 'string' ? new Date(tx.timestamp).toLocaleString() : (tx.timestamp.toDate ? tx.timestamp.toDate().toLocaleString() : new Date(tx.timestamp).toLocaleString())) : 'Recent'} 
                    status={tx.status}
                    amount={tx.amount.toLocaleString()} 
                    isLast={i === transactions.length - 1}
                  />
                ))
              ) : (
                <div className="text-center py-20 bg-gray-50/30">
                  <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center text-gray-200 mx-auto mb-4 shadow-sm">
                    <History size={32} />
                  </div>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">No transaction history</p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-8">
          <div>
            <div className="text-[10px] text-gray-400 font-black tracking-[0.2em] uppercase mb-6">Volume Momentum</div>
            <div className="bg-white border border-gray-100 rounded-[32px] p-8 shadow-sm">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <div className="text-2xl font-black text-brand font-display">645,000</div>
                  <div className="text-[9px] text-gray-400 font-black uppercase tracking-widest">Weekly TSH Flow</div>
                </div>
                <div className="flex items-center gap-1 text-teal font-black text-xs">
                  <TrendingUp size={14} /> +14%
                </div>
              </div>
              <div className="flex items-end justify-between h-40 gap-2 mb-4">
                {weeklyVolume.map((day) => (
                  <div key={day.label} className="flex-1 flex flex-col items-center gap-2 group">
                    <div 
                      className="w-full bg-brand-light rounded-lg transition-all group-hover:bg-brand relative overflow-hidden" 
                      style={{ height: `${(day.val / maxVal) * 100}%` }}
                    >
                      <motion.div 
                        initial={{ height: 0 }}
                        animate={{ height: '100%' }}
                        className="absolute bottom-0 w-full bg-brand opacity-20"
                      />
                    </div>
                    <span className="text-[9px] text-gray-400 font-black uppercase">{day.label}</span>
                  </div>
                ))}
              </div>
              <button className="w-full py-3 bg-gray-50 border border-gray-100 rounded-2xl text-[10px] font-black text-brand uppercase tracking-widest hover:bg-gray-100 transition-all">
                Full Report
              </button>
            </div>
          </div>

          <div>
            <div className="text-[10px] text-gray-400 font-black tracking-[0.2em] uppercase mb-6">Escrow Shields</div>
            <div className="space-y-4">
              <div className="bg-white border border-gray-100 rounded-[32px] p-6 shadow-sm hover:shadow-xl hover:shadow-brand/5 transition-all cursor-pointer group">
                <div className="flex items-center justify-between mb-4">
                  <span className="bg-teal/10 text-teal-dark text-[9px] font-black px-3 py-1 rounded-full uppercase tracking-widest border border-teal/20 group-hover:bg-teal group-hover:text-white transition-all">Protected</span>
                  <Shield size={16} className="text-gray-200 group-hover:text-brand transition-colors" />
                </div>
                <h4 className="text-sm font-black text-gray-900 mb-1">Web Development</h4>
                <div className="text-xl font-black text-brand font-display">250,000 <span className="text-[10px] opacity-40 uppercase tracking-widest">TSH</span></div>
              </div>
              <div className="bg-red-50 border border-red-100 rounded-[32px] p-6 shadow-sm hover:shadow-xl hover:shadow-red-500/5 transition-all cursor-pointer group">
                <div className="flex items-center justify-between mb-4">
                  <span className="bg-red-500 text-white text-[9px] font-black px-3 py-1 rounded-full uppercase tracking-widest flex items-center gap-1.5 shadow-sm">
                    <AlertTriangle size={10} strokeWidth={3} /> Disputed
                  </span>
                  <Gavel size={16} className="text-red-300" />
                </div>
                <h4 className="text-sm font-black text-gray-900 mb-1">Furniture Assembly</h4>
                <div className="text-xl font-black text-red-600 font-display">15,000 <span className="text-[10px] opacity-40 uppercase tracking-widest">TSH</span></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function TransactionRow({ type, title, details, amount, isLast, timestamp, status }: any) {
  const isDeposit = type === 'in' || type === 'deposit';
  
  return (
    <div className={cn(
      "flex items-center gap-5 p-6 hover:bg-gray-50 transition-all cursor-pointer group",
      !isLast && "border-b border-gray-100"
    )}>
      <div className={cn(
        "w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-110",
        isDeposit ? "bg-teal/10 text-teal" : "bg-red-50 text-red-500"
      )}>
        {isDeposit ? <ArrowDownLeft size={20} strokeWidth={3} /> : <ArrowUpRight size={20} strokeWidth={3} />}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <div className="text-sm font-black text-gray-900 truncate group-hover:text-brand transition-colors">{title}</div>
          <span className={cn(
            "text-[8px] font-black uppercase px-1.5 py-0.5 rounded-md border",
            status === 'completed' ? "bg-teal/5 text-teal border-teal/10" : "bg-amber-50 text-amber-600 border-amber-100"
          )}>
            {status}
          </span>
        </div>
        <div className="flex items-center gap-2 text-[10px] text-gray-400 font-bold uppercase tracking-widest">
          <Clock size={10} /> {timestamp} · TXN-ID
        </div>
      </div>
      <div className={cn(
        "text-base font-black font-display whitespace-nowrap",
        isDeposit ? "text-teal" : "text-red-500"
      )}>
        {isDeposit ? '+' : '-'}{amount}
      </div>
    </div>
  );
}
