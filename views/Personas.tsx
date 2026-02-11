
import React, { useState } from 'react';
import { generatePersona } from '../services/geminiService';
import { Persona } from '../types';

const Personas: React.FC = () => {
  const [product, setProduct] = useState('Enterprise B2B Software');
  const [customProduct, setCustomProduct] = useState('');
  const [loading, setLoading] = useState(false);
  const [persona, setPersona] = useState<Persona | null>(null);

  const handleGenerate = async () => {
    const finalProduct = product === 'Others' ? customProduct : product;
    if (!finalProduct) return;
    setLoading(true);
    try {
      const data = await generatePersona(finalProduct);
      setPersona(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-12 animate-in fade-in duration-500">
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-black text-white tracking-tighter uppercase italic">Persona Profiler</h1>
        <div className="h-1 w-24 bg-blue-600 mx-auto rounded-full"></div>
        <p className="text-slate-400 max-w-xl mx-auto text-lg leading-relaxed font-medium">
          Deep psychological mapping of your ideal customer based on market behavioral data.
        </p>
      </div>

      <div className="glass p-10 rounded-[3rem] space-y-10 border-slate-800 shadow-2xl">
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row gap-4">
            <select 
              className="flex-1 bg-slate-900 border border-slate-700 rounded-[1.5rem] px-8 py-5 text-xl text-white outline-none focus:ring-4 focus:ring-blue-500/20 transition-all shadow-inner font-bold"
              value={product}
              onChange={e => setProduct(e.target.value)}
            >
              <optgroup label="Enterprise & B2B">
                <option>Enterprise B2B Software</option>
                <option>SaaS: Cybersecurity Suite</option>
                <option>SaaS: HR & Talent Intelligence</option>
                <option>Managed Professional Services</option>
                <option>Industrial Hardware & OEM</option>
              </optgroup>
              <optgroup label="Consumer & B2C">
                <option>D2C: Premium Wellness</option>
                <option>B2C: Mobile App (Freemium)</option>
                <option>Subscription Box Service</option>
                <option>Luxury E-commerce</option>
                <option>FinTech: Consumer Banking</option>
              </optgroup>
              <optgroup label="Education & Media">
                <option>Online Educational Academy</option>
                <option>Media: Content Streaming</option>
                <option>Professional Certification</option>
              </optgroup>
              <option value="Others">Others (Define custom...)</option>
            </select>
            <button 
              onClick={handleGenerate}
              disabled={loading || (product === 'Others' && !customProduct)}
              className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-black px-12 py-5 rounded-[1.5rem] shadow-2xl shadow-blue-500/20 transition-all uppercase tracking-widest text-sm flex items-center justify-center gap-3"
            >
               {loading ? <i className="fa-solid fa-spinner fa-spin text-xl"></i> : <i className="fa-solid fa-user-gear text-xl"></i>}
               {loading ? 'Profiling...' : 'Generate Persona'}
            </button>
          </div>
          {product === 'Others' && (
            <div className="relative animate-in slide-in-from-top-4 duration-300">
               <input 
                className="w-full bg-slate-950 border-2 border-blue-500/30 rounded-[1.5rem] px-8 py-5 text-white focus:outline-none focus:border-blue-500 text-lg placeholder-slate-700 shadow-xl"
                placeholder="Describe your product or service..."
                value={customProduct}
                onChange={e => setCustomProduct(e.target.value)}
              />
              <div className="absolute right-6 top-1/2 -translate-y-1/2 text-blue-500/40 text-[10px] font-black uppercase tracking-widest">Custom Product Mode</div>
            </div>
          )}
        </div>

        {persona && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 animate-in zoom-in-95 duration-700">
            {/* Persona Hero */}
            <div className="lg:col-span-4 space-y-8">
              <div className="glass p-10 rounded-[3rem] text-center relative overflow-hidden bg-gradient-to-br from-blue-600/10 to-transparent border-blue-500/20">
                <div className="absolute -top-10 -right-10 w-40 h-40 bg-blue-500/10 rounded-full blur-3xl"></div>
                <div className="w-32 h-32 rounded-full bg-gradient-to-tr from-blue-600 to-purple-600 mx-auto flex items-center justify-center mb-6 border-8 border-slate-900 shadow-2xl">
                  <span className="text-4xl font-black text-white">{persona.name.charAt(0)}</span>
                </div>
                <h3 className="text-3xl font-black text-white mb-2">{persona.name}</h3>
                <p className="text-blue-400 font-black text-xs uppercase tracking-widest italic">{persona.demographics}</p>
                
                <div className="mt-8 flex justify-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center text-slate-400 border border-slate-800">
                    <i className="fa-solid fa-id-card"></i>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center text-slate-400 border border-slate-800">
                    <i className="fa-solid fa-brain"></i>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center text-slate-400 border border-slate-800">
                    <i className="fa-solid fa-fingerprint"></i>
                  </div>
                </div>
              </div>

              <div className="glass p-8 rounded-[2.5rem]">
                 <h4 className="text-[10px] font-black text-slate-500 uppercase mb-4 tracking-widest flex items-center gap-2">
                   <i className="fa-solid fa-wave-square"></i> Psychographic Profile
                 </h4>
                 <p className="text-slate-300 text-sm leading-relaxed font-medium">{persona.behavior}</p>
              </div>
            </div>

            {/* Persona Deep Dive */}
            <div className="lg:col-span-8 space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="bg-red-500/5 border border-red-500/10 p-8 rounded-[2.5rem] relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-6 text-red-500/10 text-4xl group-hover:scale-110 transition-transform">
                    <i className="fa-solid fa-triangle-exclamation"></i>
                  </div>
                  <h4 className="text-xs font-black text-red-400 uppercase mb-4 tracking-widest">Pain Points & Barriers</h4>
                  <p className="text-slate-300 text-sm leading-relaxed font-medium">{persona.painPoints}</p>
                </div>
                <div className="bg-green-500/5 border border-green-500/10 p-8 rounded-[2.5rem] relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-6 text-green-500/10 text-4xl group-hover:scale-110 transition-transform">
                    <i className="fa-solid fa-bolt"></i>
                  </div>
                  <h4 className="text-xs font-black text-green-400 uppercase mb-4 tracking-widest">Purchase Triggers</h4>
                  <p className="text-slate-300 text-sm leading-relaxed font-medium">{persona.triggers}</p>
                </div>
              </div>

              <div className="glass p-10 rounded-[3rem] border-slate-800">
                <h4 className="text-xs font-black text-slate-500 uppercase mb-8 tracking-widest flex items-center gap-3">
                  <i className="fa-solid fa-map-location-dot"></i> Engagement Platforms
                </h4>
                <div className="flex flex-wrap gap-4">
                  {persona.platforms.map(plat => (
                    <div key={plat} className="bg-slate-900/80 text-white px-6 py-4 rounded-2xl text-sm font-bold border border-slate-800 flex items-center gap-3 hover:border-blue-500/50 transition-all cursor-default shadow-lg">
                      <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                      {plat}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Personas;
