
import { Injectable } from '@angular/core';
import { GoogleGenAI } from '@google/genai';

// Declare process to avoid TypeScript errors when accessing it
declare const process: any;

@Injectable({
  providedIn: 'root'
})
export class AiService {
  private ai: GoogleGenAI | null = null;

  constructor() {
    this.initAi();
  }

  private initAi() {
    try {
      // Robust check for process.env.API_KEY
      let apiKey = '';
      if (typeof process !== 'undefined' && process.env && process.env['API_KEY']) {
        apiKey = process.env['API_KEY'];
      }

      if (apiKey) {
        this.ai = new GoogleGenAI({ apiKey });
      } else {
        console.warn('GoogleGenAI: API Key is missing.');
      }
    } catch (e) {
      console.warn('GoogleGenAI: Error initializing client', e);
    }
  }

  async generateGherkin(title: string, description: string): Promise<string> {
    if (!this.ai) {
      // Re-try init if it failed previously (e.g. env vars loaded late)
      this.initAi();
      if (!this.ai) {
        return "Error: No API Key configured. Cannot generate Gherkin.";
      }
    }

    try {
      const prompt = `
        Act as a Product Owner. Create Gherkin Acceptance Criteria for the following User Story/Ticket.
        Title: ${title}
        Description: ${description}
        
        Output ONLY the Gherkin syntax. No markdown code blocks, no intro text.
      `;

      const response = await this.ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt
      });

      return response.text ? response.text.trim() : 'No content generated.';
    } catch (e) {
      console.error('AI Generation Error:', e);
      return "Error generating Gherkin criteria. Please check console for details.";
    }
  }
}
