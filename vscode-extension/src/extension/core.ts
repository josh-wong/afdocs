import * as vscode from 'vscode';
import { AFDOCS_VERSION } from '../version';
import { ScoreCalculatorService } from '../services/score-calculator';
import { CacheService } from '../services/cache-service';

/**
 * Main extension lifecycle service
 * Initializes the extension and registers providers
 */
export class ExtensionCoreService {
  private _initialized = false;
  private _debounceTimer: NodeJS.Timeout | null = null;

  constructor(
    private readonly calculator: ScoreCalculatorService,
    private readonly cache: CacheService,
  ) {}

  /** Initialize the extension on VS Code activation */
  async initialize(): Promise<void> {
    if (this._initialized) return;

    // Register workspace providers
    await this.registerFileProviders();
    
    // Register interaction providers
    await this.registerHoverProviders();

    console.log(`AFdocs Extension v${AFDOCS_VERSION} loaded`);
    
    this._initialized = true;
  }

  /** Register workspace-specific file providers */
  private async registerFileProviders(): Promise<void> {
    // Register markdown document hover provider
    await this.registerMarkdownHoverProvider();

    // Register score display in document info column (sidebar)
    await this.registerScoreDisplayProvider();

    // Register file system watchers for auto-calculation
    vscode.workspace.onDidChangeFileSystem(
      'change',
      async (change, _token) => {
        if (this._initialized) return;

        const uri = change.uri;
        
        // Check if changed file has documentation content
        if (uri.fsPath.endsWith('.md') || uri.fsPath.endsWith('.yml')) {
          this.debouncedScoreCalculation(uri.fsPath);
        }
      },
    );
  }

  /**
   * Debounced calculation to ensure editor responsiveness
   */
  private debouncedScoreCalculation(filePath: string): void {
    if (this._debounceTimer) {
      clearTimeout(this._debounceTimer);
    }

    this._debounceTimer = setTimeout(async () => {
      try {
        console.log('Calculating score for:', filePath);
        // Implementation for Phase 1
      } catch (error) {
        console.error('Error calculating score:', error);
      }
    }, 2000);
  }

  /** Register hover providers for markdown links */
  private async registerMarkdownHoverProviders(): Promise<void> {
    // Implementation for Phase 1
  }

  /** Register score display provider */
  private async registerScoreDisplayProvider(): Promise<void> {
    // Implementation for Phase 1
  }
}
