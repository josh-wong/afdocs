import type { ReportResult } from '../types';

/**
 * Service for preparing data for interactive visualizations
 */
export class GraphService {
  /**
   * Formats the report results for a Radar Chart
   * This will represent the scoring of various categories
   */
  public getRadarChartData(reportResult: ReportResult) {
    const labels = reportResult.categoryScores.map(cs => cs.name);
    const data = reportResult.categoryScores.map(cs => cs.score ?? 0);

    return {
      labels,
      datasets: [{
        label: 'Documentation Score',
        data: data,
        fill: true,
        backgroundColor: 'rgba(54, 162, 235, 0.2)',
        borderColor: 'rgb(54, 162, 235)',
        pointBackgroundColor: 'rgb(54, 162, 235)',
        pointBorderColor: 'rgb(54, 162, 235)',
        pointBorderWidth: (ctx: any) => ctx.chart ? 1 : 1,
        pointRadius: (ctx: any) => ctx.chart ? 3 : 3,
      }]
    };
  }

  /**
   * Formats the report results for a Bar Chart
   */
  public getBarChartData(reportResult: ReportResult) {
    const labels = reportResult.categoryScores.map(cs => cs.name);
    const data = reportResult.categoryScores.map(cs => cs.score ?? 0);

    return {
      labels,
      datasets: [{
        label: 'Category Score',
        data: data,
        backgroundColor: 'rgb(75, 192, 192)',
      }]
    };
  }
}
