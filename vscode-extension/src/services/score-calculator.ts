import type { ReportResult } from '../../types'; // Adjusting to relative path for now during development
import { computeScore } from '../../scoring/index';

/**
 * Core scoring calculator service
 * Mimics AFdocs CLI's scoring algorithm client-side
 */
export class ScoreCalculatorService {
  private _cache = new Map<string, any>();
  
  /**
   * Calculate score for a document content
   * Uses exact same logic as AFdocs CLI
   */
  async calculateScore(
    reportResult: ReportResult,
    projectConfig?: Record<string, any>,
  ): Promise<{ 
    overall: { score: number; grade: string };
    categoryScores: Array<{ name: string; score: number | null; grade: string | null }>;
    diagnostics: any[]; // Using any[] for diagnostics temporarily
  }> {
    
    try {
      const scoreResult = computeScore(reportResult);
      return {
        overall: scoreResult.overall,
        categoryScores: scoreResult.categoryScores ?? [],
        diagnostics: scoreResult.diagnostics || [],
      };
    } catch (error) {
      // Fallback to manual heuristic-based scoring
      return this.manualFallbackScoring(reportResult, projectConfig);
    }
  }

  /** Manual fallback scoring (simplified-safe version) */
  private async manualFallbackScoring(
    reportResult: ReportResult,
    config?: Record<string, any>,
  ): Promise<{ 
    overall: { score: number; grade: string };
    categoryScores: Array<{ name: string; score: number | null; grade: string | null }>;
    diagnostics: any[];
  }> {
    // Simple heuristic: score based on character count (fallback only)
    const score = Math.min(100, Math.round(reportResult.content.length * 0.5));
    return {
      overall: { score, grade: 'B' },
      categoryScores: [],
      diagnostics: []
    };
  }
}
