export type Period = 'today' | 'week' | 'month' | 'all';

export type ReportKind =
  | 'sales'
  | 'receivables'
  | 'stock'
  | 'production'
  | 'expenses';

/** How a number is shown: rupees, or a plain count of pieces/jobs. */
export type ValueKind = 'money' | 'count';

export type Bar = { label: string; value: number };

export type Figure = { label: string; value: number; kind: ValueKind };

export type Section = {
  title: string;
  kind: ValueKind;
  bars: Bar[];
  /** Shown when there is nothing to chart. */
  empty: string;
};

/** Everything a report screen needs, already worked out. */
export type ReportView = {
  figures: Figure[];
  sections: Section[];
};
