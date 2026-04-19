import { useState, useEffect } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';
import { collection, query, orderBy, onSnapshot, doc, setDoc, limit, where, updateDoc } from 'firebase/firestore';
import { auth, db, signInWithGoogle, logout } from './lib/firebase';
import { cn } from './lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Home, Search, Zap, Brain, Hammer, Globe, Mail, Bell, Wallet, User, ShieldCheck, Settings, 
  LayoutDashboard, Plus, HelpCircle, Menu, X, Bot
} from 'lucide-react';
import type { Gig, Auction, UserProfile } from './types';

// Components
import HomePage from './components/HomePage';
import ExplorePage from './components/ExplorePage';
import GigsPage from './components/GigsPage';
import AIMatchPage from './components/AIMatchPage';
import MnadaPage from './components/MnadaPage';
import OpportunitiesPage from './components/OpportunitiesPage';
import MessagesPage from './components/MessagesPage';
import NotificationsPage from './components/NotificationsPage';
import WalletPage from './components/WalletPage';
import ProfilePage from './components/ProfilePage';
import MediaStudioPage from './components/MediaStudioPage';
import CompliancePage from './components/CompliancePage';
import SettingsPage from './components/SettingsPage';
import AdminPage from './components/AdminPage';
import HelpCenterPage from './components/HelpCenterPage';
import Modal from './components/Modal';
import ChatWindow from './components/ChatWindow';
import CopilotSidebar from './components/CopilotSidebar';

export default function App() {
  const [user, loading] = useAuthState(auth);
  const [activePage, setActivePage] = useState('home');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isCopilotOpen, setIsCopilotOpen] = useState(false);
  const [modalType, setModalType] = useState<'post' | 'apply' | 'confirm' | 'bid' | 'details' | 'dispute' | 'verification' | null>(null);
  const [selectedGig, setSelectedGig] = useState<Gig | null>(null);
  const [selectedAuction, setSelectedAuction] = useState<Auction | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);

  // Real-time data
  const [gigs, setGigs] = useState<Gig[]>([]);
  const [auctions, setAuctions] = useState<Auction[]>([]);

  useEffect(() => {
    if (!user) return;

    // Fetch/Create User Profile
    const userRef = doc(db, 'users', user.uid);
    const unsubUser = onSnapshot(userRef, (docSnap) => {
      if (docSnap.exists()) {
        setUserProfile(docSnap.data() as UserProfile);
      } else {
        const newProfile: UserProfile = {
          uid: user.uid,
          email: user.email || '',
          displayName: user.displayName || 'Anonymous',
          photoURL: user.photoURL || '',
          role: 'worker',
          skills: ['Cleaning', 'Delivery'],
          rating: 4.8,
          reviewsCount: 0,
          completionRate: 98,
          verificationLevel: 3,
          trustScore: 85,
          walletBalance: 0,
          escrowBalance: 0,
          availabilityStatus: 'available',
          location: { lat: -6.7924, lng: 39.2083, address: 'Dar es Salaam' },
          createdAt: new Date().toISOString()
        };
        setDoc(userRef, newProfile);
      }
    });

    // Fetch Gigs
    const gigsQuery = query(collection(db, 'gigs'), orderBy('createdAt', 'desc'), limit(20));
    const unsubGigs = onSnapshot(gigsQuery, (snap) => {
      setGigs(snap.docs.map(d => ({ id: d.id, ...d.data() } as Gig)));
    });

    // Fetch Auctions
    const auctionsQuery = query(collection(db, 'auctions'), where('status', '==', 'active'));
    const unsubAuctions = onSnapshot(auctionsQuery, (snap) => {
      setAuctions(snap.docs.map(d => ({ id: d.id, ...d.data() } as Auction)));
    });

    return () => {
      unsubUser();
      unsubGigs();
      unsubAuctions();
    };
  }, [user]);

  if (loading) return (
    <div className="h-screen w-full flex items-center justify-center bg-[#f8f9fc]">
      <div className="animate-pulse flex flex-col items-center gap-4">
        <div className="w-12 h-12 bg-[#1E2A78] rounded-xl flex items-center justify-center text-white text-2xl font-bold">L</div>
        <div className="text-[#1E2A78] font-medium">Linka is loading...</div>
      </div>
    </div>
  );

  if (!user) return (
    <div className="h-screen w-full flex items-center justify-center bg-[#f8f9fc] p-6">
      <div className="max-w-md w-full bg-white rounded-3xl border border-gray-200 shadow-xl overflow-hidden">
        <div className="bg-[#1E2A78] p-10 text-center text-white">
          <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center text-white text-3xl font-bold mx-auto mb-4">L</div>
          <h1 className="text-2xl font-bold mb-2">Welcome to Linka</h1>
          <p className="text-blue-100 text-sm">The real-time gig marketplace for Africa.</p>
        </div>
        <div className="p-8 flex flex-col gap-4">
          <button 
            onClick={signInWithGoogle}
            className="w-full h-12 bg-white border border-gray-300 rounded-xl flex items-center justify-center gap-3 font-medium hover:bg-gray-50 transition-colors"
          >
            <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" className="w-5 h-5" alt="Google" />
            Continue with Google
          </button>
          <p className="text-center text-xs text-gray-500 px-4">
            By continuing, you agree to Linka's Terms of Service and Privacy Policy.
          </p>
        </div>
      </div>
    </div>
  );

  const navItems = [
    { id: 'home', label: 'Home', icon: Home, section: 'Marketplace' },
    { id: 'explore', label: 'Explore', icon: Search, badge: '8' },
    { id: 'gigs', label: 'Gigs', icon: Zap },
    { id: 'ai', label: 'AI Match', icon: Brain, badge: '92%' },
    { id: 'mnada', label: 'Mnada', icon: Hammer, badge: '2', badgeColor: 'amber' },
    { id: 'media', label: 'Media Studio', icon: Brain, badge: 'GEN' },
    { id: 'opportunities', label: 'Opportunities', icon: Globe },
    { id: 'messages', label: 'Messages', icon: Mail, badge: '3', section: 'Account' },
    { id: 'notifications', label: 'Alerts', icon: Bell, badge: '4' },
    { id: 'wallet', label: 'Wallet', icon: Wallet },
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'compliance', label: 'Verification', icon: ShieldCheck },
    { id: 'help', label: 'Help Center', icon: HelpCircle },
    { id: 'settings', label: 'Settings', icon: Settings },
    { id: 'admin', label: 'Dashboard', icon: LayoutDashboard, section: 'Admin', roles: ['admin'] },
  ];

  const filteredNavItems = navItems.filter(item => !item.roles || (userProfile && item.roles.includes(userProfile.role)));

  const renderPage = () => {
    switch (activePage) {
      case 'home': return (
        <HomePage 
          onNavigate={setActivePage} 
          gigs={gigs} 
          userProfile={userProfile}
          onApply={(gig) => {
            setSelectedGig(gig);
            setModalType('apply');
            setIsModalOpen(true);
          }}
          onViewDetails={(gig) => {
            setSelectedGig(gig);
            setModalType('details');
            setIsModalOpen(true);
          }}
        />
      );
      case 'explore': return (
        <ExplorePage 
          gigs={gigs} 
          userProfile={userProfile}
          onApply={(gig) => {
            setSelectedGig(gig);
            setModalType('apply');
            setIsModalOpen(true);
          }} 
          onViewDetails={(gig) => {
            setSelectedGig(gig);
            setModalType('details');
            setIsModalOpen(true);
          }}
        />
      );
      case 'gigs': return (
        <GigsPage 
          gigs={gigs} 
          userProfile={userProfile} 
          onPostGig={() => {
            setModalType('post');
            setIsModalOpen(true);
          }}
          onDispute={(gig) => {
            setSelectedGig(gig);
            setModalType('dispute');
            setIsModalOpen(true);
          }}
        />
      );
      case 'ai': return <AIMatchPage userProfile={userProfile} gigs={gigs} />;
      case 'media': return <MediaStudioPage />;
      case 'mnada': return <MnadaPage auctions={auctions} />;
      case 'opportunities': return <OpportunitiesPage />;
      case 'messages': return <MessagesPage onSelectChat={setActiveChatId} />;
      case 'notifications': return <NotificationsPage />;
      case 'wallet': return <WalletPage userProfile={userProfile} />;
      case 'profile': return (
        <ProfilePage 
          userProfile={userProfile} 
          onNavigate={setActivePage} 
          onVerify={() => {
            setModalType('verification');
            setIsModalOpen(true);
          }}
        />
      );
      case 'compliance': return <CompliancePage />;
      case 'help': return <HelpCenterPage />;
      case 'settings': return <SettingsPage onLogout={logout} />;
      case 'admin': return <AdminPage />;
      default: return (
        <HomePage 
          onNavigate={setActivePage} 
          gigs={gigs} 
          userProfile={userProfile}
          onApply={(gig) => {
            setSelectedGig(gig);
            setModalType('apply');
            setIsModalOpen(true);
          }}
          onViewDetails={(gig) => {
            setSelectedGig(gig);
            setModalType('details');
            setIsModalOpen(true);
          }}
        />
      );
    }
  };

  return (
    <div className="flex h-screen w-full bg-[#f3f4f6] overflow-hidden relative font-sans">
      <AnimatePresence mode="popLayout">
        {isSidebarOpen && (
          <motion.aside 
            initial={{ x: -280, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -280, opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 120 }}
            className="hidden md:flex bg-white border-r border-gray-200 w-72 flex-col flex-shrink-0 overflow-hidden whitespace-nowrap shadow-sm z-30"
          >
            <div className="p-8 border-b border-gray-50 flex items-center gap-4 bg-white">
              <div className="w-12 h-12 bg-brand rounded-2xl flex items-center justify-center text-white text-2xl font-bold flex-shrink-0 shadow-lg shadow-brand/20">L</div>
              <div>
                <div className="text-xl font-bold text-gray-900 leading-tight">Linka</div>
                <div className="text-[10px] text-gray-400 font-bold tracking-[0.2em] uppercase">Daily Gig Authority</div>
              </div>
            </div>
            
            <nav className="flex-1 overflow-y-auto p-4 custom-scrollbar gap-1 flex flex-col pt-6">
              {filteredNavItems.map((item) => (
                <div key={item.id}>
                  {item.section && (
                    <div className="text-[10px] text-gray-400 font-bold tracking-[0.15em] uppercase px-4 mt-8 mb-3">
                      {item.section}
                    </div>
                  )}
                  <button
                    onClick={() => setActivePage(item.id)}
                    className={cn(
                      "w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl text-sm transition-all duration-200 group relative",
                      activePage === item.id 
                        ? "bg-brand-light text-brand font-bold shadow-sm" 
                        : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
                    )}
                  >
                    <item.icon size={20} className={cn(
                      "transition-colors",
                      activePage === item.id ? "text-brand" : "text-gray-400 group-hover:text-gray-600"
                    )} />
                    <span className="flex-1 text-left">{item.label}</span>
                    {item.badge && (
                      <span className={cn(
                        "text-[10px] px-2 py-0.5 rounded-lg font-bold shadow-sm",
                        item.badgeColor === 'amber' ? "bg-amber text-white" : "bg-brand text-white"
                      )}>
                        {item.badge}
                      </span>
                    )}
                    {activePage === item.id && (
                      <motion.div 
                        layoutId="active-pill"
                        className="absolute left-0 w-1.5 h-6 bg-brand rounded-r-full" 
                      />
                    )}
                  </button>
                </div>
              ))}
            </nav>

            <div className="p-6 border-t border-gray-50 bg-gray-50/30">
              <div className="flex items-center gap-4 p-2 rounded-2xl bg-white border border-gray-100 shadow-sm">
                <div className="w-10 h-10 rounded-xl bg-brand text-white flex items-center justify-center font-bold text-sm border-2 border-white shadow-md">
                  {userProfile?.displayName?.substring(0, 2).toUpperCase() || 'AM'}
                </div>
                <div className="min-width-0 flex-1">
                  <div className="text-xs font-bold text-gray-900 truncate">{userProfile?.displayName || 'Amina Mwangi'}</div>
                  <div className="text-[10px] text-gray-500 font-medium">Verified Tanzania</div>
                </div>
                <button 
                  onClick={() => setActivePage('settings')}
                  className="p-2 hover:bg-gray-100 rounded-lg text-gray-400"
                >
                  <Settings size={14} />
                </button>
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      <main className="flex-1 flex flex-col min-w-0 bg-white md:bg-[#fcfdfe] relative h-full">
        {/* Mobile Header */}
        <header className="md:hidden h-16 bg-white border-b border-gray-100 flex items-center px-4 gap-3 flex-shrink-0 z-20 sticky top-0">
          <div className="w-8 h-8 bg-brand rounded-lg flex items-center justify-center text-white text-lg font-bold">L</div>
          <h2 className="text-sm font-bold text-gray-900 flex-1">
            {navItems.find(n => n.id === activePage)?.label || 'Home'}
          </h2>
          <div className="flex items-center gap-2">
            <button 
              onClick={() => setActivePage('notifications')}
              className="p-2 text-gray-400 hover:text-brand relative"
            >
              <Bell size={20} />
              <span className="absolute top-1 right-1 w-2 h-2 bg-brand rounded-full border-2 border-white" />
            </button>
            <button 
              onClick={() => setActivePage('profile')}
              className="w-8 h-8 rounded-lg bg-brand-light flex items-center justify-center text-brand font-bold text-xs"
            >
              {userProfile?.displayName?.substring(0, 2).toUpperCase() || 'AM'}
            </button>
          </div>
        </header>

        {/* Desktop Header */}
        <header className="hidden md:flex h-20 bg-white/80 backdrop-blur-md border-b border-gray-100 items-center px-8 gap-6 flex-shrink-0 z-20 sticky top-0">
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-2.5 hover:bg-gray-100 rounded-xl text-gray-500 transition-colors shadow-sm bg-white border border-gray-100"
          >
            {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>

          <div className="flex flex-col">
            <h2 className="text-xl font-bold text-gray-900 leading-none mb-1">
              {navItems.find(n => n.id === activePage)?.label || 'Home'}
            </h2>
            <p className="text-[10px] text-gray-400 font-medium uppercase tracking-widest">Linka Protocol · v2.4.0</p>
          </div>

          <div className="flex-1" />

          <button 
            onClick={() => setIsCopilotOpen(true)}
            className="flex items-center gap-3 px-6 py-2 bg-brand/10 text-brand rounded-full text-[10px] font-black border border-brand/20 hover:bg-brand hover:text-white transition-all uppercase tracking-widest shadow-sm"
          >
            <Bot size={16} />
            AI Copilot
          </button>

          {userProfile?.role === 'worker' && (
            <div className="flex items-center gap-4 bg-gray-50/50 px-4 py-2 rounded-2xl border border-gray-100">
              <div className="flex items-center gap-2">
                <span className={cn(
                  "text-[10px] font-bold uppercase tracking-[0.1em]",
                  userProfile.availabilityStatus === 'available' ? "text-teal" : 
                  userProfile.availabilityStatus === 'busy' ? "text-amber" : "text-gray-400"
                )}>
                  {userProfile.availabilityStatus || 'offline'}
                </span>
                <div className="flex gap-1.5 p-1 bg-gray-100 rounded-xl border border-gray-200">
                  <button 
                    onClick={() => {
                      if (userProfile && user.uid) {
                        updateDoc(doc(db, 'users', user.uid), { availabilityStatus: 'available' });
                      }
                    }}
                    className={cn(
                      "w-4 h-4 rounded-full transition-all",
                      userProfile.availabilityStatus === 'available' ? "bg-teal shadow-[0_0_8px_rgba(0,194,168,0.5)] scale-110" : "bg-gray-300 hover:bg-teal/30"
                    )}
                    title="Available"
                  />
                  <button 
                    onClick={() => {
                      if (userProfile && user.uid) {
                        updateDoc(doc(db, 'users', user.uid), { availabilityStatus: 'busy' });
                      }
                    }}
                    className={cn(
                      "w-4 h-4 rounded-full transition-all",
                      userProfile.availabilityStatus === 'busy' ? "bg-amber shadow-[0_0_8px_rgba(251,191,36,0.5)] scale-110" : "bg-gray-300 hover:bg-amber/30"
                    )}
                    title="Busy"
                  />
                  <button 
                    onClick={() => {
                      if (userProfile && user.uid) {
                        updateDoc(doc(db, 'users', user.uid), { availabilityStatus: 'offline' });
                      }
                    }}
                    className={cn(
                      "w-4 h-4 rounded-full transition-all",
                      userProfile.availabilityStatus === 'offline' ? "bg-gray-500 shadow-[0_0_8px_rgba(0,0,0,0.2)] scale-110" : "bg-gray-300 hover:bg-gray-400/30"
                    )}
                    title="Offline"
                  />
                </div>
              </div>
            </div>
          )}
          
          <div className="flex items-center gap-2 text-[10px] font-bold text-teal-dark bg-teal/10 px-4 py-2 rounded-xl border border-teal/20">
            <div className="w-1.5 h-1.5 bg-teal rounded-full animate-pulse shadow-[0_0_8px_rgba(0,194,168,0.5)]" />
            LIVE
          </div>

          <div className="relative group max-w-xs w-full">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-brand transition-colors" size={16} />
            <input 
              className="h-11 w-full bg-gray-100/50 border border-transparent rounded-2xl pl-12 pr-4 text-sm focus:bg-white focus:border-brand focus:ring-4 focus:ring-brand/5 transition-all outline-none"
              placeholder="Search gigs, experts..."
            />
          </div>

          <button 
            onClick={() => { setModalType('post'); setIsModalOpen(true); }}
            className="h-11 px-6 bg-brand text-white rounded-2xl text-sm font-bold flex items-center gap-3 hover:bg-brand[2] hover:-translate-y-0.5 transition-all shadow-lg shadow-brand/20 active:translate-y-0"
          >
            <Plus size={18} />
            Post Gig
          </button>
        </header>

        <div className="flex-1 overflow-y-auto p-4 md:p-10 custom-scrollbar pb-24 md:pb-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={activePage}
              initial={{ opacity: 0, scale: 0.98, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98, y: -10 }}
              transition={{ duration: 0.3, type: 'spring', damping: 25, stiffness: 200 }}
              className="h-full max-w-7xl mx-auto w-full"
            >
              {renderPage()}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Mobile Bottom Navigation */}
        <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-xl border-t border-gray-100 px-2 py-3 flex justify-around items-center z-40 pb-safe shadow-[0_-8px_30px_rgb(0,0,0,0.04)]">
          {[
            { id: 'home', icon: Home, label: 'Home' },
            { id: 'explore', icon: Search, label: 'Explore' },
            { id: 'gigs', icon: Zap, label: 'Gigs' },
            { id: 'messages', icon: Mail, label: 'Chats' },
            { id: 'wallet', icon: Wallet, label: 'Wallet' },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActivePage(item.id)}
              className={cn(
                "flex flex-col items-center gap-1.5 px-3 py-1 rounded-2xl transition-all relative overflow-hidden",
                activePage === item.id ? "text-brand" : "text-gray-400"
              )}
            >
              <item.icon size={20} className={cn(activePage === item.id && "scale-110")} />
              <span className="text-[10px] font-bold uppercase tracking-wider">{item.label}</span>
              {activePage === item.id && (
                <motion.div 
                  layoutId="active-nav"
                  className="absolute -bottom-1 w-6 h-1 bg-brand rounded-t-full" 
                />
              )}
            </button>
          ))}
        </nav>
      </main>

      {activeChatId && (
        <ChatWindow 
          chatId={activeChatId} 
          onClose={() => setActiveChatId(null)} 
          userProfile={userProfile}
        />
      )}

      {isModalOpen && (
        <Modal 
          type={modalType} 
          onClose={() => setIsModalOpen(false)} 
          gig={selectedGig}
          auction={selectedAuction}
          userProfile={userProfile}
          onApply={(gig) => {
            setSelectedGig(gig);
            setModalType('apply');
          }}
          onDispute={(gig) => {
            setSelectedGig(gig);
            setModalType('dispute');
          }}
        />
      )}

      <CopilotSidebar isOpen={isCopilotOpen} onClose={() => setIsCopilotOpen(false)} />
    </div>
  );
}
