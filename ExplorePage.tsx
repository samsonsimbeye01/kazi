import { motion, AnimatePresence } from 'motion/react';
import { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot, limit } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Search, MapPin, Users, ShieldCheck, Map as MapIcon, Loader2, Star, SlidersHorizontal, Clock, TrendingUp, Globe, Hammer, Truck, Home, Utensils, ShoppingBag, Sprout, Wrench, Laptop, Music, HeartPulse, Shield, Brush, Zap, Package } from 'lucide-react';
import { cn } from '../lib/utils';
import { geminiService } from '../lib/gemini';
import type { Gig, UserProfile } from '../types';
import { GIG_CATEGORIES } from '../constants';

const ICON_MAP: Record<string, any> = {
  Hammer, Truck, Home, Utensils, ShoppingBag, Sprout, Wrench, Laptop, Music, HeartPulse, Shield, Brush, Zap, Package, Globe
};

interface ExplorePageProps {
  gigs: Gig[];
  userProfile: UserProfile | null;
  onApply: (gig: Gig) => void;
  onViewDetails: (gig: Gig) => void;
}

export default function ExplorePage({ gigs, userProfile, onApply, onViewDetails }: ExplorePageProps) {
  const [filter, setFilter] = useState('all');
  const [subFilter, setSubFilter] = useState('all');
  const [viewMode, setViewMode] = useState<'gigs' | 'workers'>(userProfile?.role === 'client' ? 'workers' : 'gigs');
  const [nearbyInfo, setNearbyInfo] = useState<any>(null);
  const [loadingNearby, setLoadingNearby] = useState(false);
  const [isRequesting, setIsRequesting] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [minBudget, setMinBudget] = useState<number>(0);
  const [radius, setRadius] = useState<number>(50); // km
  const [minRating, setMinRating] = useState<number>(0);
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [showFilters, setShowFilters] = useState(false);
  const [searchCenter, setSearchCenter] = useState<{ lat: number, lng: number, address: string } | null>(userProfile?.location || { lat: -6.7924, lng: 39.2083, address: 'Dar es Salaam' });
  const [isLocating, setIsLocating] = useState(false);
  const [customAddress, setCustomAddress] = useState('');

  // Real-time worker data
  const [workers, setWorkers] = useState<UserProfile[]>([]);
  
  useEffect(() => {
    if (viewMode === 'workers') {
      const q = query(collection(db, 'users'), where('role', '==', 'worker'), limit(50));
      const unsub = onSnapshot(q, (snap) => {
        setWorkers(snap.docs.map(d => ({ ...d.data() } as UserProfile)));
      });
      return () => unsub();
    }
  }, [viewMode]);

  const categories = [
    { id: 'all', label: 'All', icon: 'Globe' },
    ...GIG_CATEGORIES
  ];

  const allSkills = Array.from(new Set(gigs.flatMap(g => g.requiredSkills || [])));

  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371; // km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  const filteredGigs = gigs.filter(gig => {
    const matchesCategory = filter === 'all' || gig.category.toLowerCase() === filter.toLowerCase();
    const matchesSubCategory = subFilter === 'all' || (gig as any).subCategory?.toLowerCase() === subFilter.toLowerCase();
    const matchesSearch = gig.title.toLowerCase().includes(searchQuery.toLowerCase()) || gig.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesBudget = gig.budget >= minBudget;
    const matchesRating = (gig.clientRating || 0) >= minRating;
    const matchesSkills = selectedSkills.length === 0 || selectedSkills.some(skill => gig.requiredSkills?.includes(skill));
    
    let matchesRadius = true;
    if (searchCenter) {
      const distance = calculateDistance(
        searchCenter.lat,
        searchCenter.lng,
        gig.location.lat,
        gig.location.lng
      );
      matchesRadius = distance <= radius;
    }

    return matchesCategory && matchesSubCategory && matchesSearch && matchesBudget && matchesRating && matchesSkills && matchesRadius;
  });

  const handleInstantRequest = () => {
    setIsRequesting(true);
    setTimeout(() => {
      setIsRequesting(false);
      alert('Worker found! Juma Fundi is on his way.');
    }, 3000);
  };

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser');
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setSearchCenter({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          address: 'Current Location'
        });
        setIsLocating(false);
      },
      (error) => {
        console.error('Error getting location:', error);
        setIsLocating(false);
        alert('Unable to retrieve your location');
      }
    );
  };

  const handleAddressSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customAddress.trim()) return;
    
    setLoadingNearby(true);
    try {
      // Use Gemini to "geocode" or just mock it for common Dar areas
      // For this demo, we'll just set a random Dar coordinate if it's a known area
      const areas: Record<string, { lat: number, lng: number }> = {
        'upanga': { lat: -6.8083, lng: 39.2797 },
        'masaki': { lat: -6.7467, lng: 39.2833 },
        'mikocheni': { lat: -6.7667, lng: 39.2500 },
        'kariakoo': { lat: -6.8167, lng: 39.2833 },
        'mbezi': { lat: -6.7167, lng: 39.2167 },
      };
      
      const lowerAddr = customAddress.toLowerCase();
      const found = Object.keys(areas).find(a => lowerAddr.includes(a));
      
      if (found) {
        setSearchCenter({ ...areas[found], address: customAddress });
      } else {
        // Default to Dar center if unknown but still update address label
        setSearchCenter({ lat: -6.7924, lng: 39.2083, address: customAddress });
      }
    } finally {
      setLoadingNearby(false);
    }
  };

  const handleFindNearby = async () => {
    setLoadingNearby(true);
    try {
      const res = await geminiService.getNearbyInfo('Dar es Salaam', 'gig opportunities and service centers');
      setNearbyInfo(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingNearby(false);
    }
  };

  const toggleSkill = (skill: string) => {
    setSelectedSkills(prev => 
      prev.includes(skill) ? prev.filter(s => s !== skill) : [...prev, skill]
    );
  };

  return (
    <div className="space-y-10 pb-20 md:pb-10">
      {/* View Mode Toggle (Uber-style) */}
      <div className="flex bg-gray-100 p-1.5 rounded-[24px] w-fit mx-auto border border-gray-200/50 shadow-inner">
        <button 
          onClick={() => setViewMode('gigs')}
          className={cn(
            "px-8 py-2.5 rounded-[18px] text-[11px] font-black uppercase tracking-widest transition-all",
            viewMode === 'gigs' ? "bg-brand text-white shadow-xl shadow-brand/20" : "text-gray-400 hover:text-gray-600"
          )}
        >
          Gig Pipeline
        </button>
        <button 
          onClick={() => setViewMode('workers')}
          className={cn(
            "px-8 py-2.5 rounded-[18px] text-[11px] font-black uppercase tracking-widest transition-all",
            viewMode === 'workers' ? "bg-brand text-white shadow-xl shadow-brand/20" : "text-gray-400 hover:text-gray-600"
          )}
        >
          Expert Network
        </button>
      </div>

      {/* Map Section (Uber-style) */}
      <div className="relative h-[450px] bg-gray-50 rounded-[48px] overflow-hidden border border-gray-100 shadow-2xl">
        <div className="absolute inset-0 grayscale contrast-[1.1] brightness-[1.05]">
          <img src="https://picsum.photos/seed/dar-map-sat/1200/800?blur=1" className="w-full h-full object-cover" alt="Tactical Map" />
        </div>
        
        {/* Radar Effect for User */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="relative">
            <div className="absolute -inset-16 bg-brand/5 rounded-full animate-pulse" />
            <div className="absolute -inset-8 bg-brand/10 rounded-full animate-ping" />
            <div className="w-8 h-8 bg-brand rounded-full border-[6px] border-white shadow-2xl relative z-10" />
          </div>
        </div>

        {/* Dynamic Markers */}
        <AnimatePresence>
          {viewMode === 'gigs' ? (
            filteredGigs.map((gig, i) => (
              <motion.div 
                key={gig.id}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                className="absolute cursor-pointer group"
                style={{ top: `${25 + (i * 12) % 55}%`, left: `${15 + (i * 28) % 70}%` }}
                onClick={() => onViewDetails(gig)}
              >
                <div className="bg-white/90 backdrop-blur-md px-4 py-2 rounded-2xl shadow-xl border border-white/50 flex items-center gap-3 group-hover:scale-110 group-hover:-translate-y-1 transition-all">
                  <div className="w-2.5 h-2.5 bg-teal rounded-full shadow-[0_0_10px_rgba(0,194,168,0.5)]" />
                  <span className="text-[11px] font-black text-gray-900 font-display">{(gig.budget / 1000).toFixed(0)}k</span>
                </div>
              </motion.div>
            ))
          ) : (
            workers.map((worker, i) => (
              <motion.div 
                key={worker.uid}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                className="absolute cursor-pointer group"
                style={{ top: `${30 + (i * 15) % 45}%`, left: `${20 + (i * 24) % 65}%` }}
              >
                <div className="relative">
                  <div className="w-12 h-12 rounded-2xl border-4 border-white shadow-2xl overflow-hidden group-hover:scale-110 transition-transform bg-white">
                    <img src={worker.photoURL || `https://i.pravatar.cc/150?u=${worker.uid}`} className="w-full h-full object-cover" alt={worker.displayName} />
                  </div>
                  <div className={cn(
                    "absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-white shadow-lg",
                    worker.availabilityStatus === 'available' ? "bg-teal" :
                    worker.availabilityStatus === 'busy' ? "bg-amber" :
                    "bg-gray-300"
                  )} />
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-3 opacity-0 group-hover:opacity-100 transition-all pointer-events-none scale-90 group-hover:scale-100 origin-bottom">
                    <div className="bg-brand text-white px-4 py-2 rounded-2xl shadow-2xl border border-white/20 whitespace-nowrap">
                      <div className="text-[11px] font-black">{worker.displayName}</div>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-[8px] text-blue-100 font-black uppercase tracking-widest">{worker.skills?.[0] || 'Specialist'}</span>
                        <div className="w-1 h-1 rounded-full bg-teal" />
                        <span className="text-[9px] font-black">{worker.rating || '5.0'} ★</span>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </AnimatePresence>

        {/* Instant Dispatch Overlay */}
        {viewMode === 'workers' && (
          <div className="absolute bottom-8 left-8 right-8">
            <div className="bg-brand/90 backdrop-blur-xl p-6 rounded-[32px] border border-white/20 shadow-2xl flex items-center justify-between gap-6 overflow-hidden">
              <div className="flex items-center gap-4 relative z-10">
                <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center text-white backdrop-blur-md border border-white/20">
                  <Zap size={28} className="animate-pulse" />
                </div>
                <div>
                  <div className="text-sm font-black text-white font-display">Neural Dispatch</div>
                  <div className="text-[10px] text-blue-100 font-bold opacity-80 uppercase tracking-widest">Closest Specialist: 0.8km away</div>
                </div>
              </div>
              <button 
                onClick={handleInstantRequest}
                disabled={isRequesting}
                className="bg-white text-brand px-10 py-4 rounded-2xl text-xs font-black shadow-2xl shadow-black/20 hover:bg-white/90 transition-all active:scale-95 disabled:opacity-50 relative z-10"
              >
                {isRequesting ? (
                  <div className="flex items-center gap-2">
                    <Loader2 size={16} className="animate-spin" />
                    Calculating...
                  </div>
                ) : (
                  'Lock Connection'
                )}
              </button>
              <div className="absolute -right-20 -top-20 w-64 h-64 bg-white/5 rounded-full blur-[80px]" />
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-6">
        <div className="flex items-center gap-4">
          <div className="relative flex-1 group">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-brand transition-colors" size={20} />
            <input 
              type="text"
              placeholder="Search by gig title, skill node, or expert identity..."
              className="w-full h-14 pl-14 pr-6 rounded-3xl border border-gray-100 bg-white focus:border-brand/30 outline-none shadow-sm focus:shadow-xl transition-all font-medium text-sm"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <button 
            onClick={() => setShowFilters(!showFilters)}
            className={cn(
              "h-14 px-8 rounded-3xl border font-black text-xs transition-all flex items-center gap-3 uppercase tracking-widest",
              showFilters ? "bg-brand text-white border-transparent shadow-xl shadow-brand/20" : "bg-white text-gray-500 border-gray-100 hover:border-brand/20"
            )}
          >
            <SlidersHorizontal size={18} />
            Precision Filters
          </button>
        </div>

        <AnimatePresence>
          {showFilters && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="bg-white border border-gray-100 rounded-[40px] p-10 shadow-sm space-y-10 mb-10">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                  <div className="space-y-6">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] flex items-center gap-2">
                      <MapPin size={14} className="text-brand" /> Geospatial Range
                    </label>
                    
                    <div className="space-y-6">
                      <div className="flex gap-3">
                        <div className="relative flex-1">
                          <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" size={16} />
                          <input 
                            type="text"
                            placeholder="Enter deployment zone (e.g. Masaki)"
                            className="w-full h-12 pl-11 pr-4 rounded-2xl bg-gray-50 border border-transparent focus:bg-white focus:border-brand/20 outline-none text-xs font-bold transition-all"
                            value={customAddress}
                            onChange={(e) => setCustomAddress(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleAddressSearch(e as any)}
                          />
                        </div>
                        <button 
                          onClick={handleUseCurrentLocation}
                          disabled={isLocating}
                          className="w-12 h-12 flex items-center justify-center bg-brand-light text-brand rounded-2xl border border-brand/5 hover:bg-brand hover:text-white transition-all disabled:opacity-50"
                        >
                          {isLocating ? <Loader2 size={16} className="animate-spin" /> : <Globe size={18} />}
                        </button>
                      </div>
                      
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] text-gray-400 font-black uppercase tracking-widest">Active Radius</span>
                          <span className="text-xs font-black text-brand">{radius}km</span>
                        </div>
                        <input 
                          type="range"
                          min="1"
                          max="100"
                          className="w-full h-1.5 accent-brand bg-gray-100 rounded-full appearance-none cursor-pointer"
                          value={radius}
                          onChange={(e) => setRadius(Number(e.target.value))}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                    <div className="space-y-6">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Budget Floor (TSH)</label>
                      <input 
                        type="number"
                        className="w-full h-12 bg-gray-50 border border-transparent rounded-2xl px-5 focus:bg-white focus:border-brand/20 outline-none text-sm font-black"
                        value={minBudget}
                        onChange={(e) => setMinBudget(Number(e.target.value))}
                      />
                    </div>
                    <div className="space-y-6">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Min Reputation</label>
                      <div className="flex gap-1.5 pt-2">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button 
                            key={star}
                            onClick={() => setMinRating(star)}
                            className={cn(
                              "w-10 h-10 rounded-xl transition-all flex items-center justify-center",
                              minRating >= star ? "text-amber bg-amber/10 scale-110 shadow-sm" : "text-gray-200 hover:bg-gray-50"
                            )}
                          >
                            <Star size={20} fill={minRating >= star ? "currentColor" : "none"} strokeWidth={2.5} />
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-6 border-t border-gray-50 pt-10">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Skill Identity Hub</label>
                  <div className="flex flex-wrap gap-2.5">
                    {(allSkills.length > 0 ? allSkills : ['Construction', 'Cleaning', 'Security', 'Tech Support', 'Catering']).map((skill) => (
                      <button
                        key={skill}
                        onClick={() => toggleSkill(skill)}
                        className={cn(
                          "px-5 py-2.5 rounded-2xl text-[10px] font-black border transition-all uppercase tracking-[0.05em]",
                          selectedSkills.includes(skill) ? "bg-brand text-white border-transparent shadow-lg shadow-brand/20" : "bg-white text-gray-400 border-gray-100 hover:border-brand/30"
                        )}
                      >
                        {skill}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="space-y-10">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-black text-gray-900 font-display tracking-tight">Deployment Sectors</h2>
            <button 
              onClick={handleFindNearby}
              disabled={loadingNearby}
              className="flex items-center gap-3 px-6 py-2.5 bg-teal/10 text-teal-dark rounded-full text-[10px] font-black border border-teal/20 hover:bg-teal hover:text-white transition-all disabled:opacity-50 uppercase tracking-widest shadow-sm"
            >
              {loadingNearby ? <Loader2 size={16} className="animate-spin" /> : <MapIcon size={16} />}
              Geospatial grounding
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-4">
            {categories.map((cat) => {
              const Icon = ICON_MAP[cat.icon as string] || Globe;
              const isActive = filter === cat.id;
              return (
                <motion.button
                  key={cat.id}
                  whileHover={{ y: -3 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => {
                    setFilter(cat.id);
                    setSubFilter('all');
                  }}
                  className={cn(
                    "flex flex-col items-center gap-3 p-6 rounded-[32px] border transition-all group",
                    isActive 
                      ? "bg-brand border-transparent text-white shadow-2xl shadow-brand/30" 
                      : "bg-white border-gray-100 text-gray-500 hover:border-brand/20 hover:shadow-xl hover:shadow-brand/5"
                  )}
                >
                  <div className={cn(
                    "w-12 h-12 rounded-2xl flex items-center justify-center transition-all",
                    isActive ? "bg-white/10 text-white" : "bg-gray-50 text-gray-300 group-hover:bg-brand-light group-hover:text-brand"
                  )}>
                    <Icon size={24} strokeWidth={2.5} />
                  </div>
                  <span className="text-[10px] font-black text-center whitespace-nowrap uppercase tracking-widest leading-none">
                    {cat.label.split('&')[0]}
                  </span>
                </motion.button>
              );
            })}
          </div>

          {filter !== 'all' && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4"
            >
              <div className="text-[10px] text-gray-400 font-black tracking-[0.2em] uppercase px-1">
                {categories.find(c => c.id === filter)?.label} Nodes
              </div>
              <div className="flex gap-2 flex-wrap p-5 bg-gray-50 rounded-[24px] border border-gray-100">
                <button
                  onClick={() => setSubFilter('all')}
                  className={cn(
                    "px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all",
                    subFilter === 'all' ? "bg-white text-brand border-brand/20 shadow-sm" : "bg-transparent text-gray-400 border-transparent hover:text-gray-600"
                  )}
                >
                  All Hubs
                </button>
                {(categories.find(c => (c as any).id === filter) as any)?.subcategories?.map((sub: string) => (
                  <button
                    key={sub}
                    onClick={() => setSubFilter(sub)}
                    className={cn(
                      "px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all",
                      subFilter === sub ? "bg-white text-brand border-brand/20 shadow-sm" : "bg-transparent text-gray-400 border-transparent hover:text-gray-600"
                    )}
                  >
                    {sub}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </div>
      </div>

      {nearbyInfo && (
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-teal-50 border border-teal-100 rounded-[24px] p-6"
        >
          <div className="flex justify-between items-start mb-4">
            <h3 className="text-sm font-bold text-teal-900 flex items-center gap-2">
              <MapIcon size={16} /> AI Maps Grounding: Nearby Opportunities
            </h3>
            <button onClick={() => setNearbyInfo(null)} className="text-teal-400 hover:text-teal-600">✕</button>
          </div>
          <div className="text-xs text-teal-800 leading-relaxed space-y-2">
            <p>{nearbyInfo.text}</p>
            {nearbyInfo.grounding.length > 0 && (
              <div className="pt-2 flex flex-wrap gap-2">
                {nearbyInfo.grounding.map((chunk: any, i: number) => (
                  chunk.maps && (
                    <a 
                      key={i} 
                      href={chunk.maps.uri} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="bg-white px-3 py-1.5 rounded-lg border border-teal-200 text-[10px] font-bold text-teal-600 hover:bg-teal-50 transition-all flex items-center gap-1"
                    >
                      📍 {chunk.maps.title || 'View on Maps'}
                    </a>
                  )
                ))}
              </div>
            )}
          </div>
        </motion.div>
      )}

      <div className="grid grid-cols-1 gap-4">
        {filteredGigs.length > 0 ? filteredGigs.map((gig) => (
          <ExploreGigCard key={gig.id} gig={gig} onApply={() => onApply(gig)} onViewDetails={() => onViewDetails(gig)} />
        )) : (
          <div className="text-center py-12 bg-white rounded-3xl border border-gray-100">
            <div className="w-16 h-16 bg-gray-50 text-gray-300 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Search size={32} />
            </div>
            <h3 className="text-sm font-bold text-gray-900">No gigs found</h3>
            <p className="text-xs text-gray-500">Try adjusting your filters or search query.</p>
          </div>
        )}
      </div>
    </div>
  );
}

function ExploreGigCard({ gig, onApply, onViewDetails }: { gig: Gig, onApply: () => void, onViewDetails: () => void }) {
  return (
    <motion.div 
      whileHover={{ y: -4, scale: 1.01 }}
      onClick={onViewDetails}
      className={cn(
        "group relative bg-white border rounded-[40px] p-8 transition-all cursor-pointer overflow-hidden",
        gig.boosted 
          ? "border-emerald/40 bg-emerald/[0.02] shadow-[0_30px_60px_rgba(0,194,168,0.12)] ring-1 ring-emerald/20" 
          : "border-gray-100 hover:border-brand/20 shadow-sm hover:shadow-2xl hover:shadow-brand/5"
      )}
    >
      {gig.boosted && (
        <div className="absolute top-0 right-0">
          <div className="bg-emerald text-white text-[10px] font-black px-5 py-2 rounded-bl-[20px] uppercase tracking-[0.2em] flex items-center gap-2 shadow-sm border-b border-l border-white/20">
            <TrendingUp size={12} strokeWidth={3} />
            Boosted Yield
          </div>
        </div>
      )}

      <div className="flex flex-col h-full">
        <div className="flex justify-between items-start mb-6">
          <div className="space-y-3 max-w-[70%]">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="bg-brand/5 text-brand text-[9px] font-black px-3 py-1 rounded-lg uppercase tracking-widest border border-brand/10">
                {gig.category}
              </span>
              {(gig as any).subCategory && (
                <span className="bg-gray-50 text-gray-500 text-[9px] font-black px-3 py-1 rounded-lg uppercase tracking-widest">
                  {(gig as any).subCategory}
                </span>
              )}
              <div className="flex items-center gap-2 text-[10px] text-gray-400 font-bold uppercase tracking-widest ml-2">
                <Clock size={12} className="text-brand/40" /> 2h
              </div>
            </div>
            <h4 className="text-xl font-black text-gray-900 leading-tight group-hover:text-brand transition-colors font-display tracking-tight">
              {gig.title}
            </h4>
          </div>
          <div className="text-right bg-brand-light/50 p-4 rounded-[24px] border border-brand/5 min-w-[120px]">
            <div className="text-2xl font-black text-brand tracking-tighter leading-none mb-1 font-display">
              {gig.budget.toLocaleString()}
            </div>
            <div className="text-[9px] text-brand/40 font-black uppercase tracking-[0.2em]">
              TSH · STABLE
            </div>
          </div>
        </div>

        <p className="text-sm text-gray-500 leading-relaxed mb-10 line-clamp-2 font-medium opacity-80 italic">
          "{gig.description}"
        </p>

        <div className="mt-auto pt-8 border-t border-gray-50 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-8 w-full sm:w-auto">
            <div className="flex flex-col gap-1.5">
              <span className="text-[9px] text-gray-400 font-black uppercase tracking-widest leading-none">Geospatial Point</span>
              <div className="flex items-center gap-2 text-xs font-black text-gray-700">
                <div className="w-6 h-6 rounded-lg bg-teal/10 flex items-center justify-center"><MapPin size={14} className="text-teal" /></div>
                {gig.location.address}
              </div>
            </div>
            <div className="w-[1px] h-10 bg-gray-100 hidden sm:block" />
            <div className="flex flex-col gap-1.5">
              <span className="text-[9px] text-gray-400 font-black uppercase tracking-widest leading-none">Engagement</span>
              <div className="flex items-center gap-2 text-xs font-black text-gray-700">
                <div className="w-6 h-6 rounded-lg bg-blue-50 flex items-center justify-center"><Users size={14} className="text-blue-500" /></div>
                {gig.applicationsCount} Nodes
              </div>
            </div>
          </div>

          <div className="flex gap-3 w-full sm:w-auto">
            <button 
              onClick={(e) => { e.stopPropagation(); onViewDetails(); }}
              className="flex-1 sm:flex-none h-12 px-6 rounded-2xl text-[10px] font-black uppercase tracking-widest border border-gray-100 hover:bg-gray-50 transition-all text-gray-400"
            >
              Analyze
            </button>
            <button 
              onClick={(e) => { e.stopPropagation(); onApply(); }}
              className="flex-1 sm:flex-none h-12 px-10 bg-brand text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-brand/20 hover:bg-brand2 hover:scale-105 transition-all active:scale-95"
            >
              Apply Now
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
