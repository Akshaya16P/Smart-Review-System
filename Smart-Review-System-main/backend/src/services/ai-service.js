import axios from 'axios';
import config from '../config/index.js';

/**
 * AI Service
 * Communicates with the FastAPI Neural Engine for similarity and chat
 */
export class AIService {
  constructor() {
    this.baseUrl = config.aiServiceUrl || 'http://localhost:8000';
  }

  /**
   * Calculate similarity between a new project and existing ones
   * @param {string} sourceText - Title/Description of the new project
   * @param {Array<string>} targetTexts - List of existing project texts
   */
  async calculateSimilarity(sourceText, targetTexts) {
    try {
      if (!targetTexts || targetTexts.length === 0) {
        return { 
          scores: [], 
          max_score: 0, 
          risk_level: 'LOW', 
          suggestions: ['No existing projects found for comparison. Proceed with confidence.'] 
        };
      }

      const response = await axios.post(`${this.baseUrl}/similarity`, {
        source_text: sourceText,
        target_texts: targetTexts
      });

      return response.data; // { scores, max_score, risk_level, suggestions }
    } catch (error) {
      console.error('[AI Service Error]', error.message);
      // No silent fallback - throw error to let user know AI service is required
      throw new Error('AI Neural Engine is currently unavailable. Please ensure the microservice is running.');
    }
  }

  /**
   * Get AI Chat Response
   */
  async getChatResponse(message, context = {}) {
    try {
      const response = await axios.post(`${this.baseUrl}/chat`, {
        message,
        context
      });
      return response.data.text || response.data.response;
    } catch (error) {
      console.error('[AI Chat Error]', error.message);
      throw new Error('AI Neural Chat is currently unavailable.');
    }
  }

  async checkHealth() {
    try {
      const response = await axios.get(`${this.baseUrl}/health`);
      return response.data.status === 'healthy';
    } catch {
      return false;
    }
  }
}
