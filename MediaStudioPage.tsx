import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Image as ImageIcon, Sparkles, Upload, Search, Wand2, 
  Maximize2, Cpu, Loader2, Download, Trash2, Camera,
  ImagePlus, Zap, Layout
} from 'lucide-react';
import { geminiService } from '../lib/gemini';
import { cn } from '../lib/utils';

export default function MediaStudioPage() {
  const [activeTab, setActiveTab] = useState<'generate' | 'analyze'>('generate');
  
  // Image Generation State
  const [prompt, setPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState('1:1');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [useStudioQuality, setUseStudioQuality] = useState(false);

  // Image Analysis State
  const [analysisImage, setAnalysisImage] = useState<{ data: string, file: File } | null>(null);
  const [analysisPrompt, setAnalysisPrompt] = useState('Analyze this photo for gig-relevant details (safety, equipment, quality).');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const ratios = ["1:1", "2:3", "3:2", "3:4", "4:3", "9:16", "16:9", "21:9"];

  const handleGenerate = async () => {
    if (!prompt) return;
    setIsGenerating(true);
    setGeneratedImage(null);
    try {
      const url = await geminiService.generateImage(prompt, aspectRatio, useStudioQuality);
      setGeneratedImage(url);
    } catch (error) {
      console.error(error);
      alert("Failed to generate image. Please check your API key.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAnalysisImage({ data: reader.result as string, file });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyze = async () => {
    if (!analysisImage) return;
    setIsAnalyzing(true);
    setAnalysisResult(null);
    try {
      const res = await geminiService.analyzeImage(analysisImage.data, analysisImage.file.type, analysisPrompt);
      setAnalysisResult(res || "No content returned.");
    } catch (error) {
      console.error(error);
      alert("Failed to analyze image.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="space-y-10">
      <div className="flex flex-col gap-4">
        <h1 className="text-3xl font-black text-gray-900 font-display tracking-tight">AI Media Studio</h1>
        <p className="text-gray-500 max-w-2xl font-medium">
          Leverage high-performance Gemini models for autonomous image generation and deep semantic analysis.
        </p>
      </div>

      <div className="flex gap-2 p-1.5 bg-gray-100 rounded-2xl w-fit">
        <button 
          onClick={() => setActiveTab('generate')}
          className={cn(
            "px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all",
            activeTab === 'generate' ? "bg-white text-brand shadow-sm" : "text-gray-400 hover:text-gray-600"
          )}
        >
          Synthesize Image
        </button>
        <button 
          onClick={() => setActiveTab('analyze')}
          className={cn(
            "px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all",
            activeTab === 'analyze' ? "bg-white text-teal shadow-sm" : "text-gray-400 hover:text-gray-600"
          )}
        >
          Semantic Analysis
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-4 space-y-8">
          <AnimatePresence mode="wait">
            {activeTab === 'generate' ? (
              <motion.div 
                key="generate-controls"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="space-y-8 bg-white p-8 rounded-[40px] border border-gray-100 shadow-sm"
              >
                <div className="space-y-4">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] flex items-center gap-2">
                    <Sparkles size={14} className="text-brand" /> Prompt Engineering
                  </label>
                  <textarea 
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="Describe the visual concept in detail..."
                    className="w-full h-32 px-5 py-4 bg-gray-50 border border-transparent rounded-[24px] focus:bg-white focus:border-brand/20 outline-none text-sm font-medium resize-none transition-all"
                  />
                </div>

                <div className="space-y-4">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] flex items-center gap-2">
                    <Layout size={14} className="text-brand" /> Aspect Ratio
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {ratios.map(r => (
                      <button 
                        key={r}
                        onClick={() => setAspectRatio(r)}
                        className={cn(
                          "py-2 rounded-xl text-[10px] font-black border transition-all",
                          aspectRatio === r ? "bg-brand text-white border-transparent" : "bg-white text-gray-400 border-gray-100 hover:border-brand/20"
                        )}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between p-4 bg-brand/5 rounded-2xl border border-brand/10">
                  <div className="flex items-center gap-3">
                    <Cpu size={18} className="text-brand" />
                    <div className="flex flex-col">
                      <span className="text-[10px] font-black uppercase text-brand">Studio Quality</span>
                      <span className="text-[9px] text-brand/60 font-medium">Use Pro Image Model</span>
                    </div>
                  </div>
                  <button 
                    onClick={() => setUseStudioQuality(!useStudioQuality)}
                    className={cn(
                      "w-10 h-5 rounded-full p-1 transition-all",
                      useStudioQuality ? "bg-brand" : "bg-gray-300"
                    )}
                  >
                    <div className={cn(
                      "w-3 h-3 bg-white rounded-full transition-all",
                      useStudioQuality ? "translate-x-5" : "translate-x-0"
                    )} />
                  </button>
                </div>

                <button 
                  onClick={handleGenerate}
                  disabled={isGenerating || !prompt}
                  className="w-full h-14 bg-brand text-white rounded-[24px] font-black text-xs uppercase tracking-widest flex items-center justify-center gap-3 shadow-xl shadow-brand/20 hover:bg-brand2 transition-all disabled:opacity-50"
                >
                  {isGenerating ? <Loader2 size={18} className="animate-spin" /> : <Wand2 size={18} />}
                  Compute Visuals
                </button>
              </motion.div>
            ) : (
              <motion.div 
                key="analyze-controls"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="space-y-8 bg-white p-8 rounded-[40px] border border-gray-100 shadow-sm"
              >
                <div className="space-y-4">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] flex items-center gap-2">
                    <Upload size={14} className="text-teal" /> Source Asset
                  </label>
                  <div 
                    onClick={() => fileInputRef.current?.click()}
                    className={cn(
                      "w-full h-48 border-2 border-dashed rounded-[32px] flex flex-col items-center justify-center gap-3 cursor-pointer transition-all overflow-hidden relative",
                      analysisImage ? "border-teal/40 bg-teal/[0.02]" : "border-gray-100 hover:border-teal/20 hover:bg-teal/[0.01]"
                    )}
                  >
                    {analysisImage ? (
                      <img src={analysisImage.data} className="w-full h-full object-cover" alt="Source" />
                    ) : (
                      <>
                        <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center text-gray-300">
                          <ImagePlus size={24} />
                        </div>
                        <span className="text-xs font-black text-gray-400 uppercase tracking-widest">Select Image</span>
                      </>
                    )}
                    <input type="file" ref={fileInputRef} hidden accept="image/*" onChange={handleFileChange} />
                  </div>
                </div>

                <div className="space-y-4">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] flex items-center gap-2">
                    <Search size={14} className="text-teal" /> Analysis Parameters
                  </label>
                  <textarea 
                    value={analysisPrompt}
                    onChange={(e) => setAnalysisPrompt(e.target.value)}
                    className="w-full h-32 px-5 py-4 bg-gray-50 border border-transparent rounded-[24px] focus:bg-white focus:border-teal/20 outline-none text-sm font-medium resize-none transition-all"
                  />
                </div>

                <button 
                  onClick={handleAnalyze}
                  disabled={isAnalyzing || !analysisImage}
                  className="w-full h-14 bg-teal text-white rounded-[24px] font-black text-xs uppercase tracking-widest flex items-center justify-center gap-3 shadow-xl shadow-teal/20 hover:bg-teal-dark transition-all disabled:opacity-50"
                >
                  {isAnalyzing ? <Loader2 size={18} className="animate-spin" /> : <Cpu size={18} />}
                  Semantic Run
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="lg:col-span-8">
          <div className="bg-white border border-gray-100 rounded-[40px] shadow-sm overflow-hidden flex flex-col h-full min-h-[500px]">
            <div className="px-10 py-6 border-b border-gray-50 flex items-center justify-between bg-gray-50/30">
              <div className="flex items-center gap-3">
                <div className={cn(
                  "w-3 h-3 rounded-full",
                  isGenerating || isAnalyzing ? "bg-amber animate-pulse" : "bg-teal"
                )} />
                <span className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Output Buffer</span>
              </div>
              {(generatedImage || analysisResult) && (
                <button 
                  onClick={() => { setGeneratedImage(null); setAnalysisResult(null); }}
                  className="p-2 hover:bg-gray-100 rounded-xl text-gray-400 transition-all"
                >
                  <Trash2 size={16} />
                </button>
              )}
            </div>

            <div className="flex-1 p-10 flex items-center justify-center relative overflow-y-auto max-h-[70vh] custom-scrollbar">
              {isGenerating || isAnalyzing ? (
                <div className="flex flex-col items-center gap-4 text-center">
                  <Loader2 size={48} className="text-brand animate-spin" />
                  <div className="space-y-1">
                    <div className="text-sm font-black text-gray-900 uppercase tracking-widest">Processing Data</div>
                    <div className="text-xs text-gray-400 font-medium tracking-tight">Accessing Gemini 3.1 Advanced Protocols...</div>
                  </div>
                </div>
              ) : activeTab === 'generate' ? (
                generatedImage ? (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="space-y-6 flex flex-col items-center"
                  >
                    <div className="relative rounded-[32px] overflow-hidden shadow-2xl border-4 border-white">
                      <img src={generatedImage} className="max-w-full h-auto" alt="Generated" />
                      <div className="absolute bottom-4 right-4 flex gap-2">
                        <button 
                          onClick={() => {
                            const link = document.createElement('a');
                            link.href = generatedImage;
                            link.download = 'linka-synthetic-asset.png';
                            link.click();
                          }}
                          className="w-10 h-10 bg-white/90 backdrop-blur rounded-xl flex items-center justify-center text-brand shadow-xl hover:scale-110 transition-all"
                        >
                          <Download size={18} />
                        </button>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 px-6 py-2 bg-brand/5 text-brand rounded-full text-[10px] font-black uppercase tracking-widest border border-brand/10">
                      <Zap size={14} /> Synthetic Asset Ready · {aspectRatio}
                    </div>
                  </motion.div>
                ) : (
                  <div className="text-center space-y-4">
                    <div className="w-16 h-16 bg-gray-50 rounded-3xl flex items-center justify-center text-gray-200 mx-auto">
                      <ImagePlus size={32} />
                    </div>
                    <div className="space-y-1">
                      <div className="text-xs font-black text-gray-400 uppercase tracking-widest">No Active Generation</div>
                      <div className="text-[10px] text-gray-300 font-medium">Configure parameters to start synthesis</div>
                    </div>
                  </div>
                )
              ) : (
                analysisResult ? (
                  <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="w-full max-w-2xl space-y-8"
                  >
                    <div className="flex items-start gap-6 p-8 bg-teal/5 rounded-[32px] border border-teal/10">
                      <div className="w-12 h-12 bg-teal rounded-2xl flex items-center justify-center text-white flex-shrink-0">
                        <Cpu size={24} />
                      </div>
                      <div className="space-y-4">
                        <div className="text-xs font-black text-teal uppercase tracking-widest flex items-center gap-2">
                          Semantic Extraction Output
                        </div>
                        <p className="text-sm text-gray-700 leading-relaxed font-medium whitespace-pre-wrap">
                          {analysisResult}
                        </p>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                       <div className="p-6 bg-white border border-gray-100 rounded-[24px]">
                          <div className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Inference Model</div>
                          <div className="text-xs font-black text-gray-900">Gemini 3.1 Pro</div>
                       </div>
                       <div className="p-6 bg-white border border-gray-100 rounded-[24px]">
                          <div className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Status</div>
                          <div className="text-xs font-black text-teal">Success · 100% Depth</div>
                       </div>
                    </div>
                  </motion.div>
                ) : (
                  <div className="text-center space-y-4">
                    <div className="w-16 h-16 bg-gray-50 rounded-3xl flex items-center justify-center text-gray-200 mx-auto">
                      <Camera size={32} />
                    </div>
                    <div className="space-y-1">
                      <div className="text-xs font-black text-gray-400 uppercase tracking-widest">Waiting for Assets</div>
                      <div className="text-[10px] text-gray-300 font-medium">Upload a photo to begin deep analysis</div>
                    </div>
                  </div>
                )
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
