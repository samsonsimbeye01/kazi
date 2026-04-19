import { motion } from 'motion/react';
import { Bell, MapPin, DollarSign, Hammer, CheckCircle2, Loader2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import { collection, query, onSnapshot, orderBy, doc, updateDoc, writeBatch, where } from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import { cn } from '../lib/utils';

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!auth.currentUser) return;
    const q = query(
      collection(db, 'notifications'),
      where('userUid', '==', auth.currentUser.uid),
      orderBy('timestamp', 'desc')
    );
    const unsub = onSnapshot(q, (snap) => {
      setNotifications(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      setLoading(false);
    }, (err) => {
      console.error('Error fetching notifications:', err);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const markAllRead = async () => {
    if (!auth.currentUser) return;
    const batch = writeBatch(db);
    notifications.filter(n => !n.read).forEach(n => {
      const ref = doc(db, 'notifications', n.id);
      batch.update(ref, { read: true });
    });
    await batch.commit();
  };

  const markRead = async (id: string) => {
    if (!auth.currentUser) return;
    const ref = doc(db, 'notifications', id);
    await updateDoc(ref, { read: true });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-sm font-bold text-gray-900">Notifications</h3>
        <button 
          onClick={markAllRead}
          className="text-[11px] font-bold text-[#1E2A78] hover:underline"
        >
          Mark all read
        </button>
      </div>

      <div className="space-y-3">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 text-gray-400 gap-3">
            <Loader2 className="animate-spin" size={24} />
            <span className="text-xs">Loading notifications...</span>
          </div>
        ) : notifications.length > 0 ? (
          notifications.map((notif) => (
            <NotificationRow 
              key={notif.id}
              type={notif.type} 
              title={notif.title} 
              desc={notif.desc} 
              time={notif.timestamp ? new Date(notif.timestamp.seconds * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''} 
              unread={!notif.read}
              onClick={() => markRead(notif.id)}
            />
          ))
        ) : (
          <div className="text-center py-20 text-gray-400 text-xs">
            No notifications yet.
          </div>
        )}
      </div>
    </div>
  );
}

function NotificationRow({ type, title, desc, time, unread, onClick }: any) {
  const getIconData = () => {
    switch (type) {
      case 'gig': return { icon: <MapPin size={16} />, color: "bg-[#eef0fc] text-[#1E2A78]" };
      case 'payment': return { icon: <DollarSign size={16} />, color: "bg-teal-50 text-teal-600" };
      case 'auction': return { icon: <Hammer size={16} />, color: "bg-amber-50 text-amber-600" };
      case 'completion': return { icon: <CheckCircle2 size={16} />, color: "bg-teal-50 text-teal-600" };
      default: return { icon: <Bell size={16} />, color: "bg-gray-50 text-gray-400" };
    }
  };

  const { icon, color } = getIconData();

  return (
    <motion.div 
      whileHover={{ scale: 1.01 }}
      onClick={onClick}
      className={cn(
        "bg-white border rounded-[24px] p-4 flex gap-4 cursor-pointer transition-all shadow-sm",
        unread ? "border-[#1E2A78] bg-[#eef0fc]/20" : "border-gray-100"
      )}
    >
      <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-sm", color)}>
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-sm font-bold text-gray-900 mb-0.5">{title}</div>
        <div className="text-xs text-gray-500 leading-relaxed">{desc}</div>
        <div className="text-[10px] text-gray-400 font-medium mt-2 uppercase tracking-wider">{time}</div>
      </div>
      {unread && <div className="w-2 h-2 bg-[#1E2A78] rounded-full mt-2" />}
    </motion.div>
  );
}
