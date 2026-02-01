import React, { useState, useEffect, useRef } from 'react';
import { Send, Terminal, Mic, MicOff, Code2, Building, Activity, Zap, Shield, Camera, Layout, Eye, Volume2, CheckCircle, Flag, Keyboard, AudioLines, ChevronRight, Loader2, Sparkles, BrainCircuit } from 'lucide-react';
import { Timer } from './Timer';
import { Question, InterviewTurn, Difficulty, Branding, Persona, PERSONA_CONFIGS } from '../types';

interface InterviewSessionProps {
  currentQuestion: Question;
  branding: Branding;
  persona: Persona;
  onSubmit: (answer: string, code: string, timeTaken: number) => void;
  onAdvance: () => void;
  isNextReady: boolean;
  onFinish: () => void;
  isLoading: boolean;
  history: InterviewTurn[];
  isSpeaking: boolean;
}

type InputMode = 'keyboard' | 'voice';

export const InterviewSession: React.FC<InterviewSessionProps> = ({ 
  currentQuestion, 
  branding,
  persona,
  onSubmit, 
  onAdvance,
  isNextReady,
  onFinish,
  isLoading,
  history,
  isSpeaking
}) => {
  const [answer, setAnswer] = useState('');
  const [code, setCode] = useState('');
  const [inputMode, setInputMode] = useState<InputMode>('keyboard');
  const [startTime, setStartTime] = useState(Date.now());
  const [isRecording, setIsRecording] = useState(false);
  const [showScratchpad, setShowScratchpad] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const recognitionRef = useRef<any>(null);
  const [micStream, setMicStream] = useState<MediaStream | null>(null);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  
  const config = PERSONA_CONFIGS[persona];

  useEffect(() => {
    setStartTime(Date.now());
    setHasSubmitted(false);
    setAnswer('');
    setCode('');
    if (currentQuestion.needsCode) setShowScratchpad(true);
    
    navigator.mediaDevices.getUserMedia({ video: true, audio: false })
      .then(stream => { if (videoRef.current) videoRef.current.srcObject = stream; })
      .catch(err => console.error("Camera access denied", err));

    return () => {
      if (videoRef.current?.srcObject) {
        (videoRef.current.srcObject as MediaStream).getTracks().forEach(track => track.stop());
      }
      stopMic();
    };
  }, [currentQuestion.id, currentQuestion.needsCode]);

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      
      recognitionRef.current.onresult = (event: any) => {
        let finalTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          }
        }
        if (finalTranscript) {
          setAnswer(prev => (prev.trim() + ' ' + finalTranscript).trim());
        }
      };

      recognitionRef.current.onend = () => {
        if (isRecording && inputMode === 'voice') {
          try {
            recognitionRef.current.start();
          } catch (e) {
            console.error("Speech Recognition restart failed", e);
          }
        }
      };

      recognitionRef.current.onerror = (event: any) => {
        console.error("Speech Recognition Error:", event.error);
        if (event.error !== 'no-speech') {
          setIsRecording(false);
        }
      };
    }
  }, [isRecording, inputMode]);

  const stopMic = () => {
    if (micStream) {
      micStream.getTracks().forEach(track => track.stop());
      setMicStream(null);
    }
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    setIsRecording(false);
  };

  const requestMicAccess = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      setMicStream(stream);
      return true;
    } catch (err) {
      console.error("Microphone access denied", err);
      return false;
    }
  };

  const handleModeToggle = async (mode: InputMode) => {
    if (mode === 'voice') {
      const hasAccess = await requestMicAccess();
      if (hasAccess) {
        setInputMode('voice');
        setIsRecording(true);
        recognitionRef.current?.start();
      }
    } else {
      stopMic();
      setInputMode('keyboard');
    }
  };

  const toggleRecording = async () => {
    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
    } else {
      if (!micStream) {
        const hasAccess = await requestMicAccess();
        if (!hasAccess) return;
      }
      setIsRecording(true);
      recognitionRef.current?.start();
    }
  };

  const handleSubmit = () => {
    if (isLoading || hasSubmitted) return;
    const timeTaken = Math.floor((Date.now() - startTime) / 1000);
    setHasSubmitted(true);
    onSubmit(answer, code, timeTaken);
    if (inputMode === 'voice') {
      stopMic();
    }
  };

  const handleNext = () => {
    if (!isNextReady) return;
    onAdvance();
  };

  const getPersonaSpeechAnimation = () => {
    if (!isSpeaking) return '';
    switch(persona) {
      case 'Griller': return 'ai-speech-griller';
      case 'Pragmatist': return 'ai-speech-pragmatist';
      case 'Visionary': return 'ai-speech-visionary';
      default: return 'ai-speech-pragmatist';
    }
  };

  return (
    <div className="max-w-[1700px] mx-auto px-6 space-y-10 animate-in fade-in slide-in-from-bottom-12 duration-1000 pb-24">
      
      {/* Secure Session Bar */}
      <div className="bg-gray-950 rounded-[3rem] p-7 flex items-center justify-between border border-gray-800 shadow-[0_30px_60px_-15px_rgba(0,0,0,0.6)] relative overflow-hidden">
        <div className="absolute inset-0 animate-shimmer opacity-10 pointer-events-none" />
        <div className="flex items-center gap-10 relative z-10">
          <div className="bg-white p-3.5 rounded-[1.2rem] shadow-2xl flex items-center justify-center w-18 h-16 overflow-hidden rotate-[-3deg] transition-all hover:rotate-0 hover:scale-110 cursor-pointer">
            {branding.logoUrl ? (
              <img src={branding.logoUrl} alt={branding.companyName} className="max-w-full max-h-full object-contain" />
            ) : (
              <Building className="w-8 h-8 text-gray-400" />
            )}
          </div>
          <div className="h-12 w-px bg-gray-800" />
          <div className="flex flex-col">
             <div className="flex items-center gap-2 mb-1.5">
               <span className="text-[12px] font-bold text-gray-500 uppercase tracking-[0.4em] leading-none">{branding.companyName}</span>
               <span className="text-[14px] font-black text-white uppercase tracking-[0.5em] leading-none">BIOMETRIC SESSION</span>
             </div>
             <span className="flex items-center gap-3 text-[11px] font-black text-indigo-400 uppercase tracking-widest">
               <div className="w-2 h-2 rounded-full bg-indigo-500 animate-ping" /> INTERVIEW CHANNEL: <span className="text-white ml-1">SECURE</span>
             </span>
          </div>
        </div>
        <div className="flex items-center gap-6 relative z-10">
          <div className="hidden lg:flex items-center gap-3 bg-white/5 px-8 py-3 rounded-full border border-white/10 shadow-inner">
            <BrainCircuit className="w-5 h-5 text-indigo-500 animate-pulse" />
            <span className="text-[11px] font-black text-gray-400 uppercase tracking-widest">Neural Link: <span className="text-indigo-400">v4.22</span></span>
          </div>
          <button 
            onClick={() => setShowScratchpad(!showScratchpad)}
            className={`p-4 rounded-2xl transition-all border group relative overflow-hidden ${showScratchpad ? 'bg-indigo-600 border-indigo-500 text-white shadow-[0_0_30px_rgba(79,70,229,0.5)] scale-110' : 'bg-gray-900 border-gray-800 text-gray-500 hover:text-white hover:border-gray-600'}`}
          >
            <Code2 className="w-7 h-7 relative z-10 transition-transform group-hover:scale-110" />
            <div className="absolute inset-0 bg-white/10 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
          </button>
        </div>
      </div>

      <div className={`grid grid-cols-1 ${showScratchpad ? 'lg:grid-cols-12' : 'lg:grid-cols-10'} gap-12`}>
        
        <div className={`${showScratchpad ? 'lg:col-span-8' : 'lg:col-span-10'} space-y-12`}>
          <div className="grid md:grid-cols-2 gap-10">
            {/* Candidate Uplink Visual */}
            <div className="relative aspect-video bg-black rounded-[4rem] overflow-hidden border-2 border-gray-900 shadow-2xl group animate-float stagger-1">
              <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover opacity-75 grayscale hover:grayscale-0 transition-all duration-700" />
              <div className="absolute inset-0 bg-linear-to-t from-black/90 via-transparent to-transparent pointer-events-none" />
              <div className="absolute bottom-10 left-10 flex items-center gap-5 px-7 py-4 bg-white/10 backdrop-blur-3xl rounded-3xl border border-white/10 shadow-2xl">
                <div className="flex gap-2 h-5 items-center">
                  {[...Array(6)].map((_, i) => (
                    <div key={i} className="w-1.5 h-full bg-blue-500 rounded-full animate-bounce shadow-[0_0_10px_rgba(59,130,246,0.5)]" style={{ animationDelay: `${i * 120}ms` }} />
                  ))}
                </div>
                <span className="text-[12px] font-black text-white uppercase tracking-[0.4em]">LIVE <span className="text-blue-400">UPLINK</span></span>
              </div>
            </div>

            {/* AI Evaluator Core */}
            <div className={`relative aspect-video ${config.bgColor} rounded-[4rem] overflow-hidden border-2 ${config.accent} shadow-2xl flex flex-col items-center justify-center transition-all duration-1000 stagger-1 group/ai`}>
              <div className="absolute inset-0 opacity-15 mix-blend-overlay animate-shimmer pointer-events-none" />
              <div className="relative flex flex-col items-center gap-12 z-10">
                <div className="relative">
                  {/* Thinking Ring */}
                  {isLoading && (
                    <div className="absolute -inset-8 pointer-events-none">
                      <svg className="w-full h-full animate-thinking-ring" viewBox="0 0 100 100">
                        <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="280" className={`${config.color}`} />
                      </svg>
                    </div>
                  )}

                  {isSpeaking && (
                    <>
                      <div className={`absolute -inset-16 rounded-[4rem] ${config.color.replace('text', 'bg')} opacity-10 animate-ping`} />
                      <div className={`absolute -inset-24 rounded-[5rem] ${config.color.replace('text', 'bg')} opacity-5 animate-pulse`} />
                    </>
                  )}

                  {/* Layered Persona Avatar */}
                  <div className={`w-48 h-48 rounded-[3.5rem] flex items-center justify-center border-4 ${config.accent} 
                    ${isSpeaking ? 'scale-110 shadow-[0_0_80px_rgba(99,102,241,0.5)] ring-12 ring-white' : ''} 
                    ${isLoading ? 'scale-105 shadow-[0_0_40px_rgba(99,102,241,0.2)]' : 'shadow-xl'}
                    transition-all duration-700 bg-white relative z-10 overflow-hidden rotate-[3deg] group-hover/ai:rotate-0`}>
                    
                    <div className={`w-full h-full flex items-center justify-center transition-all duration-500 
                      ${!isSpeaking && !isLoading ? 'ai-idle-breathe' : ''} 
                      ${isLoading ? 'ai-processing-neural' : ''}
                      ${getPersonaSpeechAnimation()}`}>
                      
                      <div className="ai-idle-blink">
                        {persona === 'Griller' ? <Shield className={`w-24 h-24 ${config.color}`} /> :
                         persona === 'Visionary' ? <Activity className={`w-24 h-24 ${config.color}`} /> :
                         <Zap className={`w-24 h-24 ${config.color}`} />}
                      </div>
                    </div>
                  </div>
                </div>
                <div className="text-center space-y-3">
                  <span className={`text-[16px] font-black uppercase tracking-[0.6em] ${config.color} ${isLoading || isSpeaking ? 'animate-pulse' : ''}`}>
                    {isLoading ? 'Neural Processing...' : `${persona.toUpperCase()} ENGINE`}
                  </span>
                  <div className="flex justify-center gap-2 opacity-50">
                    {[...Array(10)].map((_, i) => (
                      <div 
                        key={i} 
                        className={`w-2 h-2 rounded-full ${config.color.replace('text', 'bg')} ${isSpeaking || isLoading ? 'animate-bounce' : ''}`} 
                        style={{ animationDelay: `${i * 80}ms` }} 
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-[5rem] shadow-2xl border border-gray-50 overflow-hidden relative group stagger-2 animate-in fade-in slide-in-from-bottom-12">
             <div className="p-24 space-y-16">
                <Timer duration={currentQuestion.timeLimit} onTimeUp={handleSubmit} isActive={!isLoading && !isSpeaking && !hasSubmitted} />
                
                <div className="space-y-12">
                  <div className="flex gap-4 items-center stagger-1">
                    <span className="px-6 py-2 bg-gray-950 text-white rounded-2xl text-[12px] font-black uppercase tracking-widest shadow-xl">{currentQuestion.difficulty} LEVEL</span>
                    <span className="px-6 py-2 bg-linear-to-r from-blue-600 to-indigo-700 text-white rounded-2xl text-[12px] font-black uppercase tracking-widest shadow-xl">{currentQuestion.type} PROMPT</span>
                  </div>
                  <p className={`text-6xl font-black text-gray-900 leading-[1.1] tracking-tighter transition-all duration-1000 stagger-2 ${hasSubmitted ? 'opacity-20 blur-[8px]' : 'opacity-100'}`}>
                    {currentQuestion.text}
                  </p>
                </div>

                {!hasSubmitted ? (
                  <div className="space-y-14 pt-16 border-t border-gray-100 animate-in slide-in-from-bottom-10 duration-700">
                    <div className="flex items-center gap-6 bg-gray-50 p-3 rounded-[3rem] border border-gray-200 w-fit shadow-inner stagger-3">
                      <button 
                        onClick={() => handleModeToggle('keyboard')} 
                        className={`flex items-center gap-4 px-12 py-5 rounded-[2.2rem] text-[13px] font-black uppercase tracking-widest transition-all ${inputMode === 'keyboard' ? 'btn-vibrant-transmit text-white shadow-2xl scale-105' : 'text-gray-400 hover:text-gray-700'}`}
                      >
                        <Keyboard className="w-7 h-7" /> Keyboard Matrix
                      </button>
                      <button 
                        onClick={() => handleModeToggle('voice')} 
                        className={`flex items-center gap-4 px-12 py-5 rounded-[2.2rem] text-[13px] font-black uppercase tracking-widest transition-all ${inputMode === 'voice' ? 'btn-vibrant-next text-white shadow-2xl scale-105' : 'text-gray-400 hover:text-gray-700'}`}
                      >
                        <Mic className="w-7 h-7" /> Biometric Voice
                      </button>
                    </div>

                    <div className="relative group transition-all duration-700 stagger-3">
                      <div className="absolute inset-0 bg-linear-to-r from-indigo-600 via-purple-600 to-pink-600 rounded-[4.5rem] opacity-0 group-focus-within:opacity-[0.08] transition-opacity blur-2xl" />
                      {inputMode === 'keyboard' ? (
                        <textarea
                          className="w-full h-64 p-14 bg-gray-50/70 border-3 border-transparent rounded-[4.5rem] outline-none focus:bg-white focus:border-indigo-500/10 text-4xl text-gray-800 placeholder-gray-300 transition-all resize-none font-semibold scrollbar-hide shadow-inner"
                          placeholder="Initialize technical transmission..."
                          value={answer}
                          onChange={(e) => setAnswer(e.target.value)}
                        />
                      ) : (
                        <div className="w-full min-h-[300px] p-20 bg-gray-950 rounded-[4.5rem] flex flex-col items-center justify-center text-center shadow-[inset_0_15px_50px_rgba(0,0,0,0.6)] relative overflow-hidden">
                           <div className="absolute inset-0 animate-shimmer opacity-15 pointer-events-none" />
                           {isRecording && <div className="flex gap-4 mb-16 h-24 items-center relative z-10">{[...Array(20)].map((_, i) => <div key={i} className="w-3.5 bg-blue-500 rounded-full animate-pulse shadow-[0_0_25px_rgba(59,130,246,0.6)]" style={{ height: `${Math.random()*100 + 20}%`, animationDelay: `${i*50}ms` }} />)}</div>}
                           <p className="text-blue-100 text-4xl font-black italic relative z-10 leading-relaxed drop-shadow-lg">"{answer || "Waiting for signal input..."}"</p>
                           <button onClick={toggleRecording} className={`btn-vibrant-transmit btn-glow mt-12 flex items-center gap-6 px-16 py-6 rounded-full text-[14px] font-black uppercase tracking-[0.5em] text-white relative z-10 active:scale-95 transition-all`}>
                              {isRecording ? <MicOff className="w-7 h-7" /> : <Mic className="w-7 h-7" />} {isRecording ? "Terminate Uplink" : "Initialize Signal Capture"}
                           </button>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-12 pt-4">
                      <button 
                        onClick={onFinish} 
                        className="btn-vibrant-terminate btn-glow flex items-center gap-6 px-14 py-7 text-white font-black text-[13px] uppercase tracking-[0.5em] rounded-[2.5rem] transition-all shadow-[0_20px_50px_-10px_rgba(244,63,94,0.4)] active:scale-95 hover:scale-105"
                      >
                        <Flag className="w-7 h-7" /> FINISH INTERVIEW
                      </button>
                      <button
                        onClick={handleSubmit}
                        disabled={isLoading || (answer.trim().length < 5 && code.trim().length < 5)}
                        className="btn-vibrant-transmit btn-glow flex items-center gap-7 px-24 py-8 text-white rounded-full font-black shadow-[0_20px_50px_-10px_rgba(99,102,241,0.5)] transition-all disabled:opacity-30 disabled:grayscale text-[16px] uppercase tracking-[0.5em] active:scale-95 hover:scale-105"
                      >
                        SUBMIT ANSWER <Send className="w-7 h-7" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="pt-32 border-t border-gray-100 flex flex-col items-center gap-14 animate-in zoom-in-95 duration-1000">
                    <div className="flex flex-col items-center gap-8 text-center">
                      <div className={`w-40 h-40 rounded-[3.5rem] flex items-center justify-center shadow-[0_30px_80px_-10px_rgba(59,130,246,0.4)] transition-all duration-700 ${isLoading ? 'bg-blue-50 text-blue-600 animate-pulse' : 'bg-emerald-500 text-white animate-bounce'}`}>
                        {isLoading ? <Loader2 className="w-20 h-20 animate-spin" /> : <CheckCircle className="w-20 h-20" />}
                      </div>
                      <div className="space-y-4">
                        <p className="text-[18px] font-black text-gray-900 uppercase tracking-[0.6em] animate-shimmer">
                          {isLoading ? "ANALYZING LOGIC COHESION" : "TRANSMISSION VERIFIED"}
                        </p>
                        <p className="text-gray-400 text-lg">Synchronizing metadata with evaluation core...</p>
                      </div>
                    </div>

                    <button
                      onClick={handleNext}
                      disabled={!isNextReady}
                      className={`btn-vibrant-next btn-glow flex items-center gap-10 px-40 py-12 rounded-[4rem] font-black transition-all shadow-[0_40px_100px_-20px_rgba(6,182,212,0.4)] uppercase tracking-[0.6em] text-2xl group active:scale-95 hover:scale-105 ${
                        isNextReady 
                        ? 'text-white' 
                        : 'opacity-30 grayscale cursor-not-allowed text-gray-400'
                      }`}
                    >
                      {isNextReady ? "NEXT QUESTION" : "STAND BY..."} 
                      <ChevronRight className={`w-10 h-10 transition-transform group-hover:translate-x-5`} />
                    </button>
                  </div>
                )}
             </div>
          </div>
        </div>

        {/* Scratchpad Sandbox */}
        {showScratchpad && (
          <div className="lg:col-span-4 h-full min-h-[900px] animate-in slide-in-from-right-16 duration-1000 stagger-3">
             <div className="bg-gray-950 rounded-[5rem] shadow-[0_60px_120px_-30px_rgba(0,0,0,0.6)] h-full flex flex-col border border-gray-800 overflow-hidden group">
                <div className="px-14 py-12 bg-gray-900 border-b border-gray-800 flex items-center justify-between">
                  <div className="flex gap-4">
                    <div className="w-5 h-5 rounded-full bg-rose-500 shadow-[0_0_20px_rgba(244,63,94,0.6)]" />
                    <div className="w-5 h-5 rounded-full bg-amber-500 shadow-[0_0_20px_rgba(245,158,11,0.6)]" />
                    <div className="w-5 h-5 rounded-full bg-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.6)]" />
                  </div>
                  <span className="text-[12px] font-black text-gray-600 uppercase tracking-[0.6em]">KERNEL TERMINAL <span className="text-white">v4.22</span></span>
                </div>
                <div className="flex-1 relative">
                  <div className="absolute inset-0 animate-shimmer opacity-10 pointer-events-none" />
                  <textarea
                    className={`w-full h-full p-16 bg-transparent text-emerald-400 font-mono text-xl outline-none resize-none placeholder-gray-800 leading-relaxed scrollbar-hide focus:bg-white/[0.02] transition-colors ${hasSubmitted ? 'opacity-30 grayscale' : ''}`}
                    placeholder="// Initialize technical implementation matrix..."
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    readOnly={hasSubmitted}
                  />
                </div>
                <div className="px-14 py-10 bg-gray-900/50 border-t border-gray-800 flex justify-between items-center">
                   <div className="flex items-center gap-5">
                      <Sparkles className="w-6 h-6 text-emerald-500/40" />
                      <span className="text-[11px] font-black text-gray-700 uppercase tracking-[0.4em] italic">ROOT_ACCESS: <span className="text-emerald-500">GRANTED</span> // SESSION_ENCRYPTED</span>
                   </div>
                </div>
             </div>
          </div>
        )}
      </div>
    </div>
  );
};