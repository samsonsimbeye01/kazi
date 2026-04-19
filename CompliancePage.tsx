import { motion } from 'motion/react';
import { Shield, CheckCircle2, AlertTriangle, FileText, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { cn } from '../lib/utils';
import { geminiService } from '../lib/gemini';

export default function CompliancePage() {
  const [content, setContent] = useState('');
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const handleValidate = async () => {
    if (!content.trim()) return;
    setLoading(true);
    try {
      const res = await geminiService.validateContent(content);
      setResult(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 pb-10">
      <div className="text-[10px] text-gray-400 font-bold tracking-widest uppercase">Policy compliance engine</div>
      
      <div className="space-y-3">
        <ComplianceItem 
          title="Tanzania Data Protection Act" 
          desc="User data stored with full TDPA compliance. Access logs active." 
          status="ok" 
        />
        <ComplianceItem 
          title="PCI-DSS Level 1 (via Stripe)" 
          desc="All payment flows secured. No card data stored on platform." 
          status="ok" 
        />
        <ComplianceItem 
          title="Content Moderation Active" 
          desc="All gig listings validated against policy rules before publish." 
          status="ok" 
        />
        <ComplianceItem 
          title="Age Verification Pending" 
          desc="Government ID not yet uploaded. Required for Level 4 trust." 
          status="warn" 
        />
      </div>

      <div className="h-px bg-gray-100 my-8" />

      <div>
        <div className="text-[10px] text-gray-400 font-bold tracking-widest uppercase mb-4">Content validator</div>
        <div className="bg-white border border-gray-100 rounded-[24px] p-6 shadow-sm">
          <textarea 
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={4} 
            className="w-full bg-gray-50 border border-gray-200 rounded-2xl p-4 text-sm focus:bg-white focus:border-[#1E2A78] outline-none transition-all resize-none mb-4" 
            placeholder="Paste gig description to validate against policy rules..." 
          />
          <button 
            onClick={handleValidate}
            disabled={loading}
            className={cn(
              "w-full h-12 rounded-2xl text-sm font-bold shadow-lg transition-all active:scale-[0.98]",
              loading ? "bg-gray-100 text-gray-400 cursor-not-allowed" : "bg-[#1E2A78] text-white hover:bg-[#16207a]"
            )}
          >
            {loading ? 'Validating...' : 'Validate Content'}
          </button>
          
          {result && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={cn(
                "mt-4 p-4 rounded-2xl flex gap-3",
                result.isValid ? "bg-teal-50 border border-teal-100 text-teal-800" : "bg-red-50 border border-red-100 text-red-800"
              )}
            >
              {result.isValid ? <CheckCircle2 className="shrink-0" size={20} /> : <AlertTriangle className="shrink-0" size={20} />}
              <div>
                <div className="text-sm font-bold">{result.isValid ? '✓ Content passed all policy checks' : '⚠ Violations found'}</div>
                {!result.isValid && <div className="text-xs mt-1">Violations: {result.violations.join(', ')}</div>}
                {result.suggestion && <div className="text-[11px] mt-2 opacity-80 italic">Tip: {result.suggestion}</div>}
              </div>
            </motion.div>
          )}
        </div>
      </div>

      <div className="h-px bg-gray-100 my-8" />

      <div>
        <div className="text-[10px] text-gray-400 font-bold tracking-widest uppercase mb-4">Legal documents (Tanzania)</div>
        <div className="space-y-2">
          {['Terms of Service', 'Privacy Policy', 'Cookie Policy', 'Compliance Statement'].map((doc, i) => (
            <div key={i} className="bg-white border border-gray-100 rounded-2xl p-4 flex items-center justify-between hover:bg-gray-50 transition-colors cursor-pointer group shadow-sm">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gray-50 text-gray-400 rounded-xl flex items-center justify-center group-hover:bg-[#eef0fc] group-hover:text-[#1E2A78] transition-colors">
                  <FileText size={18} />
                </div>
                <div>
                  <div className="text-sm font-bold text-gray-900">{doc}</div>
                  <div className="text-[10px] text-gray-400">v2026.01 · PDF · 1.2 MB</div>
                </div>
              </div>
              <ChevronRight size={18} className="text-gray-300 group-hover:text-[#1E2A78] transition-colors" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ComplianceItem({ title, desc, status }: any) {
  return (
    <div className="bg-white border border-gray-100 rounded-[24px] p-5 flex gap-4 shadow-sm">
      <div className={cn(
        "w-10 h-10 rounded-full flex items-center justify-center shrink-0",
        status === 'ok' ? "bg-teal-50 text-teal-500" : "bg-amber-50 text-amber-500"
      )}>
        {status === 'ok' ? <CheckCircle2 size={20} /> : <AlertTriangle size={20} />}
      </div>
      <div>
        <div className="text-sm font-bold text-gray-900 mb-1">{title}</div>
        <div className="text-xs text-gray-500 leading-relaxed">{desc}</div>
      </div>
    </div>
  );
}
