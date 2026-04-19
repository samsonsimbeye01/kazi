import { useState, useEffect, useRef } from 'react';
import { collection, query, orderBy, onSnapshot, addDoc, serverTimestamp, doc, updateDoc, increment } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { motion, AnimatePresence } from 'motion/react';
import { Send, X, User, Check, CheckCheck, Mail } from 'lucide-react';
import { cn } from '../lib/utils';
import type { Message, Chat, UserProfile } from '../types';

interface ChatWindowProps {
  chatId: string;
  userProfile: UserProfile | null;
  onClose: () => void;
}

export default function ChatWindow({ chatId, userProfile, onClose }: ChatWindowProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!userProfile) return;
    const q = query(
      collection(db, 'chats', chatId, 'messages'),
      orderBy('timestamp', 'asc')
    );

    const unsub = onSnapshot(q, (snap) => {
      setMessages(snap.docs.map(d => ({ id: d.id, ...d.data() } as Message)));
      setLoading(false);
      
      // Mark as read
      const chatRef = doc(db, 'chats', chatId);
      updateDoc(chatRef, {
        [`unreadCount.${userProfile.uid}`]: 0
      });
    });

    return () => unsub();
  }, [chatId, userProfile?.uid]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !userProfile) return;

    const msgData = {
      chatId,
      senderUid: userProfile.uid,
      text: newMessage,
      timestamp: serverTimestamp(),
      read: false
    };

    setNewMessage('');

    try {
      await addDoc(collection(db, 'chats', chatId, 'messages'), msgData);
      
      // Update chat last message
      const chatRef = doc(db, 'chats', chatId);
      // We don't need onSnapshot here, just update the doc. 
      // Ideally we'd know the other participant, but for now we'll just update lastMessage
      await updateDoc(chatRef, {
        lastMessage: newMessage,
        lastMessageTimestamp: serverTimestamp()
      });
    } catch (err) {
      console.error('Error sending message:', err);
    }
  };

  if (!userProfile) return null;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 20, scale: 0.95 }}
      className="fixed bottom-6 right-6 w-[400px] h-[500px] bg-white border border-gray-200 rounded-3xl shadow-2xl flex flex-col overflow-hidden z-50"
    >
      <div className="bg-[#1E2A78] p-4 flex items-center justify-between text-white">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center font-bold text-sm">
            <User size={20} />
          </div>
          <div>
            <div className="text-sm font-bold">Chat Support</div>
            <div className="text-[10px] text-blue-200 flex items-center gap-1">
              <div className="w-1.5 h-1.5 bg-green-400 rounded-full" /> Online
            </div>
          </div>
        </div>
        <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-xl transition-colors">
          <X size={20} />
        </button>
      </div>

      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50/50 custom-scrollbar"
      >
        {loading ? (
          <div className="flex items-center justify-center h-full text-gray-400 text-xs">Loading messages...</div>
        ) : messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center p-6 space-y-2">
            <div className="w-12 h-12 bg-blue-50 text-[#1E2A78] rounded-2xl flex items-center justify-center">
              <Mail size={24} />
            </div>
            <h4 className="text-sm font-bold text-gray-900">No messages yet</h4>
            <p className="text-[10px] text-gray-500">Start the conversation by sending a message below.</p>
          </div>
        ) : (
          messages.map((msg) => (
            <div 
              key={msg.id}
              className={cn(
                "flex flex-col max-w-[80%]",
                msg.senderUid === userProfile.uid ? "ml-auto items-end" : "mr-auto items-start"
              )}
            >
              <div className={cn(
                "px-4 py-2 rounded-2xl text-xs shadow-sm",
                msg.senderUid === userProfile.uid 
                  ? "bg-[#1E2A78] text-white rounded-tr-none" 
                  : "bg-white text-gray-800 border border-gray-100 rounded-tl-none"
              )}>
                {msg.text}
              </div>
              <div className="mt-1 flex items-center gap-1 text-[9px] text-gray-400">
                {msg.timestamp?.toDate ? msg.timestamp.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Just now'}
                {msg.senderUid === userProfile.uid && (
                  msg.read ? <CheckCheck size={10} className="text-blue-500" /> : <Check size={10} />
                )}
              </div>
            </div>
          ))
        )}
      </div>

      <form onSubmit={handleSendMessage} className="p-4 border-t border-gray-100 bg-white">
        <div className="relative">
          <input 
            type="text"
            placeholder="Type a message..."
            className="w-full h-12 pl-4 pr-12 rounded-xl border border-gray-200 focus:border-[#1E2A78] focus:ring-0 transition-all outline-none text-xs"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
          />
          <button 
            type="submit"
            disabled={!newMessage.trim()}
            className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-[#1E2A78] text-white rounded-lg flex items-center justify-center hover:bg-[#16207a] transition-all disabled:opacity-50 disabled:scale-95"
          >
            <Send size={14} />
          </button>
        </div>
      </form>
    </motion.div>
  );
}
