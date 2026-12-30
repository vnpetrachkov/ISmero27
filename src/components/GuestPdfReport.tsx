import {
  AWARENESS_STAND_ANNOUNCEMENT,
  MAX_TOTAL_SCORE,
  QUESTIONS,
  calculateTotalScore,
  getMaturityLevel,
  getSecurityIndexPercent,
} from '../data/questions';
import type { DetailStatus, ScoreValue } from '../types';
import {
  buildGuestRoadmap,
  getBlockerLabels,
  getQuestionRecommendationText,
  getRelevantAdventOffers,
  getStageScoreSummaries,
} from '../utils/guestRoadmap';
import { BrandMark } from './BrandMark';
import { RadarChart } from './RadarChart';

interface GuestPdfReportProps {
  token: string;
  answers: Record<string, ScoreValue>;
  answerOptions?: Record<string, string>;
  answerDetails?: Record<string, Record<string, DetailStatus>>;
  sziBlockers?: string[];
}

export function GuestPdfReport({
  token,
  answers,
  answerOptions,
  answerDetails,
  sziBlockers,
}: GuestPdfReportProps) {
  const totalScore = calculateTotalScore(answers);
  const indexPercent = getSecurityIndexPercent(totalScore);
  const maturity = getMaturityLevel(totalScore);
  const criticalCount = QUESTIONS.filter((q) => answers[q.id] === 0).length;
  const growthCount = QUESTIONS.filter((q) => answers[q.id] === 1).length;
  const strongCount = QUESTIONS.filter((q) => answers[q.id] === 2).length;
  const stageSummaries = getStageScoreSummaries(answers);
  const roadmap = buildGuestRoadmap(answers, answerOptions, answerDetails);
  const blockerLabels = getBlockerLabels(sziBlockers);
  const adventOffers = getRelevantAdventOffers(answerDetails);

  const dateStr = new Date().toLocaleDateString('ru-RU', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  const maturityTextClass =
    maturity.key === 'basic'
      ? 'text-red-700'
      : maturity.key === 'developing'
        ? 'text-amber-700'
        : 'text-emerald-700';

  const maturityBarClass =
    maturity.key === 'basic'
      ? 'bg-red-500'
      : maturity.key === 'developing'
        ? 'bg-amber-500'
        : 'bg-emerald-500';

  return (
    <div className="print-only text-slate-900 bg-white font-sans">
      {/* PAGE 1: Executive Summary */}
      <div className="space-y-4">
        {/* Document Header */}
        <div className="flex items-start justify-between gap-4 pb-3 border-b-2 border-slate-900">
          <div className="flex items-center gap-3">
            <BrandMark className="w-8 h-8 shrink-0" />
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Кибер-Чек-Ап · Атакующий против Защитника
              </p>
              <h1 className="text-xl font-extrabold text-slate-950 leading-tight">
                Персональный отчёт о зрелости ИБ
              </h1>
            </div>
          </div>
          <div className="text-right text-[11px] text-slate-600 shrink-0">
            <p className="font-mono font-bold text-slate-900 text-xs">Токен: {token}</p>
            <p className="mt-0.5">{dateStr}</p>
            <p className="text-slate-500">Без ПДн (152-ФЗ)</p>
          </div>
        </div>

        {/* Hero Index Box */}
        <div className="rounded-xl border border-slate-300 bg-slate-50 p-4 space-y-3">
          <div className="flex items-end justify-between gap-6">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                Итоговый индекс защищённости
              </p>
              <div className="flex items-baseline gap-3 mt-0.5">
                <span className="text-4xl font-extrabold font-mono tabular-nums text-slate-950 leading-none">
                  {indexPercent}%
                </span>
                <div>
                  <p className={`text-base font-bold leading-tight ${maturityTextClass}`}>
                    {maturity.label}
                  </p>
                  <p className="text-[11px] font-mono tabular-nums text-slate-600">
                    {totalScore} из {MAX_TOTAL_SCORE} баллов
                  </p>
                </div>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed mt-2 max-w-xl">
                {maturity.description}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2.5 shrink-0 text-center">
              <div className="rounded-lg bg-white border border-red-200 px-3 py-2">
                <p className="font-mono text-xl font-bold text-red-600 tabular-nums leading-none">
                  {criticalCount}
                </p>
                <p className="text-[9.5px] text-slate-600 mt-1 whitespace-nowrap">Пробелы (0 б.)</p>
              </div>
              <div className="rounded-lg bg-white border border-amber-200 px-3 py-2">
                <p className="font-mono text-xl font-bold text-amber-600 tabular-nums leading-none">
                  {growthCount}
                </p>
                <p className="text-[9.5px] text-slate-600 mt-1 whitespace-nowrap">Рост (1 б.)</p>
              </div>
              <div className="rounded-lg bg-white border border-emerald-200 px-3 py-2">
                <p className="font-mono text-xl font-bold text-emerald-600 tabular-nums leading-none">
                  {strongCount}
                </p>
                <p className="text-[9.5px] text-slate-600 mt-1 whitespace-nowrap">Зрело (2 б.)</p>
              </div>
            </div>
          </div>

          <div>
            <div className="h-2.5 w-full rounded-full bg-slate-200 overflow-hidden">
              <div
                className={`h-full rounded-full ${maturityBarClass}`}
                style={{ width: `${Math.max(indexPercent, 4)}%` }}
              />
            </div>
            <div className="mt-1 flex justify-between text-[9.5px] text-slate-500">
              <span>Базовый уровень (0–35%)</span>
              <span>Развивающийся (40–70%)</span>
              <span>Зрелая защита (75–100%)</span>
            </div>
          </div>
        </div>

        {/* Radar Chart + Stage Breakdown side-by-side */}
        <div className="grid grid-cols-12 gap-4 items-center">
          <div className="col-span-6 rounded-xl border border-slate-300 bg-white p-3">
            <h2 className="text-xs font-bold text-slate-900 mb-1">
              Профиль защищённости (10 направлений)
            </h2>
            <div className="flex justify-center">
              <RadarChart answers={answers} size={290} forceLight />
            </div>
            <div className="mt-1 pt-1.5 border-t border-slate-200 flex items-center justify-center gap-4 text-[9.5px] text-slate-600">
              <span className="inline-flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-red-500" />0 б.
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-amber-500" />1 б.
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />2 б.
              </span>
            </div>
          </div>

          <div className="col-span-6 space-y-3">
            <div className="rounded-xl border border-slate-300 bg-white p-3.5 space-y-2.5">
              <h2 className="text-xs font-bold text-slate-900">
                Результаты по раундам
              </h2>
              {stageSummaries.map((st) => {
                const barCls =
                  st.percent < 40
                    ? 'bg-red-500'
                    : st.percent < 75
                      ? 'bg-amber-500'
                      : 'bg-emerald-500';
                return (
                  <div key={st.stageId} className="space-y-1">
                    <div className="flex items-baseline justify-between gap-2 text-[10.5px]">
                      <span className="font-semibold text-slate-800 truncate">
                        {st.kicker}: {st.title}
                      </span>
                      <span className="font-mono font-bold tabular-nums text-slate-900 shrink-0">
                        {st.score}/{st.maxScore} ({st.percent}%)
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-200 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${barCls}`}
                        style={{ width: `${Math.max(st.percent, st.answeredCount > 0 ? 4 : 0)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            {blockerLabels.length > 0 && (
              <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-3">
                <h2 className="text-[11px] font-bold text-slate-900 mb-1">
                  Отмеченные обстоятельства по СЗИ (Вопрос 7)
                </h2>
                <ul className="text-[10.5px] text-slate-700 space-y-0.5 list-disc pl-4">
                  {blockerLabels.map((lbl) => (
                    <li key={lbl}>{lbl}</li>
                  ))}
                </ul>
                <p className="text-[9px] text-slate-500 mt-1">
                  Не влияет на балл зрелости; учтено при подборе рекомендаций.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Summary table of all 10 domains */}
        <div className="rounded-xl border border-slate-300 bg-white overflow-hidden">
          <div className="px-3.5 py-2 bg-slate-100 border-b border-slate-300">
            <h2 className="text-xs font-bold text-slate-900">
              Сводная матрица оценки (10 направлений)
            </h2>
          </div>
          <table className="w-full text-left border-collapse text-[10.5px]">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-1.5 px-3 w-8">№</th>
                <th className="py-1.5 pr-3">Направление</th>
                <th className="py-1.5 pr-3 text-center">Балл</th>
                <th className="py-1.5 pr-3">Статус</th>
                <th className="py-1.5 pr-3">Горизонт плана</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {QUESTIONS.map((q) => {
                const val = answers[q.id];
                const statusLabel =
                  val === 0
                    ? 'Критический пробел'
                    : val === 1
                      ? 'Точка роста'
                      : val === 2
                        ? 'Зрелая защита'
                        : 'Нет ответа';
                const statusClass =
                  val === 0
                    ? 'text-red-700 font-semibold'
                    : val === 1
                      ? 'text-amber-700 font-semibold'
                      : val === 2
                        ? 'text-emerald-700 font-semibold'
                        : 'text-slate-400';
                const horizon =
                  val === 0 ? '0–30 дней' : val === 1 ? '30–90 дней' : val === 2 ? '90–180 дней' : '—';
                return (
                  <tr key={q.id}>
                    <td className="py-1.5 px-3 font-mono text-slate-500">{q.number}</td>
                    <td className="py-1.5 pr-3 font-medium text-slate-900">{q.service}</td>
                    <td className={`py-1.5 pr-3 text-center font-mono ${statusClass}`}>
                      {typeof val === 'number' ? `${val}/2` : '—'}
                    </td>
                    <td className={`py-1.5 pr-3 ${statusClass}`}>{statusLabel}</td>
                    <td className="py-1.5 pr-3 font-mono text-slate-600">{horizon}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <p className="text-[9.5px] text-slate-500 text-center pt-1">
          Страница 1 из 3 · Подробные рекомендации по каждому пункту и дорожная карта — далее
        </p>
      </div>

      {/* PAGE 2: Detailed Breakdown & Recommendations for all 10 Items */}
      <div className="print-page-break space-y-3">
        <div className="flex items-baseline justify-between pb-2 border-b-2 border-slate-900">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              Кибер-Чек-Ап · Токен {token}
            </p>
            <h2 className="text-lg font-extrabold text-slate-950">
              Детальные рекомендации по всем 10 направлениям
            </h2>
          </div>
          <span className="text-[10px] text-slate-500 font-mono">{dateStr}</span>
        </div>

        <div className="space-y-2.5">
          {QUESTIONS.map((q) => {
            const val = answers[q.id];
            const optKey = answerOptions?.[q.id];
            const opt = optKey
              ? q.options.find((o) => o.key === optKey)
              : typeof val === 'number'
                ? q.options.find((o) => o.score === val)
                : undefined;
            const details = answerDetails?.[q.id];
            const rec = getQuestionRecommendationText(q, val, optKey, details);

            const borderClass =
              val === 0
                ? 'border-l-red-500'
                : val === 1
                  ? 'border-l-amber-500'
                  : val === 2
                    ? 'border-l-emerald-500'
                    : 'border-l-slate-300';
            const scoreBadgeClass =
              val === 0
                ? 'bg-red-50 text-red-700 border-red-200'
                : val === 1
                  ? 'bg-amber-50 text-amber-800 border-amber-200'
                  : val === 2
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-slate-50 text-slate-500 border-slate-200';

            return (
              <div
                key={q.id}
                className={`print-break-avoid rounded-lg border border-slate-300 border-l-4 ${borderClass} bg-white px-3 py-2 space-y-1`}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-[11.5px] font-bold text-slate-900 leading-snug">
                    {q.number}. {q.service}
                  </p>
                  <span
                    className={`font-mono text-[10px] font-bold px-2 py-0.5 rounded border whitespace-nowrap shrink-0 ${scoreBadgeClass}`}
                  >
                    {typeof val === 'number' ? `${val} / 2 б.` : '—'}
                  </span>
                </div>

                {q.detailMatrix && details && Object.keys(details).length > 0 ? (
                  <div className="flex flex-wrap gap-1.5 pt-0.5">
                    {q.detailMatrix.items.map((item) => {
                      const st = details[item.id];
                      const stLabel = st ? q.detailMatrix!.labels[st] : '—';
                      const cls =
                        st === 'absent'
                          ? 'bg-red-50 text-red-700 border-red-200'
                          : st === 'box'
                            ? 'bg-amber-50 text-amber-800 border-amber-200'
                            : st === 'tuned'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-slate-50 text-slate-500 border-slate-200';
                      return (
                        <span
                          key={item.id}
                          className={`text-[9px] font-mono px-1.5 py-0.5 rounded border ${cls}`}
                        >
                          {item.label}: {stLabel}
                        </span>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-[10px] text-slate-600 leading-snug">
                    <span className="font-semibold text-slate-800">Текущее состояние: </span>
                    {opt ? `${opt.letter}) ${opt.label}` : 'Ответ не выбран'}
                  </p>
                )}

                <div className="grid grid-cols-12 gap-2 pt-0.5 text-[10px] leading-snug">
                  <div className="col-span-5 text-slate-700">
                    <span className="font-semibold text-red-700">Риск: </span>
                    {q.risk}
                  </div>
                  <div className="col-span-7 text-slate-800">
                    <span className="font-semibold text-emerald-700">Рекомендация: </span>
                    {rec.headline}
                    {rec.detail ? <span className="text-slate-600"> {rec.detail}</span> : null}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <p className="text-[9.5px] text-slate-500 text-center pt-1">
          Страница 2 из 3 · Персональная дорожная карта внедрения (30 / 90 / 180 дней) — далее
        </p>
      </div>

      {/* PAGE 3: 30 / 90 / 180 Day Roadmap + Matched Offers + Methodology */}
      <div className="print-page-break space-y-4">
        <div className="flex items-baseline justify-between pb-2 border-b-2 border-slate-900">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              Кибер-Чек-Ап · Токен {token}
            </p>
            <h2 className="text-lg font-extrabold text-slate-950">
              Персональная дорожная карта (30 / 90 / 180 дней)
            </h2>
          </div>
          <span className="text-[10px] text-slate-500 font-mono">{dateStr}</span>
        </div>

        <div className="space-y-3">
          {roadmap.map((phase) => {
            const accent =
              phase.id === '30d'
                ? { head: 'bg-red-50 border-red-200 text-red-800', badge: 'bg-red-600 text-white' }
                : phase.id === '90d'
                  ? { head: 'bg-amber-50 border-amber-200 text-amber-900', badge: 'bg-amber-500 text-slate-950' }
                  : { head: 'bg-emerald-50 border-emerald-200 text-emerald-900', badge: 'bg-emerald-600 text-white' };
            return (
              <div
                key={phase.id}
                className="print-break-avoid rounded-xl border border-slate-300 overflow-hidden"
              >
                <div className={`px-3.5 py-2 border-b flex items-center justify-between gap-3 ${accent.head}`}>
                  <div>
                    <h3 className="text-xs font-bold leading-snug">{phase.title}</h3>
                    <p className="text-[10px] opacity-85">{phase.goal}</p>
                  </div>
                  <span className={`font-mono text-[10px] font-bold px-2.5 py-1 rounded-md whitespace-nowrap shrink-0 ${accent.badge}`}>
                    {phase.horizon}
                  </span>
                </div>
                <div className="p-3 bg-white">
                  {phase.items.length === 0 ? (
                    <p className="text-[10.5px] text-slate-500">
                      На данном горизонте приоритетных задач не выявлено — переходите к следующему этапу.
                    </p>
                  ) : (
                    <ul className="divide-y divide-slate-200 text-[10.5px]">
                      {phase.items.map((item) => (
                        <li key={item.id} className="py-1.5 first:pt-0 last:pb-0 flex items-start justify-between gap-3">
                          <div className="space-y-0.5">
                            <p className="font-semibold text-slate-900">{item.title}</p>
                            <p className="text-slate-700 leading-snug">{item.action}</p>
                            {item.details && (
                              <p className="text-[9.5px] font-mono text-slate-500">{item.details}</p>
                            )}
                          </div>
                          <span className="text-[9px] font-semibold text-slate-600 bg-slate-100 border border-slate-200 rounded px-1.5 py-0.5 whitespace-nowrap shrink-0">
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

        {/* Matched SZI Advent Offers */}
        {adventOffers.cards.length > 0 && (
          <div className="print-break-avoid rounded-xl border border-slate-300 bg-white p-3.5 space-y-2.5">
            <div>
              <h3 className="text-xs font-bold text-slate-900">
                {adventOffers.matchedByGaps
                  ? 'Спецпредложения «ИБ-адвента» под ваши классы СЗИ (квартальная скидка)'
                  : 'Справочник спецпредложений «ИБ-адвента» по классам СЗИ'}
              </h3>
              <p className="text-[10px] text-slate-500">
                Аудит и тюнинг уже купленных лицензий позволяют повысить эффективность защиты без повторных закупок.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {adventOffers.cards.map((card) => (
                <div
                  key={card.id}
                  className="rounded-lg border border-slate-200 bg-slate-50 p-2.5 space-y-1 text-[9.5px] leading-snug"
                >
                  <p className="font-bold text-slate-900">
                    <span className="font-mono text-emerald-700">{card.title}</span> · {card.shortHint}
                  </p>
                  <p className="text-slate-600">{card.tuningServices}</p>
                  <p className="font-semibold text-amber-800">{card.promo}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Awareness demo-stand banner */}
        <div className="print-break-avoid rounded-xl border border-amber-300 bg-amber-50 p-3 text-[11px] font-medium text-amber-950 leading-relaxed">
          {AWARENESS_STAND_ANNOUNCEMENT}
        </div>

        {/* Methodology footer */}
        <div className="print-break-avoid pt-3 border-t border-slate-300 text-[9.5px] text-slate-500 space-y-1 leading-relaxed">
          <p>
            <span className="font-semibold text-slate-700">Методика расчёта:</span> каждый из 10
            вопросов оценивается от 0 до 2 баллов (А = 0, Б = 1, В/Г = 2; максимум — 20 баллов).
            Для матриц СЗИ (Q7) и харденинга (Q9) используется среднее по заполненным позициям:
            avg &lt; 0.70 → 0 б., 0.70 ≤ avg &lt; 1.45 → 1 б., avg ≥ 1.45 → 2 б. Индекс защищённости
            рассчитывается как round((Сумма / 20) × 100)%.
          </p>
          <p>
            <span className="font-semibold text-slate-700">Конфиденциальность:</span> отчёт
            сформирован по обезличенному токену <span className="font-mono">{token}</span> без
            сбора и хранения персональных данных (152-ФЗ). {dateStr}.
          </p>
        </div>

        <p className="text-[9.5px] text-slate-500 text-center">Страница 3 из 3</p>
      </div>
    </div>
  );
}
