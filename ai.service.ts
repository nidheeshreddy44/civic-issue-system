import { Injectable } from '@nestjs/common';
import OpenAI from 'openai';

@Injectable()
export class AiService {
  private client?: OpenAI;

  constructor() {
    if (process.env.OPENAI_API_KEY) this.client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }

  async analyzeImage(imageUrl: string) {
    if (!this.client) {
      return {
        category: 'OTHER',
        severity: 'MEDIUM',
        confidence: 0,
        reason: 'AI is not configured. Manual review required.'
      };
    }

    const response = await this.client.responses.create({
      model: process.env.OPENAI_VISION_MODEL || 'gpt-4.1-mini',
      input: [{
        role: 'user',
        content: [
          {
            type: 'input_text',
            text: `Analyze this civic issue image. Return JSON only with keys category, severity, confidence, reason.
Allowed category values: POTHOLE, BROKEN_STREETLIGHT, GARBAGE, WATER_LEAK, DRAINAGE, ROAD_DAMAGE, TRAFFIC_SIGNAL, ILLEGAL_DUMPING, OTHER.
Allowed severity values: LOW, MEDIUM, HIGH, CRITICAL.`
          },
          { type: 'input_image', image_url: imageUrl }
        ]
      }]
    });

    const text = response.output_text || '{}';
    try {
      const parsed = JSON.parse(text.replace(/```json|```/g, '').trim());
      return {
        category: parsed.category || 'OTHER',
        severity: parsed.severity || 'MEDIUM',
        confidence: Number(parsed.confidence) || 0,
        reason: parsed.reason || ''
      };
    } catch {
      return { category: 'OTHER', severity: 'MEDIUM', confidence: 0, reason: text };
    }
  }

  async chat(message: string) {
    if (!this.client) return 'AI chatbot is not configured yet. Please add OPENAI_API_KEY to the backend .env file.';
    const response = await this.client.responses.create({
      model: process.env.OPENAI_CHAT_MODEL || 'gpt-4.1-mini',
      instructions: 'You are CivicAssist, a helpful civic reporting assistant. Help users write clear complaints, understand issue statuses, and ask general civic questions. Never claim an issue was submitted unless the application actually submitted it.',
      input: message
    });
    return response.output_text;
  }
}
