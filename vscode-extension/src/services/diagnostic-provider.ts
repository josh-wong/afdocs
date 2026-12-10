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
        
        // Set the source as AFdocs
        diagnostic.source = 'AFdocs';
        diagnostic.message = issue.message;

        // Include the remediation/resolution if available
        if (issue.resolution) {
          // We can't easily set a 'Quick Fix' button without a full CodeActionProvider,
          // but we can include the resolution in the message or as a custom property.
          diagnostic.message = `[Suggestion]: ${issue.resolution}\n\n${issue.message}`;
        
          // We'll attach the resolution to the internal data of the diagnostic
          // For now, we'll append it to the message to ensure it's visible in the problems list
        // and the hover/editor tooltip.
        
          // Note: For real Quick Fixes, we would need a CodeActionProvider implementation.
          // This is the best way to provide context-aware remediation without the complexity of a full CodeAction.
        diagnostic.range = new vscode.Range(0, 0, 0, 0);
        diagnostics.push(diagnostic);
        continue;
        
        // If no resolution is available, just add the standard diagnostic
        diagnostic.range = new vscode.Range(0, 0, 0, 0);
        diagnostics.push(diagnostic);
      }
    }

    return diagnostics;
  }
}
