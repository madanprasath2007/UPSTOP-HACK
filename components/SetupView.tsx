import React, { useState, useRef } from 'react';
import { FileText, Briefcase, Play, Users, Building, ShieldCheck, Image as ImageIcon, Upload, X, Link as LinkIcon, Sparkles, Rocket, Settings2 } from 'lucide-react';
import { Persona, Branding } from '../types';

interface SetupViewProps {
  onStart: (resume: string, jd: string, persona: Persona, branding: Branding) => void;
}

export const SetupView: React.FC<SetupViewProps> = ({ onStart }) => {
  const [resume, setResume] = useState('');
  const [jd, setJd] = useState('');
  const [persona, setPersona] = useState<Persona>('Pragmatist');
  const [companyName, setCompanyName] = useState('');
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [logoMode, setLogoMode] = useState<'url' | 'upload'>('url');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isValid = resume.length > 50 && jd.length > 30 && companyName.trim().length > 0;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert("File size too large. Please keep it under 2MB.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const personas = [
    { 
      id: 'Griller', 
      icon: ShieldCheck, 
      title: 'The Griller', 
      desc: 'Critical, intense, probes edge cases.', 
      color: 'from-rose-500 via-orange-500 to-red-600', 
      textColor: 'text-rose-600',
      borderColor: 'border-rose-500',
      lightBg: 'bg-rose-50',
      iconBg: 'bg-rose-100',
      ringColor: 'ring-rose-100'
    },
    { 
      id: 'Pragmatist', 
      icon: Users, 
      title: 'The Pragmatist', 
      desc: 'Real-world focus, maintainability.', 
      color: 'from-blue-500 via-indigo-500 to-cyan-500', 
      textColor: 'text-blue-600',
      borderColor: 'border-blue-500',
      lightBg: 'bg-blue-50',
      iconBg: 'bg-blue-100',
      ringColor: 'ring-blue-100'
    },
    { 
      id: 'Visionary', 
      icon: Building, 
      title: 'The Visionary', 
      desc: 'Architecture, leadership, scale.', 
      color: 'from-purple-500 via-pink-500 to-indigo-600', 
      textColor: 'text-purple-600',
      borderColor: 'border-purple-500',
      lightBg: 'bg-purple-50',
      iconBg: 'bg-purple-100',
      ringColor: 'ring-purple-100'
    },
  ];

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-20">
      <div className="text-center space-y-8 animate-in zoom-in duration-1000">
        <div className="inline-flex items-center gap-3 px-8 py-2.5 bg-indigo-50 text-indigo-700 rounded-full text-[11px] font-black uppercase tracking-[0.5em] mb-4 border border-indigo-100 shadow-sm animate-pulse">
          <Sparkles className="w-4 h-4 fill-indigo-500" /> Neural Engine v4.0 Active
        </div>
        <h1 className="text-8xl font-black text-slate-900 tracking-tighter leading-none animate-float">
          AceHire <span className="gradient-text italic">AI.</span>
        </h1>
        <p className="text-slate-500 text-xl max-w-2xl mx-auto leading-relaxed stagger-1 animate-in fade-in slide-in-from-bottom-4 font-medium">
          Professional grade technical interview simulator. 
          <span className="text-indigo-600 font-bold"> Evaluated at scale.</span>
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-12">
        <div className="space-y-6 group stagger-2 animate-in fade-in slide-in-from-left-8 duration-700">
          <div className="flex items-center justify-between">
            <label className="flex items-center gap-3 text-[12px] font-black text-blue-600 uppercase tracking-[0.4em]">
              <div className="p-2.5 bg-blue-50 rounded-xl shadow-sm"><FileText className="w-5 h-5" /></div> 
              Professional Narrative (Resume)
            </label>
            <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Input Stream A</span>
          </div>
          <div className="relative overflow-hidden rounded-[3rem] shadow-2xl border-2 border-slate-100 bg-white group-focus-within:border-blue-500/30 transition-all duration-500">
            <div className="absolute top-0 left-0 w-full h-1.5 bg-blue-500 opacity-20" />
            <textarea
              className="w-full h-96 p-10 bg-transparent outline-none transition-all text-[15px] leading-relaxed scrollbar-hide focus:bg-blue-50/5 placeholder:text-slate-200 font-medium"
              placeholder="Paste your professional trajectory..."
              value={resume}
              onChange={(e) => setResume(e.target.value)}
            />
          </div>
        </div>
        <div className="space-y-6 group stagger-2 animate-in fade-in slide-in-from-right-8 duration-700">
          <div className="flex items-center justify-between">
            <label className="flex items-center gap-3 text-[12px] font-black text-purple-600 uppercase tracking-[0.4em]">
              <div className="p-2.5 bg-purple-50 rounded-xl shadow-sm"><Briefcase className="w-5 h-5" /></div> 
              Role Expectations (JD)
            </label>
            <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Input Stream B</span>
          </div>
          <div className="relative overflow-hidden rounded-[3rem] shadow-2xl border-2 border-slate-100 bg-white group-focus-within:border-purple-500/30 transition-all duration-500">
            <div className="absolute top-0 left-0 w-full h-1.5 bg-purple-500 opacity-20" />
            <textarea
              className="w-full h-96 p-10 bg-transparent outline-none transition-all text-[15px] leading-relaxed scrollbar-hide focus:bg-purple-50/5 placeholder:text-slate-200 font-medium"
              placeholder="Paste the target role description..."
              value={jd}
              onChange={(e) => setJd(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="bg-white p-16 rounded-[4.5rem] shadow-[0_50px_100px_-20px_rgba(0,0,0,0.05)] border border-slate-50 relative overflow-hidden stagger-3 animate-in fade-in slide-in-from-bottom-12 duration-1000">
        <div className="absolute -top-32 -right-32 w-96 h-96 bg-linear-to-br from-indigo-500/5 to-purple-500/5 blur-[120px] rounded-full" />
        
        <div className="relative z-10 space-y-16">
          <div className="flex items-center justify-between border-b border-slate-100 pb-10">
            <h3 className="text-[14px] font-black text-indigo-800 uppercase tracking-[0.5em] flex items-center gap-5">
              <div className="p-3 bg-indigo-50 rounded-2xl"><Settings2 className="w-6 h-6 text-indigo-600" /></div>
              Tactical Parameters
            </h3>
            <div className="flex items-center gap-2">
               <div className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
               <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">System Ready</span>
            </div>
          </div>
          
          <div className="grid lg:grid-cols-12 gap-16">
            <div className="lg:col-span-4 space-y-12">
              <div className="space-y-4">
                <label className="block text-[11px] font-black text-slate-400 uppercase tracking-[0.4em]">Target Entity Name</label>
                <input 
                  type="text"
                  className="w-full p-6 bg-slate-50 border-2 border-slate-100 rounded-[1.5rem] outline-none focus:border-indigo-500/40 focus:bg-white transition-all text-lg font-bold shadow-xs text-slate-800 placeholder:text-slate-300"
                  placeholder="e.g. Google Cloud, Stripe"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                />
              </div>
              <div className="space-y-4">
                <label className="block text-[11px] font-black text-slate-400 uppercase tracking-[0.4em]">Brand Visual Asset</label>
                <div className="flex flex-col gap-6">
                  <div className="flex gap-2 p-1.5 bg-slate-100 rounded-2xl w-fit">
                    <button onClick={() => setLogoMode('url')} className={`px-6 py-2.5 rounded-xl transition-all text-[10px] font-black uppercase tracking-widest ${logoMode === 'url' ? 'bg-white text-indigo-600 shadow-lg' : 'text-slate-400 hover:text-slate-600'}`}>URL</button>
                    <button onClick={() => setLogoMode('upload')} className={`px-6 py-2.5 rounded-xl transition-all text-[10px] font-black uppercase tracking-widest ${logoMode === 'upload' ? 'bg-white text-indigo-600 shadow-lg' : 'text-slate-400 hover:text-slate-600'}`}>FILE</button>
                  </div>
                  {logoMode === 'url' ? (
                    <div className="relative group">
                      <LinkIcon className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300 group-focus-within:text-indigo-500 transition-colors" />
                      <input 
                        type="url"
                        className="w-full pl-14 p-5 bg-slate-50 border-2 border-slate-100 rounded-[1.5rem] outline-none focus:border-indigo-500/40 focus:bg-white transition-all text-sm font-mono text-slate-500"
                        placeholder="https://cdn.branding.com/logo.svg"
                        value={logoUrl || ''}
                        onChange={(e) => setLogoUrl(e.target.value || null)}
                      />
                    </div>
                  ) : (
                    <div onClick={() => fileInputRef.current?.click()} className="w-full h-32 border-2 border-dashed border-slate-200 rounded-[2rem] flex flex-col items-center justify-center gap-3 text-slate-400 cursor-pointer hover:border-indigo-400 hover:text-indigo-500 transition-all bg-slate-50/50 group shadow-inner">
                      <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileUpload} />
                      <Upload className="w-7 h-7 group-hover:scale-125 transition-transform duration-500" />
                      <span className="text-[10px] font-black uppercase tracking-widest">Upload Asset</span>
                    </div>
                  )}
                  {logoUrl && (
                    <div className="relative w-28 h-28 p-3 bg-white rounded-[1.5rem] shadow-2xl border border-slate-100 animate-in zoom-in group">
                      <img src={logoUrl} className="w-full h-full object-contain" />
                      <button onClick={() => setLogoUrl(null)} className="absolute -top-3 -right-3 p-2 bg-rose-500 text-white rounded-full hover:scale-110 active:scale-95 transition-all shadow-xl"><X className="w-3.5 h-3.5" /></button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="lg:col-span-8 space-y-8">
              <label className="block text-[11px] font-black text-slate-400 uppercase tracking-[0.4em]">Evaluator Personality Matrix</label>
              <div className="grid sm:grid-cols-3 gap-8">
                {personas.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => setPersona(p.id as Persona)}
                    className={`relative p-8 rounded-[3rem] border-2 transition-all text-left space-y-6 overflow-hidden group hover:shadow-2xl active:scale-95 ${
                      persona === p.id 
                      ? `${p.borderColor} shadow-2xl bg-white ring-8 ${p.ringColor}` 
                      : `border-slate-100 bg-slate-50/20 hover:bg-white hover:${p.borderColor}`
                    }`}
                  >
                    {persona === p.id && (
                      <div className={`absolute inset-0 bg-linear-to-br ${p.color} opacity-5`} />
                    )}
                    <div className={`w-16 h-16 rounded-[1.5rem] flex items-center justify-center shadow-2xl transition-all duration-500 group-hover:rotate-[10deg] ${persona === p.id ? `bg-linear-to-br ${p.color} text-white` : `${p.iconBg} ${p.textColor}`}`}>
                      <p.icon className="w-8 h-8" />
                    </div>
                    <div>
                      <p className={`text-[16px] font-black uppercase tracking-wider ${persona === p.id ? p.textColor : 'text-slate-400 group-hover:text-slate-600'}`}>{p.title}</p>
                      <p className="text-[12px] text-slate-500 leading-relaxed mt-3 font-semibold">{p.desc}</p>
                    </div>
                    {persona === p.id && (
                      <div className="absolute top-6 right-8">
                        <div className={`w-3 h-3 rounded-full ${p.textColor.replace('text', 'bg')} animate-pulse shadow-[0_0_15px_rgba(0,0,0,0.2)]`} />
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex justify-center pb-24">
        <button
          onClick={() => onStart(resume, jd, persona, { companyName, logoUrl })}
          disabled={!isValid}
          className={`btn-vibrant-transmit btn-glow btn-scanline-container flex items-center gap-8 px-32 py-10 rounded-full font-black text-2xl text-white shadow-[0_30px_60px_-15px_rgba(99,102,241,0.5)] uppercase tracking-[0.5em] relative group active:scale-95 transition-all ${isValid ? 'animate-launch-pulse opacity-100 saturate-150' : 'opacity-60 saturate-50 grayscale-[50%]'}`}
        >
          <div className="btn-scanline" />
          <Rocket className={`w-9 h-9 relative z-10 transition-transform duration-500 ${isValid ? 'group-hover:animate-rocket-vibrate group-hover:-translate-y-4 group-hover:translate-x-4' : ''}`} /> 
          <span className={`relative z-10 ${isValid ? 'animate-text-glow' : ''}`}>Initialize Simulation</span>
          {isValid && (
             <div className="absolute -inset-1 rounded-full bg-linear-to-r from-blue-400 via-indigo-500 to-purple-600 opacity-30 blur-2xl group-hover:opacity-60 transition-opacity" />
          )}
        </button>
      </div>
    </div>
  );
};