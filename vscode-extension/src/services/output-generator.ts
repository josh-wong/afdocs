import * as fs from 'fs/promises';
import * as vscode from 'vscode';
import { formatJson } from '../../cli/formatters/json';
import { formatScorecard } from '../../cli/formatters/scorecard';
import type { ReportResult } from '../../types';

/**
 * Service for generating multi-format outputs
 * Supports HTML scorecards, Markdown reports, and JSON exports
 */
export class OutputGeneratorService {
  private readonly outputPath: string;
  
  constructor(private readonly scoreCalculator: any) {}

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
    await this.ensureOutputDirectory();

    const fileUri = vscode.Uri.file(this.outputPath.replace('\\', '/'));
    
    // Write the file content
    await vscode.workspace.fs.writeFile(
      fileUri,
      new TextEncoder().encode(content)
    );
  }

  /**
   * Generate a formatted Markdown-style output
   */
  private async formatAsMarkdown(reportResult: ReportResult): Promise<string> {
    // For now, we use the JSON formatter as a fallback for Markdown
    // To be improved in Phase 2
    return formatJson(reportResult);
  }

  /**
   * Ensure the output directory exists based on project config
   */
  private async ensureOutputDirectory(): Promise<void> {
    const outputDir = OutputManager.getOutputDirectory();
    try {
      await fs.promises.access(outputDir);
    } catch (error) {
      await fs.promises.mkdir(outputDir, { recursive: true });
    }
  }
}
