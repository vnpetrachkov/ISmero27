import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronUp,
  Gamepad2,
  Gift,
  Lock,
  Percent,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import {
  AWARENESS_STAND_ANNOUNCEMENT,
  STAGES,
  SZI_ADVENT_CARDS,
  SZI_BLOCKER_OPTIONS,
  formatMatrixSummary,
  getQuestionsForStage,
} from '../data/questions';
import type { DetailStatus, ScoreValue, StageInfo, UnlockedStage } from '../types';

interface StageViewProps {
  stage: StageInfo;
  answers: Record<string, ScoreValue>;
  answerOptions?: Record<string, string>;
  answerDetails?: Record<string, Record<string, DetailStatus>>;
  sziBlockers?: string[];
  unlockedStage: UnlockedStage;
  onSelectAnswer: (questionId: string, score: ScoreValue, optionKey?: string) => void;
  onSelectDetailItem: (questionId: string, itemId: string, status: DetailStatus) => void;
  onToggleSziBlocker: (blockerId: string) => void;
  onBackToOverview: () => void;
  onOpenStage: (stageId: 1 | 2 | 3 | 4) => void;
  onOpenReport: () => void;
}

const MATRIX_STATUS_ORDER: DetailStatus[] = ['absent', 'box', 'tuned'];

export function StageView({
  stage,
  answers,
  answerOptions,
  answerDetails,
  sziBlockers = [],
  unlockedStage,
  onSelectAnswer,
  onSelectDetailItem,
  onToggleSziBlocker,
  onBackToOverview,
  onOpenStage,
  onOpenReport,
}: StageViewProps) {
  const [activeAdventId, setActiveAdventId] = useState<string | null>(null);
  const questions = getQuestionsForStage(stage.id);
  const answeredInStage = questions.filter((q) => typeof answers[q.id] === 'number').length;
  const stageDone = answeredInStage === questions.length;
  const nextStage = STAGES.find((s) => s.id === stage.id + 1);
  const isNextStageUnlocked = nextStage ? unlockedStage >= nextStage.id : false;
  const totalAnswered = Object.keys(answers).length;
  const isReportUnlocked = unlockedStage === 5 && totalAnswered === 10;

  return (
    <section className="animate-fade-up">
      {/* Stage header */}
      <div className="mb-6">
        <button
          type="button"
          onClick={onBackToOverview}
          className="lg:hidden inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-slate-100 transition-colors mb-3 min-h-[44px] pr-3"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>К списку этапов</span>
        </button>

        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400 mb-1.5">
          <span>Этап {stage.id}</span>
          <span aria-hidden="true">·</span>
          <span>{stage.kicker}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums text-emerald-700 dark:text-emerald-400 font-medium">
            Отвечено {answeredInStage}/{questions.length}
          </span>
        </div>

        <h2 className="text-2xl sm:text-[28px] font-bold text-slate-900 dark:text-slate-100 leading-tight text-balance">
          {stage.title}
        </h2>
        <p className="text-sm sm:text-[15px] text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
          {stage.subtitle}
        </p>
      </div>

      {/* Questions list */}
      <div className="space-y-6">
        {questions.map((question) => {
          const selectedScore = answers[question.id];
          const selectedOptionKey = answerOptions?.[question.id];
          const matrixValues = answerDetails?.[question.id] ?? {};
          const selectedOptionObj = selectedOptionKey
            ? question.options.find((o) => o.key === selectedOptionKey)
            : typeof selectedScore === 'number'
              ? question.options.find((o) => o.score === selectedScore)
              : undefined;

          const matrixSummary = question.detailMatrix
            ? formatMatrixSummary(question, matrixValues)
            : null;
          const matrixFilledCount = question.detailMatrix
            ? question.detailMatrix.items.filter((i) => Boolean(matrixValues[i.id])).length
            : 0;
          const matrixTotalCount = question.detailMatrix?.items.length ?? 0;

          return (
            <article
              key={question.id}
              className="rounded-2xl bg-white dark:bg-[#151f33] border border-slate-200 dark:border-slate-700/70 shadow-sm dark:shadow-none p-5 sm:p-6"
            >
              <div className="flex items-start justify-between gap-3 mb-2">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Вопрос {question.number} · {question.service}
                </span>
                {typeof selectedScore === 'number' && (
                  <span
                    className={`font-mono text-xs font-semibold tabular-nums whitespace-nowrap shrink-0 ${
                      selectedScore === 0
                        ? 'text-red-600 dark:text-red-400'
                        : selectedScore === 1
                          ? 'text-amber-700 dark:text-amber-400'
                          : 'text-emerald-700 dark:text-emerald-400'
                    }`}
                  >
                    {selectedScore} / 2 б.
                  </span>
                )}
              </div>

              <h3 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-slate-100 leading-snug mb-4">
                {question.prompt}
              </h3>

              {/* Detailed per-type Matrix (e.g., Q7 SZI stack, Q9 Hardening layers) */}
              {question.detailMatrix ? (
                <div className="space-y-3">
                  {question.detailMatrix.subtitle && (
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed -mt-2 mb-1">
                      {question.detailMatrix.subtitle}
                    </p>
                  )}
                  <div className="divide-y divide-slate-200 dark:divide-slate-800/90 rounded-xl bg-slate-50 dark:bg-[#0f172a]/70 border border-slate-200 dark:border-slate-700/60 px-3.5 sm:px-4">
                    {question.detailMatrix.items.map((item) => {
                      const current = matrixValues[item.id];
                      return (
                        <div
                          key={item.id}
                          className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 leading-tight">
                              {item.label}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{item.shortHint}</p>
                          </div>

                          <div
                            className="grid grid-cols-3 gap-1.5 sm:w-[310px] shrink-0"
                            role="radiogroup"
                            aria-label={`${item.label} — ${item.shortHint}`}
                          >
                            {MATRIX_STATUS_ORDER.map((statusKey) => {
                              const isActive = current === statusKey;
                              const label = question.detailMatrix!.labels[statusKey];
                              const activeStyle =
                                statusKey === 'absent'
                                  ? 'bg-red-500/12 dark:bg-red-500/20 border-red-500/70 dark:border-red-500/80 text-red-700 dark:text-red-200 font-semibold'
                                  : statusKey === 'box'
                                    ? 'bg-amber-500/12 dark:bg-amber-500/20 border-amber-500/70 dark:border-amber-500/80 text-amber-800 dark:text-amber-200 font-semibold'
                                    : 'bg-emerald-500/12 dark:bg-emerald-500/20 border-emerald-500/70 dark:border-emerald-500/80 text-emerald-800 dark:text-emerald-200 font-semibold';

                              return (
                                <button
                                  key={statusKey}
                                  type="button"
                                  role="radio"
                                  aria-checked={isActive}
                                  onClick={() =>
                                    onSelectDetailItem(question.id, item.id, statusKey)
                                  }
                                  className={`min-h-[42px] px-2 rounded-lg border text-[11px] sm:text-xs transition-colors whitespace-nowrap cursor-pointer active:scale-[0.98] ${
                                    isActive
                                      ? activeStyle
                                      : 'bg-white dark:bg-[#151f33] border-slate-300 dark:border-slate-700/70 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:border-slate-400 dark:hover:border-slate-500'
                                  }`}
                                >
                                  {label}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 pt-1">
                    <span className="font-mono tabular-nums">
                      Заполнено: {matrixFilledCount} из {matrixTotalCount}
                    </span>
                    {matrixFilledCount < matrixTotalCount && (
                      <span>Отметьте все позиции для точного расчёта</span>
                    )}
                  </div>
                </div>
              ) : (
                /* Choice options (3 or 4 realistic options) */
                <div className="space-y-2.5" role="radiogroup" aria-label={question.service}>
                  {question.options.map((opt) => {
                    const isSelected = selectedOptionKey
                      ? selectedOptionKey === opt.key
                      : selectedScore === opt.score && selectedOptionObj?.key === opt.key;

                    const stateClasses = isSelected
                      ? opt.score === 0
                        ? 'bg-red-500/10 dark:bg-red-500/12 border-red-500/60 dark:border-red-500/70 text-slate-950 dark:text-slate-50'
                        : opt.score === 1
                          ? 'bg-amber-500/10 dark:bg-amber-500/12 border-amber-500/60 dark:border-amber-500/70 text-slate-950 dark:text-slate-50'
                          : 'bg-emerald-500/10 dark:bg-emerald-500/12 border-emerald-500/65 dark:border-emerald-500/70 text-slate-950 dark:text-slate-50'
                      : 'bg-slate-50 dark:bg-[#0f172a]/70 border-slate-200 dark:border-slate-700/70 text-slate-800 dark:text-slate-200 hover:border-slate-400 dark:hover:border-slate-500';

                    const letterClasses = isSelected
                      ? opt.score === 0
                        ? 'bg-red-600 dark:bg-red-500 text-white'
                        : opt.score === 1
                          ? 'bg-amber-500 text-slate-950'
                          : 'bg-emerald-600 dark:bg-emerald-500 text-white dark:text-slate-950'
                      : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300';

                    return (
                      <button
                        key={opt.key}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        onClick={() => onSelectAnswer(question.id, opt.score, opt.key)}
                        className={`w-full min-h-[56px] text-left rounded-xl border px-3.5 py-3 flex items-start gap-3 transition-colors duration-150 active:scale-[0.99] cursor-pointer ${stateClasses}`}
                      >
                        <span
                          className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold font-mono shrink-0 mt-0.5 transition-colors ${letterClasses}`}
                        >
                          {isSelected ? <Check className="w-4 h-4" strokeWidth={2.5} /> : opt.letter}
                        </span>
                        <span className="flex-1 text-sm sm:text-[15px] leading-snug">
                          {opt.label}
                        </span>
                        <span
                          className={`font-mono text-xs tabular-nums shrink-0 mt-1 ${
                            isSelected
                              ? 'text-slate-900 dark:text-slate-100 font-semibold'
                              : 'text-slate-500'
                          }`}
                        >
                          {opt.score} б.
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {typeof selectedScore === 'number' && (
                <div className="mt-4 pt-3.5 border-t border-slate-200 dark:border-slate-700/60 space-y-1.5 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`font-medium ${
                        selectedScore === 0
                          ? 'text-red-700 dark:text-red-300'
                          : selectedScore === 1
                            ? 'text-amber-800 dark:text-amber-300'
                            : 'text-emerald-800 dark:text-emerald-300'
                      }`}
                    >
                      {selectedScore === 0
                        ? 'Преимущество у Атакующего'
                        : selectedScore === 1
                          ? 'Есть риск — зона для усиления'
                          : 'Преимущество у Защитника'}
                    </span>
                    <span className="text-slate-500 dark:text-slate-400">
                      {question.detailMatrix
                        ? `Итоговая оценка: ${selectedScore} / 2 б.`
                        : 'Ответ сохранен'}
                    </span>
                  </div>
                  {matrixSummary && (
                    <p className="text-slate-600 dark:text-slate-400 leading-relaxed">{matrixSummary}</p>
                  )}
                  {selectedOptionObj?.upsellNote && (
                    <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                      Зона развития: {selectedOptionObj.upsellNote}.
                    </p>
                  )}
                </div>
              )}

              {/* Q7 extra blocks: IB-advent interactive directory & SZI blocker poll */}
              {question.id === 'Q7' && (
                <div className="mt-5 pt-5 border-t border-slate-200 dark:border-slate-700/60 space-y-5">
                  {/* IB-advent: directory & special offers */}
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h4 className="text-sm sm:text-[15px] font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                          <Gift className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                          <span>ИБ-адвент: справочник и спецпредложения</span>
                        </h4>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                          Нажмите на любой класс СЗИ, чтобы раскрыть назначение, услуги по тюнингу и квартальную скидку.
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {SZI_ADVENT_CARDS.map((card) => {
                        const isOpen = activeAdventId === card.id;
                        return (
                          <button
                            key={card.id}
                            type="button"
                            aria-expanded={isOpen}
                            onClick={() => setActiveAdventId(isOpen ? null : card.id)}
                            className={`min-h-[58px] text-left rounded-xl border px-3 py-2.5 transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                              isOpen
                                ? 'bg-emerald-500/12 dark:bg-emerald-500/18 border-emerald-500 text-slate-950 dark:text-slate-50'
                                : 'bg-slate-50 dark:bg-[#0f172a]/70 border-slate-200 dark:border-slate-700/70 text-slate-800 dark:text-slate-200 hover:border-emerald-500/60'
                            }`}
                          >
                            <div className="min-w-0">
                              <p className="font-mono text-xs sm:text-sm font-bold leading-tight">
                                {card.title}
                              </p>
                              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                                {card.shortHint}
                              </p>
                            </div>
                            {isOpen ? (
                              <ChevronUp className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
                            ) : (
                              <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {activeAdventId && (() => {
                      const card = SZI_ADVENT_CARDS.find((c) => c.id === activeAdventId);
                      if (!card) return null;
                      return (
                        <div className="rounded-xl bg-slate-50 dark:bg-[#0f172a]/85 border border-emerald-500/45 p-4 space-y-3 animate-fade-up">
                          <div className="flex items-baseline justify-between gap-3">
                            <p className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
                              <span className="font-mono text-emerald-700 dark:text-emerald-400">
                                {card.title}
                              </span>{' '}
                              · {card.shortHint}
                            </p>
                            <button
                              type="button"
                              onClick={() => setActiveAdventId(null)}
                              className="text-xs text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200 underline underline-offset-4 cursor-pointer shrink-0"
                            >
                              Свернуть
                            </button>
                          </div>

                          <div className="space-y-2.5 text-xs sm:text-sm leading-relaxed">
                            <div className="flex items-start gap-2.5">
                              <ShieldCheck className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0 mt-0.5" />
                              <p className="text-slate-700 dark:text-slate-300">
                                <span className="font-semibold text-slate-900 dark:text-slate-100">
                                  а) Зачем нужен класс СЗИ:{' '}
                                </span>
                                {card.purpose}
                              </p>
                            </div>

                            <div className="flex items-start gap-2.5">
                              <Wrench className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                              <p className="text-slate-700 dark:text-slate-300">
                                <span className="font-semibold text-slate-900 dark:text-slate-100">
                                  б) Тюнинг и аудит уже купленных лицензий:{' '}
                                </span>
                                {card.tuningServices}
                              </p>
                            </div>

                            <div className="rounded-lg bg-amber-500/10 dark:bg-amber-500/12 border border-amber-500/40 px-3 py-2.5 flex items-start gap-2.5">
                              <Percent className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
                              <p className="text-amber-950 dark:text-amber-100 font-medium">
                                <span className="font-bold text-amber-800 dark:text-amber-300">
                                  в) Акция:{' '}
                                </span>
                                {card.promo}
                              </p>
                            </div>
                          </div>
                        </div>
                      );
                    })()}
                  </div>

                  {/* Additional blocker poll (does NOT affect maturity score) */}
                  <div className="pt-4 border-t border-slate-200 dark:border-slate-700/60 space-y-2.5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h4 className="text-sm sm:text-[15px] font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                        Ваши обстоятельства, которые не позволили закупить или настроить СЗИ на полную?
                      </h4>
                      <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 shrink-0">
                        Не влияет на балл зрелости
                      </span>
                    </div>

                    <div className="grid grid-cols-1 gap-2" role="group" aria-label="Обстоятельства внедрения СЗИ">
                      {SZI_BLOCKER_OPTIONS.map((opt) => {
                        const checked = sziBlockers.includes(opt.id);
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            role="checkbox"
                            aria-checked={checked}
                            onClick={() => onToggleSziBlocker(opt.id)}
                            className={`w-full min-h-[46px] text-left rounded-xl border px-3.5 py-2.5 flex items-center gap-3 transition-colors cursor-pointer active:scale-[0.99] ${
                              checked
                                ? opt.exclusive
                                  ? 'bg-emerald-500/10 dark:bg-emerald-500/15 border-emerald-500/70 text-slate-950 dark:text-slate-50'
                                  : 'bg-sky-500/10 dark:bg-sky-500/15 border-sky-500/70 text-slate-950 dark:text-slate-50'
                                : 'bg-slate-50 dark:bg-[#0f172a]/60 border-slate-200 dark:border-slate-700/70 text-slate-800 dark:text-slate-200 hover:border-slate-400 dark:hover:border-slate-500'
                            }`}
                          >
                            <span
                              className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                                checked
                                  ? opt.exclusive
                                    ? 'bg-emerald-600 dark:bg-emerald-500 border-emerald-600 dark:border-emerald-500 text-white dark:text-slate-950'
                                    : 'bg-sky-600 dark:bg-sky-500 border-sky-600 dark:border-sky-500 text-white'
                                  : 'bg-white dark:bg-[#151f33] border-slate-300 dark:border-slate-600'
                              }`}
                            >
                              {checked && <Check className="w-3.5 h-3.5" strokeWidth={3} />}
                            </span>
                            <span className="text-xs sm:text-sm leading-snug">{opt.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* Q10 extra block: Networking-zone demo-stand announcement */}
              {question.id === 'Q10' && (
                <div className="mt-5 rounded-xl bg-amber-500/10 dark:bg-amber-500/12 border border-amber-500/45 p-4 flex items-start gap-3">
                  <Gamepad2 className="w-5 h-5 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
                  <p className="text-xs sm:text-sm font-medium text-amber-950 dark:text-amber-100 leading-relaxed">
                    {AWARENESS_STAND_ANNOUNCEMENT}
                  </p>
                </div>
              )}
            </article>
          );
        })}
      </div>

      {/* Bottom stage transition */}
      <div className="mt-6 rounded-2xl bg-white dark:bg-[#151f33] border border-slate-200 dark:border-slate-700/70 shadow-sm dark:shadow-none p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="text-sm">
          {!stageDone ? (
            <p className="text-slate-700 dark:text-slate-300">
              Ответьте на все вопросы этапа ({answeredInStage} из {questions.length}), чтобы
              зафиксировать результат.
            </p>
          ) : nextStage ? (
            isNextStageUnlocked ? (
              <p className="text-emerald-700 dark:text-emerald-300 font-medium">
                Этап завершен. Следующий этап уже открыт ведущим.
              </p>
            ) : (
              <p className="text-slate-700 dark:text-slate-300 flex items-center gap-2">
                <Lock className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" />
                <span>Этап откроется по команде ведущего со сцены</span>
              </p>
            )
          ) : isReportUnlocked ? (
            <p className="text-emerald-700 dark:text-emerald-300 font-medium">
              Все 10 вопросов заполнены. Финальный отчет открыт!
            </p>
          ) : totalAnswered < 10 ? (
            <p className="text-slate-700 dark:text-slate-300">
              Отвечено {totalAnswered} из 10 вопросов. Проверьте предыдущие этапы.
            </p>
          ) : (
            <p className="text-slate-700 dark:text-slate-300 flex items-center gap-2">
              <Lock className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" />
              <span>Все ответы сохранены. Итоговый отчет откроется со сцены.</span>
            </p>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {nextStage && isNextStageUnlocked && (
            <button
              type="button"
              onClick={() => onOpenStage(nextStage.id)}
              className="w-full sm:w-auto min-h-[46px] px-5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white dark:bg-emerald-500 dark:hover:bg-emerald-400 dark:text-slate-950 font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
            >
              <span>К этапу {nextStage.id}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}

          {!nextStage && isReportUnlocked && (
            <button
              type="button"
              onClick={onOpenReport}
              className="w-full sm:w-auto min-h-[46px] px-5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white dark:bg-emerald-500 dark:hover:bg-emerald-400 dark:text-slate-950 font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
            >
              <span>Открыть отчет</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
