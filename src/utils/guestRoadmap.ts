import {
  MAX_TOTAL_SCORE,
  QUESTIONS,
  STAGES,
  SZI_ADVENT_CARDS,
  SZI_BLOCKER_OPTIONS,
  getMaturityLevel,
  getQuestionsForStage,
  getSecurityIndexPercent,
} from '../data/questions';
import type { DetailStatus, Question, ScoreValue, SziAdventCard } from '../types';

export interface RoadmapItem {
  id: string;
  title: string;
  action: string;
  tag: string;
  priority: 'critical' | 'medium' | 'growth';
  details?: string;
}

export interface RoadmapPhase {
  id: '30d' | '90d' | '180d';
  horizon: string;
  title: string;
  goal: string;
  items: RoadmapItem[];
}

export interface StageScoreSummary {
  stageId: 1 | 2 | 3 | 4;
  kicker: string;
  title: string;
  score: number;
  maxScore: number;
  answeredCount: number;
  totalCount: number;
  percent: number;
}

export function getStageScoreSummaries(answers: Record<string, ScoreValue>): StageScoreSummary[] {
  return STAGES.map((stage) => {
    const qs = getQuestionsForStage(stage.id);
    const maxScore = qs.length * 2;
    let score = 0;
    let answeredCount = 0;
    qs.forEach((q) => {
      const val = answers[q.id];
      if (typeof val === 'number') {
        score += val;
        answeredCount++;
      }
    });
    return {
      stageId: stage.id,
      kicker: stage.kicker,
      title: stage.title,
      score,
      maxScore,
      answeredCount,
      totalCount: qs.length,
      percent: maxScore > 0 ? Math.round((score / maxScore) * 100) : 0,
    };
  });
}

export function getQuestionRecommendationText(
  q: Question,
  score: ScoreValue | undefined,
  optionKey?: string,
  details?: Record<string, DetailStatus>,
): { headline: string; detail: string; isUpsell: boolean } {
  const opt = optionKey ? q.options.find((o) => o.key === optionKey) : undefined;

  if (typeof score !== 'number') {
    return {
      headline: 'Ответ не зафиксирован',
      detail: 'Заполните этот пункт для получения адресной рекомендации.',
      isUpsell: false,
    };
  }

  if (q.detailMatrix && details) {
    const absent = q.detailMatrix.items.filter((i) => details[i.id] === 'absent').map((i) => i.label);
    const box = q.detailMatrix.items.filter((i) => details[i.id] === 'box').map((i) => i.label);
    const extraParts: string[] = [];
    if (absent.length > 0) {
      extraParts.push(`Закрыть пробел (${q.detailMatrix.labels.absent.toLowerCase()}): ${absent.join(', ')}.`);
    }
    if (box.length > 0) {
      extraParts.push(`Выполнить тюнинг (${q.detailMatrix.labels.box.toLowerCase()}): ${box.join(', ')}.`);
    }
    if (score < 2) {
      return {
        headline: q.recommendation,
        detail: extraParts.join(' '),
        isUpsell: false,
      };
    }
    if (extraParts.length > 0) {
      return {
        headline: 'Уровень высокий, но есть точечные зоны донастройки.',
        detail: extraParts.join(' '),
        isUpsell: true,
      };
    }
    return {
      headline: 'Поддерживайте регулярный пересмотр политик и автоконтроль отклонений.',
      detail: '',
      isUpsell: false,
    };
  }

  if (score === 0) {
    return {
      headline: q.recommendation,
      detail: 'Приоритет 1: закрыть критический пробел в ближайшие 30 дней.',
      isUpsell: false,
    };
  }

  if (score === 1) {
    return {
      headline: q.recommendation,
      detail: 'Приоритет 2: перевести процесс из эпизодического в системный и измеримый.',
      isUpsell: false,
    };
  }

  if (opt?.upsellNote) {
    return {
      headline: `Следующий уровень: ${opt.upsellNote}.`,
      detail: 'Базовая практика уже работает — можно переходить к продвинутой проверке.',
      isUpsell: true,
    };
  }

  return {
    headline: 'Сохраняйте регулярный цикл проверок и пересматривайте сценарии под новые угрозы.',
    detail: 'Направление на целевом уровне зрелости.',
    isUpsell: false,
  };
}

export function buildGuestRoadmap(
  answers: Record<string, ScoreValue>,
  answerOptions?: Record<string, string>,
  answerDetails?: Record<string, Record<string, DetailStatus>>,
): RoadmapPhase[] {
  const phase30: RoadmapItem[] = [];
  const phase90: RoadmapItem[] = [];
  const phase180: RoadmapItem[] = [];

  QUESTIONS.forEach((q) => {
    const score = answers[q.id];
    if (typeof score !== 'number') return;

    const optKey = answerOptions?.[q.id];
    const opt = optKey ? q.options.find((o) => o.key === optKey) : undefined;
    const details = answerDetails?.[q.id];

    if (score === 0) {
      let matrixHint: string | undefined;
      if (q.detailMatrix && details) {
        const missing = q.detailMatrix.items
          .filter((i) => details[i.id] === 'absent')
          .map((i) => i.label);
        if (missing.length > 0) {
          matrixHint = `Отсутствует / по умолчанию: ${missing.join(', ')}`;
        }
      }
      phase30.push({
        id: q.id,
        title: `${q.number}. ${q.service}`,
        action: q.recommendation,
        tag: 'Критический пробел',
        priority: 'critical',
        details: matrixHint,
      });
    } else if (score === 1) {
      let matrixHint: string | undefined;
      if (q.detailMatrix && details) {
        const missing = q.detailMatrix.items
          .filter((i) => details[i.id] === 'absent')
          .map((i) => i.label);
        const box = q.detailMatrix.items
          .filter((i) => details[i.id] === 'box')
          .map((i) => i.label);
        const parts: string[] = [];
        if (missing.length > 0) parts.push(`не закрыто: ${missing.join(', ')}`);
        if (box.length > 0) parts.push(`тюнинг: ${box.join(', ')}`);
        if (parts.length > 0) matrixHint = parts.join(' · ');
      }
      phase90.push({
        id: q.id,
        title: `${q.number}. ${q.service}`,
        action: q.recommendation,
        tag: 'Точка роста',
        priority: 'medium',
        details: matrixHint,
      });
    } else if (opt?.upsellNote) {
      phase180.push({
        id: q.id,
        title: `${q.number}. ${q.service}`,
        action: `Следующий шаг: ${opt.upsellNote}.`,
        tag: 'Апсейл / развитие',
        priority: 'growth',
      });
    } else if (q.detailMatrix && details) {
      const boxOrMissing = q.detailMatrix.items
        .filter((i) => details[i.id] === 'absent' || details[i.id] === 'box')
        .map((i) => i.label);
      if (boxOrMissing.length > 0) {
        phase90.push({
          id: `${q.id}-matrix`,
          title: `${q.number}. ${q.service} (точечно)`,
          action: `Довести до эталонного уровня оставшиеся позиции: ${boxOrMissing.join(', ')}.`,
          tag: 'Донастройка',
          priority: 'medium',
        });
      }
    }
  });

  // If no upsell items in 180d, still provide a constructive strategic maintenance entry
  if (phase180.length === 0) {
    const matureCount = QUESTIONS.filter((q) => answers[q.id] === 2).length;
    if (matureCount > 0) {
      phase180.push({
        id: 'strategic-review',
        title: 'Плановый цикл подтверждения зрелости',
        action:
          'Проведите контрольный аудит и учения (Red Teaming / фишинговые симуляции), чтобы подтвердить реальную эффективность внедрённых мер.',
        tag: 'Контроль',
        priority: 'growth',
      });
    }
  }

  return [
    {
      id: '30d',
      horizon: '0–30 дней',
      title: 'Этап 1 · Быстрые победы и закрытие критических рисков',
      goal: 'Устранить точки с нулевой защитой, где атакующий получает преимущество быстрее всего.',
      items: phase30,
    },
    {
      id: '90d',
      horizon: '30–90 дней',
      title: 'Этап 2 · Укрепление процессов и тюнинг решений',
      goal: 'Перевести меры из «бумажного» или коробочного режима в регулярно контролируемую защиту.',
      items: phase90,
    },
    {
      id: '180d',
      horizon: '90–180 дней',
      title: 'Этап 3 · Зрелость и непрерывный контроль защищённости',
      goal: 'Выйти на проактивный уровень: боевые учения, автоматизация и проверка скорости реакции.',
      items: phase180,
    },
  ];
}

export function getRelevantAdventOffers(
  answerDetails?: Record<string, Record<string, DetailStatus>>,
): { cards: SziAdventCard[]; matchedByGaps: boolean } {
  const sziDetails = answerDetails?.Q7;
  if (!sziDetails || Object.keys(sziDetails).length === 0) {
    return { cards: SZI_ADVENT_CARDS, matchedByGaps: false };
  }
  const matched = SZI_ADVENT_CARDS.filter((card) => {
    const st = sziDetails[card.id];
    return st === 'absent' || st === 'box' || !st;
  });
  return {
    cards: matched,
    matchedByGaps: true,
  };
}

export function getBlockerLabels(blockerIds?: string[]): string[] {
  if (!Array.isArray(blockerIds) || blockerIds.length === 0) return [];
  return blockerIds
    .map((id) => SZI_BLOCKER_OPTIONS.find((o) => o.id === id)?.label)
    .filter((label): label is string => Boolean(label));
}

export function buildGuestExtendedSummaryText(
  token: string,
  answers: Record<string, ScoreValue>,
  totalScore: number,
  answerOptions?: Record<string, string>,
  answerDetails?: Record<string, Record<string, DetailStatus>>,
): string {
  const indexPercent = getSecurityIndexPercent(totalScore);
  const maturity = getMaturityLevel(totalScore);
  const roadmap = buildGuestRoadmap(answers, answerOptions, answerDetails);
  const lines = [
    `Кибер-Чек-Ап — Расширенный отчёт (Токен: ${token})`,
    `Индекс защищённости: ${indexPercent}% (${totalScore}/${MAX_TOTAL_SCORE} баллов)`,
    `Уровень зрелости: ${maturity.label}`,
    '',
    'Дорожная карта:',
  ];

  roadmap.forEach((phase) => {
    lines.push(`${phase.horizon} — ${phase.title}:`);
    if (phase.items.length === 0) {
      lines.push('  • Нет приоритетных задач на этом горизонте');
    } else {
      phase.items.forEach((item) => {
        lines.push(`  • ${item.title}: ${item.action}`);
      });
    }
  });

  return lines.join('\n');
}
