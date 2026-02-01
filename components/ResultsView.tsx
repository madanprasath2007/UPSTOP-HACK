
import React, { useState } from 'react';
import { 
  LineChart, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  RadarChart, PolarGrid, PolarAngleAxis, Radar, AreaChart, Area, BarChart, Bar
} from 'recharts';
import { 
  CheckCircle2, RotateCcw, TrendingUp, Target, Building, ChevronDown, ChevronUp, 
  ShieldCheck, Code, Award, BarChart3, AlertTriangle, Briefcase, FileText,
  CheckCircle, AlertCircle, HelpCircle, XCircle, Zap, ShieldAlert, Star,
  Trophy, AlertOctagon, Timer, Gauge, Sparkles
} from 'lucide-react';
import { FinalReport, Branding, InterviewTurn } from '../types';

interface ResultsViewProps {
  report: FinalReport;
  branding: Branding;
  history: InterviewTurn[];
  onReset: () => void;
}

export const ResultsView: React.FC<ResultsViewProps> = ({ report, branding, history, onReset }) => {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);

  const verdictColors = {
    'Strong': 'text-emerald-600 bg-emerald-50 border-emerald-200',
    'Average': 'text-blue-600 bg-blue-50 border-blue-200',
    'Needs Improvement': 'text-amber-600 bg-amber-50 border-amber-200',
    'Hire': 'text-emerald-600 bg-emerald-50 border-emerald-200',
    'No Hire': 'text-red-600 bg-red-50 border-red-200'
  };

  const getVerdictClass = (v: string) => (verdictColors as any)[v] || 'text-gray-600 bg-gray-50 border-gray-200';

  const getScoreStyles = (score: number) => {
    // High Performance Band (>= 7) - Green
    if (score >= 7) return {
      label: score >= 9 ? 'Exceptional' : 'Strong',
      tag: score >= 9 ? 'Top Tier' : 'Above Benchmark',
      bg: 'bg-linear-to-br from-emerald-500 to-teal-500',
      text: 'text-white',
      shadow: 'shadow-emerald-200',
      border: 'border-emerald-500',
      lightBg: 'bg-emerald-50/80',
      lightText: 'text-emerald-700',
      barColor: 'bg-emerald-500',
      pip: 'bg-emerald-500',
      icon: score >= 9 ? <Trophy className="w-3 h-3" /> : <CheckCircle className="w-3 h-3" />
    };
    // Medium Performance Band (4-6) - Yellow
    if (score >= 4) return {
      label: 'Average',
      tag: 'Growth Area',
      bg: 'bg-linear-to-br from-amber-500 to-orange-500',
      text: 'text-white',
      shadow: 'shadow-amber-100',
      border: 'border-amber-500',
      lightBg: 'bg-amber-50/60',
      lightText: 'text-amber-700',
      barColor: 'bg-amber-500',
      pip: 'bg-amber-500',
      icon: <AlertCircle className="w-3 h-3" />
    };
    // Low Performance Band (<= 3) - Red
    return {
      label: 'Critical',
      tag: 'Logic Failure',
      bg: 'bg-linear-to-br from-rose-500 to-pink-500',
      text: 'text-white',
      shadow: 'shadow-rose-200',
      border: 'border-rose-500',
      lightBg: 'bg-rose-50/90',
      lightText: 'text-rose-700',
      barColor: 'bg-rose-500',
      pip: 'bg-rose-500',
      icon: <AlertOctagon className="w-3 h-3" />
    };
  };

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-16 animate-in zoom-in-95 duration-1000 pb-32">
      
      {/* Formal Header: Diagnostic Dashboard */}
      <div className="grid lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 bg-white p-16 rounded-[4rem] shadow-2xl shadow-blue-500/5 border border-gray-50 flex flex-col justify-between relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-16 opacity-[0.05] pointer-events-none group-hover:scale-110 transition-transform duration-1000">
            {branding.logoUrl ? (
              <img src={branding.logoUrl} alt="" className="w-80 h-80 object-contain grayscale" />
            ) : (
              <Building className="w-80 h-80" />
            )}
          </div>
          
          <div className="space-y-10 relative z-10">
            <div className="flex items-center gap-6">
               <div className="w-20 h-16 bg-white rounded-3xl shadow-xl border border-gray-50 flex items-center justify-center p-4 rotate-[-3deg]">
                 {branding.logoUrl ? (
                   <img src={branding.logoUrl} alt={branding.companyName} className="max-w-full max-h-full object-contain" />
                 ) : (
                   <Briefcase className="w-10 h-10 text-gray-200" />
                 )}
               </div>
               <div className="flex flex-col">
                 <span className="text-[12px] font-black text-blue-500 uppercase tracking-[0.5em] mb-2">{branding.companyName} SECURE VERDICT</span>
                 <h1 className="text-5xl font-black text-gray-900 tracking-tighter uppercase italic">Diagnostic Synthesis</h1>
               </div>
            </div>
            
            <div className="flex flex-wrap items-center gap-5 pt-8">
              <div className={`inline-flex items-center gap-4 px-10 py-4 rounded-3xl border-2 font-black text-sm uppercase tracking-[0.2em] shadow-lg ${getVerdictClass(report.verdict)}`}>
                <Target className="w-5 h-5" /> Recommended Path: {report.verdict}
              </div>
              <div className="inline-flex items-center gap-4 px-10 py-4 rounded-3xl border-2 border-gray-100 bg-gray-50 text-gray-500 font-black text-sm uppercase tracking-[0.2em]">
                <ShieldCheck className="w-5 h-5" /> Logic Verified
              </div>
            </div>

            <div className="bg-linear-to-br from-blue-50 to-indigo-50 border border-blue-100 p-10 rounded-[3rem] space-y-5 shadow-inner">
               <h4 className="text-[11px] font-black text-blue-600 uppercase tracking-widest flex items-center gap-3">
                 <Sparkles className="w-5 h-5" /> Executive Intelligence Summary
               </h4>
               <p className="text-gray-700 text-lg leading-relaxed font-medium italic">
                 "{report.hiringRecommendation}"
               </p>
            </div>
          </div>
        </div>

        <div className="bg-gray-950 p-16 rounded-[4rem] shadow-2xl text-white flex flex-col items-center justify-center space-y-12 relative overflow-hidden animate-float">
          <div className="absolute inset-0 animate-shimmer opacity-10" />
          <div className="relative w-64 h-64 flex items-center justify-center">
            <svg className="absolute inset-0 w-full h-full transform -rotate-90">
              <circle cx="128" cy="128" r="110" stroke="rgba(255,255,255,0.05)" strokeWidth="16" fill="transparent" />
              <circle 
                cx="128" cy="128" r="110" stroke="#3b82f6" strokeWidth="16" fill="transparent" 
                strokeDasharray={691} strokeDashoffset={691 - (691 * report.overallScore) / 100}
                strokeLinecap="round"
                className="transition-all duration-2000 ease-out"
                style={{ filter: 'drop-shadow(0 0 10px rgba(59, 130, 246, 0.5))' }}
              />
            </svg>
            <div className="flex flex-col items-center justify-center relative">
              <span className="text-[100px] font-black tracking-tighter leading-none italic bg-clip-text text-transparent bg-linear-to-r from-blue-400 to-blue-600">{report.overallScore}</span>
              <span className="text-[11px] font-black opacity-30 uppercase tracking-[0.5em] mt-2">Readiness Index</span>
            </div>
          </div>
          <div className="text-center space-y-4">
             <div className="px-8 py-3 bg-white/5 rounded-2xl border border-white/10 inline-block shadow-2xl">
                <span className="text-[10px] font-black uppercase tracking-[0.5em] text-blue-400">Validated Results</span>
             </div>
          </div>
        </div>
      </div>

      {/* Skills Matrix & Trend Table */}
      <div className="grid lg:grid-cols-2 gap-10">
        <div className="bg-white p-12 rounded-[3.5rem] shadow-2xl shadow-blue-500/5 border border-gray-50 space-y-10 group">
          <h3 className="text-[11px] font-black text-gray-900 uppercase tracking-[0.5em] flex items-center gap-4">
            <div className="p-2 bg-blue-50 rounded-xl text-blue-500 group-hover:rotate-12 transition-transform">
              <BarChart3 className="w-6 h-6" />
            </div>
            Skill Breakdown Matrix
          </h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={report.skillBreakdown} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#f1f5f9" />
                <XAxis type="number" domain={[0, 100]} hide />
                <YAxis dataKey="skill" type="category" width={120} tick={{ fill: '#64748b', fontSize: 11, fontWeight: '900' }} axisLine={false} tickLine={false} />
                <Tooltip cursor={{fill: 'transparent'}} contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.1)' }} />
                <Bar dataKey="score" fill="#3b82f6" radius={[0, 12, 12, 0]} barSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-12 rounded-[3.5rem] shadow-2xl shadow-emerald-500/5 border border-gray-50 flex flex-col space-y-10 group">
           <h3 className="text-[11px] font-black text-gray-900 uppercase tracking-[0.5em] flex items-center gap-4">
             <div className="p-2 bg-emerald-50 rounded-xl text-emerald-500 group-hover:scale-110 transition-transform">
               <TrendingUp className="w-6 h-6" />
             </div>
             Adaptive Performance Curve
           </h3>
           <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={report.timelineData}>
                <defs>
                  <linearGradient id="colorCurve" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="questionIndex" hide />
                <YAxis domain={[0, 10]} hide />
                <Tooltip contentStyle={{ borderRadius: '24px', border: 'none', padding: '16px', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.1)' }} />
                <Area type="monotone" dataKey="score" stroke="#10b981" strokeWidth={6} fill="url(#colorCurve)" />
              </AreaChart>
            </ResponsiveContainer>
           </div>
        </div>
      </div>

      {/* Actionable Feedback Logs */}
      <div className="bg-white rounded-[4rem] shadow-2xl shadow-blue-500/5 border border-gray-100 overflow-hidden">
        <div className="px-16 py-10 bg-gray-50/50 border-b border-gray-100 flex justify-between items-center">
          <div className="flex items-center gap-6">
            <FileText className="w-8 h-8 text-gray-400" />
            <h3 className="text-sm font-black text-gray-900 uppercase tracking-[0.5em]">Granular Trial Parameters</h3>
          </div>
        </div>
        <div className="p-8 space-y-6">
          {history.map((turn, i) => {
            const score = turn.evaluation?.score || 0;
            const scoreStyles = getScoreStyles(score);
            return (
              <div key={i} className={`transition-all border-l-[12px] ${scoreStyles.border} ${scoreStyles.lightBg} rounded-[3rem] overflow-hidden shadow-sm hover:shadow-xl group mb-4`}>
                <button 
                  onClick={() => setExpandedIndex(expandedIndex === i ? null : i)}
                  className="w-full px-12 py-10 flex items-center justify-between text-left group"
                >
                  <div className="flex items-center gap-12 flex-1">
                    <div className="relative shrink-0">
                      <div className={`w-20 h-20 rounded-[2rem] flex items-center justify-center font-black text-3xl transition-transform group-hover:scale-110 shadow-2xl ${scoreStyles.bg} ${scoreStyles.text} rotate-[-4deg]`}>
                        {score}
                      </div>
                      <div className={`absolute -top-3 -right-3 w-8 h-8 rounded-full border-4 border-white ${scoreStyles.pip} flex items-center justify-center shadow-lg text-white`}>
                        {scoreStyles.icon}
                      </div>
                    </div>

                    <div className="flex-1 min-w-0 space-y-4">
                      <div className="flex items-center gap-4 flex-wrap">
                        <span className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] ${scoreStyles.bg} ${scoreStyles.text}`}>
                          {scoreStyles.label}
                        </span>
                        <span className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] bg-white border ${scoreStyles.border} ${scoreStyles.lightText}`}>
                          {scoreStyles.tag}
                        </span>
                        <div className="w-1.5 h-1.5 bg-gray-300 rounded-full" />
                        <span className="text-[11px] font-black text-gray-400 uppercase tracking-widest">{turn.question.difficulty} Challenge</span>
                      </div>
                      
                      <p className="text-2xl font-black text-gray-900 leading-tight group-hover:text-blue-600 transition-colors truncate pr-10">
                        {turn.question.text}
                      </p>
                    </div>
                  </div>
                  <div className={`p-4 rounded-full transition-all ${expandedIndex === i ? 'bg-blue-600 text-white rotate-180' : 'bg-white text-gray-300 group-hover:text-gray-900 shadow-md'}`}>
                    <ChevronDown className="w-6 h-6" />
                  </div>
                </button>
                
                {expandedIndex === i && (
                  <div className="px-12 pb-16 pt-6 space-y-12 animate-in slide-in-from-top-8 duration-500">
                    <div className="grid grid-cols-2 lg:grid-cols-5 gap-6">
                      {Object.entries(turn.evaluation?.parameters || {}).map(([key, val]) => {
                        const paramStyles = getScoreStyles(val as number);
                        return (
                          <div key={key} className={`p-8 bg-white rounded-[2.5rem] text-center space-y-4 border border-gray-100 shadow-xl transition-all hover:-translate-y-2`}>
                            <div className="flex flex-col items-center gap-2">
                              {key === 'accuracy' && <ShieldCheck className="w-5 h-5 text-gray-300" />}
                              {key === 'clarity' && <Gauge className="w-5 h-5 text-gray-300" />}
                              {key === 'timeEfficiency' && <Timer className="w-5 h-5 text-gray-300" />}
                              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">{key.replace(/([A-Z])/g, ' $1')}</span>
                            </div>
                            <div className="relative">
                               <p className={`text-3xl font-black ${paramStyles.lightText}`}>{val}<span className="text-[12px] opacity-30">/10</span></p>
                               <div className="w-full h-2 bg-gray-100 rounded-full mt-4 overflow-hidden">
                                  <div className={`h-full ${paramStyles.barColor}`} style={{ width: `${(val as number) * 10}%` }} />
                               </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <div className="bg-white/90 p-12 rounded-[3.5rem] border border-gray-100 shadow-inner relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-48 h-48 bg-blue-500/5 blur-[50px] -mr-24 -mt-24" />
                      <h4 className="text-[11px] font-black text-gray-400 uppercase tracking-[0.4em] mb-8 flex items-center gap-3">
                        <Sparkles className="w-5 h-5 text-blue-500" /> Cognitive Critique Breakdown
                      </h4>
                      <p className="text-gray-700 leading-relaxed text-2xl font-medium italic relative z-10">
                        "{turn.evaluation?.feedback}"
                      </p>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Hiring Synthesis & Revision Plan */}
      <div className="grid lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 bg-gray-950 p-16 rounded-[4.5rem] text-white flex flex-col space-y-12 shadow-[0_50px_100px_-20px_rgba(0,0,0,0.4)] relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-blue-600/10 blur-[150px] -mr-80 -mt-80 group-hover:scale-110 transition-transform duration-[3s]" />
          <div className="relative z-10 space-y-2">
            <h3 className="text-4xl font-black tracking-tighter uppercase italic">Mandatory Action Protocol</h3>
            <p className="text-gray-500 text-sm font-bold uppercase tracking-widest stagger-1">Strategic Revision Roadmap</p>
          </div>
          <div className="grid sm:grid-cols-2 gap-6 relative z-10 stagger-2">
            {report.suggestions.map((s, i) => (
              <div key={i} className="bg-white/5 border border-white/10 p-8 rounded-[2.5rem] text-sm leading-relaxed text-gray-300 flex items-start gap-6 hover:bg-white/10 transition-all group/item">
                <div className="w-12 h-12 rounded-2xl bg-linear-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-black flex-shrink-0 shadow-lg group-hover/item:scale-110 transition-transform">0{i+1}</div>
                <span className="font-medium">{s}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="bg-linear-to-br from-blue-600 to-indigo-700 p-16 rounded-[4.5rem] text-white flex flex-col items-center justify-center space-y-10 text-center shadow-2xl animate-float">
          <div className="p-6 bg-white/10 rounded-[2.5rem] backdrop-blur-xl border border-white/20 shadow-2xl stagger-1">
            <RotateCcw className="w-14 h-14" />
          </div>
          <div className="space-y-3 stagger-2">
            <h4 className="text-3xl font-black uppercase tracking-tighter leading-tight italic">Purge &<br/>Recalibrate</h4>
            <p className="text-white/50 text-[11px] font-bold uppercase tracking-[0.4em]">Initialize Fresh Simulation</p>
          </div>
          <button 
            onClick={onReset} 
            className="colorful-btn w-full py-7 bg-white text-blue-600 font-black rounded-3xl shadow-2xl hover:scale-105 active:scale-95 transition-all text-[12px] uppercase tracking-[0.4em] relative overflow-hidden group/btn stagger-3"
          >
            <span className="relative z-10 text-white">New Neural Loop</span>
          </button>
        </div>
      </div>
    </div>
  );
};
