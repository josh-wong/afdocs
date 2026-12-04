import * as vscode from 'vscode';
import * as fs from 'fs/promises';
import type { ReportResult } from '../types';

/**
 * AFdocs score caching service
 * Persists results to local workspace-specific files
 */
export class CacheService {
  private readonly STORAGE_URI: vscode.Uri;
  
  constructor() {
    // Default to the current workspace's root
    const workspaceFolders = vscode.workspace.workspaceFolders;
    if (workspaceFolders) {
      const rootPath = workspaceFolders[0].uri.fsPath;
      this.STORAGE_URI = vscode.Uri.file(path.join(rootPath, '.afdocs/cache.json'));
    } else {
      this.STORAGE_URI = vscode.Uri.file(path.join(process.cwd(), '.afdocs/cache.json'));
    }
  }

  /**
   * Save score for a document
   * @param documentId Unique identifier for the file (usually the URI)
   * @param scoreData The result of the score calculation
   */
  async saveScore(documentId: string, scoreData: any): Promise<void> {
    try {
      let data: any;
      try {
        const buffer = await vscode.workspace.fs.readFile(this.STORAGE_URI);
        data = JSON.parse(buffer.toString());
      } catch (e) {
        data = {};
      }

      data[documentId] = scoreData;
      
      await vscode.workspace.fs.writeFile(this.STORAGE_URI, JSON.stringify(data, null, 2));
    } catch (error) {
      console.error('Failed to save score to cache:', error);
    }
  }

  /**
   * Load score for a document
   * @param documentId Unique identifier for the file
   */
  async loadScore(documentId: string): Promise<any | null> {
    try {
      const buffer = await vscode.workspace.fs.readFile(this.STORAGE_URI);
      const data = JSON.parse(buffer.toString());
      return data[documentId] || null;
    } catch (error) {
      return null;
    }
  }
}
