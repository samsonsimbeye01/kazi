import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, Loader2, MessageSquare, History, 
  TrendingUp, Shield, AlertTriangle, Gavel, ArrowDownLeft, ArrowUpRight 
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot, orderBy } from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import { cn } from '../lib/utils';
import type { Chat } from '../types';

interface MessagesPageProps {
  onSelectChat: (chatId: string) => void;
}

export default function MessagesPage({ onSelectChat }: MessagesPageProps) {
  const [chats, setChats] = useState<Chat[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (!auth.currentUser) return;

    const q = query(
      collection(db, 'chats'),
      where('participants', 'array-contains', auth.currentUser.uid),
      orderBy('lastMessageTimestamp', 'desc')
    );

    const unsub = onSnapshot(q, (snap) => {
      setChats(snap.docs.map(d => ({ id: d.id, ...d.data() } as Chat)));
      setLoading(false);
    }, (err) => {
      console.error('Error fetching chats:', err);
      setLoading(false);
    });

    return () => unsub();
  }, []);

  const filteredChats = chats.filter(c => 
    c.participantsNames?.some(name => name.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="space-y-8 pb-20 md:pb-10">
      <div className="flex items-center justify-between">
        <div className="text-[10px] text-gray-400 font-black tracking-[0.2em] uppercase">Communications Hub</div>
        <div className="flex items-center gap-2">
          <div className="h-2 w-2 rounded-full bg-teal animate-pulse" />
          <span className="text-[10px] font-black text-teal uppercase tracking-widest">System Secure</span>
        </div>
      </div>

      <div className="relative group">
        <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-brand transition-colors" size={18} />
        <input 
          className="h-14 w-full bg-white border border-gray-100 rounded-3xl pl-14 pr-4 text-sm font-medium focus:border-brand/30 outline-none transition-all shadow-sm focus:shadow-xl focus:shadow-brand/5"
          placeholder="Filter secure threads..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="space-y-4">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 text-gray-400 gap-4">
            <Loader2 className="animate-spin text-brand" size={32} />
            <span className="text-[10px] font-black uppercase tracking-[0.2em]">Syncing Encrypted Threads...</span>
          </div>
        ) : filteredChats.length > 0 ? (
          filteredChats.map((chat) => {
            const otherParticipantName = chat.participantsNames?.find(name => name !== auth.currentUser?.displayName) || 'Specialist';
            const initials = otherParticipantName.split(' ').map(n => n[0]).join('').toUpperCase();
            const lastMsgTime = chat.lastMessageTimestamp 
              ? new Date(chat.lastMessageTimestamp.seconds * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) 
              : '';

            return (
              <MessageRow 
                key={chat.id}
                name={otherParticipantName} 
                initials={initials} 
                time={lastMsgTime} 
                text={chat.lastMessage || 'Channel established — securely send a message'} 
                unread={chat.unreadCount?.[auth.currentUser?.uid || ''] || 0} 
                online={true} 
                onClick={() => onSelectChat(chat.id)}
              />
            );
          })
        ) : (
          <div className="text-center py-24 bg-gray-50/50 rounded-[40px] border border-dashed border-gray-200">
            <div className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center text-gray-200 mx-auto mb-6 shadow-sm">
              <MessageSquare size={40} />
            </div>
            <p className="text-sm font-black text-gray-400 uppercase tracking-widest">
              {search ? 'Search yield null' : 'Silence is golden. Start a conversation.'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function MessageRow({ name, initials, time, text, unread, online, onClick }: any) {
  return (
    <motion.div 
      whileHover={{ y: -2, scale: 1.01 }}
      onClick={onClick}
      className="bg-white border md:border-gray-100 border-gray-200 rounded-[32px] p-5 flex items-center gap-5 cursor-pointer hover:shadow-xl hover:shadow-brand/5 hover:border-brand/10 transition-all group"
    >
      <div className="relative shrink-0">
        <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-white font-black text-sm shadow-lg bg-brand ring-4 ring-brand-light">
          {initials}
        </div>
        {online && (
          <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-teal border-4 border-white rounded-full" />
        )}
      </div>
      
      <div className="flex-1 min-w-0">
        <div className="flex justify-between items-center mb-1.5">
          <span className="text-sm font-black text-gray-900 group-hover:text-brand transition-colors font-display">{name}</span>
          <span className="text-[10px] text-gray-400 font-black uppercase tracking-widest">{time}</span>
        </div>
        <div className="flex justify-between items-center gap-4">
          <p className="text-xs text-gray-500 truncate flex-1 font-medium">{text}</p>
          {unread > 0 && (
            <span className="bg-brand text-white text-[9px] font-black px-2.5 py-1 rounded-full shadow-lg shadow-brand/20 animate-bounce">
              {unread}
            </span>
          )}
        </div>
      </div>
    </motion.div>
  );
}
