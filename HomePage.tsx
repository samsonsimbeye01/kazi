import { motion } from 'motion/react';
import { Hammer, Globe, TrendingUp, Star, MapPin, Users, ShieldCheck, Brain, Truck, Home, Utensils, ShoppingBag, Sprout, Wrench, Laptop, Music, HeartPulse, Shield, Brush, Zap, Package, Clock, Search } from 'lucide-react';
import type { Gig, UserProfile } from '../types';
import { GIG_CATEGORIES } from '../constants';
import { cn } from '../lib/utils';

const ICON_MAP: Record<string, any> = {
  Hammer, Truck, Home, Utensils, ShoppingBag, Sprout, Wrench, Laptop, Music, HeartPulse, Shield, Brush, Zap, Package, Globe
};

interface HomePageProps {
  onNavigate: (page: string) => void;
  onApply: (gig: Gig) => void;
  onViewDetails: (gig: Gig) => void;
  gigs: Gig[];
  userProfile: UserProfile | null;
}

export default function HomePage({ onNavigate, onApply, onViewDetails, gigs, userProfile }: HomePageProps) {
  const isWorker = userProfile?.role === 'worker';
  const isOnline = userProfile?.isOnline;

  return (
    <div className="space-y-6 pb-10">
      {/* Role-Specific Hero Section */}
      {isWorker ? (
        <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm overflow-hidden relative">
          <div className="flex justify-between items-start relative z-10">
            <div>
              <h2 className="text-3xl font-black text-gray-900 tracking-tight font-display mb-1">
                {isOnline ? "You're Online" : "You're Offline"}
              </h2>
              <p className="text-sm text-gray-500 font-medium">
                {isOnline ? "Looking for nearby gigs in Dar es Salaam..." : "Go online to start receiving gig requests."}
              </p>
            </div>
            <div className={cn(
              "px-4 py-2 rounded-2xl text-xs font-bold uppercase tracking-widest flex items-center gap-2",
              isOnline ? "bg-green-50 text-green-600 border border-green-100" : "bg-gray-50 text-gray-400 border border-gray-100"
            )}>
              <div className={cn("w-2 h-2 rounded-full", isOnline ? "bg-green-500 animate-pulse" : "bg-gray-300")} />
              {isOnline ? "Active" : "Inactive"}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 mt-8">
            <div className="bg-gray-50/80 rounded-[24px] p-5 border border-gray-100 flex flex-col gap-1 shadow-sm">
              <div className="text-[10px] text-gray-400 font-black uppercase tracking-widest">Today's Earnings</div>
              <div className="text-2xl font-black text-brand font-display">45,000 <span className="text-[10px] font-bold">TZS</span></div>
            </div>
            <div className="bg-gray-50/80 rounded-[24px] p-5 border border-gray-100 flex flex-col gap-1 shadow-sm">
              <div className="text-[10px] text-gray-400 font-black uppercase tracking-widest">Gigs Done</div>
              <div className="text-2xl font-black text-brand font-display">3</div>
            </div>
            <div className="bg-gray-50/80 rounded-[24px] p-5 border border-gray-100 flex flex-col gap-1 shadow-sm">
              <div className="text-[10px] text-gray-400 font-black uppercase tracking-widest">Global Rating</div>
              <div className="text-2xl font-black text-brand font-display flex items-center gap-1.5">4.9 <Star size={18} className="text-amber fill-amber" /></div>
            </div>
          </div>

          {/* Mini Map Preview */}
          <div className="mt-6 h-48 bg-gray-100 rounded-2xl relative overflow-hidden border border-gray-200">
            <div className="absolute inset-0 opacity-40 grayscale">
              <img src="https://picsum.photos/seed/dar-map/800/400" className="w-full h-full object-cover" alt="Map" />
            </div>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="relative">
                <div className="absolute -inset-4 bg-[#1E2A78]/10 rounded-full animate-ping" />
                <div className="w-4 h-4 bg-[#1E2A78] rounded-full border-2 border-white shadow-lg relative z-10" />
              </div>
            </div>
            {/* Nearby Gig Markers */}
            {gigs.slice(0, 3).map((gig, i) => (
              <div key={i} className="absolute" style={{ top: `${30 + i * 20}%`, left: `${20 + i * 25}%` }}>
                <div className="bg-white px-2 py-1 rounded-lg shadow-md border border-gray-100 flex items-center gap-1">
                  <Zap size={10} className="text-amber-500" />
                  <span className="text-[9px] font-bold text-gray-700">{gig.budget.toLocaleString()} TZS</span>
                </div>
              </div>
            ))}
            <button 
              onClick={() => onNavigate('explore')}
              className="absolute bottom-4 right-4 bg-white text-[#1E2A78] px-4 py-2 rounded-xl text-[10px] font-bold shadow-lg hover:scale-105 transition-transform"
            >
              Expand Map
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Client Hero - Request Section */}
          <div className="bg-brand text-white rounded-[40px] p-10 relative overflow-hidden shadow-2xl shadow-brand/20">
            <div className="relative z-10 max-w-md">
              <h2 className="text-4xl font-black tracking-tight leading-[1.1] mb-3 font-display">
                Need anything done? <br />
                Request a specialist.
              </h2>
              <p className="text-base text-blue-100 opacity-80 mb-10 font-medium">
                Verified professionals available nearby in Dar es Salaam. Guaranteed delivery within 15 mins.
              </p>
              
              <div className="flex flex-col gap-4">
                <button 
                  onClick={() => onNavigate('explore')}
                  className="w-full bg-teal text-white h-16 rounded-[24px] flex items-center justify-center gap-3 font-black text-lg shadow-xl shadow-teal/20 hover:bg-teal-dark hover:-translate-y-1 transition-all active:translate-y-0"
                >
                  <Search size={24} />
                  Find Nearby Workers
                </button>
                <div className="flex gap-4">
                  <button 
                    onClick={() => onNavigate('mnada')}
                    className="flex-1 bg-white/10 border border-white/20 h-14 rounded-[20px] flex items-center justify-center gap-3 text-sm font-black hover:bg-white/20 transition-all backdrop-blur-md"
                  >
                    <Hammer size={18} />
                    Start Auction
                  </button>
                  <button 
                    onClick={() => onNavigate('ai')}
                    className="flex-1 bg-white/10 border border-white/20 h-14 rounded-[20px] flex items-center justify-center gap-3 text-sm font-black hover:bg-white/20 transition-all backdrop-blur-md"
                  >
                    <Brain size={18} />
                    AI Match
                  </button>
                </div>
              </div>
            </div>
            <div className="absolute -right-20 -bottom-20 w-96 h-96 bg-teal/20 rounded-full blur-[100px] animate-pulse" />
            <div className="absolute right-12 top-12 opacity-10 rotate-12 scale-150">
              <Truck size={140} strokeWidth={1} />
            </div>
          </div>

          {/* Quick Category Selection */}
          <div>
            <div className="text-[10px] text-gray-400 font-bold tracking-widest uppercase mb-4">What do you need?</div>
            <div className="grid grid-cols-4 sm:grid-cols-7 gap-3">
              {GIG_CATEGORIES.slice(0, 7).map((cat) => {
                const Icon = ICON_MAP[cat.icon] || Globe;
                return (
                  <motion.button
                    key={cat.id}
                    whileHover={{ y: -2 }}
                    onClick={() => onNavigate('explore')}
                    className="flex flex-col items-center gap-2 group"
                  >
                    <div className="w-14 h-14 bg-white border border-gray-100 rounded-2xl flex items-center justify-center text-gray-400 group-hover:bg-[#1E2A78] group-hover:text-white group-hover:border-transparent transition-all shadow-sm group-hover:shadow-lg">
                      <Icon size={24} />
                    </div>
                    <span className="text-[9px] font-bold text-gray-500 group-hover:text-[#1E2A78] text-center leading-tight transition-colors">{cat.label.split('&')[0]}</span>
                  </motion.button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Shared Sections */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <motion.div 
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.99 }}
          onClick={() => onNavigate('mnada')}
          className="bg-white border border-gray-100 rounded-2xl p-6 cursor-pointer relative overflow-hidden group shadow-sm hover:shadow-md transition-all"
        >
          <div className="text-[10px] text-amber-600 font-bold tracking-widest uppercase mb-2">Live Auction</div>
          <h3 className="text-lg font-bold text-gray-900 mb-1">Real-time Service Bidding</h3>
          <p className="text-xs text-gray-500 mb-4">12 active auctions nearby in Dar es Salaam</p>
          <button className="bg-amber-50 text-amber-600 px-4 py-2 rounded-xl text-xs font-bold transition-all group-hover:bg-amber-100">
            Enter Mnada →
          </button>
          <Hammer className="absolute -right-4 -top-4 w-24 h-24 text-amber-500 opacity-5 group-hover:rotate-12 transition-transform duration-500" />
        </motion.div>

        <motion.div 
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.99 }}
          onClick={() => onNavigate('opportunities')}
          className="bg-white border border-gray-100 rounded-2xl p-6 cursor-pointer relative overflow-hidden group shadow-sm hover:shadow-md transition-all"
        >
          <div className="text-[10px] text-[#00C2A8] font-bold tracking-widest uppercase mb-2">Opportunities Hub</div>
          <h3 className="text-lg font-bold text-gray-900 mb-1">Jobs, Tenders & Grants</h3>
          <p className="text-xs text-gray-500 mb-4">Aggregated high-value opportunities across Africa</p>
          <button className="bg-teal-50 text-teal-600 px-4 py-2 rounded-xl text-xs font-bold transition-all group-hover:bg-teal-100">
            Browse Hub →
          </button>
          <Globe className="absolute -right-4 -top-4 w-24 h-24 text-teal-500 opacity-5 group-hover:rotate-12 transition-transform duration-500" />
        </motion.div>
      </div>

      {/* Trending Gigs */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="text-[10px] text-gray-400 font-bold tracking-widest uppercase">{isWorker ? 'Gigs for You' : 'Trending Gigs'}</div>
          <div className="flex gap-2">
            {['All', 'Construction', 'Delivery', 'Domestic'].map((tab, i) => (
              <button key={i} className={cn(
                "px-3 py-1 rounded-full text-[10px] font-bold border transition-all",
                i === 0 ? "bg-[#1E2A78] text-white border-transparent" : "bg-white text-gray-500 border-gray-100 hover:border-gray-300"
              )}>
                {tab}
              </button>
            ))}
          </div>
        </div>
        
        <div className="space-y-3">
          {gigs.length > 0 ? gigs.map((gig) => (
            <GigCard key={gig.id} gig={gig} onApply={() => onApply(gig)} onClick={() => onViewDetails(gig)} />
          )) : (
            <div className="text-center py-10 bg-gray-50 rounded-3xl border border-dashed border-gray-200">
              <Package size={32} className="text-gray-300 mx-auto mb-2" />
              <p className="text-xs text-gray-400">No gigs available at the moment.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function GigCard({ gig, onApply, onClick }: { gig: Gig, onApply: () => void, onClick: () => void }) {
  return (
    <motion.div 
      whileHover={{ y: -2 }}
      onClick={onClick}
      className={cn(
        "group relative bg-white border rounded-[32px] p-6 transition-all cursor-pointer overflow-hidden",
        gig.boosted 
          ? "border-[#00C2A8] bg-[#00C2A8]/[0.03] shadow-[0_20px_50px_rgba(0,194,168,0.15)] ring-1 ring-[#00C2A8]/20" 
          : "border-gray-100 hover:border-gray-300 shadow-sm hover:shadow-md"
      )}
    >
      {gig.boosted && (
        <div className="absolute top-0 right-0">
          <div className="bg-[#00C2A8] text-white text-[9px] font-black px-4 py-1.5 rounded-bl-2xl uppercase tracking-[0.2em] flex items-center gap-1.5 shadow-sm">
            <TrendingUp size={10} strokeWidth={3} />
            High Demand
          </div>
        </div>
      )}

      <div className="flex flex-col h-full">
        <div className="flex justify-between items-start mb-5">
          <div className="space-y-2 max-w-[70%]">
            <div className="flex flex-wrap items-center gap-2">
              <span className="bg-gray-100 text-gray-600 text-[9px] font-bold px-2.5 py-1 rounded-lg uppercase tracking-wider">
                {gig.category}
              </span>
              {(gig as any).subCategory && (
                <span className="bg-blue-50 text-blue-600 text-[9px] font-bold px-2.5 py-1 rounded-lg uppercase tracking-wider">
                  {(gig as any).subCategory}
                </span>
              )}
              <span className="text-[10px] text-gray-400 font-bold flex items-center gap-1 ml-1">
                <Clock size={10} /> 2h ago
              </span>
            </div>
            <h4 className="text-lg font-black text-gray-900 leading-tight group-hover:text-[#1E2A78] transition-colors">
              {gig.title}
            </h4>
          </div>
          <div className="text-right bg-blue-50/50 p-3 rounded-2xl border border-blue-100/50">
            <div className="text-xl font-black text-[#1E2A78] tracking-tight leading-none mb-1">
              {gig.budget.toLocaleString()}
            </div>
            <div className="text-[9px] text-blue-400 font-black uppercase tracking-widest">
              TZS · Fixed
            </div>
          </div>
        </div>

        <p className="text-sm text-gray-500 leading-relaxed mb-8 line-clamp-2 font-medium">
          {gig.description}
        </p>

        <div className="mt-auto pt-6 border-t border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <div className="flex flex-col gap-1">
              <span className="text-[9px] text-gray-400 font-black uppercase tracking-widest">Location</span>
              <div className="flex items-center gap-1.5 text-xs font-bold text-gray-700">
                <MapPin size={14} className="text-[#00C2A8]" /> {gig.location.address}
              </div>
            </div>
            <div className="w-px h-8 bg-gray-100" />
            <div className="flex flex-col gap-1">
              <span className="text-[9px] text-gray-400 font-black uppercase tracking-widest">Applicants</span>
              <div className="flex items-center gap-1.5 text-xs font-bold text-gray-700">
                <Users size={14} className="text-blue-500" /> {gig.applicationsCount}
              </div>
            </div>
          </div>

          <div className="flex gap-2">
            <button 
              onClick={(e) => { e.stopPropagation(); onApply(); }}
              className="bg-[#1E2A78] text-white px-6 py-2.5 rounded-xl text-xs font-black shadow-xl shadow-[#1E2A78]/20 hover:bg-[#16207a] hover:-translate-y-0.5 transition-all active:scale-95"
            >
              Apply Now
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
