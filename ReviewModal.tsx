import { useState } from 'react';
import { motion } from 'motion/react';
import { Star, Send, X } from 'lucide-react';
import { collection, addDoc, serverTimestamp, doc, updateDoc, increment } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { cn } from '../lib/utils';
import type { Gig, UserProfile } from '../types';

interface ReviewModalProps {
  gig: Gig;
  reviewer: UserProfile;
  onClose: () => void;
}

export default function ReviewModal({ gig, reviewer, onClose }: ReviewModalProps) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const revieweeUid = reviewer.role === 'client' ? gig.workerUid : gig.clientUid;

  const handleSubmit = async () => {
    if (rating === 0 || !revieweeUid) return;
    setSubmitting(true);

    try {
      // Add Review
      await addDoc(collection(db, 'reviews'), {
        gigId: gig.id,
        reviewerUid: reviewer.uid,
        revieweeUid,
        rating,
        comment,
        timestamp: serverTimestamp(),
        role: reviewer.role
      });

      // Update Reviewee Rating (Simplified average calculation)
      const revieweeRef = doc(db, 'users', revieweeUid);
      await updateDoc(revieweeRef, {
        reviewsCount: increment(1),
        // In a real app, you'd calculate the new average properly
        rating: increment((rating - 4) / 10) // Mock adjustment
      });

      onClose();
    } catch (err) {
      console.error('Error submitting review:', err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[60] p-6">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white w-full max-w-md rounded-[32px] overflow-hidden shadow-2xl"
      >
        <div className="bg-[#1E2A78] p-8 text-center text-white relative">
          <button onClick={onClose} className="absolute top-6 right-6 text-white/60 hover:text-white">
            <X size={20} />
          </button>
          <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Star size={32} className="text-amber-400 fill-amber-400" />
          </div>
          <h2 className="text-xl font-bold">Rate your experience</h2>
          <p className="text-blue-100 text-sm mt-1">How was working on "{gig.title}"?</p>
        </div>

        <div className="p-8 space-y-6">
          <div className="flex justify-center gap-2">
            {[1, 2, 3, 4, 5].map((s) => (
              <button 
                key={s}
                onClick={() => setRating(s)}
                className="transition-transform active:scale-90"
              >
                <Star 
                  size={36} 
                  className={cn(
                    "transition-colors",
                    s <= rating ? "text-amber-400 fill-amber-400" : "text-gray-200"
                  )} 
                />
              </button>
            ))}
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Your Feedback</label>
            <textarea 
              placeholder="Tell us more about the collaboration..."
              className="w-full h-32 p-4 rounded-2xl border border-gray-200 focus:border-[#1E2A78] outline-none text-sm resize-none"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />
          </div>

          <button 
            onClick={handleSubmit}
            disabled={rating === 0 || submitting}
            className="w-full h-14 bg-[#1E2A78] text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-[#16207a] transition-all disabled:opacity-50"
          >
            {submitting ? 'Submitting...' : (
              <>
                <Send size={18} />
                Submit Review
              </>
            )}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
