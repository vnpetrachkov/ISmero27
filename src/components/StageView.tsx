import { ArrowLeft, ArrowRight, Check, Lock } from 'lucide-react';
import { STAGES, getQuestionsForStage } from '../data/questions';
import type { ScoreValue, StageInfo, UnlockedStage } from '../types';

interface StageViewProps {
  stage: StageInfo;
  answers: Record<string, ScoreValue>;
  unlockedStage: UnlockedStage;
  onSelectAnswer: (questionId: string, score: ScoreValue) => void;
  onBackToOverview: () => void;
  onOpenStage: (stageId: 1 | 2 | 3 | 4) => void;
  onOpenReport: () => void;
}

export function StageView({
  stage,
  answers,
  unlockedStage,
  onSelectAnswer,
  onBackToOverview,
  onOpenStage,
  onOpenReport,
}: StageViewProps) {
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
          className="lg:hidden inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-slate-100 transition-colors mb-3 min-h-[44px] pr-3"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>К списку этапов</span>
        </button>

        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-400 mb-1.5">
          <span>Этап {stage.id}</span>
          <span aria-hidden="true">·</span>
          <span>{stage.kicker}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums text-emerald-400">
            Отвечено {answeredInStage}/{questions.length}
          </span>
        </div>

        <h2 className="text-2xl sm:text-[28px] font-bold text-slate-100 leading-tight text-balance">
          {stage.title}
        </h2>
        <p className="text-sm sm:text-[15px] text-slate-400 mt-1.5 leading-relaxed">
          {stage.subtitle}
        </p>
      </div>

      {/* Questions list */}
      <div className="space-y-6">
        {questions.map((question) => {
          const selected = answers[question.id];
          return (
            <article
              key={question.id}
              className="rounded-2xl bg-[#151f33] border border-slate-700/70 p-5 sm:p-6"
            >
              <div className="flex items-start justify-between gap-3 mb-2">
                <span className="text-xs font-medium text-slate-400">
                  Вопрос {question.number} · {question.service}
                </span>
                {typeof selected === 'number' && (
                  <span
                    className={`font-mono text-xs font-semibold tabular-nums whitespace-nowrap shrink-0 ${
                      selected === 0
                        ? 'text-red-400'
                        : selected === 1
                          ? 'text-amber-400'
                          : 'text-emerald-400'
                    }`}
                  >
                    {selected} / 2 б.
                  </span>
                )}
              </div>

              <h3 className="text-base sm:text-lg font-semibold text-slate-100 leading-snug mb-4">
                {question.prompt}
              </h3>

              <div className="space-y-2.5" role="radiogroup" aria-label={question.service}>
                {question.options.map((opt) => {
                  const isSelected = selected === opt.score;
                  const stateClasses = isSelected
                    ? opt.score === 0
                      ? 'bg-red-500/12 border-red-500/70 text-slate-50'
                      : opt.score === 1
                        ? 'bg-amber-500/12 border-amber-500/70 text-slate-50'
                        : 'bg-emerald-500/12 border-emerald-500/70 text-slate-50'
                    : 'bg-[#0f172a]/70 border-slate-700/70 text-slate-200 hover:border-slate-500';

                  const letterClasses = isSelected
                    ? opt.score === 0
                      ? 'bg-red-500 text-white'
                      : opt.score === 1
                        ? 'bg-amber-500 text-slate-950'
                        : 'bg-emerald-500 text-slate-950'
                    : 'bg-slate-800 text-slate-300';

                  return (
                    <button
                      key={opt.letter}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => onSelectAnswer(question.id, opt.score)}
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
                          isSelected ? 'text-slate-100 font-semibold' : 'text-slate-500'
                        }`}
                      >
                        {opt.score} б.
                      </span>
                    </button>
                  );
                })}
              </div>

              {typeof selected === 'number' && (
                <div className="mt-4 pt-3.5 border-t border-slate-700/60 flex items-center justify-between gap-3 text-xs">
                  <span
                    className={
                      selected === 0
                        ? 'text-red-300'
                        : selected === 1
                          ? 'text-amber-300'
                          : 'text-emerald-300'
                    }
                  >
                    {selected === 0
                      ? 'Преимущество у Атакующего'
                      : selected === 1
                        ? 'Есть риск — зона для усиления'
                        : 'Преимущество у Защитника'}
                  </span>
                  <span className="text-slate-400">Ответ сохранен</span>
                </div>
              )}
            </article>
          );
        })}
      </div>

      {/* Bottom stage transition */}
      <div className="mt-6 rounded-2xl bg-[#151f33] border border-slate-700/70 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="text-sm">
          {!stageDone ? (
            <p className="text-slate-300">
              Ответьте на все вопросы этапа ({answeredInStage} из {questions.length}), чтобы
              зафиксировать результат.
            </p>
          ) : nextStage ? (
            isNextStageUnlocked ? (
              <p className="text-emerald-300 font-medium">
                Этап завершен. Следующий этап уже открыт ведущим.
              </p>
            ) : (
              <p className="text-slate-300 flex items-center gap-2">
                <Lock className="w-4 h-4 text-slate-400 shrink-0" />
                <span>Этап откроется по команде ведущего со сцены</span>
              </p>
            )
          ) : isReportUnlocked ? (
            <p className="text-emerald-300 font-medium">
              Все 10 вопросов заполнены. Финальный отчет открыт!
            </p>
          ) : totalAnswered < 10 ? (
            <p className="text-slate-300">
              Отвечено {totalAnswered} из 10 вопросов. Проверьте предыдущие этапы.
            </p>
          ) : (
            <p className="text-slate-300 flex items-center gap-2">
              <Lock className="w-4 h-4 text-slate-400 shrink-0" />
              <span>Все ответы сохранены. Итоговый отчет откроется со сцены.</span>
            </p>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {nextStage && isNextStageUnlocked && (
            <button
              type="button"
              onClick={() => onOpenStage(nextStage.id)}
              className="w-full sm:w-auto min-h-[46px] px-5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
            >
              <span>К этапу {nextStage.id}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}

          {!nextStage && isReportUnlocked && (
            <button
              type="button"
              onClick={onOpenReport}
              className="w-full sm:w-auto min-h-[46px] px-5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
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
