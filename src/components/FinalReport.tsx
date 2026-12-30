import { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CalendarClock,
  Check,
  CheckCircle2,
  ClipboardList,
  Copy,
  FileDown,
  Gamepad2,
  Percent,
  TrendingUp,
} from 'lucide-react';
import {
  AWARENESS_STAND_ANNOUNCEMENT,
  MAX_TOTAL_SCORE,
  QUESTIONS,
  calculateTotalScore,
  formatMatrixSummary,
  getMaturityLevel,
  getSecurityIndexPercent,
} from '../data/questions';
import type { DetailStatus, ScoreValue } from '../types';
import {
  buildGuestExtendedSummaryText,
  buildGuestRoadmap,
  getBlockerLabels,
  getQuestionRecommendationText,
  getRelevantAdventOffers,
} from '../utils/guestRoadmap';
import { printGuestPdf } from '../utils/reportCard';
import { GuestPdfReport } from './GuestPdfReport';
import { RadarChart } from './RadarChart';

interface FinalReportProps {
  token: string;
  answers: Record<string, ScoreValue>;
  answerOptions?: Record<string, string>;
  answerDetails?: Record<string, Record<string, DetailStatus>>;
  sziBlockers?: string[];
  onBackToOverview: () => void;
}

export function FinalReport({
  token,
  answers,
  answerOptions,
  answerDetails,
  sziBlockers,
  onBackToOverview,
}: FinalReportProps) {
  const [copied, setCopied] = useState(false);

  const totalScore = calculateTotalScore(answers);
  const indexPercent = getSecurityIndexPercent(totalScore);
  const maturity = getMaturityLevel(totalScore);

  const criticalGaps = QUESTIONS.filter((q) => answers[q.id] === 0);
  const growthPoints = QUESTIONS.filter((q) => answers[q.id] === 1);
  const strongAreas = QUESTIONS.filter((q) => answers[q.id] === 2);
  const nextLevelNotes = QUESTIONS.map((q) => {
    const key = answerOptions?.[q.id];
    const opt = key ? q.options.find((o) => o.key === key) : undefined;
    if (opt?.upsellNote) {
      return { question: q, note: opt.upsellNote };
    }
    return null;
  }).filter((item): item is { question: (typeof QUESTIONS)[number]; note: string } => item !== null);
  const roadmap = buildGuestRoadmap(answers, answerOptions, answerDetails);
  const blockerLabels = getBlockerLabels(sziBlockers);
  const adventOffers = getRelevantAdventOffers(answerDetails);

  const handleDownloadPdf = () => {
    printGuestPdf(token);
  };

  const handleCopySummary = async () => {
    const text = buildGuestExtendedSummaryText(
      token,
      answers,
      totalScore,
      answerOptions,
      answerDetails,
    );
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Clipboard API unavailable in restricted iframe contexts
    }
  };

  const statusTextColor =
    maturity.key === 'basic'
      ? 'text-red-600 dark:text-red-400'
      : maturity.key === 'developing'
        ? 'text-amber-700 dark:text-amber-400'
        : 'text-emerald-700 dark:text-emerald-400';

  const barBgColor =
    maturity.key === 'basic'
      ? 'bg-red-500'
      : maturity.key === 'developing'
        ? 'bg-amber-500'
        : 'bg-emerald-500';

  return (
    <>
      <section className="animate-fade-up space-y-6 no-print">
      <button
        type="button"
        onClick={onBackToOverview}
        className="lg:hidden inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-slate-100 transition-colors min-h-[44px] pr-3"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>К списку этапов</span>
      </button>

      {/* Main Maturity Index card */}
      <div className="rounded-2xl bg-white dark:bg-[#151f33] border border-slate-200 dark:border-slate-700/70 shadow-sm dark:shadow-none p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 mb-5">
          <span>Итоговый отчет участника</span>
          <span className="font-mono text-slate-700 dark:text-slate-300">Токен: {token}</span>
        </div>

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-1">Индекс защищенности</p>
            <div className="flex items-baseline gap-4 flex-wrap">
              <span className="text-5xl sm:text-6xl font-extrabold text-slate-950 dark:text-slate-50 font-mono tabular-nums tracking-tight leading-none">
                {indexPercent}%
              </span>
              <div className="flex flex-col">
                <span className={`text-lg sm:text-xl font-bold ${statusTextColor}`}>
                  {maturity.label}
                </span>
                <span className="text-xs sm:text-sm font-mono tabular-nums text-slate-500 dark:text-slate-400">
                  {totalScore} из {MAX_TOTAL_SCORE} баллов
                </span>
              </div>
            </div>
            <p className="mt-3 text-sm sm:text-[15px] text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
              {maturity.description}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleDownloadPdf}
              className="min-h-[46px] px-5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white dark:bg-emerald-500 dark:hover:bg-emerald-400 dark:text-slate-950 font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
            >
              <FileDown className="w-4 h-4" />
              <span>Скачать PDF</span>
            </button>
            <button
              type="button"
              onClick={handleCopySummary}
              className="min-h-[46px] px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-200 font-medium text-sm inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
            >
              {copied ? (
                <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
              <span>{copied ? 'Скопировано' : 'Копировать'}</span>
            </button>
          </div>
        </div>

        {/* Maturity gauge bar */}
        <div className="mt-6">
          <div className="h-2.5 w-full rounded-full bg-slate-200 dark:bg-[#0f172a] overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${barBgColor}`}
              style={{ width: `${Math.max(indexPercent, 4)}%` }}
            />
          </div>
          <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
            <span>Базовый (0–35%)</span>
            <span>Развивающийся (40–70%)</span>
            <span>Зрелая защита (75–100%)</span>
          </div>
        </div>

        {/* Compact counts row separated by hairlines */}
        <div className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-700/60 grid grid-cols-3 gap-4">
          <div>
            <p className="font-mono text-2xl sm:text-3xl font-bold tabular-nums text-red-600 dark:text-red-400">
              {criticalGaps.length}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Критические пробелы</p>
          </div>
          <div>
            <p className="font-mono text-2xl sm:text-3xl font-bold tabular-nums text-amber-700 dark:text-amber-400">
              {growthPoints.length}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Точки роста</p>
          </div>
          <div>
            <p className="font-mono text-2xl sm:text-3xl font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
              {strongAreas.length}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Сильные зоны</p>
          </div>
        </div>
      </div>

      {/* Radar chart + 10-domain progress bars */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-white dark:bg-[#151f33] border border-slate-200 dark:border-slate-700/70 shadow-sm dark:shadow-none p-5 sm:p-6 flex flex-col">
          <div className="mb-3">
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">Профиль защищенности</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Соотношение баллов по всем 10 направлениям проверки
            </p>
          </div>
          <div className="flex-1 flex items-center justify-center py-2">
            <RadarChart answers={answers} size={350} />
          </div>
          <div className="pt-3 border-t border-slate-200 dark:border-slate-700/60 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500" />0 б. — Пробел
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />1 б. — Точка роста
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />2 б. — Зрело
            </span>
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#151f33] border border-slate-200 dark:border-slate-700/70 shadow-sm dark:shadow-none p-5 sm:p-6">
          <div className="mb-4">
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">Оценка по направлениям</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Детализация результатов по каждому вопросу чек-апа
            </p>
          </div>
          <div className="divide-y divide-slate-200 dark:divide-slate-700/50">
            {QUESTIONS.map((q) => {
              const score = typeof answers[q.id] === 'number' ? answers[q.id] : 0;
              const widthPct = score === 0 ? 8 : score === 1 ? 52 : 100;
              const barColor =
                score === 0 ? 'bg-red-500' : score === 1 ? 'bg-amber-500' : 'bg-emerald-500';
              const textColor =
                score === 0
                  ? 'text-red-600 dark:text-red-400'
                  : score === 1
                    ? 'text-amber-700 dark:text-amber-400'
                    : 'text-emerald-700 dark:text-emerald-400';

              return (
                <div key={q.id} className="py-2.5 first:pt-0 last:pb-0">
                  <div className="flex items-center justify-between gap-3 text-sm mb-1.5">
                    <span className="text-slate-800 dark:text-slate-200 truncate">
                      {q.number}. {q.service}
                    </span>
                    <span className={`font-mono text-xs font-semibold tabular-nums shrink-0 ${textColor}`}>
                      {score}/2
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-[#0f172a] overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-200 ${barColor}`}
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Critical Gaps (0 points) */}
      <div className="rounded-2xl bg-white dark:bg-[#151f33] border border-slate-200 dark:border-slate-700/70 shadow-sm dark:shadow-none p-5 sm:p-6">
        <div className="flex items-center gap-2.5 mb-1">
          <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0" strokeWidth={1.9} />
          <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            Критические пробелы ({criticalGaps.length})
          </h3>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
          Направления с оценкой 0 баллов — максимальное преимущество на стороне атакующего
        </p>

        {criticalGaps.length === 0 ? (
          <div className="flex items-center gap-2.5 text-sm text-emerald-700 dark:text-emerald-300 pt-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>Критических пробелов не выявлено — ни одного направления с оценкой 0 баллов.</span>
          </div>
        ) : (
          <div className="divide-y divide-slate-200 dark:divide-slate-700/60">
            {criticalGaps.map((q) => {
              const matrixText = formatMatrixSummary(q, answerDetails?.[q.id]);
              return (
                <div key={q.id} className="py-4 first:pt-1 last:pb-0 space-y-1.5">
                  <div className="flex items-baseline justify-between gap-3">
                    <h4 className="text-sm sm:text-[15px] font-semibold text-slate-900 dark:text-slate-100">
                      {q.number}. {q.service}
                    </h4>
                    <span className="font-mono text-xs text-red-600 dark:text-red-400 whitespace-nowrap shrink-0">
                      0 баллов
                    </span>
                  </div>
                  {matrixText && (
                    <p className="text-xs font-mono text-slate-600 dark:text-slate-300 leading-relaxed">{matrixText}</p>
                  )}
                  <p className="text-xs sm:text-sm text-red-800 dark:text-red-200/90 leading-relaxed">
                    <span className="font-semibold text-red-700 dark:text-red-300">Риск:</span> {q.risk}
                  </p>
                  <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                    <span className="font-semibold text-emerald-700 dark:text-emerald-400">Шаг:</span> {q.recommendation}
                  </p>
                  {q.id === 'Q10' && (
                    <div className="mt-2.5 rounded-xl bg-amber-500/10 dark:bg-amber-500/12 border border-amber-500/45 p-3.5 flex items-start gap-2.5">
                      <Gamepad2 className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
                      <p className="text-xs sm:text-sm font-medium text-amber-950 dark:text-amber-100 leading-relaxed">
                        {AWARENESS_STAND_ANNOUNCEMENT}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Growth Points (1 point) */}
      <div className="rounded-2xl bg-white dark:bg-[#151f33] border border-slate-200 dark:border-slate-700/70 shadow-sm dark:shadow-none p-5 sm:p-6">
        <div className="flex items-center gap-2.5 mb-1">
          <TrendingUp className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" strokeWidth={1.9} />
          <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            Точки роста ({growthPoints.length})
          </h3>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
          Направления с оценкой 1 балл — процессы начаты, но требуют системного усиления
        </p>

        {growthPoints.length === 0 ? (
          <div className="flex items-center gap-2.5 text-sm text-emerald-700 dark:text-emerald-300 pt-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>
              {criticalGaps.length === 0
                ? 'Все 10 направлений оценены на максимальный балл (20 из 20)!'
                : 'Направлений с оценкой 1 балл нет.'}
            </span>
          </div>
        ) : (
          <div className="divide-y divide-slate-200 dark:divide-slate-700/60">
            {growthPoints.map((q) => {
              const matrixText = formatMatrixSummary(q, answerDetails?.[q.id]);
              return (
                <div key={q.id} className="py-4 first:pt-1 last:pb-0 space-y-1.5">
                  <div className="flex items-baseline justify-between gap-3">
                    <h4 className="text-sm sm:text-[15px] font-semibold text-slate-900 dark:text-slate-100">
                      {q.number}. {q.service}
                    </h4>
                    <span className="font-mono text-xs text-amber-700 dark:text-amber-400 whitespace-nowrap shrink-0">
                      1 балл
                    </span>
                  </div>
                  {matrixText && (
                    <p className="text-xs font-mono text-slate-600 dark:text-slate-300 leading-relaxed">{matrixText}</p>
                  )}
                  <p className="text-xs sm:text-sm text-amber-900 dark:text-amber-200/90 leading-relaxed">
                    <span className="font-semibold text-amber-800 dark:text-amber-300">Риск:</span> {q.risk}
                  </p>
                  <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                    <span className="font-semibold text-emerald-700 dark:text-emerald-400">Шаг:</span> {q.recommendation}
                  </p>
                  {q.id === 'Q10' && (
                    <div className="mt-2.5 rounded-xl bg-amber-500/10 dark:bg-amber-500/12 border border-amber-500/45 p-3.5 flex items-start gap-2.5">
                      <Gamepad2 className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
                      <p className="text-xs sm:text-sm font-medium text-amber-950 dark:text-amber-100 leading-relaxed">
                        {AWARENESS_STAND_ANNOUNCEMENT}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Next-level opportunities for nuanced 2-pt answers (e.g. regular pentest -> Red Team) */}
      {nextLevelNotes.length > 0 && (
        <div className="rounded-2xl bg-white dark:bg-[#151f33] border border-slate-200 dark:border-slate-700/70 shadow-sm dark:shadow-none p-5 sm:p-6">
          <div className="flex items-center gap-2.5 mb-1">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" strokeWidth={1.9} />
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              Переход на следующий уровень ({nextLevelNotes.length})
            </h3>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
            Вы уже закрыли базовые требования в этих направлениях — вот как можно усилить зрелость дальше
          </p>
          <div className="divide-y divide-slate-200 dark:divide-slate-700/60">
            {nextLevelNotes.map(({ question, note }) => (
              <div key={question.id} className="py-3 first:pt-1 last:pb-0">
                <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {question.number}. {question.service}
                </h4>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5">{note}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Always show Awareness demo-stand announcement even when Q10 scored 2 pts */}
      {answers.Q10 === 2 && (
        <div className="rounded-2xl bg-amber-500/10 dark:bg-amber-500/12 border border-amber-500/45 p-5 sm:p-6 flex items-start gap-3.5">
          <Gamepad2 className="w-6 h-6 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wide text-amber-800 dark:text-amber-300">
              Рекомендация · Осведомленность (Awareness)
            </p>
            <p className="text-sm sm:text-[15px] font-medium text-amber-950 dark:text-amber-100 leading-relaxed">
              {AWARENESS_STAND_ANNOUNCEMENT}
            </p>
          </div>
        </div>
      )}

      {/* Personal 30 / 90 / 180 day roadmap */}
      <div className="rounded-2xl bg-white dark:bg-[#151f33] border border-slate-200 dark:border-slate-700/70 shadow-sm dark:shadow-none p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2.5 mb-1">
              <CalendarClock className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" strokeWidth={1.9} />
              <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                Персональная дорожная карта (30 / 90 / 180 дней)
              </h3>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Пошаговый план повышения зрелости ИБ на основе ваших ответов и матриц СЗИ/харденинга
            </p>
          </div>
          <button
            type="button"
            onClick={handleDownloadPdf}
            className="min-h-[38px] px-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <FileDown className="w-3.5 h-3.5" />
            <span>Полный отчёт в PDF</span>
          </button>
        </div>

        <div className="space-y-3">
          {roadmap.map((phase) => {
            const headStyle =
              phase.id === '30d'
                ? 'bg-red-500/8 dark:bg-red-500/12 border-red-500/30 text-red-800 dark:text-red-200'
                : phase.id === '90d'
                  ? 'bg-amber-500/8 dark:bg-amber-500/12 border-amber-500/30 text-amber-900 dark:text-amber-200'
                  : 'bg-emerald-500/8 dark:bg-emerald-500/12 border-emerald-500/30 text-emerald-900 dark:text-emerald-200';
            const badgeStyle =
              phase.id === '30d'
                ? 'bg-red-600 dark:bg-red-500 text-white'
                : phase.id === '90d'
                  ? 'bg-amber-500 text-slate-950'
                  : 'bg-emerald-600 dark:bg-emerald-500 text-white dark:text-slate-950';

            return (
              <div
                key={phase.id}
                className="rounded-xl border border-slate-200 dark:border-slate-700/70 overflow-hidden"
              >
                <div className={`px-4 py-3 border-b flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${headStyle}`}>
                  <div>
                    <h4 className="text-sm font-bold leading-snug">{phase.title}</h4>
                    <p className="text-xs opacity-85 mt-0.5">{phase.goal}</p>
                  </div>
                  <span className={`font-mono text-xs font-bold px-2.5 py-1 rounded-lg whitespace-nowrap shrink-0 w-fit ${badgeStyle}`}>
                    {phase.horizon}
                  </span>
                </div>
                <div className="p-4 bg-slate-50/60 dark:bg-[#0f172a]/50">
                  {phase.items.length === 0 ? (
                    <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                      На этом горизонте приоритетных задач не выявлено — переходите к следующему этапу.
                    </p>
                  ) : (
                    <ul className="divide-y divide-slate-200 dark:divide-slate-800/80 text-xs sm:text-sm">
                      {phase.items.map((item) => (
                        <li key={item.id} className="py-2.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                          <div className="space-y-0.5">
                            <p className="font-semibold text-slate-900 dark:text-slate-100">{item.title}</p>
                            <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{item.action}</p>
                            {item.details && (
                              <p className="text-xs font-mono text-slate-500 dark:text-slate-400">{item.details}</p>
                            )}
                          </div>
                          <span className="text-[11px] font-medium text-slate-600 dark:text-slate-300 bg-white dark:bg-[#151f33] border border-slate-200 dark:border-slate-700 rounded-md px-2 py-0.5 whitespace-nowrap shrink-0 w-fit">
                            {item.tag}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Detailed recommendations for every single one of the 10 items */}
      <div className="rounded-2xl bg-white dark:bg-[#151f33] border border-slate-200 dark:border-slate-700/70 shadow-sm dark:shadow-none p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <ClipboardList className="w-5 h-5 text-sky-600 dark:text-sky-400 shrink-0" strokeWidth={1.9} />
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              Рекомендации по каждому пункту (1–10)
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Полная расшифровка ваших ответов, рисков и конкретных шагов по всем направлениям
            </p>
          </div>
        </div>

        <div className="divide-y divide-slate-200 dark:divide-slate-800/80">
          {QUESTIONS.map((q) => {
            const val = answers[q.id];
            const optKey = answerOptions?.[q.id];
            const opt = optKey
              ? q.options.find((o) => o.key === optKey)
              : typeof val === 'number'
                ? q.options.find((o) => o.score === val)
                : undefined;
            const details = answerDetails?.[q.id];
            const matrixText = formatMatrixSummary(q, details);
            const rec = getQuestionRecommendationText(q, val, optKey, details);
            const scoreColor =
              val === 0
                ? 'text-red-600 dark:text-red-400'
                : val === 1
                  ? 'text-amber-700 dark:text-amber-400'
                  : 'text-emerald-700 dark:text-emerald-400';

            return (
              <div key={q.id} className="py-4 first:pt-1 last:pb-0 space-y-1.5">
                <div className="flex items-baseline justify-between gap-3">
                  <h4 className="text-sm sm:text-[15px] font-semibold text-slate-900 dark:text-slate-100">
                    {q.number}. {q.service}
                  </h4>
                  <span className={`font-mono text-xs font-bold tabular-nums shrink-0 ${scoreColor}`}>
                    {typeof val === 'number' ? `${val}/2 б.` : '—'}
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  {opt ? `Ваш ответ (${opt.letter}): ${opt.label}` : 'Ответ не зафиксирован'}
                </p>
                {matrixText && (
                  <p className="text-xs font-mono text-slate-600 dark:text-slate-300 leading-relaxed">
                    {matrixText}
                  </p>
                )}
                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                    Рекомендация:
                  </span>{' '}
                  {rec.headline}
                  {rec.detail ? (
                    <span className="text-slate-500 dark:text-slate-400"> {rec.detail}</span>
                  ) : null}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* SZI Blockers & relevant IB-advent offers */}
      {(blockerLabels.length > 0 || adventOffers.cards.length > 0) && (
        <div className="rounded-2xl bg-white dark:bg-[#151f33] border border-slate-200 dark:border-slate-700/70 shadow-sm dark:shadow-none p-5 sm:p-6 space-y-5">
          {blockerLabels.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Отмеченные обстоятельства по СЗИ (Вопрос 7)
              </h3>
              <ul className="space-y-1 text-xs sm:text-sm text-slate-600 dark:text-slate-300 list-disc pl-5">
                {blockerLabels.map((lbl) => (
                  <li key={lbl}>{lbl}</li>
                ))}
              </ul>
            </div>
          )}

          {adventOffers.cards.length > 0 && (
            <div className={blockerLabels.length > 0 ? 'pt-4 border-t border-slate-200 dark:border-slate-700/60 space-y-3' : 'space-y-3'}>
              <div className="flex items-center gap-2">
                <Percent className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0" />
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  {adventOffers.matchedByGaps
                    ? 'Спецпредложения «ИБ-адвента» под ваши классы СЗИ'
                    : 'Спецпредложения «ИБ-адвента» по классам СЗИ'}
                </h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {adventOffers.cards.map((card) => (
                  <div
                    key={card.id}
                    className="rounded-xl bg-slate-50 dark:bg-[#0f172a]/70 border border-slate-200 dark:border-slate-700/70 p-3.5 space-y-1 text-xs leading-relaxed"
                  >
                    <p className="font-bold text-slate-900 dark:text-slate-100">
                      <span className="font-mono text-emerald-700 dark:text-emerald-400">{card.title}</span>{' '}
                      · {card.shortHint}
                    </p>
                    <p className="text-slate-600 dark:text-slate-400">{card.tuningServices}</p>
                    <p className="font-semibold text-amber-800 dark:text-amber-300">{card.promo}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </section>

    <GuestPdfReport
      token={token}
      answers={answers}
      answerOptions={answerOptions}
      answerDetails={answerDetails}
      sziBlockers={sziBlockers}
    />
    </>
  );
}
