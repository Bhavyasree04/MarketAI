
import React, { useState, useEffect } from 'react';
import { scoreLead } from '../services/geminiService';
import { Lead } from '../types';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

const LeadScoring: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [form, setForm] = useState<Partial<Lead>>({
    name: '',
    budget: 0,
    need: 'Workflow Automation & AI',
    customNeed: '',
    urgency: 'Medium (Next Quarter)',
    customUrgency: '',
    authority: 'Primary Decision Maker',
    customAuthority: ''
  });

  useEffect(() => {
    const savedLeads = localStorage.getItem('marketai_leads');
    if (savedLeads) setLeads(JSON.parse(savedLeads));
  }, []);

  const handleScore = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const finalNeed = form.need === 'Others' ? form.customNeed : form.need;
    const finalUrgency = form.urgency === 'Others' ? form.customUrgency : form.urgency;
    const finalAuthority = form.authority === 'Others' ? form.customAuthority : form.authority;

    try {
      const aiData = await scoreLead({
        ...form,
        need: finalNeed,
        urgency: finalUrgency,
        authority: finalAuthority
      });
      const newLead: Lead = {
        ...form as Lead,
        id: Date.now().toString(),
        createdAt: new Date().toLocaleDateString(),
        score: aiData.score || 0,
        category: aiData.category as any || 'Lukewarm',
        reasoning: aiData.reasoning || '',
        probability: aiData.probability || '0%'
      };
      const updatedLeads = [newLead, ...leads];
      setLeads(updatedLeads);
      localStorage.setItem('marketai_leads', JSON.stringify(updatedLeads));
      setForm({ name: '', budget: 0, need: 'Workflow Automation & AI', urgency: 'Medium (Next Quarter)', authority: 'Primary Decision Maker' });
    } catch (err) {
      console.error(err);
      alert('Error scoring lead.');
    } finally {
      setLoading(false);
    }
  };

  const getCategoryColor = (cat: string) => {
    switch(cat) {
      case 'Hot': return '#f87171';
      case 'Warm': return '#fb923c';
      case 'Lukewarm': return '#60a5fa';
      default: return '#94a3b8';
    }
  };

  const chartData = [
    { name: 'Hot', value: leads.filter(l => l.category === 'Hot').length, color: '#f87171' },
    { name: 'Warm', value: leads.filter(l => l.category === 'Warm').length, color: '#fb923c' },
    { name: 'Lukewarm', value: leads.filter(l => l.category === 'Lukewarm').length, color: '#60a5fa' },
    { name: 'Cold', value: leads.filter(l => l.category === 'Cold').length, color: '#94a3b8' },
  ].filter(d => d.value > 0);

  const avgScoreData = [
    { category: 'Hot', avg: leads.filter(l => l.category === 'Hot').length ? leads.filter(l => l.category === 'Hot').reduce((acc, l) => acc + l.score, 0) / leads.filter(l => l.category === 'Hot').length : 0 },
    { category: 'Warm', avg: leads.filter(l => l.category === 'Warm').length ? leads.filter(l => l.category === 'Warm').reduce((acc, l) => acc + l.score, 0) / leads.filter(l => l.category === 'Warm').length : 0 },
    { category: 'Lukewarm', avg: leads.filter(l => l.category === 'Lukewarm').length ? leads.filter(l => l.category === 'Lukewarm').reduce((acc, l) => acc + l.score, 0) / leads.filter(l => l.category === 'Lukewarm').length : 0 },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Lead Intelligence Engine</h1>
          <p className="text-slate-400 mt-1">Quantify sales opportunities with visual analytics & scoring.</p>
        </div>
        <div className="flex gap-4">
          <div className="glass px-6 py-4 rounded-[1.5rem] flex flex-col justify-center border-blue-500/20">
            <span className="text-slate-500 text-[10px] font-bold uppercase tracking-widest mb-1">Total Leads Scored</span>
            <span className="text-white text-2xl font-black">{leads.length}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Charts & Summary */}
        <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="glass p-6 rounded-[2rem] h-[300px]">
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4">Category Distribution</h3>
            {leads.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '12px' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-600 italic text-sm">No data yet</div>
            )}
          </div>
          <div className="glass p-6 rounded-[2rem] h-[300px]">
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4">Avg Quality Score</h3>
            {leads.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={avgScoreData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1e293b" />
                  <XAxis dataKey="category" stroke="#64748b" fontSize={10} axisLine={false} tickLine={false} />
                  <YAxis stroke="#64748b" fontSize={10} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '12px' }} />
                  <Bar dataKey="avg" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-600 italic text-sm">No data yet</div>
            )}
          </div>
        </div>

        {/* Input Form */}
        <div className="lg:col-span-4">
          <form onSubmit={handleScore} className="glass p-8 rounded-[2rem] space-y-6 border-blue-500/10 h-full">
            <h3 className="text-xl font-bold text-white mb-2 flex items-center gap-2">
              <i className="fa-solid fa-plus-circle text-blue-500"></i> Lead Audit
            </h3>
            
            <div className="space-y-1">
              <label className="text-[10px] text-slate-500 uppercase font-black tracking-wider">Prospect Identity</label>
              <input required className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-3 text-white focus:border-blue-500 outline-none transition-all" value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="Company or Individual Name" />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] text-slate-500 uppercase font-black tracking-wider">Budget ($)</label>
              <input type="number" required className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-3 text-white focus:border-blue-500 outline-none" value={form.budget} onChange={e => setForm({...form, budget: parseInt(e.target.value)})} />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] text-slate-500 uppercase font-black tracking-wider">Critical Need</label>
              <select required className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-3 text-white outline-none" value={form.need} onChange={e => setForm({...form, need: e.target.value})}>
                <option>Workflow Automation & AI</option>
                <option>Security & Compliance (SOC2/GDPR)</option>
                <option>OpEx Optimization</option>
                <option>Revenue Attribution</option>
                <option>Legacy System Modernization</option>
                <option>Churn Mitigation</option>
                <option>Market Share Capture</option>
                <option>Customer Data Integration</option>
                <option value="Others">Others (Define custom...)</option>
              </select>
              {form.need === 'Others' && (
                <input required className="w-full mt-2 bg-slate-950 border border-blue-500/50 rounded-xl px-4 py-3 text-white animate-in slide-in-from-top-2" placeholder="Describe the specific need..." value={form.customNeed} onChange={e => setForm({...form, customNeed: e.target.value})} />
              )}
            </div>

            <button disabled={loading} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-xl transition-all shadow-xl shadow-blue-900/40 flex items-center justify-center gap-3">
              {loading ? <i className="fa-solid fa-spinner fa-spin"></i> : <i className="fa-solid fa-magnifying-glass"></i>}
              {loading ? 'Evaluating...' : 'Score Prospect'}
            </button>
          </form>
        </div>

        {/* Lead Table */}
        <div className="lg:col-span-12 space-y-8">
          <div className="glass rounded-[2rem] overflow-hidden border-slate-800">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-slate-900/80 border-b border-slate-800">
                    <th className="px-8 py-5 text-[10px] font-black text-slate-500 uppercase tracking-widest">Lead Entity</th>
                    <th className="px-8 py-5 text-[10px] font-black text-slate-500 uppercase tracking-widest">Strength Score</th>
                    <th className="px-8 py-5 text-[10px] font-black text-slate-500 uppercase tracking-widest text-center">Status</th>
                    <th className="px-8 py-5 text-[10px] font-black text-slate-500 uppercase tracking-widest text-right">Probability</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/50">
                  {leads.map((lead) => (
                    <tr key={lead.id} className="hover:bg-slate-800/40 transition-colors group">
                      <td className="px-8 py-6">
                        <p className="text-white font-bold text-lg">{lead.name}</p>
                        <p className="text-[10px] text-slate-500 uppercase mt-1 flex items-center gap-2">
                           <i className="fa-solid fa-calendar-day"></i> {lead.createdAt}
                        </p>
                      </td>
                      <td className="px-8 py-6 w-[300px]">
                        <div className="flex items-center gap-4">
                          <div className="flex-1 h-2 bg-slate-800 rounded-full overflow-hidden">
                            <div 
                              className="h-full rounded-full transition-all duration-1000" 
                              style={{ width: `${lead.score}%`, backgroundColor: getCategoryColor(lead.category) }}
                            ></div>
                          </div>
                          <span className="text-white font-black text-sm">{lead.score}</span>
                        </div>
                      </td>
                      <td className="px-8 py-6 text-center">
                        <span className="px-4 py-1.5 rounded-full text-[10px] font-black uppercase border border-slate-700 bg-slate-800/50" style={{ color: getCategoryColor(lead.category) }}>
                          {lead.category}
                        </span>
                      </td>
                      <td className="px-8 py-6 text-right font-mono font-bold text-green-400">
                        {lead.probability}
                      </td>
                    </tr>
                  ))}
                  {leads.length === 0 && (
                    <tr><td colSpan={4} className="px-8 py-20 text-center text-slate-600 italic">No historical audit data. Score your first lead above.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {leads.length > 0 && (
            <div className="glass p-10 rounded-[3rem] border-l-8 border-blue-600 animate-in slide-in-from-right-8 duration-700 bg-gradient-to-r from-blue-600/5 to-transparent">
              <div className="flex justify-between items-start mb-6">
                 <h4 className="text-xl font-black text-white flex items-center gap-3 uppercase tracking-tighter italic">
                   <i className="fa-solid fa-microchip text-blue-400"></i> Strategic Context: {leads[0].name}
                 </h4>
                 <div className="bg-slate-900 px-4 py-1.5 rounded-full border border-slate-800 text-[10px] font-black text-blue-400 uppercase tracking-widest">Active Intelligence</div>
              </div>
              <p className="text-lg text-slate-300 leading-relaxed italic opacity-90 font-medium">
                "{leads[0].reasoning}"
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LeadScoring;
