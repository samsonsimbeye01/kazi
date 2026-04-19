import { motion } from 'motion/react';
import { Brain, Star, MapPin, CheckCircle2, Plus, X, Loader2, RefreshCw } from 'lucide-react';
import { useState, useEffect } from 'react';
import { doc, updateDoc, arrayUnion, arrayRemove } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { geminiService } from '../lib/gemini';
import { cn } from '../lib/utils';
import type { Gig, UserProfile } from '../types';

interface AIMatchPageProps {
  userProfile: UserProfile | null;
  gigs: Gig[];
}

export default function AIMatchPage({ userProfile, gigs }: AIMatchPageProps) {
  const [isAddingSkill, setIsAddingSkill] = useState(false);
  const [newSkill, setNewSkill] = useState('');
  const [isMatching, setIsMatching] = useState(false);
  const [matches, setMatches] = useState<any[]>([]);

  const handleAddSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSkill.trim() || !userProfile) return;
    
    try {
      const userRef = doc(db, 'users', userProfile.uid);
      await updateDoc(userRef, {
        skills: arrayUnion(newSkill.trim())
      });
      setNewSkill('');
      setIsAddingSkill(false);
    } catch (err) {
      console.error('Error adding skill:', err);
    }
  };

  const handleRemoveSkill = async (skill: string) => {
    if (!userProfile) return;
    try {
      const userRef = doc(db, 'users', userProfile.uid);
      await updateDoc(userRef, {
        skills: arrayRemove(skill)
      });
    } catch (err) {
      console.error('Error removing skill:', err);
    }
  };

  const runMatching = async () => {
    if (!userProfile || gigs.length === 0) return;
    setIsMatching(true);
    try {
      // For demo, we match against the first 3 gigs
      const topGigs = gigs.slice(0, 3);
      const results = await Promise.all(topGigs.map(async (gig) => {
        const res = await geminiService.matchGig(userProfile, gig);
        return { ...res, gigId: gig.id, title: gig.title, budget: gig.budget };
      }));
      setMatches(results);
    } catch (err) {
      console.error('Matching error:', err);
    } finally {
      setIsMatching(false);
    }
  };

  useEffect(() => {
    if (userProfile && gigs.length > 0 && matches.length === 0) {
      runMatching();
    }
  }, [userProfile?.skills, gigs]);

  return (
    <div className="space-y-6">
      <div className="bg-[#eef0fc] border border-[#c7ccf0] rounded-2xl p-5 flex justify-between items-center">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <Brain className="text-[#1E2A78]" size={20} />
            <h3 className="text-sm font-bold text-[#1E2A78]">◈ AI Matching Engine</h3>
          </div>
          <p className="text-[10px] text-gray-500 leading-relaxed">
            Multi-factor scoring: skill match (40%) · rating (15%) · completion rate (15%) · verification (10%) · proximity (20%)
          </p>
        </div>
        <button 
          onClick={runMatching}
          disabled={isMatching}
          className="bg-[#1E2A78] text-white p-2 rounded-xl hover:bg-[#16207a] transition-all disabled:opacity-50"
        >
          {isMatching ? <Loader2 size={18} className="animate-spin" /> : <RefreshCw size={18} />}
        </button>
      </div>

      <div>
        <div className="text-[10px] text-gray-400 font-bold tracking-widest uppercase mb-3">Your profile vector</div>
        <div className="flex gap-2 flex-wrap mb-4">
          {userProfile?.skills.map((skill, i) => (
            <span key={i} className="bg-[#eef0fc] text-[#1E2A78] px-3 py-1.5 rounded-full text-[11px] font-bold border border-[#c7ccf0] flex items-center gap-2">
              {skill}
              <button onClick={() => handleRemoveSkill(skill)} className="hover:text-red-500 transition-colors">
                <X size={12} />
              </button>
            </span>
          ))}
          
          {isAddingSkill ? (
            <form onSubmit={handleAddSkill} className="flex items-center gap-2">
              <input 
                autoFocus
                className="h-8 px-3 rounded-full text-[11px] border border-[#1E2A78] outline-none"
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                placeholder="Enter skill..."
              />
              <button type="submit" className="text-[#1E2A78] hover:text-[#16207a]"><CheckCircle2 size={18} /></button>
              <button type="button" onClick={() => setIsAddingSkill(false)} className="text-gray-400"><X size={18} /></button>
            </form>
          ) : (
            <button 
              onClick={() => setIsAddingSkill(true)}
              className="px-3 py-1.5 rounded-full text-[11px] font-bold border border-dashed border-gray-300 text-gray-400 hover:border-gray-500 hover:text-gray-600 transition-all flex items-center gap-1"
            >
              <Plus size={12} /> Add skill
            </button>
          )}
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white border border-gray-100 rounded-2xl p-4 shadow-sm">
            <div className="text-[10px] text-gray-400 font-bold tracking-wider uppercase mb-1">Your Rating</div>
            <div className="text-lg font-bold text-gray-900">{userProfile?.rating || '4.8'} ★</div>
          </div>
          <div className="bg-white border border-gray-100 rounded-2xl p-4 shadow-sm">
            <div className="text-[10px] text-gray-400 font-bold tracking-wider uppercase mb-1">Completion</div>
            <div className="text-lg font-bold text-gray-900">{userProfile?.completionRate || '98'}%</div>
          </div>
          <div className="bg-white border border-gray-100 rounded-2xl p-4 shadow-sm">
            <div className="text-[10px] text-gray-400 font-bold tracking-wider uppercase mb-1">Verification</div>
            <div className="text-lg font-bold text-gray-900">Level {userProfile?.verificationLevel || '3'}</div>
          </div>
          <div className="bg-white border border-gray-100 rounded-2xl p-4 shadow-sm">
            <div className="text-[10px] text-gray-400 font-bold tracking-wider uppercase mb-1">Location</div>
            <div className="text-sm font-bold text-gray-900 truncate">{userProfile?.location.address || 'Dar es Salaam'}</div>
          </div>
        </div>
      </div>

      <div>
        <div className="text-[10px] text-gray-400 font-bold tracking-widest uppercase mb-3">Top matches for you</div>
        <div className="space-y-3">
          {isMatching && matches.length === 0 ? (
            <div className="text-center py-12 text-gray-400 text-xs flex flex-col items-center gap-2">
              <Loader2 className="animate-spin" size={24} />
              AI is analyzing gigs...
            </div>
          ) : matches.length > 0 ? (
            matches.map((m, i) => (
              <MatchRow 
                key={i}
                title={m.title} 
                match={m.score} 
                details={m.reasoning} 
                budget={m.budget} 
              />
            ))
          ) : (
            <div className="text-center py-12 text-gray-400 text-xs">No matches found. Try adding more skills!</div>
          )}
        </div>
      </div>

      <div className="bg-amber-50 border border-amber-100 rounded-2xl p-4 flex gap-3">
        <div className="w-8 h-8 bg-amber-500 text-white rounded-full flex items-center justify-center shrink-0">
          <Star size={16} fill="currentColor" />
        </div>
        <p className="text-[11px] text-amber-800 leading-relaxed">
          <strong>Tip:</strong> Add Government ID (Level 4) to boost your match priority by ~15% and unlock lower escrow fees.
        </p>
      </div>
    </div>
  );
}

function MatchRow({ title, match, details, budget }: any) {
  return (
    <motion.div 
      whileHover={{ scale: 1.01 }}
      className="bg-white border border-gray-100 rounded-2xl p-4 flex items-center justify-between cursor-pointer hover:border-gray-300 transition-all shadow-sm"
    >
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-3 mb-1">
          <h4 className="text-sm font-bold text-gray-900 truncate">{title}</h4>
          <span className="bg-[#eef0fc] text-[#1E2A78] text-[9px] font-bold px-2 py-0.5 rounded-full">{match}% match</span>
        </div>
        <div className="text-[10px] text-gray-500 mb-2">{details}</div>
        <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-[#1E2A78] to-[#00C2A8] rounded-full transition-all duration-500" style={{ width: `${match}%` }} />
        </div>
      </div>
      <div className="ml-6 text-sm font-bold text-[#1E2A78] whitespace-nowrap">
        {budget.toLocaleString()} TZS
      </div>
    </motion.div>
  );
}
