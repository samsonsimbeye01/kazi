import { motion } from 'motion/react';
import { LogOut, Shield, Bell, Smartphone, Mail, ChevronRight, Globe, Lock, CheckCircle2 } from 'lucide-react';
import { cn } from '../lib/utils';

interface SettingsPageProps {
  onLogout: () => void;
}

export default function SettingsPage({ onLogout }: SettingsPageProps) {
  return (
    <div className="space-y-8 pb-10">
      <div>
        <div className="text-[10px] text-gray-400 font-bold tracking-widest uppercase mb-4">Appearance</div>
        <div className="bg-white border border-gray-100 rounded-[24px] overflow-hidden shadow-sm">
          <div className="flex items-center justify-between p-5 border-b border-gray-100">
            <div>
              <div className="text-sm font-bold text-gray-900">Dark Mode</div>
              <div className="text-[10px] text-gray-400 mt-0.5">Toggle viewing experience</div>
            </div>
            <div className="w-10 h-5 bg-gray-200 rounded-full relative cursor-pointer">
              <div className="absolute left-0.5 top-0.5 w-4 h-4 bg-white rounded-full shadow-sm" />
            </div>
          </div>
          <div className="flex items-center justify-between p-5">
            <div className="flex items-center gap-3">
              <Globe size={18} className="text-gray-400" />
              <div className="text-sm font-bold text-gray-900">Language</div>
            </div>
            <select className="bg-gray-50 border border-gray-200 rounded-xl px-3 py-1.5 text-xs font-bold outline-none focus:border-[#1E2A78]">
              <option>English</option>
              <option>Kiswahili</option>
              <option>Français</option>
            </select>
          </div>
        </div>
      </div>

      <div>
        <div className="text-[10px] text-gray-400 font-bold tracking-widest uppercase mb-4">Subscription tier</div>
        <div className="bg-white border-2 border-[#1E2A78] rounded-[32px] p-6 shadow-lg relative overflow-hidden">
          <div className="flex justify-between items-start mb-6">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h3 className="text-lg font-bold text-gray-900">Pro Infrastructure</h3>
                <span className="bg-[#eef0fc] text-[#1E2A78] text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">Active</span>
              </div>
              <p className="text-xs text-gray-500">Commission: 10% · 15 active gigs · Auctions enabled</p>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-[#1E2A78]">15,000</div>
              <div className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">TZS/mo</div>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-y-3 gap-x-6 mb-8">
            {['✓ Priority AI Matching (×2)', '✓ 5 gig boosts/mo', '✓ Advanced analytics', '✓ High-priority support'].map((feat, i) => (
              <div key={i} className="text-[11px] text-gray-600 font-medium flex items-center gap-2">
                <CheckCircle2 size={14} className="text-teal-500" /> {feat}
              </div>
            ))}
          </div>
          
          <button className="w-full h-11 bg-gray-900 text-white rounded-xl text-sm font-bold hover:bg-black transition-all">
            Manage Subscription
          </button>
        </div>
      </div>

      <div>
        <div className="text-[10px] text-gray-400 font-bold tracking-widest uppercase mb-4">Notifications</div>
        <div className="bg-white border border-gray-100 rounded-[24px] overflow-hidden shadow-sm">
          <SettingsToggle icon={Bell} label="Push Notifications" active />
          <SettingsToggle icon={Mail} label="Email Updates" />
          <SettingsToggle icon={Smartphone} label="SMS Alerts (M-Pesa integration)" active isLast />
        </div>
      </div>

      <div className="space-y-3">
        <button className="w-full h-12 bg-white border border-gray-100 rounded-2xl flex items-center gap-4 px-6 hover:bg-gray-50 transition-all group shadow-sm">
          <Lock size={18} className="text-gray-400 group-hover:text-[#1E2A78]" />
          <span className="text-sm font-bold text-gray-900 flex-1 text-left">Security Center</span>
          <ChevronRight size={18} className="text-gray-300" />
        </button>
        <button className="w-full h-12 bg-white border border-gray-100 rounded-2xl flex items-center gap-4 px-6 hover:bg-gray-50 transition-all group shadow-sm">
          <Smartphone size={18} className="text-gray-400 group-hover:text-[#1E2A78]" />
          <span className="text-sm font-bold text-gray-900 flex-1 text-left">Payment Methods</span>
          <ChevronRight size={18} className="text-gray-300" />
        </button>
        <button 
          onClick={onLogout}
          className="w-full h-12 bg-white border border-red-100 rounded-2xl flex items-center gap-4 px-6 hover:bg-red-50 transition-all group shadow-sm"
        >
          <LogOut size={18} className="text-red-400" />
          <span className="text-sm font-bold text-red-600 flex-1 text-left">Sign Out</span>
        </button>
      </div>

      <div className="text-center pt-6">
        <div className="text-[10px] text-gray-400 font-bold tracking-widest uppercase">Linka v8.0.0 · Tanzania · TZS</div>
      </div>
    </div>
  );
}

function SettingsToggle({ icon: Icon, label, active, isLast }: any) {
  return (
    <div className={cn(
      "flex items-center justify-between p-5",
      !isLast && "border-b border-gray-100"
    )}>
      <div className="flex items-center gap-3">
        <Icon size={18} className="text-gray-400" />
        <span className="text-sm font-bold text-gray-900">{label}</span>
      </div>
      <div className={cn(
        "w-10 h-5 rounded-full relative cursor-pointer transition-colors",
        active ? "bg-[#1E2A78]" : "bg-gray-200"
      )}>
        <div className={cn(
          "absolute top-0.5 w-4 h-4 bg-white rounded-full shadow-sm transition-all",
          active ? "left-[22px]" : "left-0.5"
        )} />
      </div>
    </div>
  );
}
