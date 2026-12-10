import * as fs from 'fs/promises';
import * as vscode from 'vscode';
import * as path from 'path';
import { formatJson } from '../../../src/cli/formatters/json';
import { formatScorecard } from '../../../src/cli/formatters/scorecard';
import type { ReportResult } from '../../types';
import { ScoreCalculatorService } from '../services/score-calculator';
import { OutputManager } from '../utils/output-manager';

/**
 * Service for generating multi-format outputs
 * Supports HTML scorecards, Markdown reports, and JSON exports
 */
export class OutputGeneratorService {
  private readonly outputBaseDir: string;
  
  constructor(private readonly calculator: ScoreCalculatorService) {
    // Default to .afdocs-analysis if not configured
    this.outputBaseDir = OutputManager.getOutputDirectory();
  }

  /**
   * Generate a formatted output file in specified format
   * @param reportResult The result of the score calculation
   * @param formatType The desired output format ('html', 'markdown', 'json')
   * @param options Optional parameters for the formatters
   */
  async generateOutput(
    reportResult: ReportResult,
    formatType: 'html' | 'markdown' | 'json',
    options?: Record<string, any>,
  ): Promise<void> {
    
    let content: string;
    
    switch (formatType) {
      case 'html':
        content = formatScorecard(reportResult);
        break;
      case 'markdown':
        content = await this.formatAsMarkdown(reportResult);
        break;
      case 'json':
        content = formatJson(reportResult, options?.score ? { score: true } : undefined);
        break;
      default:
        throw new Error(`Unsupported format: ${formatType}`);
    }

    // Ensure the output directory exists
    await OutputManager.ensureOutputDirectory();

    // Determine the specific file path based on format
    const filePath = OutputManager.getPathForFormat(formatType);
    const fileUri = vscode.Uri.file(filePath);
    
    // Write the file content
    try {
      await vscode.workspace.fs.writeFile(
        fileUri,
        new TextEncoder().encode(content)
      );
      vscode.window.showInformationMessage(`Report successfully exported to: ${filePath}`);
    } catch (error) {
      vscode.window.showErrorMessage(`Failed to write report: ${error.message}`);
    }
  }

  /**
   * Generate a formatted Markdown-style output
   */
  private async formatAsMarkdown(reportResult: ReportResult): Promise<string> {
    const { summary, categoryScores, diagnostics } = reportResult;
    const score = summary.score;
    const grade = summary.grade;

    let markdown = `# AFdocs Analysis Report\n\n`;
    markdown += `## Overall Score: ${score}/100 (${grade})\n\n`;
    
    if (summary.pass > 0) {
      markdown += `**Status:** ✅ ${summary.pass} of ${summary.total} checks passed.\n\n`;
    } else {
      markdown += `**Status:** ❌ No checks passed.\n\n`;
    }

    if (categoryScores && categoryScores.length > 0) {
      markdown += `## Category Breakdown\n\n`;
      categoryScores.forEach(cs => {
        const csScore = cs.score !== null ? cs.score : 0;
        markdown += `- **${cs.name}**: ${csScore}/100 (${cs.grade || 'N/A'})\n`;
      });
      markdown += `\n`;
    }

    if (diagnostics && diagnostics.length > 0) {
      markdown += `## Diagnostics & Recommendations\n\n`;
      diagnostics.forEach((d, index) => {
        const icon = d.severity === 'critical' ? '❌' : '⚠️';
        markdown += `${index + 1}. ${icon} **${d.message}**\n`;
        if (d.resolution) {
          markdown += `   *Resolution:* ${d.resolution}\n`;
        }
        markdown += `\n`;
      });
    } else {
      markdown += `✅ No diagnostics found. This documentation follows the Agent-Friendly Specification.\n`;
    }

    return markdown;
  }
}
