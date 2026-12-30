import { useMemo, useRef, useState, type FormEvent } from 'react';
import {
  BarChart3,
  Check,
  Copy,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  Lock,
  LogOut,
  Maximize2,
  Minimize2,
  Radio,
  RotateCcw,
  Search,
  Smartphone,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import {
  MAX_TOTAL_SCORE,
  QUESTIONS,
  STAGE_LABELS,
  SZI_BLOCKER_OPTIONS,
  TOTAL_QUESTIONS,
  getMaturityLevel,
  getSecurityIndexPercent,
} from '../data/questions';
import {
  ADMIN_PASSWORD,
  clearAllParticipants,
  clearSeededParticipants,
  downloadCsvFile,
  isAdminAuthenticated,
  resetParticipantDevice,
  resetTestingSession,
  seedRehearsalHall,
  setAdminAuthenticated,
  setUnlockedStage,
  simulateOtherDeviceLock,
} from '../store/gameStore';
import type { ParticipantRecord, UnlockedStage } from '../types';
import { BrandMark } from './BrandMark';
import { AdminReports } from './admin/AdminReports';
import { ThemeToggle } from './ThemeToggle';

interface AdminPanelProps {
  unlockedStage: UnlockedStage;
  participants: ParticipantRecord[];
  onExitAdmin: () => void;
}

type AdminTab = 'stage' | 'stats' | 'devices' | 'reports' | 'export';
type StatsFilter = 'active' | '1' | '2' | '3' | '4' | 'all';

const STAGE_ORDER: UnlockedStage[] = [0, 1, 2, 3, 4, 5];

export function AdminPanel({ unlockedStage, participants, onExitAdmin }: AdminPanelProps) {
  const [authed, setAuthed] = useState<boolean>(() => isAdminAuthenticated());
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [tab, setTab] = useState<AdminTab>('stage');
  const [statsFilter, setStatsFilter] = useState<StatsFilter>('active');
  const [searchQuery, setSearchQuery] = useState('');
  const [newTokenInput, setNewTokenInput] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);
  const [confirmClearAll, setConfirmClearAll] = useState(false);
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [resetToStageZero, setResetToStageZero] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [reportGuestToken, setReportGuestToken] = useState<string | null>(null);

  const statsContainerRef = useRef<HTMLDivElement>(null);

  const handleOpenGuestReport = (token: string) => {
    setReportGuestToken(token);
    setTab('reports');
  };

  const flash = (msg: string) => {
    setFeedbackMsg(msg);
    setTimeout(() => setFeedbackMsg((prev) => (prev === msg ? null : prev)), 2600);
  };

  const handleLogin = (e: FormEvent) => {
    e.preventDefault();
    if (password.trim() === ADMIN_PASSWORD) {
      setAdminAuthenticated(true);
      setAuthed(true);
      setAuthError(null);
      setPassword('');
    } else {
      setAuthError('Неверный пароль ведущего');
    }
  };

  const handleLogout = () => {
    setAdminAuthenticated(false);
    setAuthed(false);
  };

  const handleStageSwitch = (stage: UnlockedStage) => {
    setUnlockedStage(stage);
    flash(`Переключено: ${STAGE_LABELS[stage].title}`);
  };

  const handleCopyLink = async (token: string) => {
    const base = window.location.href.split('#')[0].split('?')[0];
    const url = `${base}?token=${encodeURIComponent(token)}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedKey(token);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      flash(`Ссылка: ${url}`);
    }
  };

  const handleToggleFullscreen = async () => {
    const el = statsContainerRef.current;
    if (!el) return;
    try {
      if (!document.fullscreenElement) {
        await el.requestFullscreen();
        setIsFullscreen(true);
      } else {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch {
      // Fullscreen may be blocked in embedded iframes
    }
  };

  const handleResetDevice = (token: string) => {
    resetParticipantDevice(token);
    flash(`Привязка устройства для ${token} сброшена`);
  };

  const handleSimulateForeignLock = (token: string) => {
    simulateOtherDeviceLock(token);
    flash(`Токен ${token} привязан к другому устройству (тест блокировки)`);
  };

  const handleAddLockedTestToken = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = newTokenInput.trim().replace(/[^a-zA-Z0-9_-]/g, '');
    if (!cleaned) return;
    simulateOtherDeviceLock(cleaned);
    setNewTokenInput('');
    flash(`Создан заблокированный тестовый токен: ${cleaned}`);
  };

  const handleSeedHall = () => {
    const created = seedRehearsalHall(24);
    flash(created > 0 ? `Добавлено тестовых бейджей: ${created}` : 'Тестовый зал уже добавлен');
  };

  const handleClearSeeded = () => {
    const removed = clearSeededParticipants();
    flash(removed > 0 ? `Удалено тестовых бейджей: ${removed}` : 'Тестовых записей нет');
  };

  const handleClearAll = () => {
    if (!confirmClearAll) {
      setConfirmClearAll(true);
      setTimeout(() => setConfirmClearAll(false), 4000);
      return;
    }
    clearAllParticipants();
    setConfirmClearAll(false);
    flash('Локальная база участников очищена');
  };

  const handleConfirmFullReset = () => {
    const targetStage: UnlockedStage = resetToStageZero ? 0 : 1;
    resetTestingSession({
      resetStageTo: targetStage,
    });
    setReportGuestToken(null);
    setConfirmClearAll(false);
    setResetModalOpen(false);
    flash(
      targetStage === 0
        ? 'Все ответы удалены, игра сброшена в режим ожидания (код 0)'
        : 'Все ответы удалены, открыт Этап 1 для нового теста',
    );
  };

  // Aggregated stats for projector view
  const hallSummary = useMemo(() => {
    const total = participants.length;
    const completed = participants.filter(
      (p) => Object.keys(p.answers).length === TOTAL_QUESTIONS,
    ).length;
    const answeredAny = participants.filter((p) => Object.keys(p.answers).length > 0);
    const avgScore =
      answeredAny.length > 0
        ? answeredAny.reduce((sum, p) => sum + p.total_score, 0) / answeredAny.length
        : 0;
    const avgPercent = getSecurityIndexPercent(avgScore);

    let basic = 0;
    let developing = 0;
    let mature = 0;
    answeredAny.forEach((p) => {
      const m = getMaturityLevel(p.total_score).key;
      if (m === 'basic') basic++;
      else if (m === 'developing') developing++;
      else mature++;
    });

    return {
      total,
      completed,
      answeredCount: answeredAny.length,
      avgScore: Number(avgScore.toFixed(1)),
      avgPercent,
      basic,
      developing,
      mature,
    };
  }, [participants]);

  const sziBlockerStats = useMemo(() => {
    const counts: Record<string, number> = {};
    SZI_BLOCKER_OPTIONS.forEach((opt) => {
      counts[opt.id] = 0;
    });
    let respondents = 0;
    participants.forEach((p) => {
      const list = p.szi_blockers;
      if (Array.isArray(list) && list.length > 0) {
        respondents++;
        const unique = new Set(list);
        unique.forEach((id) => {
          if (id in counts) {
            counts[id] += 1;
          }
        });
      }
    });
    const rows = SZI_BLOCKER_OPTIONS.map((opt) => {
      const count = counts[opt.id] ?? 0;
      const pct = respondents > 0 ? Math.round((count / respondents) * 100) : 0;
      return { ...opt, count, pct };
    });
    return { respondents, rows };
  }, [participants]);

  const visibleQuestions = useMemo(() => {
    if (statsFilter === 'all') return QUESTIONS;
    if (statsFilter === 'active') {
      if (unlockedStage === 0 || unlockedStage === 5) return QUESTIONS;
      return QUESTIONS.filter((q) => q.stageId === unlockedStage);
    }
    const sid = Number(statsFilter);
    return QUESTIONS.filter((q) => q.stageId === sid);
  }, [statsFilter, unlockedStage]);

  const filteredParticipants = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return participants;
    return participants.filter(
      (p) =>
        p.token.toLowerCase().includes(q) ||
        (p.device_id ?? '').toLowerCase().includes(q),
    );
  }, [participants, searchQuery]);

  const seededCount = useMemo(
    () => participants.filter((p) => p.is_demo_seed).length,
    [participants],
  );

  if (!authed) {
    return (
      <div className="min-h-[100dvh] flex flex-col items-center justify-center px-5 py-10 relative">
        <div className="fixed top-4 right-4 z-20">
          <ThemeToggle compact />
        </div>
        <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-[#151f33] border border-slate-200 dark:border-slate-700/70 shadow-sm dark:shadow-none p-7 animate-fade-up">
          <div className="flex items-center justify-center gap-2.5 mb-6">
            <BrandMark className="w-6 h-6" />
            <span className="text-sm font-bold text-slate-900 dark:text-slate-100">Пульт ведущего</span>
          </div>

          <div className="w-12 h-12 mx-auto rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-4">
            <Lock className="w-5 h-5 text-slate-700 dark:text-slate-200" />
          </div>

          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100 text-center mb-1.5">
            Вход в админ-панель
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 text-center mb-6">
            Управление этапами со сцены, статистика зала и сброс устройств
          </p>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Пароль модератора
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPass ? 'text' : 'password'}
                  inputMode="numeric"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (authError) setAuthError(null);
                  }}
                  placeholder="Введите пароль"
                  className="w-full h-12 rounded-xl bg-slate-50 dark:bg-[#0f172a] border border-slate-300 dark:border-slate-700 px-4 pr-11 text-slate-900 dark:text-slate-100 font-mono tracking-wider placeholder:font-sans placeholder:tracking-normal placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200 cursor-pointer"
                  aria-label={showPass ? 'Скрыть пароль' : 'Показать пароль'}
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {authError && (
                <p className="text-xs text-red-600 dark:text-red-400 mt-1.5">{authError}</p>
              )}
            </div>

            <button
              type="submit"
              className="w-full h-12 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white dark:bg-emerald-500 dark:hover:bg-emerald-400 dark:text-slate-950 font-semibold text-sm transition-colors cursor-pointer"
            >
              Войти
            </button>
          </form>

          <div className="mt-5 pt-4 border-t border-slate-200 dark:border-slate-700/60 text-center">
            <button
              type="button"
              onClick={onExitAdmin}
              className="text-xs text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200 underline underline-offset-4 cursor-pointer min-h-[44px]"
            >
              Вернуться к экрану участника
            </button>
          </div>
        </div>
      </div>
    );
  }

  const tabs: { id: AdminTab; label: string; icon: typeof Radio }[] = [
    { id: 'stage', label: 'Сцена', icon: Radio },
    { id: 'stats', label: 'Статистика зала', icon: BarChart3 },
    { id: 'devices', label: 'Устройства', icon: Smartphone },
    { id: 'reports', label: 'Отчёты', icon: FileText },
    { id: 'export', label: 'Экспорт CSV', icon: Download },
  ];

  return (
    <div className="min-h-[100dvh] flex flex-col">
      {/* Admin Header */}
      <header className="no-print sticky top-0 z-30 h-14 bg-white/92 dark:bg-[#0f172a]/92 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
            <BrandMark className="w-6 h-6 shrink-0" />
            <span className="text-[15px] font-bold text-slate-900 dark:text-slate-100">Пульт ведущего</span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <ThemeToggle compact />
            <a
              href="#guide"
              className="text-xs sm:text-sm text-slate-600 hover:text-emerald-700 dark:text-slate-400 dark:hover:text-emerald-300 transition-colors whitespace-nowrap min-h-[40px] inline-flex items-center px-1.5 sm:px-2"
            >
              Руководство
            </a>
            <button
              type="button"
              onClick={onExitAdmin}
              className="text-xs sm:text-sm text-slate-700 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white transition-colors whitespace-nowrap min-h-[40px] px-1.5 sm:px-2 cursor-pointer"
            >
              К игре
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-red-600 dark:text-slate-400 dark:hover:text-red-300 transition-colors whitespace-nowrap min-h-[40px] px-1.5 sm:px-2 cursor-pointer"
              title="Выйти из админ-панели"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Выйти</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-6 print:p-0 print:max-w-none">
        {/* Top toolbar: Segmented Tabs + active stage summary */}
        <div className="no-print flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div
            className="inline-flex items-center gap-1 p-1 rounded-xl bg-white dark:bg-[#151f33] border border-slate-200 dark:border-slate-700/70 shadow-sm dark:shadow-none overflow-x-auto max-w-full"
            role="tablist"
            aria-label="Разделы панели ведущего"
          >
            {tabs.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setTab(item.id)}
                  className={`min-h-[40px] px-3.5 rounded-lg text-xs sm:text-sm font-medium inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'bg-emerald-600 text-white dark:bg-emerald-500 dark:text-slate-950 font-semibold'
                      : 'text-slate-600 hover:text-slate-950 hover:bg-slate-100 dark:text-slate-300 dark:hover:text-slate-100 dark:hover:bg-slate-800/70'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
              <span>Сейчас открыто:</span>
              <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                {unlockedStage}: {STAGE_LABELS[unlockedStage].short}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums text-slate-700 dark:text-slate-300">
                Участников: {participants.length}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setResetModalOpen(true)}
              className="min-h-[36px] px-3 rounded-lg bg-red-500/10 hover:bg-red-500/18 dark:bg-red-500/12 dark:hover:bg-red-500/20 border border-red-500/35 text-xs font-medium text-red-700 dark:text-red-300 inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors"
              title="Очистить тестовые или все ответы и начать с нуля"
            >
              <Trash2 className="w-3.5 h-3.5 shrink-0" />
              <span>Сбросить данные</span>
            </button>
          </div>
        </div>

        {/* Transient inline feedback notice */}
        {feedbackMsg && (
          <div className="no-print mb-5 rounded-xl bg-emerald-500/10 dark:bg-emerald-500/12 border border-emerald-500/40 px-4 py-2.5 text-sm text-emerald-800 dark:text-emerald-200 flex items-center gap-2 animate-fade-up">
            <Check className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
            <span>{feedbackMsg}</span>
          </div>
        )}

        {/* TAB 1: STAGE CONTROL */}
        {tab === 'stage' && (
          <div className="space-y-6 animate-fade-up">
            <div className="rounded-2xl bg-white dark:bg-[#151f33] border border-slate-200 dark:border-slate-700/70 shadow-sm dark:shadow-none p-5 sm:p-6">
              <div className="mb-5">
                <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100">
                  Управление этапами со сцены
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                  Переключение мгновенно синхронизируется между всеми открытыми вкладками
                  браузера через BroadcastChannel и localStorage.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {STAGE_ORDER.map((stageValue) => {
                  const info = STAGE_LABELS[stageValue];
                  const isActive = unlockedStage === stageValue;
                  return (
                    <button
                      key={stageValue}
                      type="button"
                      onClick={() => handleStageSwitch(stageValue)}
                      className={`text-left rounded-xl border p-4 transition-colors duration-150 cursor-pointer min-h-[104px] flex flex-col justify-between ${
                        isActive
                          ? 'bg-emerald-500/10 dark:bg-emerald-500/15 border-emerald-500 text-slate-950 dark:text-slate-50'
                          : 'bg-slate-50 dark:bg-[#0f172a]/70 border-slate-200 dark:border-slate-700/70 text-slate-800 dark:text-slate-200 hover:border-slate-400 dark:hover:border-slate-500'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="font-mono text-xs font-semibold tabular-nums text-slate-500 dark:text-slate-400">
                          Код {stageValue}
                        </span>
                        {isActive && (
                          <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                            Активен сейчас
                          </span>
                        )}
                      </div>
                      <div>
                        <p className="text-sm sm:text-[15px] font-bold leading-snug">
                          {info.title}
                        </p>
                        <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                          {info.description}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quick test links for rehearsal */}
            <div className="rounded-2xl bg-white dark:bg-[#151f33] border border-slate-200 dark:border-slate-700/70 shadow-sm dark:shadow-none p-5 sm:p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                    Проверка синхронизации на вкладках
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Откройте ссылку участника рядом с пультом и переключайте этапы — интерфейс
                    обновится без перезагрузки.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handleSeedHall}
                    className="min-h-[42px] px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-200 text-xs font-semibold whitespace-nowrap cursor-pointer"
                  >
                    Сгенерировать тестовый зал (24)
                  </button>
                  <button
                    type="button"
                    onClick={() => setResetModalOpen(true)}
                    className="min-h-[42px] px-3.5 rounded-xl bg-red-500/10 hover:bg-red-500/18 dark:bg-red-500/12 dark:hover:bg-red-500/20 border border-red-500/35 text-xs font-semibold text-red-700 dark:text-red-300 inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5 shrink-0" />
                    <span>Очистить</span>
                  </button>
                </div>
              </div>

              <div className="divide-y divide-slate-200 dark:divide-slate-700/50">
                {['guest_demo', 'badge_vip_01', 'badge_vip_02'].map((sampleToken) => (
                  <div
                    key={sampleToken}
                    className="py-3 first:pt-1 last:pb-0 flex flex-wrap items-center justify-between gap-3"
                  >
                    <span className="font-mono text-sm text-slate-800 dark:text-slate-200">
                      ?token={sampleToken}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleCopyLink(sampleToken)}
                        className="min-h-[38px] px-3 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs text-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        {copiedKey === sampleToken ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        <span>{copiedKey === sampleToken ? 'Скопировано' : 'Копировать'}</span>
                      </button>
                      <a
                        href={`./?token=${sampleToken}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-[38px] px-3 rounded-lg bg-emerald-500/12 hover:bg-emerald-500/20 dark:bg-emerald-500/15 dark:hover:bg-emerald-500/25 border border-emerald-500/40 text-xs text-emerald-800 dark:text-emerald-300 font-medium inline-flex items-center gap-1.5"
                      >
                        <span>Открыть</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: HALL STATISTICS (PROJECTOR VIEW) */}
        {tab === 'stats' && (
          <div
            ref={statsContainerRef}
            className={`space-y-6 animate-fade-up ${
              isFullscreen ? 'bg-[#f4f6fa] dark:bg-[#0f172a] p-8 overflow-y-auto' : ''
            }`}
          >
            {/* Projector header & filters */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-950 dark:text-slate-50">
                  Статистика зала в реальном времени
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
                  Обезличенное распределение ответов (0 — Атакующий · 1 — В зоне риска · 2 — Защитник)
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-white dark:bg-[#151f33] border border-slate-200 dark:border-slate-700/70 shadow-sm dark:shadow-none overflow-x-auto max-w-full">
                  {(
                    [
                      ['active', 'Активный'],
                      ['1', 'Этап 1'],
                      ['2', 'Этап 2'],
                      ['3', 'Этап 3'],
                      ['4', 'Этап 4'],
                      ['all', 'Все 10'],
                    ] as [StatsFilter, string][]
                  ).map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setStatsFilter(val)}
                      className={`min-h-[36px] px-3 rounded-lg text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                        statsFilter === val
                          ? 'bg-slate-900 text-white dark:bg-slate-700 dark:text-white'
                          : 'text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-slate-200'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleToggleFullscreen}
                  className="min-h-[40px] px-3.5 rounded-xl bg-white dark:bg-[#151f33] border border-slate-200 dark:border-slate-700/70 hover:border-slate-400 dark:hover:border-slate-500 text-xs font-medium text-slate-800 dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shadow-sm dark:shadow-none"
                >
                  {isFullscreen ? (
                    <Minimize2 className="w-4 h-4" />
                  ) : (
                    <Maximize2 className="w-4 h-4" />
                  )}
                  <span>{isFullscreen ? 'Выйти' : 'Проектор'}</span>
                </button>
              </div>
            </div>

            {/* 4-column KPI strip */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="rounded-2xl bg-white dark:bg-[#151f33] border border-slate-200 dark:border-slate-700/70 shadow-sm dark:shadow-none p-5">
                <p className="text-xs text-slate-500 dark:text-slate-400">Зарегистрировано бейджей</p>
                <p className="font-mono text-3xl sm:text-4xl font-bold tabular-nums text-slate-950 dark:text-slate-50 mt-1">
                  {hallSummary.total}
                </p>
              </div>
              <div className="rounded-2xl bg-white dark:bg-[#151f33] border border-slate-200 dark:border-slate-700/70 shadow-sm dark:shadow-none p-5">
                <p className="text-xs text-slate-500 dark:text-slate-400">Ответили на все 10</p>
                <p className="font-mono text-3xl sm:text-4xl font-bold tabular-nums text-emerald-700 dark:text-emerald-400 mt-1">
                  {hallSummary.completed}
                </p>
              </div>
              <div className="rounded-2xl bg-white dark:bg-[#151f33] border border-slate-200 dark:border-slate-700/70 shadow-sm dark:shadow-none p-5">
                <p className="text-xs text-slate-500 dark:text-slate-400">Средний индекс зала</p>
                <p className="font-mono text-3xl sm:text-4xl font-bold tabular-nums text-slate-950 dark:text-slate-50 mt-1">
                  {hallSummary.answeredCount > 0 ? `${hallSummary.avgPercent}%` : '—'}
                </p>
              </div>
              <div className="rounded-2xl bg-white dark:bg-[#151f33] border border-slate-200 dark:border-slate-700/70 shadow-sm dark:shadow-none p-5">
                <p className="text-xs text-slate-500 dark:text-slate-400">Уровни зрелости (0/1/2)</p>
                <div className="font-mono text-xl sm:text-2xl font-bold tabular-nums mt-2 flex items-center gap-3">
                  <span className="text-red-600 dark:text-red-400" title="Базовый уровень">
                    {hallSummary.basic}
                  </span>
                  <span className="text-slate-400 dark:text-slate-600 text-sm">/</span>
                  <span className="text-amber-700 dark:text-amber-400" title="Развивающийся уровень">
                    {hallSummary.developing}
                  </span>
                  <span className="text-slate-400 dark:text-slate-600 text-sm">/</span>
                  <span className="text-emerald-700 dark:text-emerald-400" title="Зрелая защита">
                    {hallSummary.mature}
                  </span>
                </div>
              </div>
            </div>

            {hallSummary.answeredCount === 0 ? (
              <div className="rounded-2xl bg-white dark:bg-[#151f33] border border-slate-200 dark:border-slate-700/70 shadow-sm dark:shadow-none p-10 text-center">
                <Users className="w-10 h-10 text-slate-400 dark:text-slate-500 mx-auto mb-3" />
                <h3 className="text-lg font-bold text-slate-900 dark:text-slate-200 mb-1">
                  Пока нет ответов от участников
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto mb-5">
                  Ответьте на вопросы во вкладке участника или сгенерируйте тестовый зал для
                  проверки графиков на проекторе.
                </p>
                <button
                  type="button"
                  onClick={handleSeedHall}
                  className="min-h-[44px] px-5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white dark:bg-emerald-500 dark:hover:bg-emerald-400 dark:text-slate-950 font-semibold text-sm cursor-pointer"
                >
                  Сгенерировать тестовый зал (24 бейджа)
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Legend */}
                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-700 dark:text-slate-300 px-1">
                  <span className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded bg-red-500" />
                    Атакующий (0 баллов)
                  </span>
                  <span className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded bg-amber-500" />
                    В зоне риска (1 балл)
                  </span>
                  <span className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded bg-emerald-500" />
                    Защитник (2 балла)
                  </span>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {visibleQuestions.map((q) => {
                    let c0 = 0;
                    let c1 = 0;
                    let c2 = 0;
                    participants.forEach((p) => {
                      const val = p.answers[q.id];
                      if (val === 0) c0++;
                      else if (val === 1) c1++;
                      else if (val === 2) c2++;
                    });
                    const total = c0 + c1 + c2;
                    const p0 = total > 0 ? Math.round((c0 / total) * 100) : 0;
                    const p1 = total > 0 ? Math.round((c1 / total) * 100) : 0;
                    const p2 = total > 0 ? Math.max(0, 100 - p0 - p1) : 0;

                    return (
                      <div
                        key={q.id}
                        className="rounded-2xl bg-white dark:bg-[#151f33] border border-slate-200 dark:border-slate-700/70 shadow-sm dark:shadow-none p-5"
                      >
                        <div className="flex items-baseline justify-between gap-3 mb-1">
                          <span className="text-xs text-slate-500 dark:text-slate-400">
                            Этап {q.stageId} · Вопрос {q.number}
                          </span>
                          <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                            Ответов: {total}
                          </span>
                        </div>
                        <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 mb-3">
                          {q.service}
                        </h3>

                        {/* Stacked bar */}
                        <div className="h-9 w-full rounded-xl bg-slate-200 dark:bg-[#0f172a] overflow-hidden flex">
                          {total > 0 ? (
                            <>
                              {p0 > 0 && (
                                <div
                                  className="h-full bg-red-500 flex items-center justify-center font-mono text-xs font-bold text-white tabular-nums transition-all duration-300"
                                  style={{ width: `${p0}%` }}
                                >
                                  {p0 >= 11 ? `${p0}%` : ''}
                                </div>
                              )}
                              {p1 > 0 && (
                                <div
                                  className="h-full bg-amber-500 flex items-center justify-center font-mono text-xs font-bold text-slate-950 tabular-nums transition-all duration-300"
                                  style={{ width: `${p1}%` }}
                                >
                                  {p1 >= 11 ? `${p1}%` : ''}
                                </div>
                              )}
                              {p2 > 0 && (
                                <div
                                  className="h-full bg-emerald-500 flex items-center justify-center font-mono text-xs font-bold text-slate-950 tabular-nums transition-all duration-300"
                                  style={{ width: `${p2}%` }}
                                >
                                  {p2 >= 11 ? `${p2}%` : ''}
                                </div>
                              )}
                            </>
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-xs text-slate-500">
                              Нет данных
                            </div>
                          )}
                        </div>

                        {/* Exact numeric breakdown */}
                        <div className="mt-3 grid grid-cols-3 gap-2 text-xs font-mono tabular-nums">
                          <div className="text-red-600 dark:text-red-400">
                            0 б.: {p0}% <span className="text-slate-500">({c0})</span>
                          </div>
                          <div className="text-amber-700 dark:text-amber-400 text-center">
                            1 б.: {p1}% <span className="text-slate-500">({c1})</span>
                          </div>
                          <div className="text-emerald-700 dark:text-emerald-400 text-right">
                            2 б.: {p2}% <span className="text-slate-500">({c2})</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Q7 SZI Blockers distribution chart (visible in both Hall Stats and Projector mode) */}
                <div className="rounded-2xl bg-white dark:bg-[#151f33] border border-slate-200 dark:border-slate-700/70 shadow-sm dark:shadow-none p-5 sm:p-6">
                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 mb-4">
                    <div>
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        Вопрос 7 · Опрос без влияния на балл зрелости
                      </span>
                      <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                        Обстоятельства и блокеры внедрения СЗИ
                      </h3>
                    </div>
                    <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      Ответили: {sziBlockerStats.respondents}
                    </span>
                  </div>

                  {sziBlockerStats.respondents === 0 ? (
                    <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                      Пока никто не отметил обстоятельства в Вопросе 7. Сгенерируйте тестовый зал или заполните чекбоксы в карточке Вопроса 7.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {sziBlockerStats.rows.map((row) => (
                        <div key={row.id} className="space-y-1.5">
                          <div className="flex items-baseline justify-between gap-3 text-xs sm:text-sm">
                            <span className="text-slate-800 dark:text-slate-200 font-medium leading-snug">
                              {row.label}
                            </span>
                            <span className="font-mono text-xs sm:text-sm tabular-nums text-slate-600 dark:text-slate-300 shrink-0 whitespace-nowrap">
                              <strong className={row.exclusive ? 'text-emerald-700 dark:text-emerald-400' : 'text-sky-700 dark:text-sky-400'}>
                                {row.pct}%
                              </strong>{' '}
                              <span className="text-slate-500">({row.count})</span>
                            </span>
                          </div>
                          <div className="h-3.5 w-full rounded-lg bg-slate-200 dark:bg-[#0f172a] overflow-hidden">
                            <div
                              className={`h-full rounded-lg transition-all duration-300 ${
                                row.exclusive ? 'bg-emerald-500' : 'bg-sky-500'
                              }`}
                              style={{ width: `${row.count > 0 ? Math.max(row.pct, 3) : 0}%` }}
                            />
                          </div>
                        </div>
                      ))}
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 pt-1">
                        Множественный выбор: сумма процентов может превышать 100%. Вариант «Всё закуплено и настроено» взаимоисключает остальные пункты.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: DEVICE LOCK MANAGEMENT */}
        {tab === 'devices' && (
          <div className="space-y-5 animate-fade-up">
            <div className="rounded-2xl bg-white dark:bg-[#151f33] border border-slate-200 dark:border-slate-700/70 shadow-sm dark:shadow-none p-5 sm:p-6">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-5">
                <div>
                  <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100">
                    Привязка устройств (Device Lock)
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">
                    Сброс очищает device_id и сохраняет все ответы участника для входа с нового
                    телефона.
                  </p>
                </div>

                <div className="relative w-full lg:w-72">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Поиск по токену или ID"
                    className="w-full h-11 rounded-xl bg-slate-50 dark:bg-[#0f172a] border border-slate-300 dark:border-slate-700 pl-10 pr-4 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Helper to test lock screen on a specific token */}
              <form
                onSubmit={handleAddLockedTestToken}
                className="mb-5 pb-5 border-b border-slate-200 dark:border-slate-700/60 flex flex-col sm:flex-row gap-2.5"
              >
                <input
                  type="text"
                  value={newTokenInput}
                  onChange={(e) => setNewTokenInput(e.target.value)}
                  placeholder="Токен для теста блокировки (напр. badge_test)"
                  className="flex-1 h-11 rounded-xl bg-slate-50 dark:bg-[#0f172a] border border-slate-300 dark:border-slate-700 px-3.5 text-sm font-mono text-slate-900 dark:text-slate-100 placeholder:font-sans placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none"
                />
                <button
                  type="submit"
                  className="min-h-[44px] px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-xs sm:text-sm font-medium dark:text-slate-200 whitespace-nowrap cursor-pointer"
                >
                  Создать занятый токен
                </button>
              </form>

              {filteredParticipants.length === 0 ? (
                <div className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
                  {participants.length === 0
                    ? 'Нет активных токенов. Откройте игру по ссылке ?token=... или добавьте тестовый зал.'
                    : 'По вашему запросу токены не найдены.'}
                </div>
              ) : (
                <div className="overflow-x-auto -mx-5 sm:-mx-6 px-5 sm:px-6">
                  <table className="w-full min-w-[720px] text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-700/70 text-xs font-medium text-slate-500 dark:text-slate-400">
                        <th className="py-3 pr-4">Токен</th>
                        <th className="py-3 pr-4">Device ID</th>
                        <th className="py-3 pr-4 text-right">Ответы</th>
                        <th className="py-3 pr-4 text-right">Баллы</th>
                        <th className="py-3 pr-4">Уровень</th>
                        <th className="py-3 pr-4 text-right">Обновлен</th>
                        <th className="py-3 text-right">Действие</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800/80 text-sm">
                      {filteredParticipants.map((p) => {
                        const ansCount = Object.keys(p.answers).length;
                        const maturity = getMaturityLevel(p.total_score);
                        const shortDevice = p.device_id
                          ? `${p.device_id.slice(0, 13)}…`
                          : 'Свободен';
                        const timeStr = new Date(p.updated_at).toLocaleTimeString('ru-RU', {
                          hour: '2-digit',
                          minute: '2-digit',
                        });

                        return (
                          <tr
                            key={p.token}
                            className="hover:bg-slate-50 dark:hover:bg-slate-800/35 transition-colors"
                          >
                            <td className="py-3 pr-4 font-mono text-slate-900 dark:text-slate-100 whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => handleOpenGuestReport(p.token)}
                                className="hover:text-emerald-700 dark:hover:text-emerald-300 underline decoration-slate-300 dark:decoration-slate-700 hover:decoration-emerald-500 underline-offset-4 transition-colors cursor-pointer"
                                title="Открыть персональный отчёт участника"
                              >
                                {p.token}
                              </button>
                              {p.is_demo_seed && (
                                <span className="ml-2 font-sans text-[11px] text-slate-500">
                                  тест
                                </span>
                              )}
                            </td>
                            <td className="py-3 pr-4 font-mono text-xs whitespace-nowrap">
                              {p.device_id ? (
                                <span className="text-slate-700 dark:text-slate-300" title={p.device_id}>
                                  {shortDevice}
                                </span>
                              ) : (
                                <span className="text-amber-700 dark:text-amber-400 font-sans">
                                  Сброшен (ждет входа)
                                </span>
                              )}
                            </td>
                            <td className="py-3 pr-4 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300 whitespace-nowrap">
                              {ansCount}/{TOTAL_QUESTIONS}
                            </td>
                            <td className="py-3 pr-4 text-right font-mono tabular-nums text-slate-900 dark:text-slate-100 font-medium whitespace-nowrap">
                              {p.total_score}/{MAX_TOTAL_SCORE}
                            </td>
                            <td className="py-3 pr-4 text-xs whitespace-nowrap">
                              <span
                                className={
                                  maturity.key === 'basic'
                                    ? 'text-red-600 dark:text-red-400'
                                    : maturity.key === 'developing'
                                      ? 'text-amber-700 dark:text-amber-400'
                                      : 'text-emerald-700 dark:text-emerald-400'
                                }
                              >
                                {maturity.label}
                              </span>
                            </td>
                            <td className="py-3 pr-4 text-right font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                              {timeStr}
                            </td>
                            <td className="py-3 text-right whitespace-nowrap">
                              <div className="inline-flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => handleOpenGuestReport(p.token)}
                                  className="min-h-[36px] px-2.5 rounded-lg bg-emerald-500/12 hover:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 text-xs inline-flex items-center gap-1 cursor-pointer transition-colors"
                                  title="Открыть отчёт по гостю"
                                >
                                  <FileText className="w-3.5 h-3.5" />
                                  <span>Отчёт</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleResetDevice(p.token)}
                                  disabled={p.device_id === null}
                                  className="min-h-[36px] px-3 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed text-xs dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                                >
                                  <RotateCcw className="w-3.5 h-3.5" />
                                  <span>Сбросить привязку</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleSimulateForeignLock(p.token)}
                                  className="min-h-[36px] w-9 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-600 dark:text-red-400 inline-flex items-center justify-center cursor-pointer transition-colors"
                                  title="Симулировать привязку к другому устройству"
                                >
                                  <Lock className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 4: DETAILED & COMMERCIAL REPORTS */}
        {tab === 'reports' && (
          <AdminReports
            participants={participants}
            initialGuestToken={reportGuestToken}
            onClearInitialGuestToken={() => setReportGuestToken(null)}
            onSeedHall={handleSeedHall}
            onFlash={flash}
          />
        )}

        {/* TAB 5: CSV EXPORT */}
        {tab === 'export' && (
          <div className="space-y-5 animate-fade-up">
            <div className="rounded-2xl bg-white dark:bg-[#151f33] border border-slate-200 dark:border-slate-700/70 shadow-sm dark:shadow-none p-6 sm:p-8">
              <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100 mb-1.5">
                Выгрузка результатов для CRM
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 mb-5 max-w-2xl leading-relaxed">
                Формирует CSV-файл в кодировке UTF-8 (с BOM для корректного открытия кириллицы в
                Microsoft Excel) без персональных данных.
              </p>

              <div className="rounded-xl bg-slate-50 dark:bg-[#0f172a] border border-slate-200 dark:border-slate-700/70 p-4 mb-6 overflow-x-auto">
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">Колонки выгрузки:</p>
                <p className="font-mono text-xs sm:text-sm text-emerald-700 dark:text-emerald-300 whitespace-nowrap">
                  Token, Q1, Q2, Q3, Q4, Q5, Q6, Q7, Q8, Q9, Q10, Total_Score, Maturity_Level
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => downloadCsvFile(participants)}
                  disabled={participants.length === 0}
                  className="min-h-[48px] px-6 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white dark:bg-emerald-500 dark:hover:bg-emerald-400 disabled:opacity-45 disabled:cursor-not-allowed dark:text-slate-950 font-semibold text-sm inline-flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Скачать CSV ({participants.length})</span>
                </button>

                <button
                  type="button"
                  onClick={handleSeedHall}
                  className="min-h-[48px] px-5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-200 text-sm font-medium cursor-pointer transition-colors"
                >
                  Добавить тестовый зал (24)
                </button>
              </div>
            </div>

            <div className="rounded-2xl bg-white dark:bg-[#151f33] border border-slate-200 dark:border-slate-700/70 shadow-sm dark:shadow-none p-5 sm:p-6">
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 mb-1">
                Управление локальными данными (Этап 1)
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mb-4">
                Очистка тестовых записей после репетиции перед показом или подключением Supabase.
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleClearSeeded}
                  disabled={seededCount === 0}
                  className="min-h-[42px] px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed dark:text-slate-200 text-xs sm:text-sm font-medium cursor-pointer"
                >
                  Удалить тестовый зал ({seededCount})
                </button>

                <button
                  type="button"
                  onClick={handleClearAll}
                  disabled={participants.length === 0}
                  className={`min-h-[42px] px-4 rounded-xl text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed transition-colors ${
                    confirmClearAll
                      ? 'bg-red-600 dark:bg-red-500 text-white'
                      : 'bg-red-500/10 dark:bg-red-500/12 border border-red-500/40 text-red-700 dark:text-red-300 hover:bg-red-500/20'
                  }`}
                >
                  <Trash2 className="w-4 h-4" />
                  <span>
                    {confirmClearAll ? 'Подтвердите очистку всех записей' : 'Очистить все записи'}
                  </span>
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Reset / Start Fresh confirmation modal */}
      {resetModalOpen && (
        <div
          className="no-print fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setResetModalOpen(false);
          }}
        >
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#151f33] border border-slate-200 dark:border-slate-700 shadow-xl p-6 animate-fade-up">
            <div className="flex items-start justify-between gap-3 mb-3">
              <div>
                <h2
                  id="reset-modal-title"
                  className="text-lg font-bold text-slate-900 dark:text-slate-100"
                >
                  Очистка данных тестирования
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Сейчас в локальной базе: {participants.length} записей (тестовых:{' '}
                  {seededCount})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setResetModalOpen(false)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0"
                aria-label="Закрыть окно"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5 my-4 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
              <label className="flex items-start gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={resetToStageZero}
                  onChange={(e) => setResetToStageZero(e.target.checked)}
                  className="mt-0.5 w-4 h-4 rounded accent-emerald-500 shrink-0"
                />
                <span>
                  Закрыть все этапы (код 0 — ожидание старта) вместо открытия Этапа 1
                </span>
              </label>
            </div>

            <div className="space-y-2.5 pt-2">
              <button
                type="button"
                onClick={handleConfirmFullReset}
                className="w-full min-h-[44px] px-4 rounded-xl bg-red-600 hover:bg-red-500 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <Trash2 className="w-4 h-4 shrink-0" />
                <span>Сбросить всё и начать с нуля</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const removed = clearSeededParticipants();
                  setResetModalOpen(false);
                  flash(
                    removed > 0
                      ? `Удалено тестовых бейджей: ${removed}. Реальные ответы сохранены`
                      : 'Сгенерированных тестовых записей нет',
                  );
                }}
                disabled={seededCount === 0}
                className="w-full min-h-[42px] px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed dark:text-slate-200 text-xs sm:text-sm font-medium cursor-pointer transition-colors"
              >
                Удалить только тестовый зал ({seededCount})
              </button>

              <button
                type="button"
                onClick={() => setResetModalOpen(false)}
                className="w-full min-h-[38px] px-4 rounded-xl text-xs text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200 cursor-pointer transition-colors"
              >
                Отмена
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
