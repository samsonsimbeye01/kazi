import { motion } from 'motion/react';
import { useState, useEffect } from 'react';
import { Hammer, Users, Clock, Shield, Loader2 } from 'lucide-react';
import { collection, query, onSnapshot, addDoc, serverTimestamp, doc, updateDoc, increment, orderBy, limit } from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import { cn } from '../lib/utils';
import type { Auction, Bid } from '../types';

interface MnadaPageProps {
  auctions: Auction[];
}

export default function MnadaPage({ auctions }: MnadaPageProps) {
  const [activeAucId, setActiveAucId] = useState<string | null>(null);
  const [bidValue, setBidValue] = useState('');
  const [bids, setBids] = useState<Bid[]>([]);
  const [isBidding, setIsBidding] = useState(false);

  useEffect(() => {
    if (auctions.length > 0 && !activeAucId) {
      setActiveAucId(auctions[0].id);
    }
  }, [auctions]);

  useEffect(() => {
    if (!activeAucId) return;
    const q = query(
      collection(db, 'auctions', activeAucId, 'bids'),
      orderBy('amount', 'desc'),
      limit(10)
    );
    const unsub = onSnapshot(q, (snap) => {
      setBids(snap.docs.map(d => ({ id: d.id, ...d.data() } as Bid)));
    });
    return () => unsub();
  }, [activeAucId]);

  const currentAuction = auctions.find(a => a.id === activeAucId);

  const handleBid = async (amount?: number) => {
    if (!activeAucId || !currentAuction || !auth.currentUser) return;
    const bidAmount = amount || Number(bidValue);
    if (isNaN(bidAmount) || bidAmount <= currentAuction.currentBid) return;

    setIsBidding(true);
    try {
      // Add Bid
      await addDoc(collection(db, 'auctions', activeAucId, 'bids'), {
        auctionId: activeAucId,
        bidderUid: auth.currentUser.uid,
        bidderName: auth.currentUser.displayName || 'Anonymous',
        amount: bidAmount,
        timestamp: serverTimestamp()
      });

      // Update Auction
      const aucRef = doc(db, 'auctions', activeAucId);
      await updateDoc(aucRef, {
        currentBid: bidAmount,
        highestBidderUid: auth.currentUser.uid,
        bidsCount: increment(1)
      });

      setBidValue('');
    } catch (err) {
      console.error('Bidding error:', err);
    } finally {
      setIsBidding(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <Hammer size={20} className="text-[#1E2A78]" /> Mnada Live
          </h3>
          <p className="text-[10px] text-gray-500">Real-time service auction · Sniping protection active</p>
        </div>
        <div className="flex gap-2">
          <span className="bg-teal-50 text-teal-600 text-[10px] font-bold px-3 py-1 rounded-full flex items-center gap-1.5 border border-teal-100">
            <Users size={12} /> {currentAuction?.biddersCount || 0} Bidders
          </span>
          <span className="bg-amber-50 text-amber-600 text-[10px] font-bold px-3 py-1 rounded-full flex items-center gap-1.5 border border-amber-100">
            <Clock size={12} /> {auctions.length} Live
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div className="text-[10px] text-gray-400 font-bold tracking-widest uppercase">Live auctions</div>
          {auctions.length > 0 ? auctions.map((auc) => (
            <AuctionCard 
              key={auc.id}
              active={activeAucId === auc.id} 
              onClick={() => setActiveAucId(auc.id)}
              title={auc.title}
              category={auc.category}
              time={new Date(auc.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              bid={auc.currentBid}
              bids={auc.bidsCount}
              bidders={auc.biddersCount}
            />
          )) : (
            <div className="text-center py-12 text-gray-400 text-xs">No live auctions at the moment.</div>
          )}
        </div>

        <div className="space-y-4">
          <div className="text-[10px] text-gray-400 font-bold tracking-widest uppercase">Active bid panel</div>
          {currentAuction ? (
            <div className="bg-gray-50 border border-gray-200 rounded-[32px] p-6 shadow-sm">
              <div className="text-[10px] text-gray-400 font-bold tracking-wider uppercase mb-1">Current highest bid</div>
              <div className="text-3xl font-bold text-[#1E2A78] mb-4">{currentAuction.currentBid.toLocaleString()} TZS</div>
              
              <div className="h-2 w-full bg-gray-200 rounded-full overflow-hidden mb-2">
                <div 
                  className="h-full bg-gradient-to-r from-[#1E2A78] to-[#00C2A8] rounded-full transition-all duration-500" 
                  style={{ width: `${Math.min(100, (currentAuction.currentBid / currentAuction.reservePrice) * 100)}%` }} 
                />
              </div>
              <div className="text-[10px] text-gray-400 mb-6 flex justify-between">
                <span>Reserve: {currentAuction.reservePrice.toLocaleString()} TZS</span>
                <span className={cn("font-bold", currentAuction.currentBid >= currentAuction.reservePrice ? "text-teal-500" : "text-amber-500")}>
                  {currentAuction.currentBid >= currentAuction.reservePrice ? '✓ Reserve met' : 'Not yet met'}
                </span>
              </div>

              <div className="flex gap-2 mb-4">
                <input 
                  type="number" 
                  value={bidValue}
                  onChange={(e) => setBidValue(e.target.value)}
                  className="flex-1 h-11 bg-white border border-gray-200 rounded-xl px-4 text-sm focus:border-[#1E2A78] outline-none transition-all"
                  placeholder={`Min: ${(currentAuction.currentBid + 5000).toLocaleString()}`}
                />
                <button 
                  onClick={() => handleBid()}
                  disabled={isBidding || !bidValue}
                  className="h-11 px-6 bg-[#1E2A78] text-white rounded-xl text-sm font-bold shadow-lg hover:bg-[#16207a] transition-all active:scale-95 disabled:opacity-50"
                >
                  {isBidding ? <Loader2 size={18} className="animate-spin" /> : 'Bid Now'}
                </button>
              </div>

              <div className="flex gap-2 mb-6">
                {[10000, 25000, 50000].map(v => (
                  <button 
                    key={v} 
                    onClick={() => handleBid(currentAuction.currentBid + v)}
                    className="flex-1 h-9 bg-white border border-gray-200 rounded-xl text-[11px] font-bold hover:border-gray-400 transition-all"
                  >
                    +{v/1000}k
                  </button>
                ))}
              </div>

              <button className="w-full h-11 border-2 border-dashed border-[#1E2A78]/30 text-[#1E2A78] rounded-xl text-sm font-bold hover:bg-[#1E2A78]/5 transition-all mb-6">
                Buy It Now – {currentAuction.buyNowPrice.toLocaleString()} TZS
              </button>

              <div className="p-4 bg-amber-50 border border-amber-100 rounded-2xl flex gap-3">
                <Shield className="text-amber-600 shrink-0" size={18} />
                <p className="text-[10px] text-amber-800 leading-relaxed">
                  <strong>Sniping protection:</strong> Bids placed in the last 2 minutes will extend the auction by an additional 2 minutes to ensure fair play.
                </p>
              </div>
            </div>
          ) : (
            <div className="bg-gray-50 border border-gray-200 rounded-[32px] p-12 text-center text-gray-400 text-xs">
              Select an auction to start bidding.
            </div>
          )}

          <div className="text-[10px] text-gray-400 font-bold tracking-widest uppercase mt-6 mb-3">Bid history</div>
          <div className="space-y-2 max-h-[200px] overflow-y-auto custom-scrollbar pr-2">
            {bids.length > 0 ? bids.map((bid, i) => (
              <BidHistoryRow 
                key={bid.id}
                name={bid.bidderName} 
                amount={bid.amount} 
                isHighest={i === 0} 
              />
            )) : (
              <div className="text-center py-8 text-gray-400 text-[10px]">No bids yet. Be the first!</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function AuctionCard({ active, onClick, title, category, time, bid, bids, bidders }: any) {
  return (
    <motion.div 
      whileHover={{ y: -2 }}
      onClick={onClick}
      className={cn(
        "bg-white border rounded-2xl p-5 shadow-sm transition-all cursor-pointer",
        active ? "border-[#1E2A78] ring-1 ring-[#1E2A78]/10 bg-[#eef0fc]/30" : "border-gray-100"
      )}
    >
      <div className="flex justify-between items-start mb-3">
        <span className="bg-gray-100 text-gray-600 text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">{category}</span>
        <span className="bg-amber-50 text-amber-600 text-[10px] font-bold px-3 py-1 rounded-full border border-amber-100">⏱ {time}</span>
      </div>
      <h4 className="text-sm font-bold text-gray-900 mb-2">{title}</h4>
      <div className="flex justify-between items-center text-xs mb-2">
        <span className="text-gray-400">Current bid</span>
        <span className="font-bold text-[#1E2A78]">{bid.toLocaleString()} TZS</span>
      </div>
      <div className="flex justify-between items-center text-[10px] text-gray-400 font-medium">
        <span>{bids} bids</span>
        <span>{bidders} bidders</span>
      </div>
    </motion.div>
  );
}

function BidHistoryRow({ name, amount, isHighest }: any) {
  return (
    <div className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
      <div className="flex items-center gap-3">
        <div className={cn(
          "w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold text-white",
          isHighest ? "bg-amber-500" : "bg-gray-300"
        )}>
          {name[0]}
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-bold text-gray-900">{name}</span>
          {isHighest && <span className="bg-amber-50 text-amber-600 text-[8px] font-bold px-1.5 py-0.5 rounded-full uppercase">Highest</span>}
        </div>
      </div>
      <span className={cn("text-[11px] font-bold", isHighest ? "text-[#1E2A78]" : "text-gray-400")}>
        {amount.toLocaleString()}
      </span>
    </div>
  );
}

