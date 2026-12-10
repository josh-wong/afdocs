export type ReportResult = {
  summary: {
    score: number;
    grade: string;
    pass: number;
    total: number;
    [key: string]: any;
  };
  categoryScores: Array<{
    name: string;
    score: number | null;
    grade: string | null;
  }>;
  diagnostics: Array<{
    message: string;
    resolution?: string;
    severity: 'critical' | 'warning' | 'info';
    [key: string]: any;
  }>;
  [key: string]: any;
};
