import { motion } from 'motion/react';
import { User, Star, MapPin, ShieldCheck, CheckCircle2, ChevronRight, Loader2, Save, X as CloseIcon } from 'lucide-react';
import { useState } from 'react';
import { cn } from '../lib/utils';
import type { UserProfile } from '../types';
import { db, auth } from '../lib/firebase';
import { doc, updateDoc } from 'firebase/firestore';

interface ProfilePageProps {
  userProfile: UserProfile | null;
  onNavigate: (page: string) => void;
  onVerify: () => void;
}

export default function ProfilePage({ userProfile, onNavigate, onVerify }: ProfilePageProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [editData, setEditData] = useState({
    displayName: userProfile?.displayName || '',
    bio: userProfile?.bio || '',
    skills: userProfile?.skills.join(', ') || '',
    availabilityStatus: userProfile?.availabilityStatus || 'available'
  });

  const handleSave = async () => {
    if (!auth.currentUser) return;
    setIsSaving(true);
    try {
      const userRef = doc(db, 'users', auth.currentUser.uid);
      const updatedSkills = editData.skills.split(',').map(s => s.trim()).filter(s => s !== '');
      
      await updateDoc(userRef, {
        displayName: editData.displayName,
        bio: editData.bio,
        skills: updatedSkills,
        availabilityStatus: editData.availabilityStatus
      });
      
      setIsEditing(false);
    } catch (err) {
      console.error('Error updating profile:', err);
    } finally {
      setIsSaving(false);
    }
  };

  if (isEditing) {
    return (
      <div className="space-y-8 pb-10 max-w-2xl mx-auto">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-black text-gray-900 font-display">Edit Profile</h2>
          <button 
            onClick={() => setIsEditing(false)} 
            className="p-3 hover:bg-gray-100 rounded-full transition-all text-gray-400 hover:text-red-500"
          >
            <CloseIcon size={24} />
          </button>
        </div>

        <div className="space-y-8 bg-white p-10 rounded-[40px] border border-gray-100 shadow-sm">
          <div className="space-y-6">
            <div>
              <label className="text-[10px] text-gray-400 font-black tracking-[0.2em] uppercase mb-3 block">Full Identity Name</label>
              <input 
                value={editData.displayName}
                onChange={(e) => setEditData({ ...editData, displayName: e.target.value })}
                className="w-full h-14 bg-gray-50 border border-gray-100 rounded-2xl px-6 text-sm font-medium focus:bg-white focus:border-brand/30 outline-none transition-all"
              />
            </div>

            <div>
              <label className="text-[10px] text-gray-400 font-black tracking-[0.2em] uppercase mb-3 block">Network Presence</label>
              <div className="grid grid-cols-3 gap-3">
                {(['available', 'busy', 'offline'] as const).map((s) => (
                  <button
                    key={s}
                    onClick={() => setEditData({ ...editData, availabilityStatus: s })}
                    className={cn(
                      "py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest border transition-all",
                      editData.availabilityStatus === s 
                        ? "bg-brand text-white border-brand shadow-lg shadow-brand/20" 
                        : "bg-white text-gray-400 border-gray-100 hover:border-gray-200"
                    )}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-[10px] text-gray-400 font-black tracking-[0.2em] uppercase mb-3 block">Professional Bio</label>
              <textarea 
                value={editData.bio}
                onChange={(e) => setEditData({ ...editData, bio: e.target.value })}
                rows={4}
                className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-6 text-sm font-medium focus:bg-white focus:border-brand/30 outline-none transition-all resize-none"
              />
            </div>

            <div>
              <label className="text-[10px] text-gray-400 font-black tracking-[0.2em] uppercase mb-3 block">Core Competencies (comma separated)</label>
              <input 
                value={editData.skills}
                onChange={(e) => setEditData({ ...editData, skills: e.target.value })}
                placeholder="Plumbing, Delivery, Data Entry..."
                className="w-full h-14 bg-gray-50 border border-gray-100 rounded-2xl px-6 text-sm font-medium focus:bg-white focus:border-brand/30 outline-none transition-all"
              />
            </div>
          </div>

          <div className="flex gap-4 pt-6">
            <button 
              onClick={() => setIsEditing(false)}
              className="flex-1 h-14 border border-gray-100 rounded-2xl text-xs font-black uppercase tracking-widest text-gray-400 hover:bg-gray-50 transition-all"
            >
              Cancel
            </button>
            <button 
              onClick={handleSave}
              disabled={isSaving}
              className="flex-1 h-14 bg-brand text-white rounded-2xl text-xs font-black uppercase tracking-widest shadow-xl shadow-brand/20 hover:bg-brand2 transition-all flex items-center justify-center gap-3"
            >
              {isSaving ? <Loader2 size={18} className="animate-spin" /> : <><Save size={18} /> Save Identity</>}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-12 pb-20">
      <div className="text-center space-y-6 pb-12 border-b border-gray-50">
        <div className="relative w-32 h-32 mx-auto">
          <div className="w-full h-full rounded-[40px] bg-brand text-white flex items-center justify-center text-4xl font-black border-8 border-white shadow-2xl font-display">
            {userProfile?.displayName?.substring(0, 2).toUpperCase() || 'AM'}
          </div>
          <div className="absolute -bottom-2 -right-2 w-11 h-11 bg-teal text-white rounded-2xl flex items-center justify-center border-4 border-white shadow-xl shadow-teal/20">
            <CheckCircle2 size={20} strokeWidth={3} />
          </div>
        </div>
        
        <div className="space-y-3">
          <h2 className="text-3xl font-black text-gray-900 font-display tracking-tight">{userProfile?.displayName || 'Amina Mwangi'}</h2>
          
          <div className="flex items-center justify-center gap-2 mb-2">
            <div className={cn(
              "w-2 h-2 rounded-full animate-pulse",
              userProfile?.availabilityStatus === 'available' ? "bg-teal shadow-[0_0_8px_rgba(0,194,168,0.5)]" :
              userProfile?.availabilityStatus === 'busy' ? "bg-amber shadow-[0_0_8px_rgba(251,191,36,0.5)]" :
              "bg-gray-300 shadow-none"
            )} />
            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
              {userProfile?.availabilityStatus || 'available'}
            </span>
          </div>

          <div className="flex items-center justify-center gap-3">
            <span className="bg-brand-light text-brand text-[10px] font-black px-4 py-1.5 rounded-xl uppercase tracking-widest border border-brand/10">Pro Specialist</span>
            <span className="bg-teal/10 text-teal-dark text-[10px] font-black px-4 py-1.5 rounded-xl uppercase tracking-widest flex items-center gap-1.5 border border-teal/20">
              <ShieldCheck size={14} /> Verified L3
            </span>
          </div>
          <div className="flex items-center justify-center gap-6 mt-4 text-xs text-gray-400 font-bold uppercase tracking-widest">
            <div className="flex items-center gap-2 italic"><MapPin size={14} className="text-brand" /> {userProfile?.location.address || 'Dar es Salaam'}</div>
            <div className="flex items-center gap-2"><Star size={14} className="text-amber" fill="currentColor" /> {userProfile?.rating || '4.8'} · {userProfile?.reviewsCount || 0} Reviews</div>
          </div>
        </div>

        <div className="max-w-xs mx-auto pt-6 px-4">
          <div className="flex justify-between text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-3">
            <span>Trust Ecosystem Score</span>
            <span className="text-brand">{userProfile?.trustScore || '85'}%</span>
          </div>
          <div className="h-4 w-full bg-gray-100 rounded-full overflow-hidden mb-4 p-1 shadow-inner">
            <div className="h-full bg-gradient-to-r from-brand via-teal to-teal rounded-full shadow-lg" style={{ width: `${userProfile?.trustScore || 85}%` }} />
          </div>
          <div className="flex gap-2 justify-center">
            {[1, 2, 3, 4, 5].map(v => (
              <div key={v} className={cn(
                "h-1.5 flex-1 rounded-full shadow-sm",
                v <= (userProfile?.verificationLevel || 3) ? "bg-teal" : "bg-gray-100"
              )} />
            ))}
          </div>
          <div className="flex items-center justify-between mt-4">
            <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest">Level {userProfile?.verificationLevel || 3} Authority</p>
            {userProfile && userProfile.verificationLevel < 5 && (
              <button 
                onClick={onVerify}
                className="text-[10px] font-black text-brand hover:text-teal transition-colors uppercase tracking-[0.2em]"
              >
                Upgrade Protocol →
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {[
          { label: 'Completion', value: (userProfile?.completionRate || 98) + '%', color: 'text-teal' },
          { label: 'Latency', value: '<30m', color: 'text-brand' },
          { label: 'Disputes', value: '0.2%', color: 'text-red-500' },
          { label: 'Sentiment', value: '95%', color: 'text-brand' },
        ].map((stat, i) => (
          <div key={i} className="bg-white border md:border-gray-100 border-gray-200 rounded-[32px] p-6 shadow-sm hover:shadow-xl hover:shadow-brand/5 transition-all group">
            <div className="text-[10px] text-gray-400 font-black tracking-[0.2em] uppercase mb-2 group-hover:text-brand transition-colors">{stat.label}</div>
            <div className={cn("text-2xl font-black font-display", stat.color)}>{stat.value}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        <div className="space-y-6">
          <div className="text-[10px] text-gray-400 font-black tracking-[0.2em] uppercase flex items-center gap-3">
             Skill Inventory
          </div>
          <div className="flex gap-3 flex-wrap">
            {userProfile?.skills.map((skill, i) => (
              <span key={i} className="bg-white text-gray-700 px-5 py-2.5 rounded-2xl text-[11px] font-black border border-gray-100 shadow-sm hover:border-brand/30 transition-all uppercase tracking-widest">
                {skill}
              </span>
            ))}
            {(!userProfile?.skills || userProfile.skills.length === 0) && (
              <p className="text-xs text-gray-400 italic">No nodes identified in identity matrix.</p>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="text-[10px] text-gray-400 font-black tracking-[0.2em] uppercase flex items-center gap-3">
            Professional Dossier
          </div>
          <div className="bg-gray-50/50 p-8 rounded-[32px] border border-gray-100">
            <p className="text-sm font-medium text-gray-600 leading-relaxed italic">
              "{userProfile?.bio || 'Strategic specialist dedicated to operational excellence in micro-services across the Tanzanian digital economy.'}"
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-4 pt-10">
        <button onClick={() => setIsEditing(true)} className="flex-1 min-w-[140px] h-14 bg-brand text-white rounded-2xl text-xs font-black shadow-xl shadow-brand/20 hover:bg-brand2 transition-all uppercase tracking-widest">Edit Identity</button>
        <button onClick={() => onNavigate('settings')} className="flex-1 min-w-[140px] h-14 bg-white border border-gray-100 rounded-2xl text-xs font-black hover:bg-gray-50 transition-all uppercase tracking-widest text-gray-400">Settings</button>
        <button onClick={() => onNavigate('wallet')} className="flex-1 min-w-[140px] h-14 bg-white border border-gray-100 rounded-2xl text-xs font-black hover:bg-gray-50 transition-all uppercase tracking-widest text-brand">Access Wallet</button>
      </div>
    </div>
  );
}
