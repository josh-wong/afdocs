import * as vscode from 'vscode';
import type { ReportResult } from '../types';
import { ScoreCalculatorService } from './score-calculator';

/**
 * Service to convert AFdocs results into VS Code Diagnostics
 */
export class DiagnosticProvider {
  private readonly calculator: ScoreCalculatorService;

  constructor(calculator: ScoreCalculatorService) {
    this.calculator = calculator;
  }

  /**
   * Generates diagnostics from a report result
   * @param reportResult The result of the analysis
   * @param uri The URI of the document being analyzed
   * @returns A list of VS Code Diagnostic objects
   */
  public getDiagnostics(reportResult: ReportResult, uri: vscode.Uri): vscode.Diagnostic[] {
    const diagnostics: vscode.Diagnostic[] = [];

    if (reportResult.diagnostics && reportResult.diagnostics.length > 0) {
      for (const issue of reportResult.diagnostics) {
        const diagnostic = new vscode.Diagnostic(
          issue.message,
          uri.fsPath,
          vscode.DiagnosticSeverity.Error // Default to Error for better visibility
        );
        
        // If the issue has a specific range, we would set it here
        // Since our current diagnostics are global/file-wide, we'll set a dummy range or just the file
        diagnostic.range = new vscode.Range(0, 0, 0, 0);
        
        // Add custom data for the "Quick Fix" or "Resolution"
        diagnostic.source = 'AFdocs';
        diagnostic.message = issue.message;

        diagnostics.push(diagnostic);
      }
    }

    return diagnostics;
  }
}
