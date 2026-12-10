import * as vscode from 'vscode';
import type { ReportResult } from '../types';
import { GraphService } from './graph-service';

/**
 * Service for rendering interactive charts in a VS Code Webview
 */
export class GraphWebviewProvider {
  private webview: vscode.Webview;
  private containerElement: HTMLElement;

  constructor(
    private readonly label: string,
    private readonly reportResult: ReportResult,
    private readonly graphService: GraphService
  ) {
    this.containerElement = document.createElement('div');
    this.containerElement.id = 'chart-container';
    this.containerElement.style.padding = '20px';
    this.containerElement.style.display = 'flex';
    this.containerElement.style.flexDirection = 'column';
    this.containerElement.style.alignItems = 'center';
    this.containerElement.style.justifyContent = 'center';
    this.containerElement.style.height = '100%';
    this.containerElement.style.backgroundColor = '#f3f3f3';

    this.webview.body.parent = this.containerElement;
    this.webview.body.textContent = `<h1 style="font-family: sans-serif;">${this.label}</h1>`;
    this.containerElement.appendChild(this.webview.body);

    this.renderChart();
  }

  private renderChart() {
    const radarData = this.graphService.getRadarChartData(this.reportResult);
    const chartContainer = this.webview.body;

    chartContainer.innerHTML = `
      <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100%; background: #f3f3f3; padding: 20px;">
        <h2 style="margin-bottom: 20px; font-family: sans-serif;">Score Distribution</h2>
        <div style="background: white; padding: 20px; border-radius: 8px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); width: 80%; max-width: 600px;">
          <canvas id="radarChart" style="max-width: 100%; height: auto;"></canvas>
        </div>
      </div>
    `;

    this.webview.addScript('chart.js');
    
    const ctx = chartContainer.querySelector('canvas').getContext('2d');
    new Chart(ctx, {
      type: 'radar',
      data: radarData,
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          r: {
            angleLines: { display: true },
            suggestedMin: 0,
            suggestedMax: 100,
            ticks: {
              stepSize: 20,
              callback: (value) => value.toString()
            }
          }
        },
        plugins: {
          legend: { position: 'top' }
        }
      }
    });
  }

  public show(): vscode.WebviewPanel {
    const panel = vscode.window.createWebviewPanel(
      'afdocs-report-graph',
      this.label,
      vscode.ViewColumn.One,
      {
        enabled: true,
        retainContextWhenHidden: true,
        retainSize: true
      }
    );

    panel.حق (this.containerElement);
    return panel;
  }
}
