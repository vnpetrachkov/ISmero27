import {
  MAX_TOTAL_SCORE,
  QUESTIONS,
  STAGES,
  TOTAL_QUESTIONS,
  calculateTotalScore,
  formatMatrixSummary,
  getMaturityLevel,
  getQuestionsForStage,
  getSecurityIndexPercent,
} from '../data/questions';
import type { ParticipantRecord, Question, QuestionOption, ScoreValue } from '../types';

export function getSelectedOptionForQuestion(
  participant: ParticipantRecord,
  question: Question,
): QuestionOption | undefined {
  const key = participant.answer_options?.[question.id];
  if (key) {
    const byKey = question.options.find((o) => o.key === key);
    if (byKey) return byKey;
  }
  const val = participant.answers[question.id];
  return typeof val === 'number' ? question.options.find((o) => o.score === val) : undefined;
}

function escapeCsvCell(val: string | number): string {
  const str = String(val);
  if (/[",\n\r;]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function triggerDownload(content: string, filename: string, mime = 'text/csv;charset=utf-8;'): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function makeStamp(): string {
  return new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-');
}

function safeSlug(str: string): string {
  const cleaned = str
    .trim()
    .toLowerCase()
    .replace(/[^a-zа-яё0-9_-]+/gi, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned || 'group';
}

export function getServiceTokenBuckets(participants: ParticipantRecord[], questionId: string) {
  const score0: string[] = [];
  const score1: string[] = [];
  const score2: string[] = [];
  const unanswered: string[] = [];

  participants.forEach((p) => {
    const val = p.answers[questionId];
    if (val === 0) score0.push(p.token);
    else if (val === 1) score1.push(p.token);
    else if (val === 2) score2.push(p.token);
    else unanswered.push(p.token);
  });

  const answered = score0.length + score1.length + score2.length;
  return {
    score0,
    score1,
    score2,
    unanswered,
    answered,
    pct0: answered > 0 ? Math.round((score0.length / answered) * 100) : 0,
    pct1: answered > 0 ? Math.round((score1.length / answered) * 100) : 0,
    pct2: answered > 0 ? Math.max(0, 100 - Math.round((score0.length / answered) * 100) - Math.round((score1.length / answered) * 100)) : 0,
    avgScore: answered > 0 ? Number(((score1.length + score2.length * 2) / answered).toFixed(2)) : 0,
  };
}

export function buildGuestTextSummary(participant: ParticipantRecord): string {
  const total = calculateTotalScore(participant.answers);
  const pct = getSecurityIndexPercent(total);
  const maturity = getMaturityLevel(total);
  const answeredCount = Object.keys(participant.answers).length;
  const gaps = QUESTIONS.filter((q) => participant.answers[q.id] === 0);
  const growth = QUESTIONS.filter((q) => participant.answers[q.id] === 1);

  const lines: string[] = [
    `Отчет по участнику: ${participant.token}`,
    `Отвечено: ${answeredCount}/${TOTAL_QUESTIONS}`,
    `Индекс защищенности: ${pct}% (${total}/${MAX_TOTAL_SCORE} баллов)`,
    `Уровень зрелости: ${maturity.label}`,
  ];

  if (gaps.length > 0) {
    lines.push('', `Критические пробелы (0 б., ${gaps.length}):`);
    gaps.forEach((q) => {
      const m = formatMatrixSummary(q, participant.answer_details?.[q.id]);
      lines.push(`- ${q.service}${m ? ` [${m}]` : ''}: ${q.recommendation}`);
    });
  }

  if (growth.length > 0) {
    lines.push('', `Точки роста (1 б., ${growth.length}):`);
    growth.forEach((q) => {
      const m = formatMatrixSummary(q, participant.answer_details?.[q.id]);
      lines.push(`- ${q.service}${m ? ` [${m}]` : ''}: ${q.recommendation}`);
    });
  }

  const upsells = QUESTIONS.map((q) => {
    const opt = getSelectedOptionForQuestion(participant, q);
    return opt?.upsellNote ? `- ${q.service}: ${opt.upsellNote}` : null;
  }).filter((line): line is string => line !== null);

  if (upsells.length > 0) {
    lines.push('', `Потенциал развития (следующий уровень при 2 б., ${upsells.length}):`, ...upsells);
  }

  return lines.join('\n');
}

export function downloadGuestReportCsv(participant: ParticipantRecord): void {
  const total = calculateTotalScore(participant.answers);
  const pct = getSecurityIndexPercent(total);
  const maturity = getMaturityLevel(total);

  const headers = [
    'Token',
    'Stage',
    'Question',
    'Service',
    'Option',
    'Answer_Text',
    'Detail_Breakdown',
    'Score',
    'Risk',
    'Recommendation',
    'Total_Score',
    'Security_Index_Pct',
    'Maturity_Level',
  ];

  const rows = QUESTIONS.map((q) => {
    const val = participant.answers[q.id];
    const opt = getSelectedOptionForQuestion(participant, q);
    const breakdown = formatMatrixSummary(q, participant.answer_details?.[q.id]) ?? '';
    const recText =
      typeof val === 'number' && val < 2 ? q.recommendation : opt?.upsellNote ?? '';
    return [
      participant.token,
      q.stageId,
      q.id,
      q.service,
      opt ? opt.letter : '',
      opt ? opt.label : 'Нет ответа',
      breakdown,
      typeof val === 'number' ? val : '',
      typeof val === 'number' && val < 2 ? q.risk : '',
      recText,
      total,
      pct,
      maturity.label,
    ]
      .map(escapeCsvCell)
      .join(',');
  });

  triggerDownload(
    '\uFEFF' + [headers.join(','), ...rows].join('\n'),
    `guest-report-${safeSlug(participant.token)}-${makeStamp()}.csv`,
  );
}

export function downloadBlocksReportCsv(
  participants: ParticipantRecord[],
  stageFilter: 'all' | 1 | 2 | 3 | 4,
): void {
  const targetStages = stageFilter === 'all' ? STAGES : STAGES.filter((s) => s.id === stageFilter);
  const headers = [
    'Stage',
    'Stage_Title',
    'Question',
    'Service',
    'Answered_Total',
    'Avg_Score_0_2',
    'Count_0_Critical',
    'Pct_0',
    'Tokens_0_Critical',
    'Count_1_Growth',
    'Pct_1',
    'Tokens_1_Growth',
    'Count_2_Mature',
    'Pct_2',
    'Tokens_2_Mature',
  ];

  const rows: string[] = [];
  targetStages.forEach((stage) => {
    getQuestionsForStage(stage.id).forEach((q) => {
      const b = getServiceTokenBuckets(participants, q.id);
      rows.push(
        [
          stage.id,
          stage.title,
          q.id,
          q.service,
          b.answered,
          b.avgScore,
          b.score0.length,
          b.pct0,
          b.score0.join('; '),
          b.score1.length,
          b.pct1,
          b.score1.join('; '),
          b.score2.length,
          b.pct2,
          b.score2.join('; '),
        ]
          .map(escapeCsvCell)
          .join(','),
      );
    });
  });

  const label = stageFilter === 'all' ? 'all-blocks' : `stage-${stageFilter}`;
  triggerDownload(
    '\uFEFF' + [headers.join(','), ...rows].join('\n'),
    `blocks-report-${label}-${makeStamp()}.csv`,
  );
}

export interface MergedServiceStat {
  question: Question;
  values: { token: string; score: ScoreValue | undefined }[];
  answered: number;
  avgScore: number | null;
  minScore: ScoreValue | null;
  maxScore: ScoreValue | null;
  hasDisagreement: boolean;
  spread: number;
}

export interface MergedCompanySummary {
  groupName: string;
  participants: ParticipantRecord[];
  avgTotalScore: number;
  avgPercent: number;
  minPercent: number;
  maxPercent: number;
  maturity: ReturnType<typeof getMaturityLevel>;
  serviceStats: MergedServiceStat[];
  disagreements: MergedServiceStat[];
  priorityServices: MergedServiceStat[];
}

export function buildMergedCompanySummary(
  groupName: string,
  selected: ParticipantRecord[],
): MergedCompanySummary {
  const scores = selected.map((p) => calculateTotalScore(p.answers));
  const avgTotalScore =
    scores.length > 0 ? Number((scores.reduce((s, v) => s + v, 0) / scores.length).toFixed(1)) : 0;
  const percents = scores.map((s) => getSecurityIndexPercent(s));
  const avgPercent = getSecurityIndexPercent(avgTotalScore);
  const minPercent = percents.length > 0 ? Math.min(...percents) : 0;
  const maxPercent = percents.length > 0 ? Math.max(...percents) : 0;
  const maturity = getMaturityLevel(Math.round(avgTotalScore));

  const serviceStats: MergedServiceStat[] = QUESTIONS.map((q) => {
    const values = selected.map((p) => ({
      token: p.token,
      score: p.answers[q.id],
    }));
    const validScores = values
      .map((v) => v.score)
      .filter((v): v is ScoreValue => typeof v === 'number');
    const answered = validScores.length;
    const avgScore =
      answered > 0 ? Number((validScores.reduce<number>((s, v) => s + v, 0) / answered).toFixed(2)) : null;
    const minScore = answered > 0 ? (Math.min(...validScores) as ScoreValue) : null;
    const maxScore = answered > 0 ? (Math.max(...validScores) as ScoreValue) : null;
    const spread = minScore !== null && maxScore !== null ? maxScore - minScore : 0;

    return {
      question: q,
      values,
      answered,
      avgScore,
      minScore,
      maxScore,
      hasDisagreement: spread >= 1,
      spread,
    };
  });

  const disagreements = serviceStats
    .filter((s) => s.hasDisagreement)
    .sort((a, b) => b.spread - a.spread || (a.avgScore ?? 2) - (b.avgScore ?? 2));

  const priorityServices = serviceStats
    .filter((s) => s.avgScore !== null && s.avgScore < 1.75)
    .sort((a, b) => (a.avgScore ?? 2) - (b.avgScore ?? 2));

  return {
    groupName: groupName.trim() || `Группа (${selected.length} уч.)`,
    participants: selected,
    avgTotalScore,
    avgPercent,
    minPercent,
    maxPercent,
    maturity,
    serviceStats,
    disagreements,
    priorityServices,
  };
}

export function buildMergedTextSummary(summary: MergedCompanySummary): string {
  const lines: string[] = [
    `Объединенный отчет: ${summary.groupName}`,
    `Токены (${summary.participants.length}): ${summary.participants.map((p) => p.token).join(', ')}`,
    `Средний индекс защищенности: ${summary.avgPercent}% (${summary.avgTotalScore}/${MAX_TOTAL_SCORE} б.)`,
    `Разброс среди коллег: ${summary.minPercent}% — ${summary.maxPercent}%`,
    `Уровень зрелости: ${summary.maturity.label}`,
  ];

  if (summary.disagreements.length > 0) {
    lines.push('', `Расхождение оценок внутри компании (${summary.disagreements.length}):`);
    summary.disagreements.forEach((item) => {
      const detail = item.values
        .map((v) => `${v.token}=${typeof v.score === 'number' ? v.score : '—'}`)
        .join(', ');
      lines.push(`- ${item.question.service} (Δ${item.spread}): ${detail}`);
    });
  }

  if (summary.priorityServices.length > 0) {
    lines.push('', 'Приоритетные сервисы для предложения:');
    summary.priorityServices.slice(0, 6).forEach((item) => {
      lines.push(
        `- ${item.question.service} (ср. ${item.avgScore}/2): ${item.question.recommendation}`,
      );
    });
  }

  return lines.join('\n');
}

export function downloadMergedReportCsv(summary: MergedCompanySummary): void {
  const headers = [
    'Group',
    'Question',
    'Service',
    'Avg_Score_0_2',
    'Spread',
    'Disagreement',
    ...summary.participants.map((p) => `Token_${p.token}`),
    'Risk',
    'Recommendation',
  ];

  const rows = summary.serviceStats.map((s) =>
    [
      summary.groupName,
      s.question.id,
      s.question.service,
      s.avgScore ?? '',
      s.spread,
      s.hasDisagreement ? 'Да' : 'Нет',
      ...s.values.map((v) => (typeof v.score === 'number' ? v.score : '')),
      s.avgScore !== null && s.avgScore < 2 ? s.question.risk : '',
      s.avgScore !== null && s.avgScore < 2 ? s.question.recommendation : '',
    ]
      .map(escapeCsvCell)
      .join(','),
  );

  // Append summary row
  rows.push(
    [
      summary.groupName,
      'TOTAL',
      `Итоговый индекс (${summary.maturity.label})`,
      `${summary.avgPercent}% (${summary.avgTotalScore}/20)`,
      `${summary.minPercent}%-${summary.maxPercent}%`,
      summary.disagreements.length,
      ...summary.participants.map((p) => `${calculateTotalScore(p.answers)}/20`),
      '',
      '',
    ]
      .map(escapeCsvCell)
      .join(','),
  );

  triggerDownload(
    '\uFEFF' + [headers.join(','), ...rows].join('\n'),
    `company-report-${safeSlug(summary.groupName)}-${makeStamp()}.csv`,
  );
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function downloadCompanyCardImage(summary: MergedCompanySummary): void {
  const width = 940;
  const height = 1220;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, width, height);

  const greenGlow = ctx.createRadialGradient(width, 0, 10, width, 0, 480);
  greenGlow.addColorStop(0, 'rgba(16,185,129,0.18)');
  greenGlow.addColorStop(1, 'rgba(16,185,129,0)');
  ctx.fillStyle = greenGlow;
  ctx.fillRect(0, 0, width, height);

  roundRect(ctx, 44, 44, width - 88, height - 88, 28);
  ctx.fillStyle = '#151f33';
  ctx.fill();
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 20px Manrope, system-ui, sans-serif';
  ctx.fillText('Объединенный отчет компании · Кибер-Чек-Ап', 88, 108);

  ctx.fillStyle = '#f8fafc';
  ctx.font = '800 36px Manrope, system-ui, sans-serif';
  ctx.fillText(summary.groupName.slice(0, 34), 88, 160);

  const tokensLine = `Участники (${summary.participants.length}): ${summary.participants
    .map((p) => p.token)
    .join(', ')}`;
  ctx.fillStyle = '#94a3b8';
  ctx.font = '500 17px "IBM Plex Mono", monospace';
  ctx.fillText(tokensLine.slice(0, 68), 88, 196);

  ctx.strokeStyle = '#26344c';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(88, 224);
  ctx.lineTo(width - 88, 224);
  ctx.stroke();

  ctx.fillStyle = '#94a3b8';
  ctx.font = '500 22px Manrope, system-ui, sans-serif';
  ctx.fillText('Средний индекс защищенности', 88, 276);

  ctx.fillStyle = '#f8fafc';
  ctx.font = '800 96px Manrope, system-ui, sans-serif';
  ctx.fillText(`${summary.avgPercent}%`, 88, 376);

  ctx.fillStyle = summary.maturity.colorHex;
  ctx.font = '700 32px Manrope, system-ui, sans-serif';
  ctx.fillText(summary.maturity.label, 380, 328);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '500 22px "IBM Plex Mono", monospace';
  ctx.fillText(
    `${summary.avgTotalScore}/${MAX_TOTAL_SCORE} б. · Разброс ${summary.minPercent}%–${summary.maxPercent}%`,
    380,
    370,
  );

  // Disagreement note
  roundRect(ctx, 88, 418, width - 176, 68, 14);
  ctx.fillStyle = '#0f172a';
  ctx.fill();
  ctx.strokeStyle = summary.disagreements.length > 0 ? 'rgba(245,158,11,0.5)' : '#26344c';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = summary.disagreements.length > 0 ? '#fcd34d' : '#6ee7b7';
  ctx.font = '600 19px Manrope, system-ui, sans-serif';
  ctx.fillText(
    summary.disagreements.length > 0
      ? `Расхождение оценок между коллегами: ${summary.disagreements.length} из 10 направлений`
      : 'Коллеги дали согласованные оценки по всем направлениям',
    114,
    459,
  );

  // Service bars
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '700 23px Manrope, system-ui, sans-serif';
  ctx.fillText('Средний уровень по 10 сервисам', 88, 542);

  const startY = 582;
  const rowH = 50;
  summary.serviceStats.forEach((s, idx) => {
    const y = startY + idx * rowH;
    const avg = s.avgScore ?? 0;
    const barColor = avg < 0.7 ? '#ef4444' : avg < 1.5 ? '#f59e0b' : '#10b981';

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '500 18px Manrope, system-ui, sans-serif';
    ctx.fillText(
      `${s.question.number}. ${s.question.service}${s.hasDisagreement ? ` (Δ${s.spread})` : ''}`,
      88,
      y + 18,
    );

    const barX = 500;
    const barW = 260;
    roundRect(ctx, barX, y + 4, barW, 14, 7);
    ctx.fillStyle = '#0f172a';
    ctx.fill();

    const fillW = Math.max(16, (avg / 2) * barW);
    roundRect(ctx, barX, y + 4, fillW, 14, 7);
    ctx.fillStyle = barColor;
    ctx.fill();

    ctx.textAlign = 'right';
    ctx.fillStyle = barColor;
    ctx.font = '600 18px "IBM Plex Mono", monospace';
    ctx.fillText(s.avgScore !== null ? `${s.avgScore.toFixed(1)}/2` : '—', width - 88, y + 18);
    ctx.textAlign = 'left';
  });

  ctx.strokeStyle = '#26344c';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(88, 1118);
  ctx.lineTo(width - 88, 1118);
  ctx.stroke();

  const dateStr = new Date().toLocaleDateString('ru-RU', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
  ctx.fillStyle = '#64748b';
  ctx.font = '500 17px Manrope, system-ui, sans-serif';
  ctx.fillText(`Без персональных данных (152-ФЗ) · ${dateStr}`, 88, 1152);

  canvas.toBlob((blob) => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `company-report-${safeSlug(summary.groupName)}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, 'image/png');
}

export function downloadServiceDemandCsv(participants: ParticipantRecord[]): void {
  const headers = [
    'Service',
    'Stage',
    'Hot_Leads_0_Count',
    'Growth_Leads_1_Count',
    'Mature_2_Count',
    'Target_Total_0_1',
    'Target_Share_Pct',
    'Recommended_Step',
    'Hot_Tokens_0',
    'Growth_Tokens_1',
  ];

  const rows = QUESTIONS.map((q) => {
    const b = getServiceTokenBuckets(participants, q.id);
    const targetCount = b.score0.length + b.score1.length;
    const targetPct = b.answered > 0 ? Math.round((targetCount / b.answered) * 100) : 0;
    return [
      q.service,
      q.stageId,
      b.score0.length,
      b.score1.length,
      b.score2.length,
      targetCount,
      targetPct,
      q.recommendation,
      b.score0.join('; '),
      b.score1.join('; '),
    ]
      .map(escapeCsvCell)
      .join(',');
  });

  triggerDownload(
    '\uFEFF' + [headers.join(','), ...rows].join('\n'),
    `service-demand-${makeStamp()}.csv`,
  );
}

export interface MatrixItemBuckets {
  absent: string[];
  box: string[];
  tuned: string[];
  answered: number;
  pctAbsent: number;
  pctBox: number;
  pctTuned: number;
}

export function getMatrixItemBuckets(
  participants: ParticipantRecord[],
  questionId: string,
  itemId: string,
): MatrixItemBuckets {
  const absent: string[] = [];
  const box: string[] = [];
  const tuned: string[] = [];

  participants.forEach((p) => {
    const status = p.answer_details?.[questionId]?.[itemId];
    if (status === 'absent') absent.push(p.token);
    else if (status === 'box') box.push(p.token);
    else if (status === 'tuned') tuned.push(p.token);
  });

  const answered = absent.length + box.length + tuned.length;
  const pctAbsent = answered > 0 ? Math.round((absent.length / answered) * 100) : 0;
  const pctBox = answered > 0 ? Math.round((box.length / answered) * 100) : 0;
  const pctTuned = answered > 0 ? Math.max(0, 100 - pctAbsent - pctBox) : 0;

  return { absent, box, tuned, answered, pctAbsent, pctBox, pctTuned };
}

export function downloadMatrixBreakdownCsv(participants: ParticipantRecord[]): void {
  const headers = [
    'Question',
    'Service',
    'Component',
    'Hint',
    'Answered_Total',
    'Absent_Count',
    'Absent_Pct',
    'Absent_Tokens',
    'Box_Count',
    'Box_Pct',
    'Box_Tokens',
    'Tuned_Count',
    'Tuned_Pct',
    'Tuned_Tokens',
  ];

  const rows: string[] = [];
  QUESTIONS.forEach((q) => {
    if (!q.detailMatrix) return;
    q.detailMatrix.items.forEach((item) => {
      const b = getMatrixItemBuckets(participants, q.id, item.id);
      rows.push(
        [
          q.id,
          q.service,
          item.label,
          item.shortHint,
          b.answered,
          b.absent.length,
          b.pctAbsent,
          b.absent.join('; '),
          b.box.length,
          b.pctBox,
          b.box.join('; '),
          b.tuned.length,
          b.pctTuned,
          b.tuned.join('; '),
        ]
          .map(escapeCsvCell)
          .join(','),
      );
    });
  });

  triggerDownload(
    '\uFEFF' + [headers.join(','), ...rows].join('\n'),
    `szi-hardening-breakdown-${makeStamp()}.csv`,
  );
}

