export interface ArtilleryReport {
  name?: string;
  aggregate: {
    counters: {
      [key: string]: number;
    };
    summaries: {
      [key: string]: {
        min: number;
        max: number;
        median: number;
        p95: number;
        p99: number;
        count: number;
      };
    };
  };
  intermediate: Array<{
    counters: {
      [key: string]: number;
    };
    summaries: {
      [key: string]: {
        min?: number;
        max?: number;
        median?: number;
        p95?: number;
        p99?: number;
        count?: number;
      };
    };
    period: string | number;
    timestamp?: string;
  }>;
}
