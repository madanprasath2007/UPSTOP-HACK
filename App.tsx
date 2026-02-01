
import React, { useState, useEffect, useRef } from 'react';
import { SetupView } from './components/SetupView';
import { InterviewSession } from './components/InterviewSession';
import { ResultsView } from './components/ResultsView';
import { InterviewService } from './services/geminiService';
import { InterviewStatus, Question, InterviewTurn, FinalReport, AIResponse, Persona, Branding, PERSONA_CONFIGS, Difficulty } from './types';
import { Loader2, Volume2, VolumeX, RefreshCcw, LogOut, Building, ShieldAlert, Key, ExternalLink } from 'lucide-react';
import { playAudio, stopAudio } from './utils/audio';

const App: React.FC = () => {
  const [status, setStatus] = useState<InterviewStatus>(InterviewStatus.SETUP);
  const [service, setService] = useState<InterviewService | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);
  const [pendingQuestion, setPendingQuestion] = useState<Question | null>(null);
  const [isNextReady, setIsNextReady] = useState(false);
  const [history, setHistory] = useState<InterviewTurn[]>([]);
  const [report, setReport] = useState<FinalReport | null>(null);
  const [branding, setBranding] = useState<Branding>({ companyName: 'General Tech', logoUrl: null });
  const [persona, setPersona] = useState<Persona>('Pragmatist');
  const [error, setError] = useState<{ message: string; type?: string } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  
  const [consecutiveLowScores, setConsecutiveLowScores] = useState(0);
  const [cumulativeScore, setCumulativeScore] = useState(0);
  const [questionCount, setQuestionCount] = useState(0);
  const [retryAction, setRetryAction] = useState<(() => Promise<void>) | null>(null);
  
  const audioCtxRef = useRef<AudioContext | null>(null);
  const config = PERSONA_CONFIGS[persona];

  const initAudio = () => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    }
  };

  const handleAIResponse = async (response: AIResponse) => {
    // We buffer the question instead of immediate transition to allow manual "Next Question" click
    if (response.nextQuestion) {
      setPendingQuestion({
        ...response.nextQuestion,
        id: crypto.randomUUID()
      });
      setIsNextReady(true);
    }
    
    // Play audio immediately in the background for a responsive feel
    if (response.audioData && voiceEnabled && audioCtxRef.current) {
      setIsSpeaking(true);
      playAudio(response.audioData, audioCtxRef.current).then(() => {
        setIsSpeaking(false);
      });
    } else {
      setIsSpeaking(false);
    }

    if (response.terminate) {
       await handleFinalize();
    }
  };

  const handleAdvance = () => {
    if (pendingQuestion) {
      setCurrentQuestion(pendingQuestion);
      setPendingQuestion(null);
      setIsNextReady(false);
      setStatus(InterviewStatus.ONGOING);
    }
  };

  const handleError = (err: any) => {
    const msg = err?.message || 'An unexpected error occurred.';
    if (msg.startsWith('API_KEY_ERROR:')) {
      const parts = msg.split(':');
      setError({ type: parts[1], message: parts[2] || 'Authentication failed.' });
    } else {
      setError({ message: msg });
    }
  };

  // Fixed handleRetry function to ensure retry logic functions correctly
  const handleRetry = async () => {
    if (retryAction) {
      setError(null);
      await retryAction();
    }
  };

  const startInterview = async (resume: string, jd: string, selectedPersona: Persona, interviewBranding: Branding) => {
    initAudio();
    setBranding(interviewBranding);
    setPersona(selectedPersona);
    setIsLoading(true);
    setError(null);
    setStatus(InterviewStatus.ANALYZING);
    setRetryAction(() => () => startInterview(resume, jd, selectedPersona, interviewBranding));

    try {
      const interviewService = new InterviewService(resume, jd, selectedPersona, interviewBranding.companyName, voiceEnabled);
      setService(interviewService);
      const response = await interviewService.startInterview();
      await handleAIResponse(response);
      // Auto-advance the first question for a smooth start
      if (response.nextQuestion) {
        setCurrentQuestion({ ...response.nextQuestion, id: crypto.randomUUID() });
        setPendingQuestion(null);
        setIsNextReady(false);
        setStatus(InterviewStatus.ONGOING);
      }
      setRetryAction(null);
    } catch (err: any) {
      handleError(err);
    } finally {
      setIsLoading(false);
    }
  };

  const submitAnswer = async (answer: string, code: string, timeTaken: number) => {
    if (!service || !currentQuestion) return;

    setIsLoading(true);
    setError(null);
    setRetryAction(() => () => submitAnswer(answer, code, timeTaken));
    
    stopAudio();
    setIsSpeaking(false);

    try {
      const response = await service.processAnswer(answer, code, timeTaken, currentQuestion.timeLimit);
      
      const newTurn: InterviewTurn = {
        question: currentQuestion,
        answer,
        code,
        timeTaken,
        evaluation: response.evaluation
      };
      
      const updatedHistory = [...history, newTurn];
      setHistory(updatedHistory);

      const score = response.evaluation?.score || 0;
      const newQuestionCount = questionCount + 1;
      const newCumulative = cumulativeScore + score;
      
      setQuestionCount(newQuestionCount);
      setCumulativeScore(newCumulative);

      let newLowScoreCount = consecutiveLowScores;
      if (score <= 3) {
        newLowScoreCount += 1;
      } else {
        newLowScoreCount = 0;
      }
      setConsecutiveLowScores(newLowScoreCount);

      const avgPercent = (newCumulative / (newQuestionCount * 10)) * 100;
      const shouldTerminate = response.terminate || newLowScoreCount >= 3 || (newQuestionCount >= 3 && avgPercent < 30);

      if (shouldTerminate) {
        await handleFinalize();
      } else {
        await handleAIResponse(response);
      }
      setRetryAction(null);
    } catch (err: any) {
      handleError(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFinalize = async () => {
    if (!service) return;
    setStatus(InterviewStatus.COMPLETING);
    setError(null);
    setRetryAction(() => () => handleFinalize());
    stopAudio();

    try {
      const finalResponse = await service.generateFinalReport();
      if (finalResponse.finalReport) {
        setReport(finalResponse.finalReport);
        setStatus(InterviewStatus.FINISHED);
        setRetryAction(null);
      }
    } catch (e: any) {
      handleError(e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    stopAudio();
    setStatus(InterviewStatus.SETUP);
    setHistory([]);
    setReport(null);
    setCurrentQuestion(null);
    setPendingQuestion(null);
    setIsNextReady(false);
    setConsecutiveLowScores(0);
    setCumulativeScore(0);
    setQuestionCount(0);
    setError(null);
    setRetryAction(null);
    setBranding({ companyName: 'General Tech', logoUrl: null });
  };

  const openKeySelection = async () => {
    // Cast window to any as aistudio is assumed to be provided by the execution environment
    if ((window as any).aistudio?.openSelectKey) {
      await (window as any).aistudio.openSelectKey();
      setError(null);
    }
  };

  return (
    <div className={`min-h-screen bg-[#fcfcfd] text-gray-900 transition-colors duration-1000 ${status === InterviewStatus.ONGOING ? config.bgColor : ''}`}>
      <header className="px-10 py-6 bg-white/70 backdrop-blur-xl border-b border-gray-100 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-black rounded-2xl flex items-center justify-center text-white font-black shadow-2xl shadow-black/20 overflow-hidden">
            {branding.logoUrl ? (
              <img src={branding.logoUrl} alt={branding.companyName} className="w-full h-full object-cover" />
            ) : (
              <span className="italic text-xl">A</span>
            )}
          </div>
          <div className="flex flex-col">
            <span className="text-xl font-black tracking-tighter leading-none">AceHire AI<span className="text-blue-600">.</span></span>
            {status !== InterviewStatus.SETUP && <span className={`text-[8px] font-black uppercase tracking-[0.3em] ${status === InterviewStatus.ONGOING ? config.color : 'text-gray-400'}`}>{branding.companyName} • Evaluation Active</span>}
          </div>
        </div>
        <div className="flex items-center gap-4">
          <button 
            onClick={() => {
              initAudio();
              if (voiceEnabled) stopAudio();
              setVoiceEnabled(!voiceEnabled);
            }}
            className={`p-3 rounded-2xl transition-all ${voiceEnabled ? (status === InterviewStatus.ONGOING ? config.color + ' ' + config.bgColor : 'text-blue-600 bg-blue-50') : 'text-gray-300 bg-gray-50'}`}
          >
            {voiceEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
          </button>
        </div>
      </header>

      <main className="py-12">
        {error && (
          <div className="max-w-3xl mx-auto mb-10 p-10 bg-white rounded-[3rem] shadow-2xl border-2 border-red-50 animate-in slide-in-from-top-4 relative overflow-hidden group">
            <div className={`absolute top-0 left-0 w-2 h-full ${error.type ? 'bg-amber-500' : 'bg-red-500'} group-hover:w-3 transition-all duration-300`} />
            <div className="flex flex-col md:flex-row items-center gap-10">
              <div className={`w-20 h-20 ${error.type ? 'bg-amber-50' : 'bg-red-50'} rounded-3xl flex items-center justify-center flex-shrink-0`}>
                {error.type ? <Key className="w-10 h-10 text-amber-500" /> : <ShieldAlert className="w-10 h-10 text-red-500" />}
              </div>
              <div className="flex-1 space-y-4 text-center md:text-left">
                <div>
                  <h3 className={`text-xs font-black ${error.type ? 'text-amber-500' : 'text-red-500'} uppercase tracking-[0.3em] mb-1`}>
                    {error.type === 'AUTH_INVALID' ? 'Authentication Required' : 
                     error.type === 'PROJECT_NOT_FOUND' ? 'Project Not Found' :
                     error.type === 'BILLING_REQUIRED' ? 'Billing Issue' : 'System Error'}
                  </h3>
                  <p className="text-2xl font-bold text-gray-900 leading-tight tracking-tight">
                    {error.type ? "Your API key is invalid or lacks proper configuration." : error.message}
                  </p>
                  {error.type && (
                    <p className="mt-4 text-sm text-gray-500 font-medium leading-relaxed">
                      To proceed, please ensure you have selected a valid API key from a <strong>paid GCP project</strong>. Billing must be enabled for your project to use these AI services.
                    </p>
                  )}
                </div>
                
                <div className="flex flex-wrap items-center gap-3 pt-4">
                  {error.type ? (
                    <>
                      <button 
                        onClick={openKeySelection}
                        className="flex items-center gap-2 px-8 py-3.5 bg-blue-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-blue-700 transition-all shadow-xl shadow-blue-500/20 active:scale-95"
                      >
                        <Key className="w-4 h-4" /> Select Valid API Key
                      </button>
                      <a 
                        href="https://ai.google.dev/gemini-api/docs/billing" 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 px-6 py-3.5 bg-gray-100 text-gray-600 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-gray-200 transition-all"
                      >
                        <ExternalLink className="w-4 h-4" /> Billing Docs
                      </a>
                    </>
                  ) : retryAction && (
                    <button 
                      onClick={handleRetry}
                      className="flex items-center gap-2 px-8 py-3.5 bg-black text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-gray-800 transition-all shadow-xl shadow-black/10 active:scale-95"
                    >
                      <RefreshCcw className="w-4 h-4" /> Retry
                    </button>
                  )}
                  <button 
                    onClick={handleReset} 
                    className="flex items-center gap-2 px-6 py-3.5 text-gray-400 rounded-2xl font-black text-xs uppercase tracking-widest hover:text-red-500 transition-all"
                  >
                    <LogOut className="w-4 h-4" /> Reset Simulator
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {status === InterviewStatus.SETUP && <SetupView onStart={startInterview} />}
        
        {(status === InterviewStatus.ANALYZING || status === InterviewStatus.COMPLETING) && !error && (
          <div className="flex flex-col items-center justify-center space-y-10 pt-40 animate-in fade-in zoom-in duration-500">
            <div className="relative w-32 h-32">
               <Loader2 className={`w-full h-full text-blue-600 animate-spin stroke-[2px]`} />
               <div className="absolute inset-0 flex items-center justify-center">
                 <div className="w-12 h-12 bg-white rounded-2xl shadow-xl flex items-center justify-center p-2">
                   {branding.logoUrl ? (
                     <img src={branding.logoUrl} alt={branding.companyName} className="w-full h-full object-contain" />
                   ) : (
                     <Building className="w-6 h-6 text-blue-600" />
                   )}
                 </div>
               </div>
            </div>
            <div className="text-center space-y-4">
              <h2 className="text-4xl font-black text-gray-900 tracking-tighter uppercase italic">
                {status === InterviewStatus.ANALYZING ? 'Processing Trajectory...' : 'Synthesizing Verdict...'}
              </h2>
              <p className="text-gray-400 text-[10px] font-black uppercase tracking-[0.4em] animate-pulse">
                Engaging {persona} protocol for {branding.companyName}
              </p>
            </div>
          </div>
        )}

        {status === InterviewStatus.ONGOING && currentQuestion && !error && (
          <InterviewSession 
            currentQuestion={currentQuestion} 
            branding={branding}
            persona={persona}
            onSubmit={submitAnswer} 
            onAdvance={handleAdvance}
            isNextReady={isNextReady}
            onFinish={handleFinalize}
            isLoading={isLoading}
            history={history}
            isSpeaking={isSpeaking}
          />
        )}

        {status === InterviewStatus.FINISHED && report && !error && (
          <ResultsView report={report} branding={branding} history={history} onReset={handleReset} />
        )}
      </main>

      <footer className="py-8 px-10 border-t border-gray-100 flex flex-col sm:flex-row justify-between items-center gap-4 text-[10px] uppercase tracking-[0.3em]">
        <div className="flex items-center gap-1 font-bold text-gray-400">
          <span>Stateful Session Log:</span>
          <span className="text-indigo-600 font-black">0x{Math.random().toString(16).slice(2, 10).toUpperCase()}</span>
        </div>
        <div className="flex gap-12 font-bold text-gray-400">
          <div className="flex items-center gap-1">
            <span>Simulation Integrity:</span>
            <span className="text-emerald-500 font-black animate-pulse">100%</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="text-gray-300">Encrypted Vault Access</span>
            <div className="w-1 h-1 rounded-full bg-emerald-500" />
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
