import { useState } from 'react';
import { motion } from 'motion/react';
import { Search, ChevronDown, ChevronUp, HelpCircle, Shield, CreditCard, AlertTriangle } from 'lucide-react';
import { cn } from '../lib/utils';

const FAQS = [
  {
    category: 'Payments',
    icon: CreditCard,
    questions: [
      { q: 'How do I get paid?', a: 'Linka uses a secure escrow system. Once a gig is completed and approved by the client, funds are released from escrow to your Linka wallet.' },
      { q: 'What are the platform fees?', a: 'Linka charges a flat 10% service fee on completed gigs to maintain the platform and provide AI matching services.' },
      { q: 'Can I withdraw to mobile money?', a: 'Yes! Linka supports withdrawals to M-Pesa, Tigo Pesa, and Airtel Money across East Africa.' }
    ]
  },
  {
    category: 'Safety & Trust',
    icon: Shield,
    questions: [
      { q: 'How is my data protected?', a: 'We comply with the Tanzania Data Protection Act. Your PII is encrypted and only shared with verified parties during active gigs.' },
      { q: 'What is the Trust Score?', a: 'Your Trust Score is calculated based on completion rates, ratings, and verification levels. Higher scores unlock premium gigs.' }
    ]
  },
  {
    category: 'Disputes',
    icon: AlertTriangle,
    questions: [
      { q: 'What if a client doesn\'t pay?', a: 'If a gig is completed but not approved, you can raise a dispute. Our compliance team will review the evidence and release funds accordingly.' },
      { q: 'How do I report a user?', a: 'You can report any user or gig directly from their profile or gig page using the "Report" button.' }
    ]
  }
];

export default function HelpCenterPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [openIndex, setOpenIndex] = useState<string | null>(null);

  const toggleFaq = (id: string) => {
    setOpenIndex(openIndex === id ? null : id);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="text-center space-y-4">
        <h1 className="text-3xl font-bold text-[#1E2A78]">How can we help?</h1>
        <p className="text-gray-500">Search our help center or browse categories below.</p>
        
        <div className="relative max-w-xl mx-auto">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          <input 
            type="text"
            placeholder="Search for articles, guides..."
            className="w-full h-14 pl-12 pr-6 rounded-2xl border border-gray-200 focus:border-[#1E2A78] focus:ring-0 transition-all outline-none shadow-sm"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {FAQS.map((cat) => (
          <div key={cat.category} className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm hover:shadow-md transition-all text-center">
            <div className="w-12 h-12 bg-blue-50 text-[#1E2A78] rounded-2xl flex items-center justify-center mx-auto mb-4">
              <cat.icon size={24} />
            </div>
            <h3 className="font-bold text-gray-900 mb-2">{cat.category}</h3>
            <p className="text-xs text-gray-500">Guides and answers about {cat.category.toLowerCase()}.</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-gray-50 bg-gray-50/50">
          <h2 className="font-bold text-gray-900 flex items-center gap-2">
            <HelpCircle size={18} className="text-[#1E2A78]" />
            Frequently Asked Questions
          </h2>
        </div>
        <div className="divide-y divide-gray-50">
          {FAQS.flatMap(cat => cat.questions).map((faq, idx) => (
            <div key={idx} className="p-4">
              <button 
                onClick={() => toggleFaq(idx.toString())}
                className="w-full flex items-center justify-between text-left hover:text-[#1E2A78] transition-colors"
              >
                <span className="text-sm font-semibold text-gray-800">{faq.q}</span>
                {openIndex === idx.toString() ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
              </button>
              {openIndex === idx.toString() && (
                <motion.div 
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  className="mt-3 text-xs text-gray-500 leading-relaxed"
                >
                  {faq.a}
                </motion.div>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="bg-[#1E2A78] rounded-3xl p-8 text-center text-white">
        <h3 className="text-xl font-bold mb-2">Still need help?</h3>
        <p className="text-blue-100 text-sm mb-6">Our support team is available 24/7 to assist you with any issues.</p>
        <button className="bg-[#00C2A8] text-white px-8 py-3 rounded-xl font-bold hover:bg-[#00a892] transition-all shadow-lg">
          Contact Support
        </button>
      </div>
    </div>
  );
}
