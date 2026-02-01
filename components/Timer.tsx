import React, { useEffect, useState } from 'react';
import { Layers, Clock, Hash } from 'lucide-react';

interface TimerProps {
  duration: number;
  onTimeUp: () => void;
  isActive: boolean;
}

type TimerStyle = 'minimalist' | 'digital' | 'analog';

export const Timer: React.FC<TimerProps> = ({ duration, onTimeUp, isActive }) => {
  const [timeLeft, setTimeLeft] = useState(duration);
  const [timerStyle, setTimerStyle] = useState<TimerStyle>('minimalist');

  useEffect(() => {
    setTimeLeft(duration);
  }, [duration]);

  useEffect(() => {
    if (!isActive || timeLeft <= 0) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          onTimeUp();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isActive, timeLeft, onTimeUp]);

  const percentage = (timeLeft / duration) * 100;
  const isUrgent = timeLeft < 10;
  const isWarning = timeLeft < 30;

  const getColorClass = () => {
    if (isUrgent) return 'text-rose-500';
    if (isWarning) return 'text-amber-500';
    return 'text-indigo-600';
  };

  const getBgClass = () => {
    if (isUrgent) return 'bg-rose-500';
    if (isWarning) return 'bg-amber-500';
    return 'bg-indigo-600';
  };

  const toggleStyle = () => {
    setTimerStyle((prev) => {
      if (prev === 'minimalist') return 'digital';
      if (prev === 'digital') return 'analog';
      return 'minimalist';
    });
  };

  return (
    <div className="relative group/timer">
      {/* Style Switcher */}
      <button 
        onClick={toggleStyle}
        className="absolute -top-10 right-0 p-2 text-slate-300 hover:text-indigo-500 transition-colors opacity-0 group-hover/timer:opacity-100 flex items-center gap-2 text-[10px] font-black uppercase tracking-widest"
      >
        {timerStyle === 'minimalist' && <Layers className="w-3.5 h-3.5" />}
        {timerStyle === 'digital' && <Hash className="w-3.5 h-3.5" />}
        {timerStyle === 'analog' && <Clock className="w-3.5 h-3.5" />}
        Switch Style
      </button>

      {timerStyle === 'minimalist' && (
        <div className="w-full space-y-3 animate-in fade-in slide-in-from-top-2">
          <div className="flex justify-between items-end">
            <div className="space-y-1">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Temporal Delta</span>
              <div className={`text-4xl font-black tabular-nums tracking-tighter ${getColorClass()} ${isUrgent ? 'animate-pulse' : ''}`}>
                {timeLeft}<span className="text-sm opacity-30 ml-1">s</span>
              </div>
            </div>
            <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">
              Limit: {duration}s
            </span>
          </div>
          <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden shadow-inner">
            <div 
              className={`h-full transition-all duration-1000 ease-linear ${getBgClass()} shadow-[0_0_10px_rgba(79,70,229,0.3)]`} 
              style={{ width: `${percentage}%` }}
            />
          </div>
        </div>
      )}

      {timerStyle === 'digital' && (
        <div className="w-full bg-slate-950 p-8 rounded-[2rem] border border-slate-800 shadow-2xl flex items-center justify-between animate-in zoom-in-95">
          <div className="space-y-1">
            <span className="text-[9px] font-black text-indigo-500 uppercase tracking-[0.4em]">Countdown Matrix</span>
            <div className={`font-mono text-6xl font-black tabular-nums leading-none ${getColorClass()} filter drop-shadow-[0_0_8px_currentColor]`}>
              {timeLeft.toString().padStart(2, '0')}
            </div>
          </div>
          <div className="h-16 w-1 bg-slate-800 rounded-full" />
          <div className="text-right">
            <span className="text-[9px] font-black text-slate-600 uppercase tracking-[0.4em] block mb-1">Status</span>
            <div className={`text-[11px] font-black uppercase tracking-widest ${isUrgent ? 'text-rose-500' : 'text-emerald-500'}`}>
              {isUrgent ? 'CRITICAL' : 'OPTIMAL'}
            </div>
          </div>
        </div>
      )}

      {timerStyle === 'analog' && (
        <div className="flex items-center gap-8 animate-in slide-in-from-left-4">
          <div className="relative w-24 h-24 flex items-center justify-center shrink-0">
            <svg className="absolute inset-0 w-full h-full transform -rotate-90">
              <circle 
                cx="48" cy="48" r="40" 
                stroke="currentColor" 
                strokeWidth="8" 
                fill="transparent" 
                className="text-slate-100"
              />
              <circle 
                cx="48" cy="48" r="40" 
                stroke="currentColor" 
                strokeWidth="8" 
                fill="transparent" 
                strokeDasharray={251} 
                strokeDashoffset={251 - (251 * percentage) / 100}
                strokeLinecap="round"
                className={`transition-all duration-1000 ease-linear ${getColorClass()}`}
                style={{ filter: isUrgent ? 'drop-shadow(0 0 5px currentColor)' : 'none' }}
              />
            </svg>
            <span className={`relative z-10 font-black text-2xl tabular-nums ${getColorClass()}`}>
              {timeLeft}
            </span>
          </div>
          <div className="space-y-2">
            <h4 className="text-[12px] font-black text-slate-900 uppercase tracking-[0.2em]">Analog Chronometer</h4>
            <p className="text-[10px] text-slate-400 font-medium uppercase tracking-widest leading-relaxed">
              Real-time processing window<br/>
              <span className="text-indigo-500">{duration}s TOTAL SESSION</span>
            </p>
          </div>
        </div>
      )}
    </div>
  );
};