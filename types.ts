export enum InterviewStatus {
  SETUP = 'SETUP',
  ANALYZING = 'ANALYZING',
  ONGOING = 'ONGOING',
  COMPLETING = 'COMPLETING',
  FINISHED = 'FINISHED'
}

export type Persona = 'Griller' | 'Pragmatist' | 'Visionary';

export interface PersonaConfig {
  id: Persona;
  color: string;
  bgColor: string;
  accent: string;
  voice: string;
  description: string;
}

export const PERSONA_CONFIGS: Record<Persona, PersonaConfig> = {
  Griller: { 
    id: 'Griller', 
    color: 'text-red-600', 
    bgColor: 'bg-red-50', 
    accent: 'border-red-600', 
    voice: 'Charon',
    description: 'High-pressure stress testing and edge-case probing.'
  },
  Pragmatist: { 
    id: 'Pragmatist', 
    color: 'text-blue-600', 
    bgColor: 'bg-blue-50', 
    accent: 'border-blue-600', 
    voice: 'Puck',
    description: 'Practical delivery, scalability, and code maintainability.'
  },
  Visionary: { 
    id: 'Visionary', 
    color: 'text-purple-600', 
    bgColor: 'bg-purple-50', 
    accent: 'border-purple-600', 
    voice: 'Kore', 
    description: 'Architecture, leadership, and long-term tech trends.'
  }
};

export enum Difficulty {
  EASY = 'Easy',
  MEDIUM = 'Medium',
  HARD = 'Hard'
}

export interface Branding {
  companyName: string;
  logoUrl: string | null;
}

export interface Question {
  id: string;
  text: string;
  type: 'Technical' | 'Conceptual' | 'Behavioral' | 'Scenario-based';
  difficulty: Difficulty;
  timeLimit: number;
  needsCode?: boolean;
}

export interface AnswerEvaluation {
  score: number; // Overall weighted average (0-10)
  parameters: {
    accuracy: number;
    clarity: number;
    depth: number;
    relevance: number;
    timeEfficiency: number;
  };
  feedback: string;
}

export interface InterviewTurn {
  question: Question;
  answer: string;
  code?: string;
  timeTaken: number;
  evaluation?: AnswerEvaluation;
}

export interface FinalReport {
  overallScore: number; // 0-100
  verdict: 'Hire' | 'No Hire' | 'Strong' | 'Average' | 'Needs Improvement';
  skillBreakdown: { skill: string; score: number }[];
  strengths: string[];
  weaknesses: string[];
  suggestions: string[]; // Actionable feedback/revision topics
  timelineData: { questionIndex: number; score: number; difficulty: string }[];
  hiringRecommendation: string;
}

export interface AIResponse {
  nextQuestion?: {
    text: string;
    type: 'Technical' | 'Conceptual' | 'Behavioral' | 'Scenario-based';
    difficulty: Difficulty;
    timeLimit: number;
    needsCode?: boolean;
  };
  evaluation?: AnswerEvaluation;
  finalReport?: FinalReport;
  terminate?: boolean;
  audioData?: string; 
}