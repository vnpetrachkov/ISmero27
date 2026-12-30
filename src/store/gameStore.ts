import {
  QUESTIONS,
  QUESTIONS_BY_ID,
  calculateTotalScore,
  computeMatrixScore,
  getMaturityLevel,
} from '../data/questions';
import type {
  DetailStatus,
  GameStateRecord,
  ParticipantRecord,
  ScoreValue,
  SessionAccessStatus,
  UnlockedStage,
} from '../types';

const STORAGE_KEYS = {
  DEVICE_ID: 'app_device_id',
  GAME_STATE: 'cyber_checkup_game_state_v1',
  PARTICIPANTS: 'cyber_checkup_participants_v1',
  ADMIN_AUTH: 'cyber_checkup_admin_auth_v1',
} as const;

const CHANNEL_NAME = 'cyber_checkup_sync_v1';
export const DEMO_TOKEN = 'guest_demo';
export const ADMIN_PASSWORD = '2026';

type StoreListener = () => void;

const listeners = new Set<StoreListener>();
let broadcastChannel: BroadcastChannel | null = null;

function getChannel(): BroadcastChannel | null {
  if (typeof window === 'undefined' || !('BroadcastChannel' in window)) {
    return null;
  }
  if (!broadcastChannel) {
    try {
      broadcastChannel = new BroadcastChannel(CHANNEL_NAME);
      broadcastChannel.addEventListener('message', () => {
        notifyListeners();
      });
    } catch {
      broadcastChannel = null;
    }
  }
  return broadcastChannel;
}

function notifyListeners(): void {
  listeners.forEach((listener) => listener());
}

function broadcastUpdate(type: 'game_state' | 'participants'): void {
  const ch = getChannel();
  if (ch) {
    try {
      ch.postMessage({ type, ts: Date.now() });
    } catch {
      // Ignore postMessage issues in restricted contexts
    }
  }
  notifyListeners();
}

export function subscribeStore(listener: StoreListener): () => void {
  getChannel();
  listeners.add(listener);

  const handleStorage = (event: StorageEvent) => {
    if (
      event.key === STORAGE_KEYS.GAME_STATE ||
      event.key === STORAGE_KEYS.PARTICIPANTS ||
      event.key === null
    ) {
      notifyListeners();
    }
  };

  window.addEventListener('storage', handleStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', handleStorage);
  };
}

function generateUuid(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (char) => {
    const r = (Math.random() * 16) | 0;
    const v = char === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function getOrCreateDeviceId(): string {
  try {
    const existing = localStorage.getItem(STORAGE_KEYS.DEVICE_ID);
    if (existing && existing.trim().length > 0) {
      return existing;
    }
    const created = generateUuid();
    localStorage.setItem(STORAGE_KEYS.DEVICE_ID, created);
    return created;
  } catch {
    return `mem_${generateUuid()}`;
  }
}

export function sanitizeToken(raw: string | null): string {
  if (!raw) return DEMO_TOKEN;
  const cleaned = raw.trim().replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 48);
  return cleaned.length > 0 ? cleaned : DEMO_TOKEN;
}

export function getTokenFromUrl(): { token: string; isDemo: boolean } {
  if (typeof window === 'undefined') {
    return { token: DEMO_TOKEN, isDemo: true };
  }
  const params = new URLSearchParams(window.location.search);
  const raw = params.get('token');
  if (!raw || raw.trim().length === 0) {
    return { token: DEMO_TOKEN, isDemo: true };
  }
  const token = sanitizeToken(raw);
  return { token, isDemo: token === DEMO_TOKEN };
}

export function getGameState(): GameStateRecord {
  const fallback: GameStateRecord = {
    id: 1,
    unlocked_stage: 1,
    updated_at: new Date().toISOString(),
  };
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.GAME_STATE);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.GAME_STATE, JSON.stringify(fallback));
      return fallback;
    }
    const parsed = JSON.parse(raw) as Partial<GameStateRecord>;
    const stage = parsed.unlocked_stage;
    if (typeof stage === 'number' && stage >= 0 && stage <= 5) {
      return {
        id: 1,
        unlocked_stage: stage as UnlockedStage,
        updated_at: typeof parsed.updated_at === 'string' ? parsed.updated_at : fallback.updated_at,
      };
    }
    return fallback;
  } catch {
    return fallback;
  }
}

export function setUnlockedStage(stage: UnlockedStage): GameStateRecord {
  const next: GameStateRecord = {
    id: 1,
    unlocked_stage: stage,
    updated_at: new Date().toISOString(),
  };
  try {
    localStorage.setItem(STORAGE_KEYS.GAME_STATE, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
  broadcastUpdate('game_state');
  return next;
}

export function getParticipantsMap(): Record<string, ParticipantRecord> {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PARTICIPANTS);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, ParticipantRecord>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function saveParticipantsMap(map: Record<string, ParticipantRecord>): void {
  try {
    localStorage.setItem(STORAGE_KEYS.PARTICIPANTS, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors
  }
  broadcastUpdate('participants');
}

export function getAllParticipants(): ParticipantRecord[] {
  const map = getParticipantsMap();
  return Object.values(map).sort((a, b) => b.updated_at.localeCompare(a.updated_at));
}

export function ensureParticipantSession(
  token: string,
  deviceId: string,
): { status: SessionAccessStatus; participant: ParticipantRecord } {
  const map = getParticipantsMap();
  const existing = map[token];

  if (!existing) {
    const created: ParticipantRecord = {
      token,
      device_id: deviceId,
      answers: {},
      total_score: 0,
      updated_at: new Date().toISOString(),
    };
    map[token] = created;
    saveParticipantsMap(map);
    return { status: 'ok', participant: created };
  }

  if (existing.device_id === null) {
    const rebound: ParticipantRecord = {
      ...existing,
      device_id: deviceId,
      updated_at: new Date().toISOString(),
    };
    map[token] = rebound;
    saveParticipantsMap(map);
    return { status: 'ok', participant: rebound };
  }

  if (existing.device_id === deviceId) {
    return { status: 'ok', participant: existing };
  }

  return { status: 'locked_other_device', participant: existing };
}

export function readParticipantSession(
  token: string,
  deviceId: string,
): { status: SessionAccessStatus; participant: ParticipantRecord | null } {
  const map = getParticipantsMap();
  const existing = map[token];
  if (!existing) {
    return { status: 'ok', participant: null };
  }
  if (existing.device_id === null || existing.device_id === deviceId) {
    return { status: 'ok', participant: existing };
  }
  return { status: 'locked_other_device', participant: existing };
}

export function saveParticipantAnswer(
  token: string,
  deviceId: string,
  questionId: string,
  score: ScoreValue,
  optionKey?: string,
): { status: SessionAccessStatus; participant: ParticipantRecord | null } {
  const map = getParticipantsMap();
  const existing = map[token];

  if (existing && existing.device_id !== null && existing.device_id !== deviceId) {
    return { status: 'locked_other_device', participant: existing };
  }

  const nextAnswers: Record<string, ScoreValue> = {
    ...(existing?.answers ?? {}),
    [questionId]: score,
  };
  const nextOptions: Record<string, string> = {
    ...(existing?.answer_options ?? {}),
  };
  if (optionKey) {
    nextOptions[questionId] = optionKey;
  }

  const updated: ParticipantRecord = {
    token,
    device_id: deviceId,
    answers: nextAnswers,
    answer_options: nextOptions,
    answer_details: existing?.answer_details,
    szi_blockers: existing?.szi_blockers,
    total_score: calculateTotalScore(nextAnswers),
    updated_at: new Date().toISOString(),
    is_demo_seed: existing?.is_demo_seed,
  };
  map[token] = updated;
  saveParticipantsMap(map);
  return { status: 'ok', participant: updated };
}

export function saveParticipantDetailItem(
  token: string,
  deviceId: string,
  questionId: string,
  itemId: string,
  status: DetailStatus,
): { status: SessionAccessStatus; participant: ParticipantRecord | null } {
  const map = getParticipantsMap();
  const existing = map[token];

  if (existing && existing.device_id !== null && existing.device_id !== deviceId) {
    return { status: 'locked_other_device', participant: existing };
  }

  const question = QUESTIONS_BY_ID[questionId];
  const prevDetailsForQ = existing?.answer_details?.[questionId] ?? {};
  const nextDetailsForQ: Record<string, DetailStatus> = {
    ...prevDetailsForQ,
    [itemId]: status,
  };
  const nextAllDetails: Record<string, Record<string, DetailStatus>> = {
    ...(existing?.answer_details ?? {}),
    [questionId]: nextDetailsForQ,
  };

  const nextAnswers: Record<string, ScoreValue> = {
    ...(existing?.answers ?? {}),
  };
  const nextOptions: Record<string, string> = {
    ...(existing?.answer_options ?? {}),
  };

  if (question?.detailMatrix) {
    const computedScore = computeMatrixScore(question, nextDetailsForQ);
    nextAnswers[questionId] = computedScore;
    const matchedOpt = question.options.find((o) => o.score === computedScore);
    if (matchedOpt) {
      nextOptions[questionId] = matchedOpt.key;
    }
  }

  const updated: ParticipantRecord = {
    token,
    device_id: deviceId,
    answers: nextAnswers,
    answer_options: nextOptions,
    answer_details: nextAllDetails,
    szi_blockers: existing?.szi_blockers,
    total_score: calculateTotalScore(nextAnswers),
    updated_at: new Date().toISOString(),
    is_demo_seed: existing?.is_demo_seed,
  };
  map[token] = updated;
  saveParticipantsMap(map);
  return { status: 'ok', participant: updated };
}

export function saveParticipantSziBlockers(
  token: string,
  deviceId: string,
  blockers: string[],
): { status: SessionAccessStatus; participant: ParticipantRecord | null } {
  const map = getParticipantsMap();
  const existing = map[token];

  if (existing && existing.device_id !== null && existing.device_id !== deviceId) {
    return { status: 'locked_other_device', participant: existing };
  }

  const nextAnswers = existing?.answers ?? {};
  const updated: ParticipantRecord = {
    token,
    device_id: deviceId,
    answers: nextAnswers,
    answer_options: existing?.answer_options,
    answer_details: existing?.answer_details,
    szi_blockers: blockers,
    total_score: calculateTotalScore(nextAnswers),
    updated_at: new Date().toISOString(),
    is_demo_seed: existing?.is_demo_seed,
  };
  map[token] = updated;
  saveParticipantsMap(map);
  return { status: 'ok', participant: updated };
}

export function resetParticipantDevice(token: string): ParticipantRecord | null {
  const map = getParticipantsMap();
  const existing = map[token];
  if (!existing) return null;

  const updated: ParticipantRecord = {
    ...existing,
    device_id: null,
    updated_at: new Date().toISOString(),
  };
  map[token] = updated;
  saveParticipantsMap(map);
  return updated;
}

export function simulateOtherDeviceLock(token: string): ParticipantRecord {
  const map = getParticipantsMap();
  const existing = map[token];
  const fakeDeviceId = `other-${generateUuid().slice(0, 8)}`;
  const updated: ParticipantRecord = existing
    ? {
        ...existing,
        device_id: fakeDeviceId,
        updated_at: new Date().toISOString(),
      }
    : {
        token,
        device_id: fakeDeviceId,
        answers: {},
        total_score: 0,
        updated_at: new Date().toISOString(),
      };
  map[token] = updated;
  saveParticipantsMap(map);
  return updated;
}

export function seedRehearsalHall(count = 24): number {
  const map = getParticipantsMap();
  const now = Date.now();
  // Realistic conference maturity distribution biased slightly toward developing
  const weightProfiles: [number, number, number][] = [
    [0.35, 0.45, 0.2], // Q1 утечки
    [0.3, 0.45, 0.25], // Q2 OSINT
    [0.4, 0.35, 0.25], // Q3 пентест
    [0.25, 0.45, 0.3], // Q4 фишинг
    [0.2, 0.5, 0.3],   // Q5 ЦОД
    [0.25, 0.4, 0.35], // Q6 SOC
    [0.2, 0.55, 0.25], // Q7 СЗИ
    [0.35, 0.45, 0.2], // Q8 VM
    [0.3, 0.5, 0.2],   // Q9 харденинг
    [0.25, 0.4, 0.35], // Q10 Awareness
  ];

  const pickScore = (probs: [number, number, number]): ScoreValue => {
    const r = Math.random();
    if (r < probs[0]) return 0;
    if (r < probs[0] + probs[1]) return 1;
    return 2;
  };

  const pickDetailStatus = (probs: [number, number, number]): DetailStatus => {
    const r = Math.random();
    if (r < probs[0]) return 'absent';
    if (r < probs[0] + probs[1]) return 'box';
    return 'tuned';
  };

  let created = 0;
  for (let i = 1; i <= count; i++) {
    const token = `badge_${String(i).padStart(3, '0')}`;
    if (map[token]) continue;

    const answers: Record<string, ScoreValue> = {};
    const answer_options: Record<string, string> = {};
    const answer_details: Record<string, Record<string, DetailStatus>> = {};

    QUESTIONS.forEach((q, idx) => {
      if (q.detailMatrix) {
        const itemDetails: Record<string, DetailStatus> = {};
        q.detailMatrix.items.forEach((item) => {
          // Vary realistic maturity per tool class
          const itemProbs: [number, number, number] =
            item.id === 'ngfw' || item.id === 'os'
              ? [0.08, 0.42, 0.5]
              : item.id === 'siem' || item.id === 'ad'
                ? [0.22, 0.5, 0.28]
                : item.id === 'pam' || item.id === 'k8s'
                  ? [0.48, 0.35, 0.17]
                  : [0.32, 0.44, 0.24];
          itemDetails[item.id] = pickDetailStatus(itemProbs);
        });
        answer_details[q.id] = itemDetails;
        const computed = computeMatrixScore(q, itemDetails);
        answers[q.id] = computed;
        const matched = q.options.find((o) => o.score === computed);
        if (matched) answer_options[q.id] = matched.key;
      } else {
        const s = pickScore(weightProfiles[idx]);
        answers[q.id] = s;
        const matchingOpts = q.options.filter((o) => o.score === s);
        if (matchingOpts.length === 1) {
          answer_options[q.id] = matchingOpts[0].key;
        } else if (matchingOpts.length > 1) {
          // Favor intermediate 2-pt option (e.g. regular pentest without Red Team) ~65% of the time
          answer_options[q.id] = Math.random() < 0.65 ? matchingOpts[0].key : matchingOpts[1].key;
        }
      }
    });

    // Populate realistic Q7 SZI blockers (does not affect maturity score)
    const blockerRoll = Math.random();
    let szi_blockers: string[];
    if (blockerRoll < 0.16 && answers.Q7 === 2) {
      szi_blockers = ['all_done'];
    } else if (blockerRoll < 0.1) {
      szi_blockers = ['all_done'];
    } else {
      const picked: string[] = [];
      if (Math.random() < 0.42) picked.push('no_hands');
      if (Math.random() < 0.36) picked.push('budget');
      if (Math.random() < 0.28) picked.push('justify_budget');
      if (Math.random() < 0.3) picked.push('integration');
      szi_blockers = picked.length > 0 ? picked : ['no_hands'];
    }

    map[token] = {
      token,
      device_id: `dev-${generateUuid().slice(0, 8)}`,
      answers,
      answer_options,
      answer_details,
      szi_blockers,
      total_score: calculateTotalScore(answers),
      updated_at: new Date(now - (count - i) * 45000).toISOString(),
      is_demo_seed: true,
    };
    created++;
  }

  saveParticipantsMap(map);
  return created;
}

export function clearSeededParticipants(): number {
  const map = getParticipantsMap();
  let removed = 0;
  for (const [token, record] of Object.entries(map)) {
    if (record.is_demo_seed) {
      delete map[token];
      removed++;
    }
  }
  if (removed > 0) {
    saveParticipantsMap(map);
  }
  return removed;
}

export function clearAllParticipants(): void {
  saveParticipantsMap({});
}

export const GUIDE_CHECKLIST_STORAGE_KEY = 'cyber_checkup_guide_progress_v1';

export function resetTestingSession(options?: {
  resetStageTo?: UnlockedStage;
  clearGuideChecklist?: boolean;
}): void {
  const targetStage: UnlockedStage = options?.resetStageTo ?? 1;
  try {
    localStorage.setItem(STORAGE_KEYS.PARTICIPANTS, JSON.stringify({}));
    localStorage.setItem(
      STORAGE_KEYS.GAME_STATE,
      JSON.stringify({
        id: 1,
        unlocked_stage: targetStage,
        updated_at: new Date().toISOString(),
      }),
    );
    if (options?.clearGuideChecklist) {
      localStorage.removeItem(GUIDE_CHECKLIST_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
  broadcastUpdate('participants');
  broadcastUpdate('game_state');
}

export function buildParticipantsCsv(participants: ParticipantRecord[]): string {
  const escapeCell = (val: string | number): string => {
    const str = String(val);
    if (/[",\n;]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const headers = [
    'Token',
    'Q1',
    'Q2',
    'Q3',
    'Q4',
    'Q5',
    'Q6',
    'Q7',
    'Q8',
    'Q9',
    'Q10',
    'Total_Score',
    'Maturity_Level',
  ];

  const rows = participants.map((p) => {
    const maturity = getMaturityLevel(p.total_score).label;
    return [
      p.token,
      ...QUESTIONS.map((q) => (typeof p.answers[q.id] === 'number' ? p.answers[q.id] : '')),
      p.total_score,
      maturity,
    ]
      .map(escapeCell)
      .join(',');
  });

  // Prepend UTF-8 BOM so Microsoft Excel correctly renders Cyrillic characters
  return '\uFEFF' + [headers.join(','), ...rows].join('\n');
}

export function downloadCsvFile(participants: ParticipantRecord[]): void {
  const csv = buildParticipantsCsv(participants);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const stamp = new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-');
  link.href = url;
  link.download = `cyber-checkup-results-${stamp}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function isAdminAuthenticated(): boolean {
  try {
    return sessionStorage.getItem(STORAGE_KEYS.ADMIN_AUTH) === '1';
  } catch {
    return false;
  }
}

export function setAdminAuthenticated(authed: boolean): void {
  try {
    if (authed) {
      sessionStorage.setItem(STORAGE_KEYS.ADMIN_AUTH, '1');
    } else {
      sessionStorage.removeItem(STORAGE_KEYS.ADMIN_AUTH);
    }
  } catch {
    // Ignore storage errors
  }
}
