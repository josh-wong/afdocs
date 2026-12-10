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
      const trimmed = customPath.trim();
      
      // Validation: Ensure path is not empty and doesn't contain forbidden characters
      const isValid = trimmed.length > 0 && !/[<>:"\/\?\*\|]/.test(trimmed);
      
      if (isValid) {
        return trimmed;
      }
    }
    
    return '.afdocs-analysis';
  }

  /**
   * Ensure the output directory exists
   */
  static async ensureOutputDirectory(): Promise<void> {
    const outputDir = this.getOutputDirectory();
    
    try {
      // Access check ensures directory exists and is accessible
      await fs.access(outputDir);
    } catch (error) {
      // Ensure the directory is created recursively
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
    
    // Strip trailing slashes to ensure path.join works correctly
    const cleanBase = base.endsWith('/') || base.endsWith('\\') ? base.slice(0, -1) : base;
    
    return path.join(cleanBase, `report-${formatType}${extensions[formatType]}`);
  }
}
