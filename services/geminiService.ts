
import { GoogleGenAI, Modality, GenerateContentResponse } from "@google/genai";
import { INTERVIEWER_SYSTEM_PROMPT } from "../constants";
import { AIResponse, Persona } from "../types";

export class InterviewService {
  private resume: string;
  private jd: string;
  private voiceEnabled: boolean;
  private persona: Persona;
  private company: string;
  // History is maintained manually to avoid stale context when recreating AI instances
  private history: { role: 'user' | 'model'; parts: { text: string }[] }[] = [];

  constructor(resume: string, jd: string, persona: Persona, company: string, voiceEnabled: boolean = false) {
    this.resume = resume;
    this.jd = jd;
    this.persona = persona;
    this.company = company;
    this.voiceEnabled = voiceEnabled;
  }

  // Create a new GoogleGenAI instance right before making an API call to ensure it always uses the most up-to-date API key
  private getAI() {
    return new GoogleGenAI({ apiKey: process.env.API_KEY });
  }

  private getSystemInstruction() {
    return INTERVIEWER_SYSTEM_PROMPT
      .replace('{{COMPANY}}', this.company || 'General Tech Industry')
      .replace('{{PERSONA}}', this.persona);
  }

  private async callWithRetry<T>(fn: () => Promise<T>, retries = 3, delay = 1500): Promise<T> {
    try {
      return await fn();
    } catch (error: any) {
      const errorMsg = error?.message?.toLowerCase() || '';
      
      // Auth and Project errors - no point in retrying
      const isAuthError = errorMsg.includes('401') || errorMsg.includes('403') || errorMsg.includes('unauthorized') || errorMsg.includes('unauthenticated') || errorMsg.includes('api key');
      const isProjectError = errorMsg.includes('requested entity was not found');
      const isBillingError = errorMsg.includes('billing') || errorMsg.includes('quota exceeded') && !errorMsg.includes('429');

      if (isAuthError || isProjectError || isBillingError) {
        const type = isAuthError ? "AUTH_INVALID" : isProjectError ? "PROJECT_NOT_FOUND" : "BILLING_REQUIRED";
        throw new Error(`API_KEY_ERROR:${type}:${error.message}`);
      }

      const isQuotaError = errorMsg.includes('429') || errorMsg.includes('quota') || errorMsg.includes('limit');
      const isNetworkError = errorMsg.includes('fetch') || errorMsg.includes('network') || errorMsg.includes('failed to call');
      
      if (retries > 0 && (isQuotaError || isNetworkError)) {
        await new Promise(resolve => setTimeout(resolve, delay));
        return this.callWithRetry(fn, retries - 1, delay * 1.5);
      }

      if (isQuotaError) throw new Error("The AI interviewer is currently over-capacity. Please wait a moment.");
      if (isNetworkError) throw new Error("Connection failed. Check your network or API key.");
      
      throw new Error(`Engine Error: ${error.message || 'Unknown Protocol Error'}`);
    }
  }

  private parseAIResponse(text: string): any {
    try {
      const cleaned = text.replace(/```json\n?|```/g, '').trim();
      return JSON.parse(cleaned);
    } catch (e) {
      console.error("Parse Error:", text);
      throw new Error("Interviewer provided unreadable response format.");
    }
  }

  private async generateVoice(text: string): Promise<string | undefined> {
    if (!this.voiceEnabled) return undefined;
    const voices = { Griller: 'Charon', Pragmatist: 'Puck', Visionary: 'Kore' };
    const ai = this.getAI();
    try {
      const response: GenerateContentResponse = await this.callWithRetry(() => ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: (voices as any)[this.persona] },
            },
          },
        },
      }));
      return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    } catch (e) {
      console.warn("Voice generation failed", e);
      return undefined;
    }
  }

  async startInterview(): Promise<AIResponse> {
    const ai = this.getAI();
    const prompt = `RESUME: ${this.resume}\nJD: ${this.jd}\nBegin.`;
    this.history = [{ role: 'user', parts: [{ text: prompt }] }];

    const response: GenerateContentResponse = await this.callWithRetry(() => ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: this.history,
      config: {
        systemInstruction: this.getSystemInstruction(),
        responseMimeType: "application/json"
      },
    }));

    const text = response.text || '';
    this.history.push({ role: 'model', parts: [{ text }] });
    
    const data: AIResponse = this.parseAIResponse(text);
    if (data.nextQuestion && this.voiceEnabled) {
      data.audioData = await this.generateVoice(data.nextQuestion.text);
    }
    return data;
  }

  async processAnswer(answer: string, code: string, timeTaken: number, timeLimit: number): Promise<AIResponse> {
    const ai = this.getAI();
    const prompt = `CANDIDATE ANSWER: "${answer}"\nCODE ATTACHMENT: "${code}"\nTIME: ${timeTaken}/${timeLimit}s. Evaluate and continue.`;
    this.history.push({ role: 'user', parts: [{ text: prompt }] });

    const response: GenerateContentResponse = await this.callWithRetry(() => ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: this.history,
      config: {
        systemInstruction: this.getSystemInstruction(),
        responseMimeType: "application/json"
      },
    }));

    const text = response.text || '';
    this.history.push({ role: 'model', parts: [{ text }] });

    const data: AIResponse = this.parseAIResponse(text);
    if (data.nextQuestion && this.voiceEnabled) {
      data.audioData = await this.generateVoice(data.nextQuestion.text);
    }
    return data;
  }

  async generateFinalReport(): Promise<AIResponse> {
    const ai = this.getAI();
    this.history.push({ role: 'user', parts: [{ text: "Generate Final Report." }] });

    const response: GenerateContentResponse = await this.callWithRetry(() => ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: this.history,
      config: {
        systemInstruction: this.getSystemInstruction(),
        responseMimeType: "application/json"
      },
    }));

    const text = response.text || '';
    return this.parseAIResponse(text);
  }
}
