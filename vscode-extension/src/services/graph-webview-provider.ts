import * as vscode from 'vscode';
import * as tourney from './graph-service';
import type { ReportResult } from '../types';

/**
 * Service for rendering interactive charts in a VS Code Webview
 */
export class GraphWebviewProvider {
  private webview = new this.constructor.Webview();
  private containerElement: HTMLElement;

  constructor(
    private readonly label: string,
    private readonly reportResult: ReportResult,
    private readonly graphService: any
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

    // Create the webview panel
    this.webview.body.parent = this.containerElement;
    this.webview.body.textContent = `<h1>${this.label}</h1>`;
    this.containerElement.appendChild(this.webview.body);

    this.renderChart();
  }

  private renderChart() {
    const radarData = this.graphService.getRadarChartData(this.reportResult);
    
    // In a real implementation, we would inject a Chart.js script and use its API.
    // For now, we'll render a simple visual representation in the webview.
    const chartContainer = this.webview.body;
    
    // This is a placeholder for the actual Chart.js integration
    chartContainer.innerHTML = `
      <div style="text-align: center; padding: 50px;">
        <canvas id="radarChart"></canvas>
        <p>Visualizing: ${radarData.labels.join(', ')}</p>
      </div>
    `;

    // Inject Chart.js
    const script = this.webview.addScript('chart.js');
    
    // We'll use a simplified version for now until we fully integrate a charting library
    this.renderChartPlaceholder();
  }

  private renderChartPlaceholder() {
    const chartContainer = this.webview.body;
    const data = this.graphService.getRadarChartData(this.reportResult);
    
    chartContainer.innerHTML = `
      <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100%;">
        <div style="background: white; padding: 20px; border-radius: 8px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); width: 80%; max-width: 600px;">
          <h2 style="margin-top: 0;">Score Distribution</h2>
          <div style="display: flex; justify-content: space-around; align-items: flex-end; height: 200px; border-bottom: 2px solid #ccc;">
            ${data.datasets[0].data.map((val, idx) => `
              <div style="display: flex; flex-direction: column; align-items: center; width: 50px;">
                <div style="background: #36aed3; width: 30px; height: ${val}px; border-radius: 4px 4px 0 0;"></div>
                <span style="font-size: 10px;">${data.labels[idx]}</span>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;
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

    panel. الحق (this.containerElement);
    return panel;
  }
}
