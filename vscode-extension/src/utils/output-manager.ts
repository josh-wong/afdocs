import * as vscode from 'vscode';
import * as fs from 'fs/promises';
import * as path from 'path';

/**
 * Utility to manage output paths for AFdocs reports
 */
export class OutputManager {
  /**
   * Get the default output directory
   * Defaults to .afdocs-analysis if not configured
   */
  static getOutputDirectory(): string {
    const config = vscode.workspace.getConfiguration('afdocs');
    const customPath = config.get<string>('output.path');
    
    if (customPath) {
      return customPath;
    }
    
    return '.afdocs-analysis';
  }

  /**
   * Ensure the output directory exists
   */
  static async ensureOutputDirectory(): Promise<void> {
    const outputDir = this.getOutputDirectory();
    
    try {
      await fs.access(outputDir);
    } catch (error) {
      await fs.mkdir(outputDir, { recursive: true });
    }
  }

  /**
   * Get the full path for a specific format
   */
  static getPathForFormat(formatType: 'html' | 'markdown' | 'json'): string {
    const base = this.getOutputDirectory();
    const extensions: Record<string, string> = {
      html: '.html',
      markdown: '.md',
      json: '.json'
    };
    
    return path.join(base, `report-${formatType}${extensions[formatType]}`);
  }
}
