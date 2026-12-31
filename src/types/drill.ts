export type DrillKind = 'numbers' | 'counters' | 'demonstratives' | 'conjugations' | 'kana' | 'dictation';

export interface DrillQuestion {
  id: string;
  prompt: string;
  hint?: string;
  audio?: string;
  options?: string[];
  answer: string;
  accepts?: string[];
  explanation: string;
}

export interface DrillTableRow {
  label: string;
  cells: string[];
}

export interface DrillTable {
  headers: string[];
  rows: DrillTableRow[];
}

export interface DrillSet {
  kind: DrillKind;
  title: string;
  description: string;
  mode: 'choice' | 'typing';
  table?: DrillTable;
  questions: DrillQuestion[];
}
