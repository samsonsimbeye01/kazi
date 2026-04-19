import { motion } from 'motion/react';
import { Globe, MapPin, ShieldCheck, ArrowRight } from 'lucide-react';
import { useState } from 'react';
import { cn } from '../lib/utils';

export default function OpportunitiesPage() {
  const [activeTab, setActiveTab] = useState('job');

  const tabs = [
    { id: 'job', label: 'Jobs' },
    { id: 'tender', label: 'Tenders' },
    { id: 'grant', label: 'Grants' },
    { id: 'contract', label: 'Contracts' },
  ];

  return (
    <div className="space-y-6">
      <div className="bg-[#1E2A78] text-white rounded-[32px] p-8 relative overflow-hidden shadow-xl">
        <div className="relative z-10">
          <div className="text-[10px] opacity-60 font-bold tracking-widest uppercase mb-2">Opportunities Engine</div>
          <h2 className="text-2xl font-bold mb-2">Jobs, Tenders, Grants & Contracts</h2>
          <p className="text-sm opacity-80 max-w-md">Aggregated high-value opportunities across Africa, verified and matched to your profile.</p>
        </div>
        <Globe className="absolute -right-8 -top-8 w-48 h-48 opacity-10" />
      </div>

      <div className="flex gap-2 flex-wrap">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              "px-5 py-2.5 rounded-full text-xs font-bold border transition-all",
              activeTab === tab.id ? "bg-[#1E2A78] text-white border-transparent shadow-md" : "bg-white text-gray-600 border-gray-200 hover:border-gray-400"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {activeTab === 'job' && (
          <OpportunityCard 
            category="Software Engineering"
            title="Senior React Native Developer"
            company="TechCorp Africa"
            location="Remote (TZ)"
            description="5+ yrs React Native, TypeScript. Lead mobile infrastructure team."
            value="4,500,000 TZS"
            valueLabel="Monthly budget"
            deadline="Mar 30"
          />
        )}
        {activeTab === 'tender' && (
          <OpportunityCard 
            category="Logistics"
            title="Dar es Salaam Port Logistics Tender"
            company="Port Authority"
            location="Dar es Salaam"
            description="Supply and maintenance of container tracking hardware. Valid business license required."
            value="150,000,000 TZS"
            valueLabel="Contract value"
            deadline="Apr 15"
          />
        )}
        {activeTab === 'grant' && (
          <OpportunityCard 
            category="Grant"
            title="Green Tech Innovation Grant"
            company="EcoFoundation"
            location="Pan-African"
            description="Funding for renewable energy startups in sub-Saharan Africa. Impact report required."
            value="25,000,000 TZS"
            valueLabel="Grant value"
            deadline="May 1"
            color="green"
          />
        )}
      </div>
    </div>
  );
}

function OpportunityCard({ category, title, company, location, description, value, valueLabel, deadline, color = 'brand' }: any) {
  return (
    <motion.div 
      whileHover={{ y: -2 }}
      className="bg-white border border-gray-100 rounded-[24px] p-6 shadow-sm hover:shadow-md transition-all cursor-pointer"
    >
      <div className="flex justify-between items-start mb-4">
        <div className="flex items-center gap-2">
          <span className={cn(
            "text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider",
            color === 'green' ? "bg-green-50 text-green-600" : "bg-gray-100 text-gray-600"
          )}>{category}</span>
          <span className="bg-teal-50 text-teal-600 text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider flex items-center gap-1">
            <ShieldCheck size={10} /> Verified
          </span>
        </div>
        <span className="text-[10px] text-gray-400 font-medium">Deadline: {deadline}</span>
      </div>
      
      <h4 className="text-base font-bold text-gray-900 mb-1">{title}</h4>
      <div className="text-xs text-gray-500 font-medium mb-3 flex items-center gap-2">
        <span className="text-gray-900">🏢 {company}</span>
        <span>·</span>
        <span className="flex items-center gap-1"><MapPin size={12} /> {location}</span>
      </div>
      
      <p className="text-xs text-gray-500 leading-relaxed mb-6">{description}</p>
      
      <div className="flex items-end justify-between">
        <div>
          <div className="text-[9px] text-gray-400 font-bold tracking-wider uppercase mb-1">{valueLabel}</div>
          <div className="text-lg font-bold text-[#1E2A78]">{value}</div>
        </div>
        <div className="flex gap-2">
          <button className="px-4 py-2 rounded-xl text-[11px] font-bold border border-gray-200 hover:bg-gray-50 transition-colors">Details</button>
          <button className="bg-[#1E2A78] text-white px-5 py-2 rounded-xl text-[11px] font-bold hover:bg-[#16207a] transition-all flex items-center gap-2">
            Apply <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
