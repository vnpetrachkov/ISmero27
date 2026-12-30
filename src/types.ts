export type ScoreValue = 0 | 1 | 2;

export type UnlockedStage = 0 | 1 | 2 | 3 | 4 | 5;

export type DetailStatus = 'absent' | 'box' | 'tuned';

export interface QuestionOption {
  key: string; // e.g. 'none', 'formal', 'pentest_only', 'pentest_redteam'
  letter: 'А' | 'Б' | 'В' | 'Г';
  score: ScoreValue;
  label: string;
  upsellNote?: string; // Optional next-step opportunity even for 2-pt answers
}

export interface DetailMatrixItem {
  id: string;
  label: string;
  shortHint: string;
}

export interface DetailMatrixLabels {
  absent: string;
  box: string;
  tuned: string;
}

export interface SziAdventCard {
  id: 'ngfw' | 'siem' | 'edr' | 'waf' | 'dlp' | 'pam';
  title: string;
  shortHint: string;
  purpose: string;
  tuningServices: string;
  promo: string;
}

export interface SziBlockerOption {
  id: string;
  label: string;
  exclusive?: boolean;
}

export interface Question {
  id: string; // 'Q1' .. 'Q10'
  number: number; // 1 .. 10
  stageId: 1 | 2 | 3 | 4;
  service: string;
  shortLabel: string; // For compact radar chart vertices
  prompt: string;
  options: QuestionOption[];
  detailMatrix?: {
    title: string;
    subtitle: string;
    labels: DetailMatrixLabels;
    items: DetailMatrixItem[];
  };
  risk: string;
  recommendation: string;
}

export interface StageInfo {
  id: 1 | 2 | 3 | 4;
  kicker: string;
  title: string;
  subtitle: string;
  questionIds: string[];
}

export interface ParticipantRecord {
  token: string;
  device_id: string | null;
  answers: Record<string, ScoreValue>;
  answer_options?: Record<string, string>; // questionId -> option.key
  answer_details?: Record<string, Record<string, DetailStatus>>; // questionId -> itemId -> status
  szi_blockers?: string[]; // Q7 blocker poll option IDs (does not affect maturity score)
  total_score: number;
  updated_at: string;
  is_demo_seed?: boolean;
}

export interface GameStateRecord {
  id: 1;
  unlocked_stage: UnlockedStage;
  updated_at: string;
}

export type MaturityKey = 'basic' | 'developing' | 'mature';

export interface MaturityInfo {
  key: MaturityKey;
  label: string;
  description: string;
  colorHex: string;
  minScore: number;
  maxScore: number;
}

export type SessionAccessStatus = 'ok' | 'locked_other_device';
