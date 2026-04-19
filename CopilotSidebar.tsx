import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Send, Zap, Bot, X, Sparkles, Loader2, ArrowRight } from 'lucide-react';
import { geminiService } from '../lib/gemini';
import { cn } from '../lib/utils';

interface Message {
  role: 'user' | 'ai';
  content: string;
}

export default function CopilotSidebar({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'ai', content: 'Linka Copilot active. How can I optimize your deployment strategy today?' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;
    
    const userMsg = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setIsLoading(true);

    try {
      const res = await geminiService.getLowLatencyResponse(userMsg);
      setMessages(prev => [...prev, { role: 'ai', content: res || 'No response found.' }]);
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { role: 'ai', content: 'Connection timed out. Retrying protocol...' }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          className="fixed top-0 right-0 w-96 h-screen bg-white shadow-2xl z-50 border-l border-gray-100 flex flex-col"
        >
          <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-white pt-10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-brand rounded-xl flex items-center justify-center text-white shadow-lg shadow-brand/20">
                <Bot size={20} />
              </div>
              <div>
                <div className="text-sm font-black text-gray-900 uppercase tracking-widest leading-none mb-1">Linka Copilot</div>
                <div className="text-[10px] text-teal font-black flex items-center gap-1.5 uppercase tracking-widest">
                  <div className="w-1.5 h-1.5 bg-teal rounded-full animate-pulse" />
                  Flash Lite · Low Latency
                </div>
              </div>
            </div>
            <button 
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-xl text-gray-400 transition-all"
            >
              <X size={20} />
            </button>
          </div>

          <div 
            ref={scrollRef}
            className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar"
          >
            {messages.map((msg, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={cn(
                  "flex flex-col gap-2 max-w-[85%]",
                  msg.role === 'user' ? "ml-auto items-end" : "items-start"
                )}
              >
                <div className={cn(
                  "p-4 rounded-2xl text-xs font-medium leading-relaxed",
                  msg.role === 'user' 
                    ? "bg-brand text-white rounded-tr-none" 
                    : "bg-gray-100 text-gray-700 rounded-tl-none"
                )}>
                  {msg.content}
                </div>
                <span className="text-[8px] font-black text-gray-300 uppercase tracking-widest">
                  {msg.role === 'user' ? 'Operator' : 'AI Node'}
                </span>
              </motion.div>
            ))}
            {isLoading && (
              <div className="flex flex-col gap-2 items-start max-w-[85%]">
                <div className="bg-gray-100 p-4 rounded-2xl rounded-tl-none">
                  <Loader2 size={16} className="text-brand animate-spin" />
                </div>
              </div>
            )}
          </div>

          <div className="p-6 bg-white border-t border-gray-100 mb-safe">
            <div className="relative">
              <input 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Ask for site analysis, safety tips..."
                className="w-full h-12 pl-5 pr-14 bg-gray-50 border border-transparent rounded-2xl focus:bg-white focus:border-brand/20 outline-none text-xs font-medium transition-all shadow-inner"
              />
              <button 
                onClick={handleSend}
                disabled={!input.trim() || isLoading}
                className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-brand text-white rounded-xl flex items-center justify-center hover:bg-brand2 transition-all disabled:opacity-50"
              >
                <ArrowRight size={16} />
              </button>
            </div>
            <div className="mt-3 flex items-center gap-2 text-[8px] font-black text-gray-400 uppercase tracking-[0.2em] px-1">
              <Zap size={10} className="text-brand" /> Instant inference active
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
