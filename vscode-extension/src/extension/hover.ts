import * as vscode from 'vscode';
import { ReportResult } from '../types';
import { ScoreCalculatorService } from '../services/score-calculator';
import { CacheService } from '../services/cache-service';
import { runChecks } from '../../runner';

/**
 * Handles hover requests for documentation URLs.
 * Provides immediate feedback on agent-friendliness scores and diagnostics.
 */
export class HoverProvider {
  constructor(
    private readonly calculator: ScoreCalculatorService,
    private readonly cache: CacheService,
  ) {}

  /**
   * Registers the hover provider with VS Code
   */
  public async register(): Promise<void> {
    const provider = this.registerMarkdownHoverProvider();
    await provider.register();
  }

  /**
   * Internal provider for Markdown files
   */
  private registerMarkdownHoverProvider(): HoverProviderImplementation {
    return new MarkdownHoverProvider(this.calculator, this.cache);
  }
}

  /**
   * Specific implementation for Markdown files
   */
  class MarkdownHoverProvider implements HoverProviderImplementation {
    constructor(
      private readonly calculator: ScoreCalculatorService,
      private readonly cache: CacheService,
    ) {}

    /**
     * Registers the hover provider with VS Code
     */
    public async register(): Promise<void> {
      const hoverProvider = this.provideHover.bind(this);
      vscode.languages.registerHoverProvider({
        markdown: true,
      }, hoverProvider);
      console.log('MarkdownHoverProvider registered');
    }

    /**
     * Provides a hover message for a URL in an MD or MDX file
     */
    async provideHover(document: vscode.TextDocument, position: vscode.Position): Promise<string | undefined> {
      // Check if the document is a markdown or mdx file
      const isMarkdown = document.filename.endsWith('.md') || document.filename.endsWith('.mdx');
      if (!isMarkdown) {
        return undefined;
      }

      const text = document.text;
      const line = document.lineAt(position);
    
      // Basic logic to find a URL on the current line
      // In a production app, we'd use a more robust Regex or parser
      const lineText = text.substring(
        line.start.character,
        line.end.character
      );
    
      const urlMatch = lineText.match(/https?:\/\/[^\s\)]+/);
      if (!urlMatch) return undefined;

      const url = urlMatch[0];
      // Fetch from cache
      const cachedResult = await this.cache.loadScore(url);
      if (cachedResult) {
        return this.formatHoverMessage(cachedResult);
      }

      // If not cached, perform a real-time calculation
      try {
        // Run the actual AFdocs scanner
        const report: ReportResult = await runChecks(url);

        // Calculate score using our service
        const scoreResult = await this.calculator.calculateScore(report);
        
        // Save result to cache for future requests
        await this.cache.saveScore(url, scoreResult);
        
        return this.formatHoverMessage(scoreResult);
      } catch (error) {
        // Handle cases where the scan might be blocked or fail
        return `Error calculating score for ${url}:\n${error.message}`;
      }
    }

    /**
     * Formats the score and diagnostics into a readable string
     */
    private formatHoverMessage(result: any): string {
      const { overall } = result;
      const score = overall.score;
      const grade = overall.grade;

      let message = `**Score: ${score}/100 (${grade})**\n\n`;
      
      if (result.diagnostics && result.diagnostics.length > 0) {
        message += `**Diagnostics:**\n`;
        result.diagnostics.forEach((d: any) => {
          const icon = d.severity === 'critical' ? '❌' : '⚠️';
          message += `${icon} ${d.message}\n  _Resolution: ${d.resolution}_\n`);
        });
      } else {
        message += `✅ This link follows the Agent-Friendly Specification.`;
      }

      return message;
    }
  }

/**
 * VS Code HoverProvider implementation interface
 */
interface HoverProviderImplementation {
  register(): Promise<void>;
  provideHover(document: vscode.TextDocument, position: vscode.Position): Promise<string | undefined>;
}
