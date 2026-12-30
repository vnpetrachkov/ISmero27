import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Building2,
  Check,
  Copy,
  Download,
  FileDown,
  ImageDown,
  Layers,
  Search,
  TrendingUp,
  UserRound,
} from 'lucide-react';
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
} from '../../data/questions';
import type { ParticipantRecord } from '../../types';
import { printGuestPdf } from '../../utils/reportCard';
import { GuestPdfReport } from '../GuestPdfReport';
import {
  buildGuestTextSummary,
  buildMergedCompanySummary,
  buildMergedTextSummary,
  downloadBlocksReportCsv,
  downloadCompanyCardImage,
  downloadGuestReportCsv,
  downloadMatrixBreakdownCsv,
  downloadMergedReportCsv,
  downloadServiceDemandCsv,
  getMatrixItemBuckets,
  getSelectedOptionForQuestion,
  getServiceTokenBuckets,
} from '../../utils/reportExports';
import { RadarChart } from '../RadarChart';

interface AdminReportsProps {
  participants: ParticipantRecord[];
  initialGuestToken: string | null;
  onClearInitialGuestToken: () => void;
  onSeedHall: () => void;
  onFlash: (msg: string) => void;
}

type ReportSubTab = 'guest' | 'blocks' | 'merged' | 'demand';

interface CrossSellBundle {
  id: string;
  title: string;
  description: string;
  qA: string;
  qB: string;
}

const CROSS_SELL_BUNDLES: CrossSellBundle[] = [
  {
    id: 'perimeter',
    title: 'Внешний периметр: Утечки + OSINT',
    description: 'Комплексный аудит цифрового следа и скомпрометированных учеток',
    qA: 'Q1',
    qB: 'Q2',
  },
  {
    id: 'people',
    title: 'Человеческий фактор: Фишинг + Awareness',
    description: 'Боевые фишинговые учения в связке с программой обучения сотрудников',
    qA: 'Q4',
    qB: 'Q10',
  },
  {
    id: 'detection',
    title: 'Обнаружение и отпор: SOC + Тюнинг СЗИ',
    description: 'Пилот SOC 24/7 с донастройкой правил SIEM, EDR и NGFW',
    qA: 'Q6',
    qB: 'Q7',
  },
  {
    id: 'hygiene',
    title: 'Инфраструктурная гигиена: VM + Харденинг',
    description: 'Приоритизация уязвимостей и аудит конфигураций AD и серверов',
    qA: 'Q8',
    qB: 'Q9',
  },
  {
    id: 'breach',
    title: 'Проверка устойчивости: Пентест + Защита ЦОД',
    description: 'Целевой пентест с проектированием сегментации критичных систем',
    qA: 'Q3',
    qB: 'Q5',
  },
];

export function AdminReports({
  participants,
  initialGuestToken,
  onClearInitialGuestToken,
  onSeedHall,
  onFlash,
}: AdminReportsProps) {
  const [subTab, setSubTab] = useState<ReportSubTab>('guest');
  const [guestSearch, setGuestSearch] = useState('');
  const [selectedGuestToken, setSelectedGuestToken] = useState<string>('');
  const [blockFilter, setBlockFilter] = useState<'all' | 1 | 2 | 3 | 4>('all');

  // Merged company report state
  const [groupName, setGroupName] = useState('');
  const [mergedSearch, setMergedSearch] = useState('');
  const [pasteTokensInput, setPasteTokensInput] = useState('');
  const [selectedTokens, setSelectedTokens] = useState<string[]>([]);

  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Sync guest jump from Devices table
  useEffect(() => {
    if (initialGuestToken) {
      setSubTab('guest');
      setSelectedGuestToken(initialGuestToken);
      onClearInitialGuestToken();
    }
  }, [initialGuestToken, onClearInitialGuestToken]);

  // Default first participant when none selected
  useEffect(() => {
    if (participants.length > 0 && !participants.some((p) => p.token === selectedGuestToken)) {
      setSelectedGuestToken(participants[0].token);
    }
  }, [participants, selectedGuestToken]);

  // Keep selectedTokens valid if records are cleared
  useEffect(() => {
    const existing = new Set(participants.map((p) => p.token));
    setSelectedTokens((prev) => {
      const next = prev.filter((t) => existing.has(t));
      return next.length === prev.length ? prev : next;
    });
  }, [participants]);

  const copyText = async (id: string, text: string, successLabel: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      onFlash(successLabel);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    } catch {
      onFlash('Не удалось скопировать в буфер обмена');
    }
  };

  const selectedGuest = useMemo(
    () => participants.find((p) => p.token === selectedGuestToken) ?? null,
    [participants, selectedGuestToken],
  );

  const filteredGuestList = useMemo(() => {
    const q = guestSearch.trim().toLowerCase();
    if (!q) return participants;
    return participants.filter((p) => p.token.toLowerCase().includes(q));
  }, [participants, guestSearch]);

  const filteredMergedList = useMemo(() => {
    const q = mergedSearch.trim().toLowerCase();
    if (!q) return participants;
    return participants.filter((p) => p.token.toLowerCase().includes(q));
  }, [participants, mergedSearch]);

  const mergedParticipants = useMemo(
    () => participants.filter((p) => selectedTokens.includes(p.token)),
    [participants, selectedTokens],
  );

  const mergedSummary = useMemo(
    () => buildMergedCompanySummary(groupName, mergedParticipants),
    [groupName, mergedParticipants],
  );

  const handleToggleMergedToken = (token: string) => {
    setSelectedTokens((prev) =>
      prev.includes(token) ? prev.filter((t) => t !== token) : [...prev, token],
    );
  };

  const handleApplyPastedTokens = () => {
    const rawParts = pasteTokensInput
      .split(/[\s,;]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (rawParts.length === 0) return;

    const mapLower = new Map(participants.map((p) => [p.token.toLowerCase(), p.token]));
    const matched: string[] = [];
    const missing: string[] = [];

    rawParts.forEach((part) => {
      const found = mapLower.get(part.toLowerCase());
      if (found) {
        if (!matched.includes(found)) matched.push(found);
      } else {
        missing.push(part);
      }
    });

    if (matched.length > 0) {
      setSelectedTokens((prev) => Array.from(new Set([...prev, ...matched])));
      setPasteTokensInput('');
      onFlash(
        missing.length > 0
          ? `Добавлено: ${matched.length}. Не найдены: ${missing.join(', ')}`
          : `Добавлено токенов: ${matched.length}`,
      );
    } else {
      onFlash('Совпадений среди токенов не найдено');
    }
  };

  // Commercial / Service demand analytics
  const demandAnalytics = useMemo(() => {
    const services = QUESTIONS.map((q) => {
      const b = getServiceTokenBuckets(participants, q.id);
      const targetTokens = [...b.score0, ...b.score1];
      const targetPct = b.answered > 0 ? Math.round((targetTokens.length / b.answered) * 100) : 0;
      const hotPct = b.answered > 0 ? Math.round((b.score0.length / b.answered) * 100) : 0;
      return {
        question: q,
        buckets: b,
        targetTokens,
        targetPct,
        hotPct,
      };
    }).sort((a, b) => b.targetPct - a.targetPct || b.hotPct - a.hotPct);

    const answeredParticipants = participants.filter((p) => Object.keys(p.answers).length > 0);
    const basicTokens: string[] = [];
    const developingTokens: string[] = [];
    const matureTokens: string[] = [];

    answeredParticipants.forEach((p) => {
      const key = getMaturityLevel(calculateTotalScore(p.answers)).key;
      if (key === 'basic') basicTokens.push(p.token);
      else if (key === 'developing') developingTokens.push(p.token);
      else matureTokens.push(p.token);
    });

    const stageAverages = STAGES.map((s) => {
      const qs = getQuestionsForStage(s.id);
      let sum = 0;
      let count = 0;
      participants.forEach((p) => {
        qs.forEach((q) => {
          const val = p.answers[q.id];
          if (typeof val === 'number') {
            sum += val;
            count++;
          }
        });
      });
      const avgPct = count > 0 ? Math.round((sum / (count * 2)) * 100) : 0;
      const avgPerQ = count > 0 ? Number((sum / count).toFixed(2)) : 0;
      return { stage: s, avgPct, avgPerQ, responsesCount: count };
    });

    const bundles = CROSS_SELL_BUNDLES.map((bundle) => {
      const matching = participants
        .filter((p) => {
          const a = p.answers[bundle.qA];
          const b = p.answers[bundle.qB];
          return typeof a === 'number' && typeof b === 'number' && a <= 1 && b <= 1;
        })
        .map((p) => p.token);
      const eligible = participants.filter(
        (p) => typeof p.answers[bundle.qA] === 'number' && typeof p.answers[bundle.qB] === 'number',
      ).length;
      const sharePct = eligible > 0 ? Math.round((matching.length / eligible) * 100) : 0;
      return { ...bundle, tokens: matching, eligible, sharePct };
    }).sort((a, b) => b.sharePct - a.sharePct || b.tokens.length - a.tokens.length);

    const matrixBreakdowns = QUESTIONS.filter((q) => Boolean(q.detailMatrix)).map((q) => ({
      question: q,
      items: q.detailMatrix!.items.map((item) => ({
        item,
        buckets: getMatrixItemBuckets(participants, q.id, item.id),
      })),
    }));

    const upsellOpportunities = QUESTIONS.flatMap((q) =>
      q.options
        .filter((o) => Boolean(o.upsellNote))
        .map((opt) => {
          const tokens = participants
            .filter((p) => p.answer_options?.[q.id] === opt.key)
            .map((p) => p.token);
          return {
            question: q,
            option: opt,
            tokens,
          };
        }),
    );

    return {
      services,
      answeredTotal: answeredParticipants.length,
      segments: {
        basic: basicTokens,
        developing: developingTokens,
        mature: matureTokens,
      },
      stageAverages,
      bundles,
      matrixBreakdowns,
      upsellOpportunities,
    };
  }, [participants]);

  if (participants.length === 0) {
    return (
      <div className="rounded-2xl bg-white dark:bg-[#151f33] border border-slate-200 dark:border-slate-700/70 shadow-sm dark:shadow-none p-10 text-center animate-fade-up">
        <Layers className="w-10 h-10 text-slate-400 dark:text-slate-500 mx-auto mb-3" />
        <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-1.5">
          Нет данных для формирования отчетов
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto mb-5">
          Как только участники начнут отвечать, здесь появятся отчеты по каждому гостю, по блокам
          и сервисам, объединенные отчеты компаний и аналитика спроса.
        </p>
        <button
          type="button"
          onClick={onSeedHall}
          className="min-h-[44px] px-5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white dark:bg-emerald-500 dark:hover:bg-emerald-400 dark:text-slate-950 font-semibold text-sm cursor-pointer"
        >
          Сгенерировать тестовый зал (24 бейджа)
        </button>
      </div>
    );
  }

  const subTabs: { id: ReportSubTab; label: string; icon: typeof UserRound }[] = [
    { id: 'guest', label: 'По гостю', icon: UserRound },
    { id: 'blocks', label: 'По блокам и сервисам', icon: Layers },
    { id: 'merged', label: 'По нескольким токенам', icon: Building2 },
    { id: 'demand', label: 'Спрос на сервисы', icon: TrendingUp },
  ];

  const targetStages = blockFilter === 'all' ? STAGES : STAGES.filter((s) => s.id === blockFilter);

  return (
    <div className="space-y-5 animate-fade-up">
      {/* Sub-navigation bar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <div
          className="inline-flex items-center gap-1 p-1 rounded-xl bg-white dark:bg-[#151f33] border border-slate-200 dark:border-slate-700/70 shadow-sm dark:shadow-none overflow-x-auto max-w-full"
          role="tablist"
          aria-label="Виды отчетов"
        >
          {subTabs.map((item) => {
            const Icon = item.icon;
            const active = subTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSubTab(item.id)}
                className={`min-h-[38px] px-3 rounded-lg text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  active
                    ? 'bg-slate-900 text-white dark:bg-slate-700 dark:text-white font-semibold'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-950 dark:hover:text-slate-100'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 1. INDIVIDUAL GUEST REPORT */}
      {subTab === 'guest' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start print:block">
          {/* Left selector list */}
          <div className="no-print lg:col-span-4 xl:col-span-3 rounded-2xl bg-white dark:bg-[#151f33] border border-slate-200 dark:border-slate-700/70 shadow-sm dark:shadow-none p-4">
            <div className="relative mb-3">
              <Search className="w-4 h-4 text-slate-500 dark:text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={guestSearch}
                onChange={(e) => setGuestSearch(e.target.value)}
                placeholder="Найти токен..."
                className="w-full h-10 rounded-lg bg-slate-50 dark:bg-[#0f172a] border border-slate-300 dark:border-slate-700 pl-9 pr-3 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div className="max-h-[460px] overflow-y-auto divide-y divide-slate-200 dark:divide-slate-800/80 pr-1">
              {filteredGuestList.map((p) => {
                const isSelected = p.token === selectedGuestToken;
                const score = calculateTotalScore(p.answers);
                const m = getMaturityLevel(score);
                const answered = Object.keys(p.answers).length;
                return (
                  <button
                    key={p.token}
                    type="button"
                    onClick={() => setSelectedGuestToken(p.token)}
                    className={`w-full text-left py-2.5 px-2.5 rounded-lg transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                      isSelected ? 'bg-emerald-500/12 dark:bg-emerald-500/15 text-slate-950 dark:text-slate-50' : 'hover:bg-slate-100 dark:hover:bg-slate-800/50 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="font-mono text-xs sm:text-sm font-medium truncate">{p.token}</p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {answered}/{TOTAL_QUESTIONS} вопр.
                      </p>
                    </div>
                    <span
                      className={`font-mono text-xs font-semibold tabular-nums shrink-0 ${
                        m.key === 'basic'
                          ? 'text-red-600 dark:text-red-400'
                          : m.key === 'developing'
                            ? 'text-amber-700 dark:text-amber-400'
                            : 'text-emerald-700 dark:text-emerald-400'
                      }`}
                    >
                      {getSecurityIndexPercent(score)}%
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right detail report */}
          <div className="lg:col-span-8 xl:col-span-9 space-y-5">
            {selectedGuest && (() => {
              const total = calculateTotalScore(selectedGuest.answers);
              const pct = getSecurityIndexPercent(total);
              const maturity = getMaturityLevel(total);
              const answered = Object.keys(selectedGuest.answers).length;

              return (
                <>
                  <div className="no-print rounded-2xl bg-white dark:bg-[#151f33] border border-slate-200 dark:border-slate-700/70 shadow-sm dark:shadow-none p-5 sm:p-6">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5 pb-4 border-b border-slate-200 dark:border-slate-700/60">
                      <div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mb-0.5">
                          Персональный отчет участника · отвечено {answered}/{TOTAL_QUESTIONS}
                        </p>
                        <h3 className="text-xl sm:text-2xl font-bold font-mono text-slate-950 dark:text-slate-50">
                          {selectedGuest.token}
                        </h3>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            copyText(
                              `guest-${selectedGuest.token}`,
                              buildGuestTextSummary(selectedGuest),
                              `Сводка по ${selectedGuest.token} скопирована`,
                            )
                          }
                          className="min-h-[40px] px-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-xs font-medium dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                        >
                          {copiedId === `guest-${selectedGuest.token}` ? (
                            <Check className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                          <span>Сводка</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => printGuestPdf(selectedGuest.token)}
                          className="min-h-[40px] px-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-xs font-medium dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                        >
                          <FileDown className="w-3.5 h-3.5" />
                          <span>PDF</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => downloadGuestReportCsv(selectedGuest)}
                          className="min-h-[40px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white dark:bg-emerald-500 dark:hover:bg-emerald-400 dark:text-slate-950 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Скачать CSV</span>
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                      <div className="md:col-span-5 space-y-3">
                        <div>
                          <p className="text-xs text-slate-500 dark:text-slate-400">Индекс защищенности</p>
                          <p className="font-mono text-5xl font-extrabold tabular-nums text-slate-950 dark:text-slate-50 leading-tight">
                            {pct}%
                          </p>
                          <p
                            className={`text-base font-bold mt-1 ${
                              maturity.key === 'basic'
                                ? 'text-red-600 dark:text-red-400'
                                : maturity.key === 'developing'
                                  ? 'text-amber-700 dark:text-amber-400'
                                  : 'text-emerald-700 dark:text-emerald-400'
                            }`}
                          >
                            {maturity.label} · {total}/{MAX_TOTAL_SCORE} б.
                          </p>
                        </div>
                        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                          {maturity.description}
                        </p>
                      </div>

                      <div className="md:col-span-7">
                        <RadarChart answers={selectedGuest.answers} size={320} />
                      </div>
                    </div>
                  </div>

                  {/* Detailed answers & recommendations table */}
                  <div className="no-print rounded-2xl bg-white dark:bg-[#151f33] border border-slate-200 dark:border-slate-700/70 shadow-sm dark:shadow-none p-5 sm:p-6">
                    <h4 className="text-base font-bold text-slate-900 dark:text-slate-100 mb-3">
                      Детализация ответов и рекомендации
                    </h4>
                    <div className="overflow-x-auto -mx-5 sm:-mx-6 px-5 sm:px-6">
                      <table className="w-full min-w-[680px] text-left border-collapse">
                        <thead>
                          <tr className="border-b border-slate-200 dark:border-slate-700/70 text-xs font-medium text-slate-500 dark:text-slate-400">
                            <th className="py-2.5 pr-4">Сервис</th>
                            <th className="py-2.5 pr-4">Выбранный ответ</th>
                            <th className="py-2.5 pr-4 text-right">Балл</th>
                            <th className="py-2.5">Рекомендация для клиента</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 dark:divide-slate-800/80 text-xs sm:text-sm">
                          {QUESTIONS.map((q) => {
                            const val = selectedGuest.answers[q.id];
                            const opt = getSelectedOptionForQuestion(selectedGuest, q);
                            const matrixText = formatMatrixSummary(
                              q,
                              selectedGuest.answer_details?.[q.id],
                            );
                            return (
                              <tr key={q.id} className="align-top">
                                <td className="py-3 pr-4 font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                                  {q.number}. {q.service}
                                </td>
                                <td className="py-3 pr-4 text-slate-600 dark:text-slate-300 max-w-xs space-y-1">
                                  <div>{opt ? `${opt.letter}: ${opt.label}` : 'Нет ответа'}</div>
                                  {matrixText && (
                                    <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                                      {matrixText}
                                    </div>
                                  )}
                                </td>
                                <td
                                  className={`py-3 pr-4 text-right font-mono font-semibold tabular-nums whitespace-nowrap ${
                                    val === 0
                                      ? 'text-red-600 dark:text-red-400'
                                      : val === 1
                                        ? 'text-amber-700 dark:text-amber-400'
                                        : val === 2
                                          ? 'text-emerald-700 dark:text-emerald-400'
                                          : 'text-slate-400 dark:text-slate-500'
                                  }`}
                                >
                                  {typeof val === 'number' ? `${val}/2` : '—'}
                                </td>
                                <td className="py-3 text-slate-600 dark:text-slate-300 max-w-xs">
                                  {typeof val === 'number' && val < 2 ? (
                                    <span>{q.recommendation}</span>
                                  ) : opt?.upsellNote ? (
                                    <span className="text-emerald-800 dark:text-emerald-300/90">
                                      Апсейл: {opt.upsellNote}
                                    </span>
                                  ) : val === 2 ? (
                                    <span className="text-emerald-700 dark:text-emerald-400">Максимальная зрелость</span>
                                  ) : (
                                    <span className="text-slate-400 dark:text-slate-500">—</span>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <GuestPdfReport
                    token={selectedGuest.token}
                    answers={selectedGuest.answers}
                    answerOptions={selectedGuest.answer_options}
                    answerDetails={selectedGuest.answer_details}
                    sziBlockers={selectedGuest.szi_blockers}
                  />
                </>
              );
            })()}
          </div>
        </div>
      )}

      {/* 2. REPORT BY BLOCKS & SERVICES (TOKEN LISTS BY MATURITY) */}
      {subTab === 'blocks' && (
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-white dark:bg-[#151f33] border border-slate-200 dark:border-slate-700/70 shadow-sm dark:shadow-none overflow-x-auto max-w-full">
              {(
                [
                  ['all', 'Все 4 блока'],
                  [1, 'Этап 1'],
                  [2, 'Этап 2'],
                  [3, 'Этап 3'],
                  [4, 'Этап 4'],
                ] as ['all' | 1 | 2 | 3 | 4, string][]
              ).map(([val, label]) => (
                <button
                  key={String(val)}
                  type="button"
                  onClick={() => setBlockFilter(val)}
                  className={`min-h-[36px] px-3 rounded-lg text-xs font-medium whitespace-nowrap cursor-pointer ${
                    blockFilter === val ? 'bg-slate-900 text-white dark:bg-slate-700 dark:text-white' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => downloadBlocksReportCsv(participants, blockFilter)}
              className="min-h-[42px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white dark:bg-emerald-500 dark:hover:bg-emerald-400 dark:text-slate-950 text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Выгрузить списки в CSV</span>
            </button>
          </div>

          {targetStages.map((stage) => {
            const stageQuestions = getQuestionsForStage(stage.id);
            const stageTotals = stageQuestions.reduce(
              (acc, q) => {
                const b = getServiceTokenBuckets(participants, q.id);
                return {
                  answeredSum: acc.answeredSum + b.answered,
                  scoreSum: acc.scoreSum + b.score1.length + b.score2.length * 2,
                };
              },
              { answeredSum: 0, scoreSum: 0 },
            );
            const stageAvgPct =
              stageTotals.answeredSum > 0
                ? Math.round((stageTotals.scoreSum / (stageTotals.answeredSum * 2)) * 100)
                : 0;

            return (
              <div
                key={stage.id}
                className="rounded-2xl bg-white dark:bg-[#151f33] border border-slate-200 dark:border-slate-700/70 shadow-sm dark:shadow-none p-5 sm:p-6 space-y-5"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 border-b border-slate-200 dark:border-slate-700/60">
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Этап {stage.id} · {stage.kicker}
                    </p>
                    <h3 className="text-lg sm:text-xl font-bold text-slate-950 dark:text-slate-50">{stage.title}</h3>
                  </div>
                  <div className="text-xs sm:text-sm font-mono tabular-nums text-slate-600 dark:text-slate-300">
                    Средний уровень блока:{' '}
                    <span className="font-bold text-emerald-700 dark:text-emerald-400">{stageAvgPct}%</span>
                  </div>
                </div>

                <div className="divide-y divide-slate-200 dark:divide-slate-800/90">
                  {stageQuestions.map((q) => {
                    const b = getServiceTokenBuckets(participants, q.id);
                    const tiers = [
                      {
                        key: `${q.id}-0`,
                        label: '0 б. — Критический пробел',
                        color: 'text-red-600 dark:text-red-400',
                        bar: 'bg-red-500',
                        pct: b.pct0,
                        tokens: b.score0,
                      },
                      {
                        key: `${q.id}-1`,
                        label: '1 б. — Точка роста',
                        color: 'text-amber-700 dark:text-amber-400',
                        bar: 'bg-amber-500',
                        pct: b.pct1,
                        tokens: b.score1,
                      },
                      {
                        key: `${q.id}-2`,
                        label: '2 б. — Зрелый процесс',
                        color: 'text-emerald-700 dark:text-emerald-400',
                        bar: 'bg-emerald-500',
                        pct: b.pct2,
                        tokens: b.score2,
                      },
                    ];

                    return (
                      <div key={q.id} className="py-5 first:pt-1 last:pb-0 space-y-3.5">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <h4 className="text-base font-bold text-slate-900 dark:text-slate-100">
                            {q.number}. {q.service}
                          </h4>
                          <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                            Ответов: {b.answered} · Ср. балл: {b.avgScore}/2
                          </span>
                        </div>

                        {/* Stacked progress bar */}
                        <div className="h-3 w-full rounded-full bg-slate-200 dark:bg-[#0f172a] overflow-hidden flex">
                          {b.pct0 > 0 && (
                            <div className="h-full bg-red-500" style={{ width: `${b.pct0}%` }} />
                          )}
                          {b.pct1 > 0 && (
                            <div className="h-full bg-amber-500" style={{ width: `${b.pct1}%` }} />
                          )}
                          {b.pct2 > 0 && (
                            <div className="h-full bg-emerald-500" style={{ width: `${b.pct2}%` }} />
                          )}
                        </div>

                        {/* 3 token maturity buckets */}
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 pt-1">
                          {tiers.map((tier) => (
                            <div
                              key={tier.key}
                              className="rounded-xl bg-slate-50 dark:bg-[#0f172a]/70 border border-slate-200/80 dark:border-transparent p-3.5 flex flex-col gap-2"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className={`text-xs font-semibold ${tier.color}`}>
                                  {tier.label}
                                </span>
                                <span className="font-mono text-xs tabular-nums text-slate-600 dark:text-slate-300 whitespace-nowrap">
                                  {tier.tokens.length} ({tier.pct}%)
                                </span>
                              </div>

                              {tier.tokens.length === 0 ? (
                                <p className="text-xs text-slate-400 dark:text-slate-500">Нет токенов</p>
                              ) : (
                                <>
                                  <p className="font-mono text-[11px] sm:text-xs text-slate-600 dark:text-slate-300 leading-relaxed break-words max-h-24 overflow-y-auto">
                                    {tier.tokens.join(', ')}
                                  </p>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      copyText(
                                        tier.key,
                                        tier.tokens.join('\n'),
                                        `Скопировано токенов: ${tier.tokens.length}`,
                                      )
                                    }
                                    className="self-start mt-auto text-[11px] text-slate-500 dark:text-slate-400 hover:text-slate-950 dark:hover:text-slate-100 inline-flex items-center gap-1 cursor-pointer min-h-[28px]"
                                  >
                                    {copiedId === tier.key ? (
                                      <Check className="w-3 h-3 text-emerald-700 dark:text-emerald-400" />
                                    ) : (
                                      <Copy className="w-3 h-3" />
                                    )}
                                    <span>Копировать список</span>
                                  </button>
                                </>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 3. MERGED MULTI-TOKEN REPORT (COMPANY GROUPING) */}
      {subTab === 'merged' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left picker */}
          <div className="lg:col-span-4 rounded-2xl bg-white dark:bg-[#151f33] border border-slate-200 dark:border-slate-700/70 shadow-sm dark:shadow-none p-4 sm:p-5 space-y-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 mb-1">
                Объединение токенов компании
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Отметьте бейджи гостей из одной организации или вставьте список токенов вручную.
              </p>
            </div>

            <div>
              <label htmlFor="company-label" className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Название компании / группы (для отчета)
              </label>
              <input
                id="company-label"
                type="text"
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                placeholder="Например: Компания А"
                className="w-full h-10 rounded-lg bg-slate-50 dark:bg-[#0f172a] border border-slate-300 dark:border-slate-700 px-3 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="paste-tokens" className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                Быстрый ввод (через запятую или пробел)
              </label>
              <div className="flex gap-2">
                <input
                  id="paste-tokens"
                  type="text"
                  value={pasteTokensInput}
                  onChange={(e) => setPasteTokensInput(e.target.value)}
                  placeholder="badge_001, badge_002"
                  className="flex-1 h-10 rounded-lg bg-slate-50 dark:bg-[#0f172a] border border-slate-300 dark:border-slate-700 px-3 font-mono text-xs text-slate-900 dark:text-slate-100 placeholder:font-sans placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleApplyPastedTokens}
                  className="min-h-[40px] px-3 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-xs font-medium dark:text-slate-200 whitespace-nowrap cursor-pointer"
                >
                  Выбрать
                </button>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-200 dark:border-slate-700/60">
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-2">
                <span>Выбрано: {selectedTokens.length}</span>
                {selectedTokens.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setSelectedTokens([])}
                    className="text-slate-500 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-300 underline underline-offset-2 cursor-pointer"
                  >
                    Сбросить
                  </button>
                )}
              </div>

              <div className="relative mb-2">
                <Search className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={mergedSearch}
                  onChange={(e) => setMergedSearch(e.target.value)}
                  placeholder="Фильтр токенов..."
                  className="w-full h-9 rounded-lg bg-slate-50 dark:bg-[#0f172a] border border-slate-300 dark:border-slate-700 pl-8 pr-3 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div className="max-h-72 overflow-y-auto divide-y divide-slate-200 dark:divide-slate-800/80 pr-1">
                {filteredMergedList.map((p) => {
                  const checked = selectedTokens.includes(p.token);
                  const pct = getSecurityIndexPercent(calculateTotalScore(p.answers));
                  return (
                    <label
                      key={p.token}
                      className="flex items-center justify-between gap-2 py-2 px-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800/50 cursor-pointer"
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => handleToggleMergedToken(p.token)}
                          className="w-4 h-4 rounded accent-emerald-500 shrink-0"
                        />
                        <span className="font-mono text-xs text-slate-800 dark:text-slate-200 truncate">{p.token}</span>
                      </span>
                      <span className="font-mono text-[11px] tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
                        {pct}%
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right merged output */}
          <div className="lg:col-span-8 space-y-5">
            {mergedParticipants.length === 0 ? (
              <div className="rounded-2xl bg-white dark:bg-[#151f33] border border-slate-200 dark:border-slate-700/70 shadow-sm dark:shadow-none p-10 text-center">
                <Building2 className="w-10 h-10 text-slate-400 dark:text-slate-500 mx-auto mb-3" />
                <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200 mb-1">
                  Выберите минимум 1–2 токена слева
                </h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                  Система усреднит оценки коллег по всем 10 направлениям, покажет разброс мнений
                  внутри компании и сформирует единый отчет для переговоров.
                </p>
              </div>
            ) : (
              <>
                <div className="rounded-2xl bg-white dark:bg-[#151f33] border border-slate-200 dark:border-slate-700/70 shadow-sm dark:shadow-none p-5 sm:p-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-700/60">
                    <div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Объединенный отчет · {mergedSummary.participants.length} уч.
                      </p>
                      <h3 className="text-xl font-bold text-slate-950 dark:text-slate-50">{mergedSummary.groupName}</h3>
                      <p className="font-mono text-xs text-slate-500 dark:text-slate-400 mt-1 break-words">
                        {mergedSummary.participants.map((p) => p.token).join(', ')}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          copyText(
                            'merged-summary',
                            buildMergedTextSummary(mergedSummary),
                            'Сводка по компании скопирована',
                          )
                        }
                        className="min-h-[40px] px-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-xs font-medium dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                      >
                        {copiedId === 'merged-summary' ? (
                          <Check className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        <span>Сводка</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => downloadCompanyCardImage(mergedSummary)}
                        className="min-h-[40px] px-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-xs font-medium dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                      >
                        <ImageDown className="w-3.5 h-3.5" />
                        <span>PNG</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => downloadMergedReportCsv(mergedSummary)}
                        className="min-h-[40px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white dark:bg-emerald-500 dark:hover:bg-emerald-400 dark:text-slate-950 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>CSV</span>
                      </button>
                    </div>
                  </div>

                  {/* Summary metrics */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 pt-5">
                    <div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">Средний индекс компании</p>
                      <p className="font-mono text-4xl font-extrabold tabular-nums text-slate-950 dark:text-slate-50 mt-0.5">
                        {mergedSummary.avgPercent}%
                      </p>
                      <p
                        className={`text-xs font-semibold mt-1 ${
                          mergedSummary.maturity.key === 'basic'
                            ? 'text-red-600 dark:text-red-400'
                            : mergedSummary.maturity.key === 'developing'
                              ? 'text-amber-700 dark:text-amber-400'
                              : 'text-emerald-700 dark:text-emerald-400'
                        }`}
                      >
                        {mergedSummary.maturity.label} · {mergedSummary.avgTotalScore}/
                        {MAX_TOTAL_SCORE} б.
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">Разброс среди коллег</p>
                      <p className="font-mono text-3xl font-bold tabular-nums text-slate-900 dark:text-slate-100 mt-1">
                        {mergedSummary.minPercent}%–{mergedSummary.maxPercent}%
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        Мин. и макс. оценка в группе
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">Расхождение мнений</p>
                      <p
                        className={`font-mono text-3xl font-bold tabular-nums mt-1 ${
                          mergedSummary.disagreements.length > 0
                            ? 'text-amber-700 dark:text-amber-400'
                            : 'text-emerald-700 dark:text-emerald-400'
                        }`}
                      >
                        {mergedSummary.disagreements.length}/10
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        {mergedSummary.disagreements.length > 0
                          ? 'Повод для совместного аудита'
                          : 'Единое видение в команде'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Comparison matrix table */}
                <div className="rounded-2xl bg-white dark:bg-[#151f33] border border-slate-200 dark:border-slate-700/70 shadow-sm dark:shadow-none p-5 sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <h4 className="text-base font-bold text-slate-900 dark:text-slate-100">
                      Сравнение ответов внутри группы
                    </h4>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      Δ — разница между макс. и мин. баллом коллег
                    </span>
                  </div>

                  <div className="overflow-x-auto -mx-5 sm:-mx-6 px-5 sm:px-6">
                    <table className="w-full min-w-[600px] text-left border-collapse text-xs sm:text-sm">
                      <thead>
                        <tr className="border-b border-slate-200 dark:border-slate-700/70 text-xs font-medium text-slate-500 dark:text-slate-400">
                          <th className="py-2.5 pr-4">Сервис</th>
                          <th className="py-2.5 px-2 text-right whitespace-nowrap">Среднее</th>
                          <th className="py-2.5 px-2 text-right whitespace-nowrap">Δ</th>
                          {mergedSummary.participants.map((p) => (
                            <th
                              key={p.token}
                              className="py-2.5 px-2 text-center font-mono whitespace-nowrap"
                            >
                              {p.token}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 dark:divide-slate-800/80">
                        {mergedSummary.serviceStats.map((s) => (
                          <tr key={s.question.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30">
                            <td className="py-2.5 pr-4 text-slate-800 dark:text-slate-200 whitespace-nowrap">
                              {s.question.number}. {s.question.service}
                            </td>
                            <td
                              className={`py-2.5 px-2 text-right font-mono font-semibold tabular-nums whitespace-nowrap ${
                                s.avgScore === null
                                  ? 'text-slate-400 dark:text-slate-500'
                                  : s.avgScore < 0.7
                                    ? 'text-red-600 dark:text-red-400'
                                    : s.avgScore < 1.5
                                      ? 'text-amber-700 dark:text-amber-400'
                                      : 'text-emerald-700 dark:text-emerald-400'
                              }`}
                            >
                              {s.avgScore !== null ? s.avgScore.toFixed(1) : '—'}
                            </td>
                            <td
                              className={`py-2.5 px-2 text-right font-mono tabular-nums whitespace-nowrap ${
                                s.spread >= 2
                                  ? 'text-red-600 dark:text-red-400 font-semibold'
                                  : s.spread === 1
                                    ? 'text-amber-700 dark:text-amber-400'
                                    : 'text-slate-400 dark:text-slate-600'
                              }`}
                            >
                              {s.spread > 0 ? `Δ${s.spread}` : '—'}
                            </td>
                            {s.values.map((v) => (
                              <td
                                key={v.token}
                                className={`py-2.5 px-2 text-center font-mono tabular-nums ${
                                  v.score === 0
                                    ? 'text-red-600 dark:text-red-400 font-semibold'
                                    : v.score === 1
                                      ? 'text-amber-700 dark:text-amber-400'
                                      : v.score === 2
                                        ? 'text-emerald-700 dark:text-emerald-400'
                                        : 'text-slate-400 dark:text-slate-600'
                                }`}
                              >
                                {typeof v.score === 'number' ? v.score : '—'}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Disagreement callout if present */}
                {mergedSummary.disagreements.length > 0 && (
                  <div className="rounded-2xl bg-white dark:bg-[#151f33] border border-amber-500/50 dark:border-amber-500/35 shadow-sm dark:shadow-none p-5 sm:p-6">
                    <div className="flex items-center gap-2 mb-2">
                      <AlertTriangle className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0" />
                      <h4 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
                        Точки расхождения внутри компании — готовые вопросы для встречи
                      </h4>
                    </div>
                    <div className="divide-y divide-slate-200 dark:divide-slate-800/80 text-xs sm:text-sm">
                      {mergedSummary.disagreements.map((d) => (
                        <div key={d.question.id} className="py-2.5 first:pt-1 last:pb-0">
                          <span className="font-semibold text-slate-900 dark:text-slate-100">
                            {d.question.service}
                          </span>
                          <span className="text-amber-700 dark:text-amber-400 font-mono ml-2">Δ{d.spread}</span>
                          <p className="text-slate-500 dark:text-slate-400 mt-0.5">{d.question.recommendation}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}

      {/* 4. COMMERCIAL ANALYTICS: SERVICE DEMAND & CROSS-SELL BUNDLES */}
      {subTab === 'demand' && (
        <div className="space-y-5">
          {/* Funnel segments */}
          <div className="rounded-2xl bg-white dark:bg-[#151f33] border border-slate-200 dark:border-slate-700/70 shadow-sm dark:shadow-none p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                  Сегментация зала по уровню зрелости (воронка продаж)
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Списки токенов по сегментам для персонализированных рассылок и предложений
                </p>
              </div>
              <button
                type="button"
                onClick={() => downloadServiceDemandCsv(participants)}
                className="min-h-[40px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white dark:bg-emerald-500 dark:hover:bg-emerald-400 dark:text-slate-950 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Экспорт спроса (CSV)</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                {
                  key: 'seg-basic',
                  title: 'Базовый уровень (0–7 б.)',
                  pitch: 'Фокус: экспресс-аудит, пентест, мониторинг утечек и пилот SOC',
                  color: 'text-red-600 dark:text-red-400',
                  tokens: demandAnalytics.segments.basic,
                },
                {
                  key: 'seg-dev',
                  title: 'Развивающийся (8–14 б.)',
                  pitch: 'Фокус: тюнинг СЗИ, сегментация ЦОД, процессы VM и харденинг',
                  color: 'text-amber-700 dark:text-amber-400',
                  tokens: demandAnalytics.segments.developing,
                },
                {
                  key: 'seg-mature',
                  title: 'Зрелая защита (15–20 б.)',
                  pitch: 'Фокус: Red Teaming, регулярные фишинговые учения, EASM/TI',
                  color: 'text-emerald-700 dark:text-emerald-400',
                  tokens: demandAnalytics.segments.mature,
                },
              ].map((seg) => {
                const share =
                  demandAnalytics.answeredTotal > 0
                    ? Math.round((seg.tokens.length / demandAnalytics.answeredTotal) * 100)
                    : 0;
                return (
                  <div
                    key={seg.key}
                    className="rounded-xl bg-slate-50 dark:bg-[#0f172a]/70 border border-slate-200/80 dark:border-transparent p-4 flex flex-col justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-baseline justify-between gap-2">
                        <span className={`text-sm font-bold ${seg.color}`}>{seg.title}</span>
                        <span className="font-mono text-lg font-bold tabular-nums text-slate-900 dark:text-slate-100">
                          {share}%
                        </span>
                      </div>
                      <p className="font-mono text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                        {seg.tokens.length} из {demandAnalytics.answeredTotal} участников
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">{seg.pitch}</p>
                    </div>
                    <button
                      type="button"
                      disabled={seg.tokens.length === 0}
                      onClick={() =>
                        copyText(
                          seg.key,
                          seg.tokens.join('\n'),
                          `Скопировано токенов сегмента: ${seg.tokens.length}`,
                        )
                      }
                      className="self-start min-h-[34px] px-3 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed text-xs dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      {copiedId === seg.key ? (
                        <Check className="w-3 h-3 text-emerald-700 dark:text-emerald-400" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                      <span>Копировать токены</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Priority services demand ranking */}
          <div className="rounded-2xl bg-white dark:bg-[#151f33] border border-slate-200 dark:border-slate-700/70 shadow-sm dark:shadow-none p-5 sm:p-6">
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-1">
              Рейтинг спроса на сервисы (где больше всего боли в зале)
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
              Отсортировано по доле участников с оценкой 0 или 1 балл — готовая приоритизация для
              пресейла и маркетинга
            </p>

            <div className="overflow-x-auto -mx-5 sm:-mx-6 px-5 sm:px-6">
              <table className="w-full min-w-[740px] text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-700/70 text-xs font-medium text-slate-500 dark:text-slate-400">
                    <th className="py-2.5 pr-4">Сервис</th>
                    <th className="py-2.5 pr-4 text-right whitespace-nowrap">0 б. (горячие)</th>
                    <th className="py-2.5 pr-4 text-right whitespace-nowrap">1 б. (рост)</th>
                    <th className="py-2.5 pr-4 min-w-[160px]">Охват (0+1 б.)</th>
                    <th className="py-2.5 pr-4">Рекомендуемый оффер</th>
                    <th className="py-2.5 text-right">Токены</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800/80">
                  {demandAnalytics.services.map((item) => (
                    <tr key={item.question.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30">
                      <td className="py-3 pr-4 font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                        {item.question.number}. {item.question.service}
                      </td>
                      <td className="py-3 pr-4 text-right font-mono tabular-nums text-red-600 dark:text-red-400 whitespace-nowrap">
                        {item.buckets.score0.length} ({item.hotPct}%)
                      </td>
                      <td className="py-3 pr-4 text-right font-mono tabular-nums text-amber-700 dark:text-amber-400 whitespace-nowrap">
                        {item.buckets.score1.length} ({item.buckets.pct1}%)
                      </td>
                      <td className="py-3 pr-4">
                        <div className="flex items-center gap-2.5">
                          <div className="flex-1 h-2 rounded-full bg-slate-200 dark:bg-[#0f172a] overflow-hidden flex">
                            <div
                              className="h-full bg-red-500"
                              style={{ width: `${item.hotPct}%` }}
                            />
                            <div
                              className="h-full bg-amber-500"
                              style={{ width: `${item.buckets.pct1}%` }}
                            />
                          </div>
                          <span className="font-mono text-xs font-bold tabular-nums text-slate-900 dark:text-slate-100 w-10 text-right">
                            {item.targetPct}%
                          </span>
                        </div>
                      </td>
                      <td className="py-3 pr-4 text-xs text-slate-600 dark:text-slate-300 max-w-xs">
                        {item.question.recommendation}
                      </td>
                      <td className="py-3 text-right whitespace-nowrap">
                        <button
                          type="button"
                          disabled={item.targetTokens.length === 0}
                          onClick={() =>
                            copyText(
                              `demand-${item.question.id}`,
                              item.targetTokens.join('\n'),
                              `Скопировано лидов по «${item.question.service}»: ${item.targetTokens.length}`,
                            )
                          }
                          className="min-h-[34px] px-3 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 disabled:opacity-40 text-xs dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          {copiedId === `demand-${item.question.id}` ? (
                            <Check className="w-3 h-3 text-emerald-700 dark:text-emerald-400" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )}
                          <span>0+1 ({item.targetTokens.length})</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Cross-sell bundles + Stage averages */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
            <div className="xl:col-span-7 rounded-2xl bg-white dark:bg-[#151f33] border border-slate-200 dark:border-slate-700/70 shadow-sm dark:shadow-none p-5 sm:p-6">
              <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 mb-1">
                Связки для кросс-продаж (пакетные предложения)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
                Участники, у которых одновременно проседают два связанных направления (0 или 1 балл)
              </p>

              <div className="divide-y divide-slate-200 dark:divide-slate-800/80">
                {demandAnalytics.bundles.map((bundle) => (
                  <div
                    key={bundle.id}
                    className="py-3.5 first:pt-1 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{bundle.title}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{bundle.description}</p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="font-mono text-sm font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
                        {bundle.tokens.length}{' '}
                        <span className="text-xs font-normal text-slate-500 dark:text-slate-400">
                          ({bundle.sharePct}%)
                        </span>
                      </span>
                      <button
                        type="button"
                        disabled={bundle.tokens.length === 0}
                        onClick={() =>
                          copyText(
                            `bundle-${bundle.id}`,
                            bundle.tokens.join('\n'),
                            `Скопировано токенов пакета: ${bundle.tokens.length}`,
                          )
                        }
                        className="min-h-[34px] px-3 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 disabled:opacity-40 text-xs dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        {copiedId === `bundle-${bundle.id}` ? (
                          <Check className="w-3 h-3 text-emerald-700 dark:text-emerald-400" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                        <span>Токены</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="xl:col-span-5 rounded-2xl bg-white dark:bg-[#151f33] border border-slate-200 dark:border-slate-700/70 shadow-sm dark:shadow-none p-5 sm:p-6">
              <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 mb-1">
                Средний уровень зрелости по этапам
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
                Какие раунды оказались самыми сложными для аудитории конференции
              </p>

              <div className="space-y-4">
                {demandAnalytics.stageAverages.map((row) => {
                  const barColor =
                    row.avgPct < 40
                      ? 'bg-red-500'
                      : row.avgPct < 70
                        ? 'bg-amber-500'
                        : 'bg-emerald-500';
                  return (
                    <div key={row.stage.id}>
                      <div className="flex items-baseline justify-between gap-2 text-sm mb-1.5">
                        <span className="text-slate-800 dark:text-slate-200 truncate">
                          Этап {row.stage.id}. {row.stage.title}
                        </span>
                        <span className="font-mono text-xs font-semibold tabular-nums text-slate-900 dark:text-slate-100 shrink-0">
                          {row.avgPct}% ({row.avgPerQ}/2)
                        </span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-[#0f172a] overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                          style={{ width: `${row.avgPct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
          {/* Detailed SZI / Hardening matrix breakdown */}
          {demandAnalytics.matrixBreakdowns.map(({ question, items }) => {
            const labels = question.detailMatrix!.labels;
            return (
              <div
                key={`matrix-${question.id}`}
                className="rounded-2xl bg-white dark:bg-[#151f33] border border-slate-200 dark:border-slate-700/70 shadow-sm dark:shadow-none p-5 sm:p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                  <div>
                    <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
                      Детализация: {question.service}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {question.detailMatrix!.subtitle}
                    </p>
                  </div>
                  {question.id === 'Q7' && (
                    <button
                      type="button"
                      onClick={() => downloadMatrixBreakdownCsv(participants)}
                      className="min-h-[38px] px-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-xs font-medium dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>CSV по типам СЗИ и харденингу</span>
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {items.map(({ item, buckets }) => {
                    const needTokens = [...buckets.absent, ...buckets.box];
                    const needKey = `need-${question.id}-${item.id}`;
                    return (
                      <div
                        key={item.id}
                        className="rounded-xl bg-slate-50 dark:bg-[#0f172a]/70 border border-slate-200/80 dark:border-transparent p-4 flex flex-col gap-2.5"
                      >
                        <div className="flex items-baseline justify-between gap-2">
                          <div>
                            <p className="text-sm font-bold text-slate-900 dark:text-slate-100">{item.label}</p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400">{item.shortHint}</p>
                          </div>
                          <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                            n={buckets.answered}
                          </span>
                        </div>

                        <div className="h-2.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden flex">
                          {buckets.pctAbsent > 0 && (
                            <div
                              className="h-full bg-red-500"
                              style={{ width: `${buckets.pctAbsent}%` }}
                            />
                          )}
                          {buckets.pctBox > 0 && (
                            <div
                              className="h-full bg-amber-500"
                              style={{ width: `${buckets.pctBox}%` }}
                            />
                          )}
                          {buckets.pctTuned > 0 && (
                            <div
                              className="h-full bg-emerald-500"
                              style={{ width: `${buckets.pctTuned}%` }}
                            />
                          )}
                        </div>

                        <div className="grid grid-cols-3 gap-1 text-[11px] font-mono tabular-nums">
                          <span className="text-red-600 dark:text-red-400">
                            {labels.absent}: {buckets.absent.length}
                          </span>
                          <span className="text-amber-700 dark:text-amber-400 text-center">
                            {labels.box}: {buckets.box.length}
                          </span>
                          <span className="text-emerald-700 dark:text-emerald-400 text-right">
                            {labels.tuned}: {buckets.tuned.length}
                          </span>
                        </div>

                        <div className="pt-1 mt-auto flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            disabled={buckets.absent.length === 0}
                            onClick={() =>
                              copyText(
                                `${needKey}-0`,
                                buckets.absent.join('\n'),
                                `Скопировано (${item.label} — ${labels.absent}): ${buckets.absent.length}`,
                              )
                            }
                            className="min-h-[30px] px-2.5 rounded-lg bg-red-500/10 hover:bg-red-500/18 dark:bg-red-500/12 dark:hover:bg-red-500/20 disabled:opacity-35 text-[11px] text-red-700 dark:text-red-300 cursor-pointer"
                          >
                            {labels.absent} ({buckets.absent.length})
                          </button>
                          <button
                            type="button"
                            disabled={needTokens.length === 0}
                            onClick={() =>
                              copyText(
                                needKey,
                                needTokens.join('\n'),
                                `Скопировано целевых по ${item.label}: ${needTokens.length}`,
                              )
                            }
                            className="min-h-[30px] px-2.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 disabled:opacity-35 text-[11px] dark:text-slate-200 inline-flex items-center gap-1 cursor-pointer"
                          >
                            {copiedId === needKey ? (
                              <Check className="w-3 h-3 text-emerald-700 dark:text-emerald-400" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                            <span>Нужен ({needTokens.length})</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}

          {/* Upsell opportunities for 2-pt intermediate/advanced answers */}
          <div className="rounded-2xl bg-white dark:bg-[#151f33] border border-slate-200 dark:border-slate-700/70 shadow-sm dark:shadow-none p-5 sm:p-6">
            <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 mb-1">
              Апсейл среди зрелых клиентов (варианты «В/Г» — 2 балла)
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
              Участники, которые уже закрыли базовую задачу (например, делают регулярный пентест
              без Red Teaming или зрелый VM), и готовы к следующему уровню сервисов
            </p>
            <div className="divide-y divide-slate-200 dark:divide-slate-800/80">
              {demandAnalytics.upsellOpportunities.map(({ question, option, tokens }) => {
                const key = `upsell-${question.id}-${option.key}`;
                return (
                  <div
                    key={key}
                    className="py-3 first:pt-1 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {question.service}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{option.upsellNote}</p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="font-mono text-sm font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
                        {tokens.length}
                      </span>
                      <button
                        type="button"
                        disabled={tokens.length === 0}
                        onClick={() =>
                          copyText(
                            key,
                            tokens.join('\n'),
                            `Скопировано токенов апсейла (${question.service}): ${tokens.length}`,
                          )
                        }
                        className="min-h-[34px] px-3 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 disabled:opacity-40 text-xs dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        {copiedId === key ? (
                          <Check className="w-3 h-3 text-emerald-700 dark:text-emerald-400" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                        <span>Токены</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
