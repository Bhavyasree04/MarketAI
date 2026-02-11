
import React, { useState } from 'react';
import { analyzeProductImage } from '../services/geminiService';

const ProductVision: React.FC = () => {
  const [image, setImage] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState('');
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setMimeType(file.type);
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = (reader.result as string).split(',')[1];
        setImage(base64String);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyze = async () => {
    if (!image) return;
    setLoading(true);
    try {
      const result = await analyzeProductImage(image, mimeType);
      setAnalysis(result);
    } catch (err) {
      console.error(err);
      alert('Error analyzing image.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-10 animate-in fade-in duration-500">
      <div className="flex items-center gap-6">
        <div className="w-16 h-16 bg-gradient-to-tr from-purple-600 to-pink-600 rounded-3xl flex items-center justify-center text-white text-2xl shadow-2xl shadow-purple-500/20">
          <i className="fa-solid fa-eye"></i>
        </div>
        <div>
          <h1 className="text-4xl font-bold text-white tracking-tight">Product Vision</h1>
          <p className="text-slate-400 text-lg">Visual Asset Intelligence & Strategic Aesthetic Analysis.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        <div className="glass p-10 rounded-[3rem] space-y-8 border-purple-500/10 h-fit">
          <div className="aspect-square bg-slate-900/80 rounded-[2.5rem] border-2 border-dashed border-slate-700 flex flex-col items-center justify-center relative overflow-hidden group">
            {image ? (
              <img src={`data:${mimeType};base64,${image}`} className="w-full h-full object-contain p-8 group-hover:scale-105 transition-transform duration-500" alt="Preview" />
            ) : (
              <div className="text-center p-8">
                <div className="w-20 h-20 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-6 text-slate-500 text-3xl">
                   <i className="fa-solid fa-cloud-arrow-up"></i>
                </div>
                <h4 className="text-white font-bold text-lg mb-2">Capture Visual Data</h4>
                <p className="text-slate-500 text-sm max-w-[200px] mx-auto">Upload a high-fidelity product shot for aesthetic auditing.</p>
              </div>
            )}
            <input 
              type="file" 
              className="absolute inset-0 opacity-0 cursor-pointer" 
              accept="image/*"
              onChange={handleFileChange}
            />
          </div>
          
          <div className="flex flex-col gap-4">
            <button 
              onClick={handleAnalyze}
              disabled={!image || loading}
              className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-black py-5 rounded-2xl transition-all shadow-2xl shadow-purple-600/30 flex items-center justify-center gap-3 uppercase tracking-widest text-sm"
            >
              {loading ? <i className="fa-solid fa-circle-notch fa-spin text-xl"></i> : <i className="fa-solid fa-wand-magic-sparkles text-xl"></i>}
              {loading ? 'Synthesizing Visuals...' : 'Analyze Visual DNA'}
            </button>
            {image && (
              <button onClick={() => {setImage(null); setAnalysis(null);}} className="text-slate-500 hover:text-white text-xs font-bold uppercase tracking-widest transition-colors">Reset Asset</button>
            )}
          </div>
        </div>

        <div className="glass p-10 rounded-[3rem] border-slate-800 relative min-h-[500px]">
          {analysis ? (
            <div className="animate-in fade-in slide-in-from-right-8 duration-700 prose prose-invert max-w-none text-slate-300 leading-relaxed text-lg">
               <div className="bg-purple-500/5 border-l-4 border-purple-500 p-6 rounded-r-2xl mb-8">
                  <h4 className="text-sm font-black text-purple-400 uppercase tracking-tighter mb-2">AI Visual Auditor Summary</h4>
                  <p className="text-sm italic">"The detected aesthetic signatures suggest a premium market positioning with high emotional resonance for the specified demographic."</p>
               </div>
               <div dangerouslySetInnerHTML={{ __html: analysis.replace(/\n/g, '<br/>') }} />
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center opacity-30 p-12">
              <i className="fa-solid fa-microscope text-7xl mb-8"></i>
              <p className="text-xl font-medium">Gemini is waiting to audit your product's visual identity. Upload an image to receive deep marketing insights.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductVision;
