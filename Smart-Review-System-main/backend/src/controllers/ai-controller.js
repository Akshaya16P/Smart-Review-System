import { ApiResponse } from '../utils/responses/api-response.js';
import { DocumentRepository } from '../repositories/document-repository.js';
import { AIService } from '../services/ai-service.js';

const docRepo = new DocumentRepository();
const aiService = new AIService();

function buildDocumentText(document) {
  return [document.description, document.name, document.file_path]
    .filter(Boolean)
    .join(' ')
    .trim();
}

/**
 * AI Controller
 * Orchestrates similarity checks via the Python microservice
 */
export class AiController {
  async runSimilarityCheck(req, res, next) {
    try {
      const { team_id, text } = req.body;

      if (!text) {
        return ApiResponse.error(res, 'Text is required for similarity check', 'MISSING_TEXT', 400);
      }

      const candidateDocuments = await docRepo.findLatestForSimilarity(team_id || null);
      const targetTexts = candidateDocuments.map(buildDocumentText).filter(Boolean);
      
      const analysis = await aiService.calculateSimilarity(text, targetTexts);
      
      const simScore = Number((analysis.max_score * 100).toFixed(2));
      const bestMatchIndex = analysis.scores.indexOf(analysis.max_score);
      const bestMatch = bestMatchIndex >= 0 ? candidateDocuments[bestMatchIndex] : null;

      return ApiResponse.success(res, {
        score: simScore,
        similarity: simScore,
        risk: analysis.risk_level.toLowerCase(),
        suggestions: analysis.suggestions,
        matchName: bestMatch?.name || null,
        matchId: bestMatch?._id || null,
        matches: candidateDocuments.slice(0, 5).map((document, index) => ({
          id: document._id,
          name: document.name,
          score: Number(((analysis.scores[index] || 0) * 100).toFixed(2)),
          stage: document.stage,
          team_id: document.team_id
        })),
        note: 'Neural analysis completed successfully'
      });
    } catch (error) {
      next(error);
    }
  }

  async chat(req, res, next) {
    try {
      const { message, context } = req.body;
      const { id: userId, name: userName } = req.user;

      if (!message) {
        return ApiResponse.error(res, 'Message is required', 'MISSING_MESSAGE', 400);
      }

      const response = await aiService.getChatResponse(message, {
        userName,
        userId,
        ...context
      });

      return ApiResponse.success(res, {
        text: response,
        model: 'Neural-SRS-v4',
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      next(error);
    }
  }

  async getRiskAnalysis(req, res, next) {
    try {
      const { TeamRepository } = await import('../repositories/team-repository.js');
      const teamRepo = new TeamRepository();
      const teams = await teamRepo.findAll();

      const riskTeams = teams.map(team => {
        let riskScore = 0;
        let reasons = [];

        if (team.stage < 2) {
          riskScore += 40;
          reasons.push('Delayed initial submission');
        }
        // Use real avgMarks if available
        if ((team.avgMarks || 0) < 50 && team.avgMarks !== undefined) {
          riskScore += 30;
          reasons.push('Low evaluation scores');
        }
        if (team.status === 'Pending') {
          riskScore += 20;
          reasons.push('Inactive status');
        }

        return {
          id: team._id,
          name: team.project_title || team.name,
          riskScore: Math.min(riskScore, 100),
          reasons,
          aiPrediction: riskScore > 50 ? 'HIGH RISK' : riskScore > 30 ? 'MEDIUM RISK' : 'LOW RISK'
        };
      }).filter(t => t.riskScore > 30).sort((a, b) => b.riskScore - a.riskScore);

      return ApiResponse.success(res, {
        risks: riskTeams.slice(0, 5),
        summary: `AI has identified ${riskTeams.filter(t => t.riskScore > 50).length} high-risk projects requiring immediate intervention.`,
        analyzedAt: new Date().toISOString()
      });
    } catch (error) {
      next(error);
    }
  }
}
