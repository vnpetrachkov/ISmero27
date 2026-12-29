export type ScoreValue = 0 | 1 | 2;

export type UnlockedStage = 0 | 1 | 2 | 3 | 4 | 5;

export interface QuestionOption {
  letter: 'А' | 'Б' | 'В';
  score: ScoreValue;
  label: string;
}

export interface Question {
  id: string; // 'Q1' .. 'Q10'
  number: number; // 1 .. 10
  stageId: 1 | 2 | 3 | 4;
  service: string;
  shortLabel: string; // For compact radar chart vertices
  prompt: string;
  options: QuestionOption[];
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
