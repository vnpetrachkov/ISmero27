import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ChevronRight,
  Clock3,
  FileBarChart2,
  Lock,
  Shield,
  SlidersHorizontal,
} from 'lucide-react';
import {
  MAX_TOTAL_SCORE,
  STAGES,
  TOTAL_QUESTIONS,
  calculateTotalScore,
  getQuestionsForStage,
} from '../data/questions';
import type { DetailStatus, ParticipantRecord, ScoreValue, UnlockedStage } from '../types';
import { BrandMark } from './BrandMark';
import { FinalReport } from './FinalReport';
import { StageView } from './StageView';
import { ThemeToggle } from './ThemeToggle';

interface PlayerAppProps {
  token: string;
  isDemo: boolean;
  unlockedStage: UnlockedStage;
  participant: ParticipantRecord;
  onSelectAnswer: (questionId: string, score: ScoreValue, optionKey?: string) => void;
  onSelectDetailItem: (questionId: string, itemId: string, status: DetailStatus) => void;
  onToggleSziBlocker: (blockerId: string) => void;
}

type ActivePane =
  | { kind: 'overview' }
  | { kind: 'stage'; stageId: 1 | 2 | 3 | 4 }
  | { kind: 'report' };

export function PlayerApp({
  token,
  isDemo,
  unlockedStage,
  participant,
  onSelectAnswer,
  onSelectDetailItem,
  onToggleSziBlocker,
}: PlayerAppProps) {
  const [activePane, setActivePane] = useState<ActivePane>(() => {
    if (unlockedStage === 1 || unlockedStage === 2 || unlockedStage === 3 || unlockedStage === 4) {
      return { kind: 'stage', stageId: unlockedStage };
    }
    return { kind: 'overview' };
  });

  const answers = participant.answers;
  const totalAnswered = Object.keys(answers).length;
  const totalScore = calculateTotalScore(answers);
  const canOpenReport = unlockedStage === 5 && totalAnswered === TOTAL_QUESTIONS;

  // Automatically react if the moderator locks the currently viewed stage from the stage console
  useEffect(() => {
    if (unlockedStage === 0 && activePane.kind !== 'overview') {
      setActivePane({ kind: 'overview' });
      return;
    }
    if (activePane.kind === 'stage' && activePane.stageId > unlockedStage) {
      setActivePane({ kind: 'overview' });
      return;
    }
    if (activePane.kind === 'report' && !canOpenReport) {
      setActivePane({ kind: 'overview' });
    }
  }, [unlockedStage, activePane, canOpenReport]);

  const handleOpenStage = (stageId: 1 | 2 | 3 | 4) => {
    if (stageId > unlockedStage) return;
    setActivePane({ kind: 'stage', stageId });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenReport = () => {
    if (!canOpenReport) return;
    setActivePane({ kind: 'report' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const activeStageObj =
    activePane.kind === 'stage'
      ? STAGES.find((s) => s.id === activePane.stageId) ?? null
      : null;

  const progressPct = Math.round((totalAnswered / TOTAL_QUESTIONS) * 100);

  return (
    <div className="min-h-[100dvh] flex flex-col">
      {/* Compact sticky header (56px, well within 15% mobile viewport cap) */}
      <header className="no-print sticky top-0 z-30 h-14 bg-white/90 dark:bg-[#0f172a]/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800/90">
        <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setActivePane({ kind: 'overview' })}
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <BrandMark className="w-6 h-6 shrink-0" />
            <span className="text-[15px] font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Кибер-Чек-Ап
            </span>
          </button>

          <div className="flex items-center gap-2.5 sm:gap-3.5 shrink-0">
            <span className="font-mono text-xs sm:text-sm font-medium tabular-nums text-slate-700 dark:text-slate-300 whitespace-nowrap">
              {totalAnswered} / {TOTAL_QUESTIONS}
            </span>
            <ThemeToggle compact />
            <a
              href="#admin"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-slate-100 transition-colors whitespace-nowrap min-h-[44px] px-1"
              title="Панель ведущего"
            >
              <SlidersHorizontal className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">Админ</span>
            </a>
          </div>
        </div>
      </header>

      {/* Main layout: single column on mobile, clean 2-column workspace on desktop */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-5 sm:py-8 print:p-0 print:max-w-none">
        {/* Quiet demo-mode notice */}
        {isDemo && (
          <div className="no-print mb-5 pb-3 border-b border-slate-200 dark:border-slate-800/90 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
            <span>
              <span className="font-semibold text-amber-700 dark:text-amber-400">Демо-режим</span>
              <span aria-hidden="true"> · </span>
              <span>Открыто без QR-токена</span>
            </span>
            <span className="font-mono text-slate-700 dark:text-slate-300">Токен: {token}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start print:block">
          {/* Left column: Hero / Progress / All 4 stages + Final report list */}
          <aside
            className={`no-print lg:col-span-5 xl:col-span-4 space-y-5 ${
              activePane.kind !== 'overview' ? 'hidden lg:block' : 'block'
            }`}
          >
            {/* Game title & compact progress summary */}
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
                <span className="text-red-600 dark:text-red-400">Атакующий</span>
                <span aria-hidden="true"> против </span>
                <span className="text-emerald-700 dark:text-emerald-400">Защитника</span>
              </p>
              <h1 className="text-2xl sm:text-[26px] font-extrabold text-slate-950 dark:text-slate-50 leading-tight text-balance">
                Чек-ап зрелости ИБ
              </h1>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Отвечайте на вопросы раундов по мере их открытия ведущим со сцены. В финале
                сформируется ваш индекс защищенности и план шагов.
              </p>

              {/* Progress strip */}
              <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-800">
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="text-slate-500 dark:text-slate-400">Прогресс прохождения</span>
                  <span className="font-mono tabular-nums text-slate-800 dark:text-slate-200 font-medium">
                    {totalAnswered}/{TOTAL_QUESTIONS} · {totalScore}/{MAX_TOTAL_SCORE} б.
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-emerald-500 transition-all duration-200"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Stages list */}
            <nav aria-label="Этапы игры" className="space-y-2.5">
              {STAGES.map((stage) => {
                const isUnlocked = stage.id <= unlockedStage;
                const stageQuestions = getQuestionsForStage(stage.id);
                const answeredCount = stageQuestions.filter(
                  (q) => typeof answers[q.id] === 'number',
                ).length;
                const isComplete = answeredCount === stageQuestions.length;
                const isSelected =
                  activePane.kind === 'stage' && activePane.stageId === stage.id;

                if (!isUnlocked) {
                  return (
                    <div
                      key={stage.id}
                      className="rounded-2xl bg-slate-100/80 dark:bg-[#151f33]/55 border border-slate-200 dark:border-slate-800/80 p-4 opacity-85"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="text-xs text-slate-500 mb-0.5">
                            Этап {stage.id} · {stage.kicker} · {stageQuestions.length} вопр.
                          </div>
                          <p className="text-sm sm:text-[15px] font-semibold text-slate-600 dark:text-slate-400 leading-snug">
                            {stage.title}
                          </p>
                          <p className="text-xs text-slate-500 mt-1.5 flex items-center gap-1.5">
                            <Lock className="w-3.5 h-3.5 shrink-0" />
                            <span>Этап откроется по команде ведущего со сцены</span>
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                }

                return (
                  <button
                    key={stage.id}
                    type="button"
                    onClick={() => handleOpenStage(stage.id)}
                    className={`w-full text-left rounded-2xl border p-4 transition-colors duration-150 cursor-pointer min-h-[72px] shadow-sm dark:shadow-none ${
                      isSelected
                        ? 'bg-emerald-50/70 dark:bg-[#1b2840] border-emerald-500/70'
                        : 'bg-white dark:bg-[#151f33] border-slate-200 dark:border-slate-700/70 hover:border-slate-400 dark:hover:border-slate-500'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-0.5">
                          <span>
                            Этап {stage.id} · {stage.kicker}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span
                            className={`font-mono tabular-nums ${
                              isComplete
                                ? 'text-emerald-700 dark:text-emerald-400 font-medium'
                                : 'text-slate-700 dark:text-slate-300'
                            }`}
                          >
                            {answeredCount}/{stageQuestions.length}
                          </span>
                        </div>
                        <p className="text-sm sm:text-[15px] font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                          {stage.title}
                        </p>
                      </div>
                      <div className="shrink-0">
                        {isComplete ? (
                          <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                        ) : (
                          <ChevronRight className="w-5 h-5 text-slate-400" />
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}

              {/* Final Report entry */}
              {canOpenReport ? (
                <button
                  type="button"
                  onClick={handleOpenReport}
                  className={`w-full text-left rounded-2xl border p-4 transition-colors duration-150 cursor-pointer min-h-[72px] shadow-sm dark:shadow-none ${
                    activePane.kind === 'report'
                      ? 'bg-emerald-50 dark:bg-[#1b2840] border-emerald-500'
                      : 'bg-emerald-500/10 dark:bg-emerald-500/12 border-emerald-500/50 hover:border-emerald-500 dark:hover:border-emerald-400'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400 mb-0.5">
                        Итоги готовы
                      </p>
                      <p className="text-sm sm:text-[15px] font-bold text-slate-950 dark:text-slate-50">
                        Итоговый отчет зрелости
                      </p>
                    </div>
                    <FileBarChart2 className="w-5 h-5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                  </div>
                </button>
              ) : (
                <div className="rounded-2xl bg-slate-100/80 dark:bg-[#151f33]/55 border border-slate-200 dark:border-slate-800/80 p-4 opacity-85">
                  <div className="text-xs text-slate-500 mb-0.5">Финал</div>
                  <p className="text-sm sm:text-[15px] font-semibold text-slate-600 dark:text-slate-400">
                    Итоговый отчет зрелости
                  </p>
                  <p className="text-xs text-slate-500 mt-1.5 flex items-start gap-1.5">
                    <Lock className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>
                      {unlockedStage === 5 && totalAnswered < TOTAL_QUESTIONS
                        ? `Ответьте на оставшиеся вопросы (${TOTAL_QUESTIONS - totalAnswered} из ${TOTAL_QUESTIONS})`
                        : totalAnswered === TOTAL_QUESTIONS
                          ? 'Все ответы сохранены. Отчет откроется по команде ведущего со сцены'
                          : 'Этап откроется по команде ведущего со сцены'}
                    </span>
                  </p>
                </div>
              )}
            </nav>
          </aside>

          {/* Right column: Active stage / report / waiting screen */}
          <div
            className={`lg:col-span-7 xl:col-span-8 ${
              activePane.kind === 'overview' ? 'hidden lg:block' : 'block'
            }`}
          >
            {activePane.kind === 'report' && canOpenReport ? (
              <FinalReport
                token={token}
                answers={answers}
                answerOptions={participant.answer_options}
                answerDetails={participant.answer_details}
                sziBlockers={participant.szi_blockers}
                onBackToOverview={() => setActivePane({ kind: 'overview' })}
              />
            ) : activeStageObj ? (
              <StageView
                stage={activeStageObj}
                answers={answers}
                answerOptions={participant.answer_options}
                answerDetails={participant.answer_details}
                sziBlockers={participant.szi_blockers}
                unlockedStage={unlockedStage}
                onSelectAnswer={onSelectAnswer}
                onSelectDetailItem={onSelectDetailItem}
                onToggleSziBlocker={onToggleSziBlocker}
                onBackToOverview={() => setActivePane({ kind: 'overview' })}
                onOpenStage={handleOpenStage}
                onOpenReport={handleOpenReport}
              />
            ) : unlockedStage === 0 ? (
              <div className="rounded-2xl bg-white dark:bg-[#151f33] border border-slate-200 dark:border-slate-700/70 shadow-sm dark:shadow-none p-8 sm:p-10 text-center">
                <div className="w-12 h-12 mx-auto rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-4">
                  <Clock3 className="w-6 h-6 text-slate-600 dark:text-slate-300" />
                </div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 mb-2">
                  Ожидаем старт игры
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
                  Ваш бейдж успешно привязан к этому устройству. Как только ведущий откроет
                  первый раунд со сцены, вопросы появятся автоматически.
                </p>
                <div className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-700/60 inline-flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <Shield className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>Токен участника:</span>
                  <span className="font-mono text-slate-800 dark:text-slate-200">{token}</span>
                </div>
              </div>
            ) : canOpenReport ? (
              <FinalReport
                token={token}
                answers={answers}
                answerOptions={participant.answer_options}
                answerDetails={participant.answer_details}
                sziBlockers={participant.szi_blockers}
                onBackToOverview={() => setActivePane({ kind: 'overview' })}
              />
            ) : (
              <div className="rounded-2xl bg-white dark:bg-[#151f33] border border-slate-200 dark:border-slate-700/70 shadow-sm dark:shadow-none p-8 sm:p-10 text-center">
                <div className="w-12 h-12 mx-auto rounded-2xl bg-emerald-500/12 dark:bg-emerald-500/15 flex items-center justify-center mb-4">
                  <Shield className="w-6 h-6 text-emerald-700 dark:text-emerald-400" />
                </div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 mb-2">
                  {unlockedStage === 5 && totalAnswered < TOTAL_QUESTIONS
                    ? 'Завершите оставшиеся вопросы'
                    : 'Выберите открытый этап'}
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto leading-relaxed mb-6">
                  {unlockedStage === 5 && totalAnswered < TOTAL_QUESTIONS
                    ? `Финальный отчет уже открыт со сцены. Осталось ответить на ${TOTAL_QUESTIONS - totalAnswered} вопр., чтобы увидеть свой индекс защищенности.`
                    : 'Откройте доступный раунд в списке слева и выберите вариант ответа, который точнее всего описывает практику в вашей компании.'}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    const firstIncomplete = STAGES.find(
                      (s) =>
                        s.id <= unlockedStage &&
                        getQuestionsForStage(s.id).some((q) => typeof answers[q.id] !== 'number'),
                    );
                    const target =
                      firstIncomplete?.id ??
                      (unlockedStage >= 1 && unlockedStage <= 4 ? unlockedStage : 1);
                    handleOpenStage(target as 1 | 2 | 3 | 4);
                  }}
                  className="min-h-[46px] px-6 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white dark:bg-emerald-500 dark:hover:bg-emerald-400 dark:text-slate-950 font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <span>Перейти к вопросам</span>
                </button>
              </div>
            )}
          </div>

          {/* Mobile Waiting banner when stage === 0 */}
          {unlockedStage === 0 && activePane.kind === 'overview' && (
            <div className="no-print lg:hidden rounded-2xl bg-white dark:bg-[#151f33] border border-slate-200 dark:border-slate-700/70 shadow-sm dark:shadow-none p-4 flex items-start gap-3">
              <Clock3 className="w-5 h-5 text-slate-600 dark:text-slate-300 shrink-0 mt-0.5" />
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                Ожидаем команду ведущего со сцены. Первый раунд откроется автоматически.
              </p>
            </div>
          )}
        </div>
      </main>

      {/* Quiet footer */}
      <footer className="no-print border-t border-slate-200 dark:border-slate-800/80 py-5 px-4 sm:px-6 mt-auto">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-500">
          <span>
            Без сбора персональных данных (152-ФЗ) · Токен:{' '}
            <span className="font-mono text-slate-700 dark:text-slate-400">{token}</span>
          </span>
          <div className="flex flex-wrap items-center gap-4">
            <a
              href="#guide"
              className="hover:text-slate-900 dark:hover:text-slate-300 transition-colors underline underline-offset-4"
            >
              Руководство пользователя (#guide)
            </a>
            <a
              href="#admin"
              className="hover:text-slate-900 dark:hover:text-slate-300 transition-colors underline underline-offset-4"
            >
              Пульт ведущего (#admin)
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
