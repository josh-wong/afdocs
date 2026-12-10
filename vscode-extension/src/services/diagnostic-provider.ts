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
          vscode.DiagnosticSeverity.Error
        );
        
        diagnostic.source = 'AFdocs';

        let message = issue.message;
        if (issue.resolution) {
          message = `[Suggestion]: ${issue.resolution}\n\n${issue.message}`;
        }

        if (issue.category) {
          message += `\n\nReference: https://afdocs.dev/reference/cli`;
        }

        diagnostic.message = message;
        diagnostic.range = new vscode.Range(0, 0, 0, 0);
        diagnostics.push(diagnostic);
      }
    }

    return diagnostics;
  }
}
