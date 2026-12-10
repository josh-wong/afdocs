import * as vscode from 'vscode';
import { AFDOCS_VERSION } from '../version';
import { ScoreCalculatorService } from '../services/score-calculator';
import { CacheService } from '../services/cache-service';
import { ReportResult } from '../types';
import { runChecks } from '../../runner';
import { OutputGeneratorService } from '../services/output-generator';
import { HoverProvider } from '../hover';

/**
 * Main extension lifecycle service
 * Initializes the extension and registers providers
 */
export class ExtensionCoreService {
  private _initialized = false;
  private _debounceTimer: NodeJS.Timeout | null = null;
  private diagnosticProvider: DiagnosticProvider;

  constructor(
    private readonly calculator: ScoreCalculatorService,
    private readonly cache: CacheService,
    private readonly outputGenerator: OutputGeneratorService,
  ) {
    this.diagnosticProvider = new DiagnosticProvider(this.calculator);
  }

  /** Initialize the extension on VS Code activation */
  async initialize(): Promise<void> {
    if (this._initialized) return;

    // Register workspace providers
    await this.registerFileProviders();
    
    // Register interaction providers
    await this.registerInteractionProviders();

    // Register status bar provider
    await this.registerStatusBarProvider();
    await this.registerCommands();

    console.log(`AFdocs Extension v${AFDOCS_VERSION} loaded`);
    
    this._initialized = true;
  }

  /** Register workspace-specific file providers */
  private async registerFileProviders(): Promise<void> {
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

  /** Register interaction providers */
  private async registerInteractionProviders(): Promise<void> {
    // Register the existing HoverProvider
    const hoverProvider = new HoverProvider(this.calculator, this.cache);
    await hoverProvider.register();

    // Register the TextDocumentSyncProvider for real-time diagnostics
    const syncProvider = vscode.languages.registerTextDocumentSyncProvider(
      { language: 'markdown', scheme: 'file' },
      { language: 'yaml', scheme: 'file' },
      async (document: vscode.TextDocument, token => {
        const content = document.getText();
        const uri = vscode.Uri.file(document.uri.fsPath);

        try {
          const report: ReportResult = await runChecks(document.uri.fsPath);
          const scoreResult = await this.calculator.calculateScore(report);
          
          // Update Status Bar
          this.updateStatusBar(scoreResult.overall.score, scoreResult.overall.grade);

          // Get Diagnostics
          const diagnostics = this.diagnosticProvider.getDiagnostics(scoreResult, uri);
          return diagnostics;
        } catch (error) {
          console.error('Error in TextDocumentSyncProvider:', error);
          return [];
        }
      })
    );

    // Clean up the provider on disposal
    return () => {
      syncProvider.dispose();
    };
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
        
        // Validate the file is a documentation file
        const isDocFile = filePath.endsWith('.md') || filePath.endsWith('.yml');
        if (!isDocFile) return;

        // 1. Run the actual AFdocs scanner
        const report: ReportResult = await runChecks(filePath);

        // 2. Calculate score using our service
        const scoreResult = await this.calculator.calculateScore(report);
        
        // 3. Cache the result
        await this.cache.saveScore(filePath, scoreResult);
        
        // 4. Update Status Bar
        this.updateStatusBar(scoreResult.overall.score, scoreResult.overall.grade);
        
        console.log('Score calculated and cached:', scoreResult.overall);

      } catch (error) {
        console.error('Error during calculation:', error);
        this.updateStatusBar(0, 'N/A');
      }
    }, 2000);
  }

  /** Register hover providers for markdown links */
  private async registerMarkdownHoverProviders(): Promise<void> {
    const provider = new HoverProvider(this.calculator, this.cache);
    await provider.register();
  }

  /** Register score display provider */
  private async registerScoreDisplayProvider(): Promise<void> {
    // Implementation for Phase 1
  }

  /**
   * Registers the commands for the extension
   */
  private async registerCommands(): Promise<void> {
    vscode.commands.registerCommand('afdocs.exportReport', async () => {
      const selection = await vscode.window.showInputBox({
        prompt: 'Enter output format (html, markdown, json)',
        defaultSelection: 'html',
        validateInput: (value: string) => ['html', 'markdown', 'json'].includes(value.toLowerCase())
      });

      if (!selection) return;

      const format = selection.toLowerCase() as 'html' | 'markdown' | 'json';

      try {
        const currentFile = vscode.workspace.activeTextEditor?.document.uri.fsPath;
        if (currentFile) {
          const report = await runChecks(currentFile);
          const scoreResult = await this.calculator.calculateScore(report);
          
          await this.outputGenerator.generateOutput(scoreResult, format);
          vscode.window.showInformationMessage(`Report exported in ${format} format.`);
        } else {
          vscode.window.showWarningMessage('No active editor found. Please open a file first.');
        }
      } catch (error) {
        vscode.window.showErrorMessage(`Failed to export report: ${error.message}`);
      }
    });

    vscode.commands.registerCommand('afdocs.showGraph', async () => {
      const currentFile = vscode.workspace.activeTextEditor?.document.uri.fsPath;
      if (currentFile) {
        const report = await runChecks(currentFile);
        const scoreResult = await this.calculator.calculateScore(report);
        const graphProvider = new GraphWebviewProvider('Documentation Health Score', scoreResult, this.graphService);
        graphProvider.show();
      } else {
        vscode.window.showWarningMessage('No active editor found. Please open a file first.');
      }
    });
  }

  /**
   * Manages the Status Bar items for the extension
   */
  private statusBarItem: vscode.StatusBarItem | null = null;

  private async registerStatusBarProvider(): Promise<void> {
    this.statusBarItem = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, vscode. StatusBarColor.Amber);
    this.statusBarItem.text = `$(info) AFdocs: Ready`;
    this.statusBarItem.show();
    this.statusBarItem.push(vscode.StatusBarAlignment.Right, `$(info) AFdocs: Ready`);
  }

  private updateStatusBar(score: number, grade: string): void {
    if (this.statusBarItem) {
      this.statusBarItem.text = `$(info) AFdocs: ${score}/100 (${grade})`;
      this.statusBarItem.push(vscode.StatusBarAlignment.Right, `$(info) AFdocs: ${score}/100 (${grade})`);
      this.statusBarItem.show();
    }
  }

  /**
   * Registers the interaction providers
   */
  private async registerInteractionProviders(): Promise<void> {
    const provider = new HoverProvider(this.calculator, this.cache);
    await provider.register();
  }
}
