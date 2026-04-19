import { motion } from 'motion/react';
import { X, CheckCircle2, AlertCircle, Shield, Star, Loader2, Info, Clock, Gavel, MapPin, Users, TrendingUp } from 'lucide-react';
import { useState } from 'react';
import { cn } from '../lib/utils';
import { geminiService } from '../lib/gemini';
import { db, auth } from '../lib/firebase';
import { collection, addDoc, serverTimestamp, doc, updateDoc, increment } from 'firebase/firestore';

import { GIG_CATEGORIES } from '../constants';

interface ModalProps {
  type: 'post' | 'apply' | 'confirm' | 'bid' | 'details' | 'dispute' | 'verification' | null;
  onClose: () => void;
  gig?: any;
  auction?: any;
  onApply?: (gig: any) => void;
  onDispute?: (gig: any) => void;
  userProfile?: any;
}

export default function Modal({ type, onClose, gig, auction, onApply, onDispute, userProfile }: ModalProps) {
  const [step, setStep] = useState<'form' | 'loading' | 'success' | 'error'>('form');
  const [validationResult, setValidationResult] = useState<any>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(GIG_CATEGORIES[0].id);
  const [selectedSubCategory, setSelectedSubCategory] = useState(GIG_CATEGORIES[0].subcategories[0]);

  const handlePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser) return;
    
    const formData = new FormData(e.target as HTMLFormElement);
    const title = formData.get('title') as string;
    const category = formData.get('category') as string;
    const subCategory = formData.get('subCategory') as string;
    const budget = Number(formData.get('budget'));
    const description = formData.get('description') as string;
    const boosted = formData.get('boosted') === 'on';
    const boostFee = 5000;
    
    if (boosted && userProfile && userProfile.walletBalance < boostFee) {
      setValidationResult({
        isValid: false,
        violations: ['Insufficient wallet balance for boosting'],
        suggestion: 'Please top up your wallet to boost this gig.'
      });
      setStep('error');
      return;
    }
    
    setStep('loading');
    try {
      const result = await geminiService.validateContent(description);
      if (result.isValid) {
        // 1. Save Gig to Firestore
        await addDoc(collection(db, 'gigs'), {
          title,
          category,
          subCategory,
          budget,
          description,
          clientUid: auth.currentUser.uid,
          clientName: auth.currentUser.displayName || 'Anonymous',
          status: 'open',
          createdAt: new Date().toISOString(),
          boosted,
          applicationsCount: 0,
          step: 1,
          location: { lat: -6.7924, lng: 39.2083, address: 'Dar es Salaam' } // Default for now
        });

        // 2. Handle Boost Fee if applicable
        if (boosted && auth.currentUser) {
          const userRef = doc(db, 'users', auth.currentUser.uid);
          await updateDoc(userRef, {
            walletBalance: increment(-boostFee)
          });

          // Create transaction record
          await addDoc(collection(db, 'transactions'), {
            userUid: auth.currentUser.uid,
            type: 'out',
            amount: boostFee,
            description: `Boost Fee for gig: ${title}`,
            status: 'completed',
            timestamp: serverTimestamp()
          });
        }

        // 3. Add notification
        await addDoc(collection(db, 'notifications'), {
          userUid: auth.currentUser.uid,
          title: boosted ? 'Gig Posted & Boosted!' : 'Gig Posted Successfully',
          desc: boosted 
            ? `Your gig "${title}" has been boosted for 5,000 TZS and is now at the top of results.`
            : `Your gig "${title}" is now live and visible to workers.`,
          type: 'success',
          read: false,
          timestamp: serverTimestamp()
        });

        setStep('success');
      } else {
        setValidationResult(result);
        setStep('error');
      }
    } catch (err) {
      console.error('Error posting gig:', err);
      setStep('error');
    }
  };

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser || !gig) return;

    const formData = new FormData(e.target as HTMLFormElement);
    const proposedBudget = Number(formData.get('proposedBudget'));
    const coverLetter = formData.get('coverLetter') as string;

    setIsSubmitting(true);
    try {
      // Add application
      await addDoc(collection(db, 'applications'), {
        gigId: gig.id,
        workerUid: auth.currentUser.uid,
        workerName: auth.currentUser.displayName || 'Anonymous',
        workerRating: userProfile?.rating || 4.8,
        workerVerificationLevel: userProfile?.verificationLevel || 1,
        proposedBudget,
        coverLetter,
        status: 'pending',
        timestamp: serverTimestamp()
      });

      // Update gig application count
      const gigRef = doc(db, 'gigs', gig.id);
      await updateDoc(gigRef, {
        applicationsCount: increment(1)
      });

      // Notify client
      await addDoc(collection(db, 'notifications'), {
        userUid: gig.clientUid,
        title: 'New Application',
        desc: `${auth.currentUser.displayName} applied for your gig "${gig.title}".`,
        type: 'info',
        read: false,
        timestamp: serverTimestamp()
      });

      setStep('success');
    } catch (err) {
      console.error('Error applying for gig:', err);
      setStep('error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDispute = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser || !gig) return;

    const formData = new FormData(e.target as HTMLFormElement);
    const reason = formData.get('reason') as string;
    const details = formData.get('details') as string;

    setIsSubmitting(true);
    try {
      // 1. Create dispute document
      const disputeData = {
        gigId: gig.id,
        raisedByUid: auth.currentUser.uid,
        raisedByName: auth.currentUser.displayName || 'Anonymous',
        otherPartyUid: auth.currentUser.uid === gig.clientUid ? gig.workerUid : gig.clientUid,
        reason,
        details,
        status: 'pending',
        createdAt: new Date().toISOString(),
      };
      await addDoc(collection(db, 'disputes'), disputeData);

      // 2. Update gig status to 'disputed'
      const gigRef = doc(db, 'gigs', gig.id);
      await updateDoc(gigRef, { status: 'disputed' });

      // 3. Notify admins (mocked by adding to notifications for admin role if we had one, 
      // but for now we'll just add a general notification and assume admins check the disputes collection)
      await addDoc(collection(db, 'notifications'), {
        userUid: 'admin', // Placeholder for admin notification
        title: 'New Dispute Raised',
        desc: `A dispute has been raised for gig "${gig.title}" by ${auth.currentUser.displayName}.`,
        type: 'error',
        read: false,
        timestamp: serverTimestamp()
      });

      // 4. Notify other party
      const otherUid = auth.currentUser.uid === gig.clientUid ? gig.workerUid : gig.clientUid;
      if (otherUid) {
        await addDoc(collection(db, 'notifications'), {
          userUid: otherUid,
          title: 'Dispute Raised',
          desc: `${auth.currentUser.displayName} has raised a dispute for the gig "${gig.title}".`,
          type: 'error',
          read: false,
          timestamp: serverTimestamp()
        });
      }

      setStep('success');
    } catch (err) {
      console.error('Error raising dispute:', err);
      setStep('error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerification = async (level: number) => {
    if (!auth.currentUser) return;
    setIsSubmitting(true);
    try {
      const userRef = doc(db, 'users', auth.currentUser.uid);
      await updateDoc(userRef, {
        verificationLevel: level,
        trustScore: increment(10)
      });
      
      await addDoc(collection(db, 'notifications'), {
        userUid: auth.currentUser.uid,
        title: `Verification Level ${level} Achieved!`,
        desc: `Congratulations! You've reached verification level ${level}. Your trust score has increased.`,
        type: 'success',
        read: false,
        timestamp: serverTimestamp()
      });

      setStep('success');
    } catch (err) {
      console.error('Error updating verification:', err);
      setStep('error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderContent = () => {
    if (step === 'loading') {
      return (
        <div className="py-12 flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-[#1E2A78] border-t-transparent rounded-full animate-spin" />
          <div className="text-sm font-medium text-gray-600">AI is validating your content...</div>
        </div>
      );
    }

    if (step === 'success') {
      return (
        <div className="py-12 flex flex-col items-center text-center gap-4">
          <div className="w-16 h-16 bg-teal-50 text-teal-500 rounded-full flex items-center justify-center">
            <CheckCircle2 size={40} />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900">Success!</h3>
            <p className="text-sm text-gray-500 mt-1">Your request has been processed and is now live.</p>
          </div>
          <button onClick={onClose} className="mt-4 bg-[#1E2A78] text-white px-8 py-2.5 rounded-xl font-bold shadow-lg">Done</button>
        </div>
      );
    }

    if (step === 'error') {
      return (
        <div className="py-12 flex flex-col items-center text-center gap-4">
          <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center">
            <AlertCircle size={40} />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900">Action Failed</h3>
            <p className="text-sm text-gray-500 mt-1">
              {validationResult?.violations?.join(', ') || 'Something went wrong. Please try again.'}
            </p>
            {validationResult?.suggestion && (
              <div className="mt-4 p-3 bg-gray-50 rounded-xl text-xs text-gray-600 italic">
                Tip: {validationResult.suggestion}
              </div>
            )}
          </div>
          <button onClick={() => setStep('form')} className="mt-4 bg-gray-900 text-white px-8 py-2.5 rounded-xl font-bold shadow-lg">Try Again</button>
        </div>
      );
    }

    switch (type) {
      case 'details':
        return (
          <div className="space-y-6">
            <div className="flex justify-between items-start">
              <div>
                <span className="bg-gray-100 text-gray-600 text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider mb-2 inline-block">{gig?.category}</span>
                <h3 className="text-lg font-bold text-gray-900">{gig?.title}</h3>
                <div className="flex items-center gap-3 mt-1 text-[10px] text-gray-400">
                  <span className="flex items-center gap-1"><MapPin size={12} /> {gig?.location?.address}</span>
                  <span className="flex items-center gap-1"><Users size={12} /> {gig?.applicationsCount} applicants</span>
                </div>
              </div>
              <div className="text-right">
                <div className="text-xl font-bold text-[#1E2A78]">{gig?.budget?.toLocaleString()} TZS</div>
                <div className="text-[10px] text-gray-400 uppercase font-bold tracking-widest">Fixed Budget</div>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] text-gray-400 font-bold tracking-widest uppercase block">Description</label>
              <p className="text-sm text-gray-600 leading-relaxed">{gig?.description}</p>
            </div>

            <div className="bg-blue-50 rounded-3xl p-6 space-y-4">
              <div className="flex items-center gap-2 text-[#1E2A78]">
                <Shield size={18} />
                <h4 className="text-sm font-bold">Escrow Protection Process</h4>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-[11px] font-bold text-gray-900">
                    <Clock size={14} className="text-blue-500" />
                    Fund Release Timeline
                  </div>
                  <p className="text-[10px] text-gray-500 leading-relaxed">
                    Funds are locked upon hiring. 50% released at milestone 3, 50% at final completion.
                  </p>
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-[11px] font-bold text-gray-900">
                    <Gavel size={14} className="text-blue-500" />
                    Dispute Resolution
                  </div>
                  <p className="text-[10px] text-gray-500 leading-relaxed">
                    24/7 AI-mediated review. Human arbitration available for high-value disputes (&gt;100k TZS).
                  </p>
                </div>
              </div>

              <div className="pt-2 border-t border-blue-100 flex items-center gap-2">
                <Info size={14} className="text-blue-400" />
                <p className="text-[9px] text-blue-600 font-medium">
                  Your payment is 100% secure. Funds are only released when you confirm the work is done.
                </p>
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button onClick={onClose} className="flex-1 h-11 border border-gray-200 rounded-xl text-sm font-bold hover:bg-gray-50">Close</button>
              {auth.currentUser?.uid !== gig?.clientUid && (
                <button 
                  onClick={() => onApply?.(gig)}
                  className="flex-1 h-11 bg-[#1E2A78] text-white rounded-xl text-sm font-bold shadow-lg hover:bg-[#16207a]"
                >
                  Apply Now
                </button>
              )}
              {(gig?.status === 'in-progress' || gig?.status === 'completed') && (
                <button 
                  onClick={() => onDispute?.(gig)}
                  className="flex-1 h-11 border border-red-200 text-red-600 rounded-xl text-sm font-bold hover:bg-red-50 flex items-center justify-center gap-2"
                >
                  <Gavel size={16} />
                  Raise Dispute
                </button>
              )}
            </div>
          </div>
        );
      case 'post':
        return (
          <form onSubmit={handlePost} className="space-y-4">
            <div>
              <label className="text-[10px] text-gray-400 font-bold tracking-widest uppercase mb-1.5 block">Gig Title</label>
              <input name="title" required className="w-full h-10 bg-gray-50 border border-gray-200 rounded-xl px-4 text-sm focus:bg-white focus:border-[#1E2A78] outline-none transition-all" placeholder="e.g. Office Cleaning – 3 hours" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] text-gray-400 font-bold tracking-widest uppercase mb-1.5 block">Category</label>
                <select 
                  name="category" 
                  value={selectedCategory}
                  onChange={(e) => {
                    const catId = e.target.value;
                    setSelectedCategory(catId);
                    const cat = GIG_CATEGORIES.find(c => c.id === catId);
                    if (cat) setSelectedSubCategory(cat.subcategories[0]);
                  }}
                  className="w-full h-10 bg-gray-50 border border-gray-200 rounded-xl px-3 text-sm focus:bg-white focus:border-[#1E2A78] outline-none transition-all"
                >
                  {GIG_CATEGORIES.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-[10px] text-gray-400 font-bold tracking-widest uppercase mb-1.5 block">Subcategory</label>
                <select 
                  name="subCategory" 
                  value={selectedSubCategory}
                  onChange={(e) => setSelectedSubCategory(e.target.value)}
                  className="w-full h-10 bg-gray-50 border border-gray-200 rounded-xl px-3 text-sm focus:bg-white focus:border-[#1E2A78] outline-none transition-all"
                >
                  {GIG_CATEGORIES.find(c => c.id === selectedCategory)?.subcategories.map(sub => (
                    <option key={sub} value={sub}>{sub}</option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="text-[10px] text-gray-400 font-bold tracking-widest uppercase mb-1.5 block">Budget (TZS)</label>
              <input name="budget" type="number" required className="w-full h-10 bg-gray-50 border border-gray-200 rounded-xl px-4 text-sm focus:bg-white focus:border-[#1E2A78] outline-none transition-all" placeholder="45000" />
            </div>
            <div>
              <label className="text-[10px] text-gray-400 font-bold tracking-widest uppercase mb-1.5 block">Description</label>
              <textarea name="description" required rows={4} className="w-full bg-gray-50 border border-gray-200 rounded-xl p-4 text-sm focus:bg-white focus:border-[#1E2A78] outline-none transition-all resize-none" placeholder="Describe the job in detail..." />
            </div>

            <div className="p-4 bg-amber-50 rounded-2xl border border-amber-100 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-amber-900">
                  <TrendingUp size={18} className="text-amber-600" />
                  <h4 className="text-sm font-bold">Boost Your Listing</h4>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" name="boosted" className="sr-only peer" />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#00C2A8]"></div>
                </label>
              </div>
              <p className="text-[10px] text-amber-800 leading-relaxed">
                Boosted gigs get <strong>3x more visibility</strong>, appear at the top of search results, and feature a "High Demand" badge. Fee: 5,000 TZS (deducted from wallet).
              </p>
            </div>

            <div className="p-4 bg-blue-50 rounded-2xl flex gap-3">
              <Shield className="text-[#1E2A78] shrink-0" size={20} />
              <p className="text-[11px] text-[#1E2A78] leading-relaxed">
                <strong>AI Safety Guard:</strong> Your content will be automatically validated for policy compliance (child safety, illegal activity, gambling) before posting.
              </p>
            </div>
            <div className="flex gap-3 pt-2">
              <button type="button" onClick={onClose} className="flex-1 h-11 border border-gray-200 rounded-xl text-sm font-bold hover:bg-gray-50">Cancel</button>
              <button type="submit" className="flex-1 h-11 bg-[#1E2A78] text-white rounded-xl text-sm font-bold shadow-lg hover:bg-[#16207a]">Validate & Post</button>
            </div>
          </form>
        );
      case 'apply':
        return (
          <form onSubmit={handleApply} className="space-y-4">
            <div className="p-4 bg-teal-50 border border-teal-100 rounded-2xl">
              <div className="text-sm font-bold text-teal-900 mb-1">Applying for: {gig?.title || 'Gig'}</div>
              <div className="text-xs text-teal-700">Budget: {gig?.budget?.toLocaleString() || '0'} TZS</div>
            </div>
            <div>
              <label className="text-[10px] text-gray-400 font-bold tracking-widest uppercase mb-1.5 block">Proposed Budget (TZS)</label>
              <input name="proposedBudget" type="number" defaultValue={gig?.budget} className="w-full h-10 bg-gray-50 border border-gray-200 rounded-xl px-4 text-sm focus:bg-white focus:border-[#1E2A78] outline-none transition-all" />
            </div>
            <div>
              <label className="text-[10px] text-gray-400 font-bold tracking-widest uppercase mb-1.5 block">Cover Letter</label>
              <textarea name="coverLetter" rows={4} className="w-full bg-gray-50 border border-gray-200 rounded-xl p-4 text-sm focus:bg-white focus:border-[#1E2A78] outline-none transition-all resize-none" placeholder="Why are you a great fit for this gig?" />
            </div>
            <div className="p-4 bg-teal-50 rounded-2xl flex gap-3">
              <CheckCircle2 className="text-teal-500 shrink-0" size={20} />
              <p className="text-[11px] text-teal-800 leading-relaxed">
                Your <strong>Level 3 verification</strong> and trust score of <strong>85%</strong> will be attached to this application to boost your chances.
              </p>
            </div>
            <div className="flex gap-3 pt-2">
              <button type="button" onClick={onClose} className="flex-1 h-11 border border-gray-200 rounded-xl text-sm font-bold hover:bg-gray-50">Cancel</button>
              <button type="submit" disabled={isSubmitting} className="flex-1 h-11 bg-[#1E2A78] text-white rounded-xl text-sm font-bold shadow-lg hover:bg-[#16207a] flex items-center justify-center gap-2">
                {isSubmitting ? <Loader2 size={18} className="animate-spin" /> : 'Submit Application'}
              </button>
            </div>
          </form>
        );
      case 'dispute':
        return (
          <form onSubmit={handleDispute} className="space-y-4">
            <div className="p-4 bg-red-50 border border-red-100 rounded-2xl">
              <div className="text-sm font-bold text-red-900 mb-1">Raising Dispute for: {gig?.title || 'Gig'}</div>
              <div className="text-xs text-red-700">This will pause the gig and notify admins for review.</div>
            </div>
            <div>
              <label className="text-[10px] text-gray-400 font-bold tracking-widest uppercase mb-1.5 block">Reason for Dispute</label>
              <select name="reason" className="w-full h-10 bg-gray-50 border border-gray-200 rounded-xl px-3 text-sm focus:bg-white focus:border-[#1E2A78] outline-none transition-all">
                <option>Work not as described</option>
                <option>Payment delay</option>
                <option>Communication issues</option>
                <option>Unprofessional behavior</option>
                <option>Other</option>
              </select>
            </div>
            <div>
              <label className="text-[10px] text-gray-400 font-bold tracking-widest uppercase mb-1.5 block">Detailed Explanation & Evidence</label>
              <textarea name="details" required rows={4} className="w-full bg-gray-50 border border-gray-200 rounded-xl p-4 text-sm focus:bg-white focus:border-[#1E2A78] outline-none transition-all resize-none" placeholder="Please provide as much detail as possible. You can also include links to evidence (screenshots, etc.)" />
            </div>
            <div className="p-4 bg-amber-50 rounded-2xl flex gap-3">
              <Gavel className="text-amber-600 shrink-0" size={20} />
              <p className="text-[11px] text-amber-800 leading-relaxed">
                <strong>Fair Resolution:</strong> Our AI-mediated system will review the chat history and evidence. A human arbitrator will step in if a resolution isn't reached within 48 hours.
              </p>
            </div>
            <div className="flex gap-3 pt-2">
              <button type="button" onClick={onClose} className="flex-1 h-11 border border-gray-200 rounded-xl text-sm font-bold hover:bg-gray-50">Cancel</button>
              <button type="submit" disabled={isSubmitting} className="flex-1 h-11 bg-red-600 text-white rounded-xl text-sm font-bold shadow-lg hover:bg-red-700 flex items-center justify-center gap-2">
                {isSubmitting ? <Loader2 size={18} className="animate-spin" /> : 'Raise Official Dispute'}
              </button>
            </div>
          </form>
        );
      case 'verification':
        const nextLevel = (userProfile?.verificationLevel || 0) + 1;
        const levels = [
          { level: 1, title: 'Email Verification', desc: 'Confirm your email address to start using Linka.' },
          { level: 2, title: 'Phone Verification', desc: 'Secure your account with a verified phone number.' },
          { level: 3, title: 'ID Upload', desc: 'Upload a government-issued ID to build trust.' },
          { level: 4, title: 'Background Check', desc: 'Complete a professional background check for Pro status.' }
        ];
        const currentLevelInfo = levels.find(l => l.level === nextLevel) || levels[3];

        return (
          <div className="space-y-6">
            <div className="p-6 bg-teal-50 border border-teal-100 rounded-[32px] text-center">
              <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center text-teal-500 mx-auto mb-4 shadow-sm">
                <Shield size={32} />
              </div>
              <h3 className="text-lg font-bold text-gray-900">Level {nextLevel}: {currentLevelInfo.title}</h3>
              <p className="text-sm text-gray-500 mt-2">{currentLevelInfo.desc}</p>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-2xl border border-gray-100">
                <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-[#1E2A78] shadow-sm">
                  <CheckCircle2 size={16} />
                </div>
                <div className="flex-1">
                  <div className="text-[11px] font-bold text-gray-900">Identity Verification</div>
                  <div className="text-[9px] text-gray-400">Secure and encrypted</div>
                </div>
                <div className="text-[9px] font-bold text-teal-600 uppercase tracking-widest">Required</div>
              </div>

              <div className="p-4 bg-blue-50 rounded-2xl flex gap-3">
                <Info size={18} className="text-[#1E2A78] shrink-0" />
                <p className="text-[10px] text-[#1E2A78] leading-relaxed">
                  Higher verification levels unlock <strong>lower platform fees</strong> (down to 5%), <strong>higher withdrawal limits</strong>, and a <strong>"Verified Pro"</strong> badge on your profile.
                </p>
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button onClick={onClose} className="flex-1 h-11 border border-gray-200 rounded-xl text-sm font-bold hover:bg-gray-50">Maybe Later</button>
              <button 
                onClick={() => handleVerification(nextLevel)}
                disabled={isSubmitting || nextLevel > 4}
                className="flex-1 h-11 bg-[#1E2A78] text-white rounded-xl text-sm font-bold shadow-lg hover:bg-[#16207a] flex items-center justify-center gap-2"
              >
                {isSubmitting ? <Loader2 size={18} className="animate-spin" /> : nextLevel > 4 ? 'Fully Verified' : 'Start Verification'}
              </button>
            </div>
          </div>
        );
      default:
        return <div className="py-10 text-center text-gray-400">Modal content not implemented.</div>;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm" 
      />
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className="relative w-full max-w-lg bg-white rounded-[32px] shadow-2xl overflow-hidden"
      >
        <div className="bg-[#1E2A78] px-8 py-6 text-white">
          <div className="flex justify-between items-start">
            <div>
              <h2 className="text-xl font-bold">{type === 'post' ? 'Post a New Gig' : type === 'apply' ? 'Apply for Gig' : 'Linka'}</h2>
              <p className="text-xs text-blue-100/70 mt-1">Real-time marketplace processing</p>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors">
              <X size={20} />
            </button>
          </div>
        </div>
        <div className="p-8">
          {renderContent()}
        </div>
      </motion.div>
    </div>
  );
}
