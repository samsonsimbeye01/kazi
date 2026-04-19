import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, User, Star, MessageSquare, Zap, Trash2, Loader2, ChevronDown, ChevronUp, FileText, DollarSign, Gavel, ShieldCheck, Plus } from 'lucide-react';
import { cn } from '../lib/utils';
import type { Gig, UserProfile, Application } from '../types';
import ReviewModal from './ReviewModal';
import ChatWindow from './ChatWindow';
import { db } from '../lib/firebase';
import { doc, updateDoc, deleteDoc, addDoc, collection, serverTimestamp, query, where, onSnapshot, orderBy } from 'firebase/firestore';

interface GigsPageProps {
  gigs: Gig[];
  userProfile: UserProfile | null;
  onPostGig: () => void;
  onDispute: (gig: Gig) => void;
}

export default function GigsPage({ gigs, userProfile, onPostGig, onDispute }: GigsPageProps) {
  const [selectedGigForReview, setSelectedGigForReview] = useState<Gig | null>(null);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [isUpdating, setIsUpdating] = useState<string | null>(null);

  const userGigs = gigs.filter(g => g.clientUid === userProfile?.uid || g.workerUid === userProfile?.uid);

  const handleUpdateStep = async (gig: Gig) => {
    setIsUpdating(gig.id);
    try {
      const gigRef = doc(db, 'gigs', gig.id);
      const nextStep = (gig.step || 1) + 1;
      const nextStatus = nextStep === 5 ? 'completed' : 'in-progress';
      
      await updateDoc(gigRef, {
        step: nextStep,
        status: nextStatus
      });

      // Notify other party
      const otherUid = gig.clientUid === userProfile?.uid ? gig.workerUid : gig.clientUid;
      if (otherUid) {
        await addDoc(collection(db, 'notifications'), {
          userId: otherUid,
          title: 'Gig Status Updated',
          desc: `The gig "${gig.title}" has moved to step ${nextStep}.`,
          type: 'info',
          read: false,
          timestamp: serverTimestamp()
        });
      }
    } catch (err) {
      console.error('Error updating gig step:', err);
    } finally {
      setIsUpdating(null);
    }
  };

  const handleCancelGig = async (gig: Gig) => {
    if (!window.confirm('Are you sure you want to cancel this gig?')) return;
    setIsUpdating(gig.id);
    try {
      await deleteDoc(doc(db, 'gigs', gig.id));
      
      // Notify other party if assigned
      if (gig.workerUid) {
        await addDoc(collection(db, 'notifications'), {
          userId: gig.workerUid,
          title: 'Gig Cancelled',
          desc: `The gig "${gig.title}" was cancelled by the client.`,
          type: 'error',
          read: false,
          timestamp: serverTimestamp()
        });
      }
    } catch (err) {
      console.error('Error cancelling gig:', err);
    } finally {
      setIsUpdating(null);
    }
  };

  const handleAcceptApplication = async (gig: Gig, app: Application) => {
    setIsUpdating(gig.id);
    try {
      const gigRef = doc(db, 'gigs', gig.id);
      await updateDoc(gigRef, {
        status: 'assigned',
        workerUid: app.workerUid,
        workerName: app.workerName,
        step: 1
      });

      // Update application status
      const appRef = doc(db, 'applications', app.id);
      await updateDoc(appRef, { status: 'accepted' });

      // Notify worker
      await addDoc(collection(db, 'notifications'), {
        userId: app.workerUid,
        title: 'Application Accepted!',
        desc: `Your application for "${gig.title}" has been accepted. You can now start working.`,
        type: 'success',
        read: false,
        timestamp: serverTimestamp()
      });
    } catch (err) {
      console.error('Error accepting application:', err);
    } finally {
      setIsUpdating(null);
    }
  };

  return (
    <div className="space-y-8 pb-20 md:pb-10">
      <div className="flex items-center justify-between">
        <div className="text-[10px] text-gray-400 font-black tracking-[0.2em] uppercase">Lifecycle Activity</div>
        {userProfile?.role === 'client' && (
          <button 
            onClick={onPostGig}
            className="flex md:hidden items-center gap-2 text-brand font-black text-xs"
          >
            <Plus size={16} /> Post Gig
          </button>
        )}
      </div>
      
      <div className="space-y-6">
        {userGigs.length > 0 ? userGigs.map((gig) => (
          <LifecycleCard 
            key={gig.id}
            gig={gig}
            isClient={gig.clientUid === userProfile?.uid}
            isUpdating={isUpdating === gig.id}
            onReview={() => setSelectedGigForReview(gig)}
            onChat={() => setActiveChatId(gig.id)}
            onUpdateStep={() => handleUpdateStep(gig)}
            onCancel={() => handleCancelGig(gig)}
            onAcceptApplication={(app: Application) => handleAcceptApplication(gig, app)}
            onDispute={() => onDispute(gig)}
          />
        )) : (
          <div className="text-center py-12 bg-white rounded-3xl border border-gray-100">
            <div className="w-16 h-16 bg-gray-50 text-gray-300 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Zap size={32} />
            </div>
            <h3 className="text-sm font-bold text-gray-900">No active gigs</h3>
            <p className="text-xs text-gray-500">Gigs you post or apply for will appear here.</p>
          </div>
        )}
      </div>
      
      {userProfile?.role === 'client' && (
        <button 
          onClick={onPostGig}
          className="w-full h-12 bg-[#1E2A78] text-white rounded-2xl text-sm font-bold shadow-lg hover:bg-[#16207a] transition-all active:scale-[0.98]"
        >
          + Post a New Gig
        </button>
      )}

      {selectedGigForReview && userProfile && (
        <ReviewModal 
          gig={selectedGigForReview}
          reviewer={userProfile}
          onClose={() => setSelectedGigForReview(null)}
        />
      )}

      {activeChatId && userProfile && (
        <ChatWindow 
          chatId={activeChatId}
          userProfile={userProfile}
          onClose={() => setActiveChatId(null)}
        />
      )}
    </div>
  );
}

function LifecycleCard({ gig, isClient, isUpdating, onReview, onChat, onUpdateStep, onCancel, onAcceptApplication, onDispute }: any) {
  const step = gig.step || 1;
  const status = gig.status || 'open';
  const [showApplications, setShowApplications] = useState(false);
  const [applications, setApplications] = useState<Application[]>([]);
  const [loadingApps, setLoadingApps] = useState(false);
  const [appFilter, setAppFilter] = useState<'all' | 'pending' | 'accepted' | 'rejected'>('all');
  const [appSort, setAppSort] = useState<'date' | 'budget' | 'rating'>('date');

  useEffect(() => {
    if (isClient && status === 'open' && showApplications) {
      setLoadingApps(true);
      const q = query(collection(db, 'applications'), where('gigId', '==', gig.id), orderBy('createdAt', 'desc'));
      const unsub = onSnapshot(q, (snap) => {
        setApplications(snap.docs.map(d => ({ id: d.id, ...d.data() } as Application)));
        setLoadingApps(false);
      });
      return () => unsub();
    }
  }, [isClient, status, showApplications, gig.id]);

  const filteredApps = applications
    .filter(a => appFilter === 'all' || a.status === appFilter)
    .sort((a, b) => {
      if (appSort === 'budget') return b.proposedBudget - a.proposedBudget;
      if (appSort === 'rating') return (b.workerRating || 0) - (a.workerRating || 0);
      return 0; // Already sorted by date in Firestore query
    });

  return (
    <div className="bg-white border md:border-gray-100 rounded-[32px] p-6 shadow-sm hover:shadow-xl hover:shadow-brand/5 transition-all border-gray-200">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <div>
          <h4 className="text-lg font-black text-gray-900 font-display leading-tight">{gig.title}</h4>
          <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1">Status: {status}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <div className="flex bg-gray-100 p-1 rounded-xl border border-gray-200 shadow-inner">
            {(['all', 'pending', 'accepted', 'rejected'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setAppFilter(f)}
                className={cn(
                  "px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all",
                  appFilter === f ? "bg-white text-brand shadow-sm" : "text-gray-400 hover:text-gray-600"
                )}
              >
                {f}
              </button>
            ))}
          </div>
          <select 
            value={appSort}
            onChange={(e: any) => setAppSort(e.target.value)}
            className="h-9 px-3 bg-white border border-gray-200 rounded-xl text-[9px] font-black uppercase tracking-widest outline-none focus:border-brand/30 transition-all text-gray-600 shadow-sm"
          >
            <option value="date">Latest</option>
            <option value="budget">By Budget</option>
            <option value="rating">By Rating</option>
          </select>
          <button 
            onClick={() => setShowApplications(!showApplications)}
            className="h-9 px-4 bg-brand text-white rounded-xl text-[9px] font-black uppercase tracking-widest shadow-lg shadow-brand/10"
          >
            {showApplications ? 'Hide Apps' : `View Apps (${gig.applicationsCount || 0})`}
          </button>
          
          <div className="flex items-center gap-3 ml-auto">
            {isClient ? (
            <div className="relative group">
              <button className={cn(
                "text-[10px] font-black px-4 py-1.5 rounded-xl uppercase tracking-wider flex items-center gap-2 transition-all shadow-sm",
                status === 'completed' ? "bg-teal/10 text-teal-dark border border-teal/20" : 
                status === 'disputed' ? "bg-red-50 text-red-600 border border-red-100" :
                "bg-brand-light text-brand border border-brand/10"
              )}>
                {status}
                <ChevronDown size={12} />
              </button>
              <div className="absolute right-0 mt-2 w-40 bg-white border border-gray-100 rounded-2xl shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-20 overflow-hidden ring-4 ring-black/5">
                {['open', 'assigned', 'in-progress', 'completed', 'disputed'].map((s) => (
                  <button
                    key={s}
                    onClick={async () => {
                      try {
                        await updateDoc(doc(db, 'gigs', gig.id), { status: s });
                      } catch (err) {
                        console.error('Error updating status:', err);
                      }
                    }}
                    className={cn(
                      "w-full px-5 py-3 text-[11px] font-black text-left hover:bg-gray-50 transition-colors uppercase tracking-widest",
                      status === s ? "text-brand bg-brand-light" : "text-gray-400"
                    )}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <span className={cn(
              "text-[10px] font-black px-3 py-1 rounded-xl uppercase tracking-wider shadow-sm",
              status === 'completed' ? "bg-teal/10 text-teal-dark border border-teal/20" : 
              "bg-brand-light text-brand border border-brand/10"
            )}>{status}</span>
          )}
          {isClient && status === 'open' && (
            <button 
              onClick={(e) => { e.stopPropagation(); onCancel(); }}
              className="p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
            >
              <Trash2 size={18} />
            </button>
          )}
        </div>
      </div>
    </div>
      
      {status !== 'open' && (
        <div className="mb-8 p-6 bg-gray-50/50 rounded-3xl border border-gray-100">
          <div className="flex items-center gap-1.5 mb-6">
            {[1, 2, 3, 4, 5].map((s) => (
              <div key={s} className="flex flex-1 items-center gap-1.5">
                <div className={cn(
                  "w-8 h-8 rounded-full flex items-center justify-center text-[12px] font-black border-2 transition-all shadow-sm",
                  s < step ? "bg-teal border-teal text-white scale-100" : 
                  s === step ? "bg-brand border-brand text-white scale-110 shadow-lg shadow-brand/20" : 
                  "bg-white border-gray-200 text-gray-300"
                )}>
                  {s}
                </div>
                {s < 5 && (
                  <div className={cn(
                    "flex-1 h-1 rounded-full",
                    s < step ? "bg-teal" : "bg-gray-200"
                  )} />
                )}
              </div>
            ))}
          </div>
          
          <div className="flex items-center justify-between">
            <div className="text-[11px] font-black text-gray-400 uppercase tracking-widest">
              Stage {step} / 5
            </div>
            <div className="text-xs font-bold text-brand">
              {status === 'completed' ? 'Satisfactory Completion' : status.replace('-', ' ')}
            </div>
          </div>
        </div>
      )}

      {status === 'open' && isClient && (
        <div className="mb-8">
          <button 
            onClick={() => setShowApplications(!showApplications)}
            className="w-full flex items-center justify-between p-4 bg-brand-light/50 border border-brand/5 rounded-2xl group transition-all"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-brand rounded-lg flex items-center justify-center text-white font-black text-xs">
                {gig.applicationsCount || 0}
              </div>
              <span className="text-sm font-black text-brand uppercase tracking-wider whitespace-nowrap">Applications Received</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] text-brand/50 font-bold">View details</span>
              {showApplications ? <ChevronUp size={16} className="text-brand" /> : <ChevronDown size={16} className="text-brand" />}
            </div>
          </button>
          
          <AnimatePresence>
            {showApplications && (
              <motion.div 
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <div className="mt-4 pt-4 border-t border-gray-100 flex flex-wrap items-center justify-between gap-4 mb-4">
                  <div className="flex gap-2">
                    {(['all', 'pending', 'accepted', 'rejected'] as const).map(f => (
                      <button 
                        key={f}
                        onClick={() => setAppFilter(f)}
                        className={cn(
                          "px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all",
                          appFilter === f ? "bg-brand text-white border-brand" : "bg-white text-gray-400 border-gray-100 hover:border-gray-200"
                        )}
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                  <div className="flex gap-2 items-center">
                    <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Sort:</span>
                    {(['date', 'budget', 'rating'] as const).map(s => (
                      <button 
                        key={s}
                        onClick={() => setAppSort(s)}
                        className={cn(
                          "px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all",
                          appSort === s ? "bg-teal text-white border-teal" : "bg-white text-gray-400 border-gray-100 hover:border-gray-200"
                        )}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-4">
                  {loadingApps ? (
                    <div className="flex items-center justify-center gap-3 text-sm text-gray-400 py-10">
                      <Loader2 size={18} className="animate-spin text-brand" /> Loading candidates...
                    </div>
                  ) : filteredApps.length > 0 ? (
                    filteredApps.map((app) => (
                      <div key={app.id} className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm">
                        <div className="flex justify-between items-start mb-4">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-2xl bg-brand text-white flex items-center justify-center text-sm font-black shadow-lg shadow-brand/10">
                              {app.workerName.substring(0, 2).toUpperCase()}
                            </div>
                            <div>
                              <div className="text-sm font-black text-gray-900 flex items-center gap-2">
                                {app.workerName}
                                {app.workerVerificationLevel && app.workerVerificationLevel >= 3 && (
                                  <div className="bg-teal/10 p-1 rounded-full"><ShieldCheck size={12} className="text-teal" /></div>
                                )}
                              </div>
                              <div className="flex items-center gap-1.5 text-xs text-amber font-black">
                                <Star size={12} fill="currentColor" /> {app.workerRating || '4.8'} · L{app.workerVerificationLevel || 1}
                              </div>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-lg font-black text-brand font-display">{app.proposedBudget.toLocaleString()}</div>
                            <div className="text-[10px] text-gray-400 font-black uppercase tracking-widest">TSH · Proposed</div>
                          </div>
                        </div>
                        <div className="bg-gray-50/50 rounded-2xl p-4 border border-gray-100 mb-5">
                          <div className="flex items-center gap-2 text-[10px] text-gray-400 font-black uppercase tracking-widest mb-2">
                            <FileText size={14} className="text-brand/40" /> Cover Note
                          </div>
                          <p className="text-sm text-gray-600 leading-relaxed font-medium italic">"{app.coverLetter}"</p>
                        </div>
                        <button 
                          onClick={() => onAcceptApplication(app)}
                          disabled={isUpdating}
                          className="w-full h-12 bg-teal text-white rounded-2xl text-xs font-black hover:bg-teal-dark transition-all flex items-center justify-center gap-3 shadow-lg shadow-teal/20"
                        >
                          {isUpdating ? <Loader2 size={16} className="animate-spin" /> : <><CheckCircle2 size={16} /> Accept & Hire</>}
                        </button>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-12 text-sm text-gray-400 font-medium">No candidates have applied yet.</div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
      
      <div className="flex flex-col sm:flex-row items-center justify-between gap-6 pt-6 border-t border-gray-50">
        <div className="flex items-center gap-4 w-full sm:w-auto">
          <div className="w-12 h-12 rounded-2xl bg-gray-50 flex items-center justify-center text-gray-300 border border-gray-100">
            <User size={24} />
          </div>
          <div className="flex-1">
            <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest truncate">{isClient ? 'Assigned Expert' : 'Client Authority'}</div>
            <div className="text-sm font-black text-gray-900">{isClient ? (gig.workerName || 'Awaiting Worker') : (gig.clientName || 'Client')}</div>
            <div className="text-[11px] font-bold text-brand mt-0.5">{gig.budget.toLocaleString()} TZS in Escrow</div>
          </div>
        </div>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <button 
            onClick={(e) => { e.stopPropagation(); onChat(); }}
            className="flex-1 sm:flex-none h-12 w-12 flex items-center justify-center rounded-2xl border border-gray-100 text-gray-400 hover:text-brand hover:bg-brand-light hover:border-brand/10 transition-all shadow-sm"
          >
            <MessageSquare size={20} />
          </button>
          {(status === 'in-progress' || status === 'completed') && (
            <button 
              onClick={(e) => { e.stopPropagation(); onDispute(); }}
              className="flex-1 sm:flex-none h-12 w-12 flex items-center justify-center rounded-2xl border border-red-50 text-red-400 hover:text-red-600 hover:bg-red-50 transition-all shadow-sm"
              title="Raise Dispute"
            >
              <Gavel size={20} />
            </button>
          )}
          {status === 'completed' ? (
            <button 
              onClick={(e) => { e.stopPropagation(); onReview(); }}
              className="flex-1 sm:flex-none h-12 px-8 bg-amber text-white rounded-2xl text-xs font-black hover:bg-amber-700 transition-all shadow-xl shadow-amber/20"
            >
              Leave Review
            </button>
          ) : (
            <button 
              onClick={(e) => { e.stopPropagation(); onUpdateStep(); }}
              disabled={isUpdating || (status === 'open' && !isClient)}
              className={cn(
                "flex-1 sm:flex-none h-12 px-8 rounded-2xl text-xs font-black transition-all shadow-xl flex items-center justify-center gap-3",
                step === 3 ? "bg-teal text-white hover:bg-teal-dark shadow-teal/20" : "bg-brand text-white hover:bg-brand2 shadow-brand/20",
                (status === 'open' && !isClient) && "opacity-50 cursor-not-allowed"
              )}
            >
              {isUpdating ? <Loader2 size={16} className="animate-spin" /> : (step === 3 ? 'Confirm Complete' : (status === 'open' ? 'Lock & Start' : 'Next Step'))}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
