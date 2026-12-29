import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Calculator,
  CheckSquare,
  ExternalLink,
  Printer,
  RotateCcw,
  Square,
} from 'lucide-react';
import { BrandMark } from './BrandMark';
import { ThemeToggle } from './ThemeToggle';

interface TestingGuideProps {
  onExitGuide: () => void;
}

interface GuideStep {
  id: string;
  action: string;
  whereToLook: string;
  expected: string;
}

interface GuideScenario {
  id: string;
  number: string;
  title: string;
  goal: string;
  badgeHref?: string;
  badgeLabel?: string;
  steps: GuideStep[];
}

const CHECKLIST_KEY = 'cyber_checkup_guide_progress_v1';

const SCENARIOS: GuideScenario[] = [
  {
    id: 'setup',
    number: '01',
    title: 'Подготовка и первый вход',
    goal: 'Убедиться, что рабочее место готово для синхронной проверки роли гостя и роли ведущего.',
    steps: [
      {
        id: 's1-1',
        action: 'Откройте ссылку приложения в текущей вкладке браузера без параметров URL (это будет вкладка гостя в демо-режиме).',
        whereToLook: 'Верхняя плашка под шапкой экрана участника.',
        expected: 'Отображается «Демо-режим · Открыто без QR-токена» и токен guest_demo. Никаких форм ФИО, телефона или email нет.',
      },
      {
        id: 's1-2',
        action: 'Откройте вторую вкладку этого же браузера и перейдите по адресу с #admin (или нажмите «Админ» в шапке / «Пульт ведущего (#admin)» в подвале).',
        whereToLook: 'Экран входа в пульт ведущего.',
        expected: 'Система запрашивает пароль модератора. Без ввода пароля управление этапами и статистика недоступны.',
      },
      {
        id: 's1-3',
        action: 'Введите пароль 2026 и нажмите «Войти».',
        whereToLook: 'Верхняя панель вкладок админ-панели.',
        expected: 'Открывается пульт ведущего с 5 вкладками: «Сцена», «Статистика зала», «Устройства», «Отчёты», «Экспорт CSV».',
      },
    ],
  },
  {
    id: 'stage-sync',
    number: '02',
    title: 'Управление этапами со сцены (реальное время)',
    goal: 'Проверить мгновенную синхронизацию открытых этапов между вкладкой ведущего и вкладкой гостя без перезагрузки.',
    steps: [
      {
        id: 's2-1',
        action: 'Расположите окна/вкладки гостя и #admin рядом (либо переключайтесь между ними). В админке на вкладке «Сцена» нажмите «Код 0 · Ожидание старта».',
        whereToLook: 'Вкладка гостя — список этапов и правая рабочая область.',
        expected: 'На экране гостя все 4 этапа и «Итоговый отчет зрелости» закрыты замком с текстом «Этап откроется по команде ведущего со сцены».',
      },
      {
        id: 's2-2',
        action: 'В админке по очереди нажмите «Код 1», затем «Код 2», «Код 3» и «Код 4».',
        whereToLook: 'Список этапов во вкладке гостя.',
        expected: 'Без перезагрузки страницы (F5) открываются соответствующие раунды: 1 (вопросы 1–4), 2 (+ЦОД), 3 (+SOC и СЗИ), 4 (+VM, харденинг и Awareness). Будущие этапы остаются заблокированными.',
      },
    ],
  },
  {
    id: 'answers',
    number: '03',
    title: 'Ответы, 4-вариантные вопросы и детальные матрицы',
    goal: 'Проверить сохранение прогресса, градацию ответов и автоматический расчёт баллов в матрицах СЗИ и харденинга.',
    badgeHref: './?token=badge_test_01',
    badgeLabel: 'Открыть тестовый бейдж ?token=badge_test_01',
    steps: [
      {
        id: 's3-1',
        action: 'Откройте ?token=badge_test_01, зайдите в Этап 1 и ответьте на вопросы 1–4. В вопросе 3 («Пентест») выберите вариант «В» (регулярный пентест без Red Teaming).',
        whereToLook: 'Карточка вопроса 3 и строка прогресса X / 10 в шапке.',
        expected: 'За вариант «В» начисляется 2 / 2 б., но под карточкой отображается подсказка «Зона развития: Следующий шаг зрелости — Red Teaming и проверка реакции SOC».',
      },
      {
        id: 's3-2',
        action: 'Откройте Этап 3, вопрос 7 («Внедрение и тюнинг СЗИ»). Отметьте разный статус для каждого из 6 классов (NGFW, SIEM, EDR, WAF, DLP, PAM): например, часть «Нет», часть «Из коробки», часть «Отлажен».',
        whereToLook: 'Нижняя строка карточки вопроса 7 и счётчик баллов.',
        expected: 'Итоговый балл (0 / 1 / 2) пересчитывается автоматически по среднему значению заполненных позиций. Ниже выводится сводка (например: «Нет: WAF, PAM · Из коробки: SIEM · Отлажен: NGFW»).',
      },
      {
        id: 's3-3',
        action: 'Откройте Этап 4, вопрос 9 («Харденинг инфраструктуры»), отметьте статусы для ОС, Active Directory, СУБД и Контейнеров. Ответьте на вопросы 5, 6, 8, 10.',
        whereToLook: 'Индикатор «10 / 10» в шапке.',
        expected: 'Все 10 вопросов засчитаны. Перезагрузите вкладку (F5) — все ответы, выбранные варианты (В/Г) и матрицы СЗИ/харденинга полностью сохраняются.',
      },
    ],
  },
  {
    id: 'device-lock',
    number: '04',
    title: 'Проверка защиты Device Lock',
    goal: 'Убедиться, что чужое устройство не может перехватить активированный бейдж, а админ может безопасно сбросить привязку.',
    steps: [
      {
        id: 's4-1',
        action: 'В #admin перейдите на вкладку «Устройства», найдите токен badge_test_01 и нажмите красную кнопку с иконкой замка («Симулировать привязку к другому устройству»).',
        whereToLook: 'Вкладка с открытым ?token=badge_test_01.',
        expected: 'Экран гостя мгновенно блокируется и показывает сообщение: «Этот бейдж уже активирован на другом устройстве. Для переноса сессии на новое устройство обратитесь на стойку регистрации».',
      },
      {
        id: 's4-2',
        action: 'Вернитесь в #admin → «Устройства» и нажмите «Сбросить привязку» напротив badge_test_01.',
        whereToLook: 'Столбец Device ID в таблице и вкладка ?token=badge_test_01.',
        expected: 'Device ID сбрасывается (статус «Сброшен (ждет входа)»), при переключении на вкладку гостя сессия автоматически перепривязывается к текущему устройству, а все 10 ответов остаются на месте.',
      },
      {
        id: 's4-3',
        action: 'Опционально: введите любой новый токен (например, badge_locked) в поле «Токен для теста блокировки» → «Создать занятый токен», затем откройте ./?token=badge_locked.',
        whereToLook: 'Новая вкладка с ?token=badge_locked.',
        expected: 'Сразу отображается экран блокировки устройства.',
      },
    ],
  },
  {
    id: 'final-report',
    number: '05',
    title: 'Итоговый отчёт участника и сохранение PNG',
    goal: 'Проверить условие открытия финала, визуальную диаграмму и скачивание карточки на смартфон.',
    steps: [
      {
        id: 's5-1',
        action: 'Убедитесь, что в #admin → «Сцена» активен этап 4 (не 5). Вкладка ?token=badge_test_01 уже содержит 10 / 10 ответов.',
        whereToLook: 'Пункт «Итоговый отчет зрелости» в списке этапов.',
        expected: 'Отчёт ещё закрыт с пояснением: «Все ответы сохранены. Отчет откроется по команде ведущего со сцены».',
      },
      {
        id: 's5-2',
        action: 'В #admin → «Сцена» нажмите «Код 5 · Финальный отчет».',
        whereToLook: 'Вкладка участника ?token=badge_test_01.',
        expected: 'Становится доступен «Итоговый отчет зрелости»: индекс защищённости %, статус уровня, радарная диаграмма на 10 осей, прогресс-бары, блоки «Критические пробелы», «Точки роста» (с детализацией СЗИ/харденинга) и «Переход на следующий уровень».',
      },
      {
        id: 's5-3',
        action: 'Нажмите «Сохранить отчет» и «Копировать».',
        whereToLook: 'Загрузки браузера и буфер обмена.',
        expected: 'Скачивается компактная PNG-карточка с токеном участника и диаграммой; в буфер обмена копируется текстовая сводка.',
      },
    ],
  },
  {
    id: 'projector',
    number: '06',
    title: 'Статистика зала для проектора',
    goal: 'Проверить обезличенную визуализацию голосования зала на большом экране.',
    steps: [
      {
        id: 's6-1',
        action: 'В #admin нажмите «Сгенерировать тестовый зал (24)» (есть на вкладках «Сцена», «Статистика зала» и «Экспорт CSV»).',
        whereToLook: 'Счётчик участников в верхней части админ-панели.',
        expected: 'Добавляются 24 тестовых бейджа (badge_001 .. badge_024) с реалистичным распределением ответов, включая 4-вариантные вопросы и матрицы СЗИ/харденинга.',
      },
      {
        id: 's6-2',
        action: 'Перейдите на вкладку «Статистика зала», попереключайте фильтры «Активный», «Этап 1»..«Этап 4», «Все 10», затем нажмите кнопку «Проектор».',
        whereToLook: 'KPI-карточки, горизонтальные процентные шкалы (0 / 1 / 2 б.) и полноэкранный режим.',
        expected: 'Отображаются точные проценты и количества ответивших по каждому вопросу. Кнопка «Проектор» раскрывает экран на всю ширину.',
      },
    ],
  },
  {
    id: 'admin-reports',
    number: '07',
    title: 'Детальные и коммерческие отчёты (#admin → Отчёты)',
    goal: 'Проверить все 4 режима аналитики для работы с клиентами и пресейла.',
    steps: [
      {
        id: 's7-1',
        action: 'Откройте вкладку «Отчёты» → подраздел «По гостю» (также проверьте быстрый переход кликом по токену или кнопке «Отчёт» в таблице «Устройства»).',
        whereToLook: 'Карточка гостя, радарная диаграмма и таблица всех 10 ответов.',
        expected: 'Видны выбранные варианты ответов, расшифровка СЗИ/харденинга, рекомендации и апсейл-пометки (при 2 б.). Работают кнопки «Сводка», «PNG» и «Скачать CSV».',
      },
      {
        id: 's7-2',
        action: 'Перейдите в подраздел «По блокам и сервисам». Переключайте фильтры этапов и нажмите «Копировать список» у одной из групп зрелости, затем «Выгрузить списки в CSV».',
        whereToLook: 'Разбивка каждого сервиса на 3 списка токенов: 0 б., 1 б. и 2 б.',
        expected: 'Токены сгруппированы без потерь и копируются построчно; CSV открывается с колонками списков токенов по каждому уровню.',
      },
      {
        id: 's7-3',
        action: 'Перейдите в «По нескольким токенам». Введите название (например, «Компания Альфа»), вставьте в поле быстрого ввода badge_001, badge_002, badge_003 и нажмите «Выбрать».',
        whereToLook: 'Средний индекс компании, разброс коллег (мин–макс %), таблица сравнения с колонкой Δ и блок «Точки расхождения».',
        expected: 'Выводится объединённая аналитика с выделением вопросов, где коллеги ответили по-разному. Доступны экспорты «Сводка», «PNG» и «CSV».',
      },
      {
        id: 's7-4',
        action: 'Перейдите в «Спрос на сервисы». Проверьте 5 блоков: воронку зрелости, рейтинг спроса (0+1 б.), детализацию СЗИ и харденинга, связки кросс-продаж и апсейл среди зрелых клиентов (вариант «В»).',
        whereToLook: 'Карточки сегментов, таблицы, кнопки «Копировать» и «CSV по типам СЗИ и харденингу».',
        expected: 'Все списки токенов соответствуют фильтрам; в апсейле отображаются участники с промежуточными вариантами (например, регулярный пентест без Red Teaming).',
      },
    ],
  },
  {
    id: 'export-cleanup',
    number: '08',
    title: 'Выгрузка для CRM и очистка после теста',
    goal: 'Убедиться в корректности Excel-кодировки и уметь очистить тестовые записи.',
    steps: [
      {
        id: 's8-1',
        action: 'Откройте вкладку «Экспорт CSV» и нажмите «Скачать CSV». Откройте файл в Microsoft Excel или текстовом редакторе.',
        whereToLook: 'Колонки и кириллица в столбце Maturity_Level.',
        expected: 'Колонки строго: Token, Q1..Q10, Total_Score, Maturity_Level. Благодаря UTF-8 BOM русские буквы отображаются корректно без «кракозябр».',
      },
      {
        id: 's8-2',
        action: 'Нажмите кнопку «Сбросить данные» в верхней панели #admin (доступна на любой вкладке) или «Очистить» на вкладке «Сцена». В открывшемся окне выберите «Удалить только тестовый зал» либо «Сбросить всё и начать с нуля».',
        whereToLook: 'Верхняя панель #admin, вкладки «Устройства» и «Статистика зала».',
        expected: 'Удаляются только тестовые записи (is_demo_seed) либо вся локальная база ответов, этап возвращается к 1 (или к 0 при включённой галочке), при необходимости сбрасывается и чек-лист #guide.',
      },
    ],
  },
];

const ALL_STEP_IDS = SCENARIOS.flatMap((s) => s.steps.map((st) => st.id));

function loadCheckedMap(): Record<string, boolean> {
  try {
    const raw = localStorage.getItem(CHECKLIST_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, boolean>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function TestingGuide({ onExitGuide }: TestingGuideProps) {
  const [checkedMap, setCheckedMap] = useState<Record<string, boolean>>(() => loadCheckedMap());

  const completedCount = useMemo(
    () => ALL_STEP_IDS.filter((id) => checkedMap[id]).length,
    [checkedMap],
  );
  const progressPct = Math.round((completedCount / ALL_STEP_IDS.length) * 100);

  const toggleStep = (id: string) => {
    setCheckedMap((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      try {
        localStorage.setItem(CHECKLIST_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const resetChecklist = () => {
    setCheckedMap({});
    try {
      localStorage.removeItem(CHECKLIST_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  const handlePrintPdf = () => {
    window.print();
  };

  const currentUrl =
    typeof window !== 'undefined' ? window.location.href.split('#')[0].split('?')[0] : '';

  return (
    <div className="min-h-[100dvh] flex flex-col">
      {/* Screen sticky header (hidden in print) */}
      <header className="no-print sticky top-0 z-30 h-14 bg-white/92 dark:bg-[#0f172a]/92 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-5xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onExitGuide}
            className="flex items-center gap-2.5 text-sm font-semibold text-slate-800 dark:text-slate-200 hover:text-slate-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[44px]"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            <BrandMark className="w-5 h-5 shrink-0" />
            <span className="hidden sm:inline">Кибер-Чек-Ап</span>
          </button>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <ThemeToggle compact />
            <a
              href="#admin"
              className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white transition-colors whitespace-nowrap min-h-[40px] inline-flex items-center px-2"
            >
              Админ (#admin)
            </a>
            <button
              type="button"
              onClick={handlePrintPdf}
              className="min-h-[38px] px-3.5 sm:px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white dark:bg-emerald-500 dark:hover:bg-emerald-400 dark:text-slate-950 font-semibold text-xs sm:text-sm inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors"
            >
              <Printer className="w-4 h-4 shrink-0" />
              <span>Скачать PDF</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-7 sm:py-10 space-y-8">
        {/* Print-only title header */}
        <div className="print-only border-b-2 border-slate-900 pb-4 mb-6">
          <p className="text-xs font-semibold text-slate-600 mb-1">
            Интерактивный чек-ап «Атакующий против Защитника» · Памятка для тестирования
          </p>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Инструкция по тестированию сервиса и методика расчёта показателей
          </h1>
          <p className="text-xs text-slate-600 mt-1.5">
            Адрес: {currentUrl || 'GitHub Pages'} · Пароль ведущего (#admin): 2026 ·{' '}
            {new Date().toLocaleDateString('ru-RU', {
              day: '2-digit',
              month: 'long',
              year: 'numeric',
            })}
          </p>
        </div>

        {/* Hero section */}
        <section className="no-print space-y-5">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400 mb-1.5">
                Памятка для коллег · Тестирование функционала и расчётов
              </p>
              <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-950 dark:text-slate-50 leading-tight text-balance">
                Инструкция по тестированию сервиса
              </h1>
              <p className="mt-2.5 text-sm sm:text-[15px] text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
                Пошаговый чек-лист проверки всех экранов, прав доступа, отчётов и полный разбор
                формул расчёта зрелости. Отмечайте пройденные шаги прямо на странице или скачайте
                документ в PDF кнопкой ниже.
              </p>
            </div>

            <div className="flex flex-wrap gap-2 shrink-0">
              <button
                type="button"
                onClick={handlePrintPdf}
                className="min-h-[44px] px-5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white dark:bg-emerald-500 dark:hover:bg-emerald-400 dark:text-slate-950 font-semibold text-sm inline-flex items-center gap-2 cursor-pointer transition-colors"
              >
                <Printer className="w-4 h-4" />
                <span>Сохранить в PDF</span>
              </button>
            </div>
          </div>

          {/* Interactive progress bar */}
          <div className="rounded-2xl bg-white dark:bg-[#151f33] border border-slate-200 dark:border-slate-700/70 shadow-sm dark:shadow-none p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="text-slate-600 dark:text-slate-300 font-medium">Прогресс прохождения чек-листа</span>
                <span className="font-mono tabular-nums text-emerald-700 dark:text-emerald-400 font-semibold">
                  {completedCount} / {ALL_STEP_IDS.length} ({progressPct}%)
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-[#0f172a] overflow-hidden">
                <div
                  className="h-full rounded-full bg-emerald-500 transition-all duration-200"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            <button
              type="button"
              onClick={resetChecklist}
              disabled={completedCount === 0}
              className="min-h-[40px] px-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed text-xs dark:text-slate-200 inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Сбросить отметки</span>
            </button>
          </div>
        </section>

        {/* Quick reference strip */}
        <section className="print-surface print-break-avoid rounded-2xl bg-white dark:bg-[#151f33] border border-slate-200 dark:border-slate-700/70 shadow-sm dark:shadow-none p-5 sm:p-6">
          <h2 className="print-text-dark text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 mb-3">
            Быстрые параметры для входа
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
            <div className="print-subtle-bg rounded-xl bg-slate-50 dark:bg-[#0f172a]/70 border border-slate-200 dark:border-slate-800 p-3.5">
              <p className="print-text-muted text-xs text-slate-500 dark:text-slate-400">Режим гостя (демо)</p>
              <p className="print-text-dark font-mono text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100 mt-1">
                Без параметров URL
              </p>
              <p className="print-text-muted text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Токен: guest_demo</p>
            </div>
            <div className="print-subtle-bg rounded-xl bg-slate-50 dark:bg-[#0f172a]/70 border border-slate-200 dark:border-slate-800 p-3.5">
              <p className="print-text-muted text-xs text-slate-500 dark:text-slate-400">Вход по QR-бейджу</p>
              <p className="print-text-dark font-mono text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100 mt-1">
                ?token=badge_001
              </p>
              <p className="print-text-muted text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                Без ФИО, телефона и email
              </p>
            </div>
            <div className="print-subtle-bg rounded-xl bg-slate-50 dark:bg-[#0f172a]/70 border border-slate-200 dark:border-slate-800 p-3.5">
              <p className="print-text-muted text-xs text-slate-500 dark:text-slate-400">Пульт ведущего</p>
              <p className="print-text-dark font-mono text-xs sm:text-sm font-semibold text-emerald-700 dark:text-emerald-400 mt-1">
                #admin
              </p>
              <p className="print-text-muted text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Пароль: 2026</p>
            </div>
            <div className="print-subtle-bg rounded-xl bg-slate-50 dark:bg-[#0f172a]/70 border border-slate-200 dark:border-slate-800 p-3.5">
              <p className="print-text-muted text-xs text-slate-500 dark:text-slate-400">Эта инструкция</p>
              <p className="print-text-dark font-mono text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100 mt-1">
                #guide
              </p>
              <p className="print-text-muted text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                Печать / PDF через браузер
              </p>
            </div>
          </div>

          <div className="print-subtle-bg mt-4 pt-4 border-t border-slate-200 dark:border-slate-700/60 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            <span className="print-text-dark font-semibold text-amber-800 dark:text-amber-300">
              Важно про Этап 1 (прототип):
            </span>{' '}
            сейчас данные хранятся локально в браузере (<span className="font-mono">localStorage</span>{' '}
            + <span className="font-mono">BroadcastChannel</span>), поэтому синхронизация этапов в
            реальном времени работает между вкладками <strong>одного браузера на одном устройстве</strong>.
            Общая база между разными смартфонами участников включается на Этапе 2 при подключении
            Supabase.
          </div>
        </section>

        {/* Jump links (screen only, button scroll keeps #guide hash intact) */}
        <nav
          aria-label="Навигация по разделам инструкции"
          className="no-print flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500 dark:text-slate-400 pb-2 border-b border-slate-200 dark:border-slate-800"
        >
          {(
            [
              ['scenarios', 'Сценарии тестирования (8 блоков)'],
              ['formulas', 'Логика и формулы расчётов'],
              ['matrix-rules', 'Матрицы СЗИ и харденинга'],
              ['reports-logic', 'Формулы аналитики и отчётов'],
              ['target-changes', 'Целевые изменения (Этапы 2–3)'],
            ] as [string, string][]
          ).map(([id, label], idx) => (
            <span key={id} className="inline-flex items-center gap-4">
              {idx > 0 && <span aria-hidden="true">·</span>}
              <button
                type="button"
                onClick={() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })}
                className="hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors cursor-pointer"
              >
                {label}
              </button>
            </span>
          ))}
        </nav>

        {/* PART 1: TESTING SCENARIOS */}
        <section id="scenarios" className="space-y-5">
          <div>
            <h2 className="print-text-dark text-xl sm:text-2xl font-extrabold text-slate-950 dark:text-slate-50">
              Часть 1. Пошаговые сценарии тестирования
            </h2>
            <p className="print-text-muted text-sm text-slate-500 dark:text-slate-400 mt-1">
              Пройдите сценарии 01–08 по порядку, чтобы проверить весь функционал со стороны гостя
              и ведущего.
            </p>
          </div>

          <div className="space-y-5">
            {SCENARIOS.map((scenario) => {
              const doneInScenario = scenario.steps.filter((st) => checkedMap[st.id]).length;
              return (
                <article
                  key={scenario.id}
                  className="print-surface print-break-avoid rounded-2xl bg-white dark:bg-[#151f33] border border-slate-200 dark:border-slate-700/70 shadow-sm dark:shadow-none p-5 sm:p-6"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-4 pb-3 border-b border-slate-200 dark:border-slate-700/60">
                    <div>
                      <p className="print-text-muted text-xs font-mono text-emerald-700 dark:text-emerald-400 mb-0.5">
                        Сценарий {scenario.number}
                        <span className="no-print text-slate-500">
                          {' '}
                          · {doneInScenario}/{scenario.steps.length}
                        </span>
                      </p>
                      <h3 className="print-text-dark text-lg font-bold text-slate-900 dark:text-slate-100">
                        {scenario.title}
                      </h3>
                      <p className="print-text-muted text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
                        {scenario.goal}
                      </p>
                    </div>

                    {scenario.badgeHref && (
                      <a
                        href={scenario.badgeHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="no-print min-h-[38px] px-3 rounded-lg bg-slate-100 hover:bg-slate-200 text-emerald-700 dark:bg-slate-800 dark:hover:bg-slate-700 text-xs font-medium dark:text-emerald-300 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 self-start"
                      >
                        <span>{scenario.badgeLabel}</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>

                  <div className="divide-y divide-slate-200 dark:divide-slate-800/80">
                    {scenario.steps.map((step) => {
                      const isDone = Boolean(checkedMap[step.id]);
                      return (
                        <div key={step.id} className="py-3.5 first:pt-1 last:pb-0 flex gap-3.5">
                          <button
                            type="button"
                            onClick={() => toggleStep(step.id)}
                            className="no-print mt-0.5 text-slate-500 dark:text-slate-400 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors cursor-pointer shrink-0 h-6 w-6 flex items-center justify-center"
                            aria-label={isDone ? 'Снять отметку' : 'Отметить шаг выполненным'}
                          >
                            {isDone ? (
                              <CheckSquare className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />
                            ) : (
                              <Square className="w-5 h-5" />
                            )}
                          </button>

                          {/* Print checkbox box */}
                          <span
                            className="print-only mt-1 w-3.5 h-3.5 border border-slate-700 inline-block shrink-0"
                            aria-hidden="true"
                          />

                          <div className="flex-1 min-w-0 space-y-1">
                            <p
                              className={`print-text-dark text-sm leading-relaxed ${
                                isDone ? 'text-slate-500 dark:text-slate-400 line-through decoration-slate-400 dark:decoration-slate-600' : 'text-slate-900 dark:text-slate-100'
                              }`}
                            >
                              {step.action}
                            </p>
                            <p className="print-text-muted text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                              <span className="print-text-dark font-semibold text-slate-600 dark:text-slate-300">
                                Где смотреть:
                              </span>{' '}
                              {step.whereToLook}
                            </p>
                            <p className="print-text-muted text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                              <span className="print-text-dark font-semibold text-emerald-700 dark:text-emerald-400">
                                Ожидаемый результат:
                              </span>{' '}
                              {step.expected}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* PART 2: SCORING LOGIC AND FORMULAS */}
        <section id="formulas" className="print-page-break space-y-6 pt-2">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Calculator className="w-5 h-5 text-emerald-700 dark:text-emerald-400 no-print" />
              <h2 className="print-text-dark text-xl sm:text-2xl font-extrabold text-slate-950 dark:text-slate-50">
                Часть 2. Логика и формулы расчёта показателей
              </h2>
            </div>
            <p className="print-text-muted text-sm text-slate-500 dark:text-slate-400">
              Ниже приведены точные формулы и пороговые правила, заложенные в приложении для оценки
              участников, групп и зала.
            </p>
          </div>

          {/* 2.1 Base question scoring & Maturity Index */}
          <div className="print-surface print-break-avoid rounded-2xl bg-white dark:bg-[#151f33] border border-slate-200 dark:border-slate-700/70 shadow-sm dark:shadow-none p-5 sm:p-6 space-y-4">
            <h3 className="print-text-dark text-lg font-bold text-slate-900 dark:text-slate-100">
              1. Баллы за вопросы, итоговый балл и Индекс защищённости
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[540px] text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-700/70 print-text-muted text-slate-500 dark:text-slate-400">
                    <th className="py-2 pr-4">Показатель</th>
                    <th className="py-2 pr-4">Формула расчёта</th>
                    <th className="py-2">Пояснение</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800/80">
                  <tr>
                    <td className="py-3 pr-4 print-text-dark font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      Обычный вопрос
                    </td>
                    <td className="py-3 pr-4 font-mono text-xs print-text-dark text-emerald-800 dark:text-emerald-300">
                      А = 0 · Б = 1 · В = 2 · (Г = 2)
                    </td>
                    <td className="py-3 print-text-muted text-slate-600 dark:text-slate-300">
                      В вопросах с 4 вариантами (Q1, Q3, Q4, Q6, Q8) оба варианта «В» и «Г» дают 2
                      балла, но «В» дополнительно помечается флагом <span className="font-mono">upsellNote</span>{' '}
                      (потенциал апсейла до следующего уровня, например Red Teaming).
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 print-text-dark font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      Total_Score
                    </td>
                    <td className="py-3 pr-4 font-mono text-xs print-text-dark text-emerald-800 dark:text-emerald-300">
                      Σ score(Q1..Q10), от 0 до 20
                    </td>
                    <td className="py-3 print-text-muted text-slate-600 dark:text-slate-300">
                      Сумма баллов по всем 10 направлениям. Неотвеченные вопросы в сумме дают 0.
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 print-text-dark font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      Индекс защищённости
                    </td>
                    <td className="py-3 pr-4 font-mono text-xs print-text-dark text-emerald-800 dark:text-emerald-300">
                      round((Total_Score / 20) × 100)%
                    </td>
                    <td className="py-3 print-text-muted text-slate-600 dark:text-slate-300">
                      Округляется до целого процента. Например, 13 баллов → 65%.
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 print-text-dark font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      Радарная диаграмма
                    </td>
                    <td className="py-3 pr-4 font-mono text-xs print-text-dark text-emerald-800 dark:text-emerald-300">
                      0→14% · 1→56% · 2→100% радиуса
                    </td>
                    <td className="py-3 print-text-muted text-slate-600 dark:text-slate-300">
                      Смещение нуля на 14% не даёт точкам с 0 баллов слипаться в центре диаграммы.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="pt-2">
              <p className="print-text-dark text-xs font-semibold text-slate-800 dark:text-slate-200 mb-2">
                Шкала уровней зрелости (Maturity_Level):
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs sm:text-sm">
                <div className="print-subtle-bg rounded-xl bg-red-500/5 dark:bg-[#0f172a]/70 border border-red-500/40 dark:border-red-500/35 p-3.5">
                  <p className="font-bold text-red-500">Базовый уровень</p>
                  <p className="font-mono print-text-dark text-slate-800 dark:text-slate-200 mt-0.5 tabular-nums">
                    0–7 баллов (0%–35%)
                  </p>
                  <p className="print-text-muted text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Высокий риск атаки. Фокус на быстрые победы и закрытие критических пробелов.
                  </p>
                </div>
                <div className="print-subtle-bg rounded-xl bg-amber-500/5 dark:bg-[#0f172a]/70 border border-amber-500/40 dark:border-amber-500/35 p-3.5">
                  <p className="font-bold text-amber-500">Развивающийся уровень</p>
                  <p className="font-mono print-text-dark text-slate-800 dark:text-slate-200 mt-0.5 tabular-nums">
                    8–14 баллов (40%–70%)
                  </p>
                  <p className="print-text-muted text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Базовая защита есть, но остаются слепые зоны. Фокус на тюнинг и процессы.
                  </p>
                </div>
                <div className="print-subtle-bg rounded-xl bg-emerald-500/5 dark:bg-[#0f172a]/70 border border-emerald-500/45 dark:border-emerald-500/35 p-3.5">
                  <p className="font-bold text-emerald-500">Зрелая защита</p>
                  <p className="font-mono print-text-dark text-slate-800 dark:text-slate-200 mt-0.5 tabular-nums">
                    15–20 баллов (75%–100%)
                  </p>
                  <p className="print-text-muted text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Системный подход к ИБ. Фокус на Red Teaming и регулярную проверку отклика.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* 2.2 Matrix scoring rules (Q7 & Q9) */}
          <div
            id="matrix-rules"
            className="print-surface print-break-avoid rounded-2xl bg-white dark:bg-[#151f33] border border-slate-200 dark:border-slate-700/70 shadow-sm dark:shadow-none p-5 sm:p-6 space-y-4"
          >
            <h3 className="print-text-dark text-lg font-bold text-slate-900 dark:text-slate-100">
              2. Авторасчёт баллов для матриц СЗИ (Q7) и харденинга (Q9)
            </h3>

            <p className="print-text-muted text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Каждая позиция в матрице оценивается отдельно: <span className="font-mono">Нет / По умолч. = 0</span>,{' '}
              <span className="font-mono">Из коробки / Базовый = 1</span>,{' '}
              <span className="font-mono">Отлажен / CIS/ФСТЭК = 2</span>. Среднее значение{' '}
              <span className="font-mono">avg = Σ(оценок) / N_заполненных</span> переводится в общий
              балл вопроса по порогам:
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs sm:text-sm font-mono tabular-nums">
              <div className="print-subtle-bg rounded-xl bg-slate-50 dark:bg-[#0f172a]/70 border border-slate-200 dark:border-slate-700/70 p-3.5">
                <p className="text-red-500 font-bold">0 баллов</p>
                <p className="print-text-dark text-slate-900 dark:text-slate-100 mt-1">avg &lt; 0.70</p>
              </div>
              <div className="print-subtle-bg rounded-xl bg-slate-50 dark:bg-[#0f172a]/70 border border-slate-200 dark:border-slate-700/70 p-3.5">
                <p className="text-amber-500 font-bold">1 балл</p>
                <p className="print-text-dark text-slate-900 dark:text-slate-100 mt-1">0.70 ≤ avg &lt; 1.45</p>
              </div>
              <div className="print-subtle-bg rounded-xl bg-slate-50 dark:bg-[#0f172a]/70 border border-slate-200 dark:border-slate-700/70 p-3.5">
                <p className="text-emerald-500 font-bold">2 балла</p>
                <p className="print-text-dark text-slate-900 dark:text-slate-100 mt-1">avg ≥ 1.45</p>
              </div>
            </div>

            <div className="print-subtle-bg rounded-xl bg-slate-50 dark:bg-[#0f172a]/60 border border-slate-200 dark:border-slate-800 p-4 text-xs sm:text-sm space-y-1.5">
              <p className="print-text-dark font-semibold text-slate-900 dark:text-slate-100">
                Пример расчёта для Q7 (6 классов СЗИ: NGFW, SIEM, EDR, WAF, DLP, PAM):
              </p>
              <p className="print-text-muted text-slate-600 dark:text-slate-300 font-mono text-xs">
                NGFW (Отлажен = 2) + SIEM (Из коробки = 1) + EDR (Из коробки = 1) + WAF (Нет = 0) +
                DLP (Нет = 0) + PAM (Нет = 0) = 4
              </p>
              <p className="print-text-muted text-slate-600 dark:text-slate-300 font-mono text-xs">
                avg = 4 / 6 = 0.67 &lt; 0.70 → итоговая оценка Q7 = 0 баллов (критический пробел)
              </p>
              <p className="print-text-muted text-xs text-slate-500 dark:text-slate-400">
                Примечание: если гость отметил не все позиции, среднее считается только по
                заполненным строкам (незаполненные позиции не искажают знаменатель). Для Q9
                аналогично участвуют 4 контура: ОС, Active Directory, СУБД, Контейнеры.
              </p>
            </div>
          </div>

          {/* 2.3 Reports, Hall Stats, Merged Company & Sales Analytics */}
          <div
            id="reports-logic"
            className="print-surface print-break-avoid rounded-2xl bg-white dark:bg-[#151f33] border border-slate-200 dark:border-slate-700/70 shadow-sm dark:shadow-none p-5 sm:p-6 space-y-4"
          >
            <h3 className="print-text-dark text-lg font-bold text-slate-900 dark:text-slate-100">
              3. Формулы статистики зала, объединённого отчёта и коммерческой аналитики
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-700/70 print-text-muted text-slate-500 dark:text-slate-400">
                    <th className="py-2 pr-4">Метрика</th>
                    <th className="py-2 pr-4">Формула</th>
                    <th className="py-2">Условия и особенности</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800/80">
                  <tr>
                    <td className="py-3 pr-4 print-text-dark font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      Доли 0 / 1 / 2 б. по вопросу
                    </td>
                    <td className="py-3 pr-4 font-mono text-xs print-text-dark text-emerald-800 dark:text-emerald-300">
                      p0 = round(c0/n × 100); p1 = round(c1/n × 100); p2 = max(0, 100 − p0 − p1)
                    </td>
                    <td className="py-3 print-text-muted text-slate-600 dark:text-slate-300">
                      Знаменатель <span className="font-mono">n = c0 + c1 + c2</span> (только
                      ответившие). Остаток для <span className="font-mono">p2</span> гарантирует
                      ровную сумму 100%.
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 print-text-dark font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      Средний балл сервиса
                    </td>
                    <td className="py-3 pr-4 font-mono text-xs print-text-dark text-emerald-800 dark:text-emerald-300">
                      (c1 + 2 × c2) / n
                    </td>
                    <td className="py-3 print-text-muted text-slate-600 dark:text-slate-300">
                      Значение от 0.00 до 2.00 по ответившим участникам.
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 print-text-dark font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      Средний индекс зала
                    </td>
                    <td className="py-3 pr-4 font-mono text-xs print-text-dark text-emerald-800 dark:text-emerald-300">
                      round((mean(Total_Score) / 20) × 100)%
                    </td>
                    <td className="py-3 print-text-muted text-slate-600 dark:text-slate-300">
                      Учитываются только участники, давшие минимум 1 ответ (пустые регистрации не
                      занижают статистику зала).
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 print-text-dark font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      Средний уровень блока (этапа)
                    </td>
                    <td className="py-3 pr-4 font-mono text-xs print-text-dark text-emerald-800 dark:text-emerald-300">
                      round(Σ(баллов этапа) / (N_ответов × 2) × 100)%
                    </td>
                    <td className="py-3 print-text-muted text-slate-600 dark:text-slate-300">
                      Позволяет сравнить сложность этапов 1–4 независимо от количества вопросов в
                      этапе.
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 print-text-dark font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      Объединение компании (Δ)
                    </td>
                    <td className="py-3 pr-4 font-mono text-xs print-text-dark text-emerald-800 dark:text-emerald-300">
                      avgScore = mean(баллы); Δ = max − min
                    </td>
                    <td className="py-3 print-text-muted text-slate-600 dark:text-slate-300">
                      Расхождение фиксируется при <span className="font-mono">Δ ≥ 1</span>. Уровень
                      зрелости группы считается по <span className="font-mono">round(avgTotalScore)</span>.
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 print-text-dark font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      Целевой охват спроса (0+1)
                    </td>
                    <td className="py-3 pr-4 font-mono text-xs print-text-dark text-emerald-800 dark:text-emerald-300">
                      round((c0 + c1) / n × 100)%
                    </td>
                    <td className="py-3 print-text-muted text-slate-600 dark:text-slate-300">
                      Рейтинг «Спрос на сервисы» сортируется сначала по охвату{' '}
                      <span className="font-mono">0+1</span>, при равенстве — по доле горячих{' '}
                      <span className="font-mono">0 б.</span>
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 print-text-dark font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      Связки кросс-продаж
                    </td>
                    <td className="py-3 pr-4 font-mono text-xs print-text-dark text-emerald-800 dark:text-emerald-300">
                      score(A) ≤ 1 И score(B) ≤ 1
                    </td>
                    <td className="py-3 print-text-muted text-slate-600 dark:text-slate-300">
                      В знаменатель доли попадают только токены, ответившие на оба вопроса связки
                      (eligible).
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 print-text-dark font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      Апсейл при 2 баллах
                    </td>
                    <td className="py-3 pr-4 font-mono text-xs print-text-dark text-emerald-800 dark:text-emerald-300">
                      answer_options[Q] === key(вариант В)
                    </td>
                    <td className="py-3 print-text-muted text-slate-600 dark:text-slate-300">
                      Отбирает зрелых клиентов с промежуточным вариантом (например, регулярный
                      пентест без Red Teaming).
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* 2.4 Access Rules: Device Lock & Final Report */}
          <div className="print-surface print-break-avoid rounded-2xl bg-white dark:bg-[#151f33] border border-slate-200 dark:border-slate-700/70 shadow-sm dark:shadow-none p-5 sm:p-6 space-y-3">
            <h3 className="print-text-dark text-lg font-bold text-slate-900 dark:text-slate-100">
              4. Правила доступа: Device Lock и открытие финала
            </h3>
            <ul className="space-y-2 text-xs sm:text-sm print-text-muted text-slate-600 dark:text-slate-300 list-disc pl-5 leading-relaxed">
              <li>
                <span className="print-text-dark font-semibold text-slate-900 dark:text-slate-100">Токен свободен</span>{' '}
                (нет записи в хранилище) → создаётся запись, текущему браузеру выдаётся случайный
                UUID (<span className="font-mono">app_device_id</span>) и привязывается к токену.
              </li>
              <li>
                <span className="print-text-dark font-semibold text-slate-900 dark:text-slate-100">
                  Токен сброшен админом
                </span>{' '}
                (<span className="font-mono">device_id = null</span>) → при следующем открытии
                ссылки бейдж привязывается к новому устройству, все ранее данные ответы сохраняются.
              </li>
              <li>
                <span className="print-text-dark font-semibold text-slate-900 dark:text-slate-100">
                  Device ID совпадает
                </span>{' '}
                → вход разрешён, вкладку можно закрывать и открывать повторно.
              </li>
              <li>
                <span className="print-text-dark font-semibold text-slate-900 dark:text-slate-100">
                  Device ID отличается
                </span>{' '}
                → вход блокируется с экраном передачи сессии через стойку регистрации.
              </li>
              <li>
                <span className="print-text-dark font-semibold text-slate-900 dark:text-slate-100">
                  Условие открытия итогового отчёта участника
                </span>{' '}
                → одновременно <span className="font-mono">unlocked_stage = 5</span> (админ открыл
                финал) <strong>И</strong> <span className="font-mono">отвечено 10 из 10 вопросов</span>.
              </li>
            </ul>
          </div>
        </section>

        {/* PART 3: TARGET CHANGES FOR STAGE 2 (SUPABASE) & STAGE 3 (PROD) */}
        <section id="target-changes" className="print-page-break space-y-5 pt-2">
          <div>
            <h2 className="print-text-dark text-xl sm:text-2xl font-extrabold text-slate-950 dark:text-slate-50">
              Часть 3. Целевые изменения при переходе к продакшену
            </h2>
            <p className="print-text-muted text-sm text-slate-500 dark:text-slate-400 mt-1">
              Что изменится относительно текущего прототипа (Этап 1) при запуске многопользовательского
              теста на смартфонах коллег (Этап 2) и перед мероприятием на корпоративном контуре РФ
              (Этап 3).
            </p>
          </div>

          <div className="print-surface print-break-avoid rounded-2xl bg-white dark:bg-[#151f33] border border-slate-200 dark:border-slate-700/70 shadow-sm dark:shadow-none p-5 sm:p-6">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-700/70 print-text-muted text-slate-500 dark:text-slate-400">
                    <th className="py-2.5 pr-4 whitespace-nowrap">Область</th>
                    <th className="py-2.5 pr-4">Сейчас (Этап 1 — прототип)</th>
                    <th className="py-2.5">Целевой вариант (Этапы 2–3 — бой)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800/80 align-top">
                  <tr>
                    <td className="py-3.5 pr-4 print-text-dark font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      Регистрация по QR-бейджу
                    </td>
                    <td className="py-3.5 pr-4 print-text-muted text-slate-600 dark:text-slate-300">
                      Токен задаётся вручную через <span className="font-mono">?token=...</span>; при
                      отсутствии параметра включается демо-токен <span className="font-mono">guest_demo</span>.
                      Любой придуманный токен создаётся автоматически.
                    </td>
                    <td className="py-3.5 print-text-muted text-slate-800 dark:text-slate-200">
                      Индивидуальные QR-коды печатаются на бейджах гостей с предгенерированными
                      непредсказуемыми токенами. Сервер проверяет токен по белому списку выданных
                      бейджей (защита от подбора и накрутки); демо-режим отключается на мероприятии.
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3.5 pr-4 print-text-dark font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      Проверка занятости токена и Device Lock
                    </td>
                    <td className="py-3.5 pr-4 print-text-muted text-slate-600 dark:text-slate-300">
                      Привязка <span className="font-mono">token → app_device_id</span> проверяется
                      локально в <span className="font-mono">localStorage</span> одного браузера.
                      Для проверки блокировки используется кнопка симуляции в админке.
                    </td>
                    <td className="py-3.5 print-text-muted text-slate-800 dark:text-slate-200">
                      Атомарная серверная проверка занятости токена в БД (транзакция / уникальный
                      RPC-запрос): два разных смартфона не смогут занять один бейдж даже при
                      одновременном сканировании. Сброс привязки фиксируется в журнале действий
                      стойки регистрации с сохранением ответов гостя.
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3.5 pr-4 print-text-dark font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      Переключение этапов и проектор
                    </td>
                    <td className="py-3.5 pr-4 print-text-muted text-slate-600 dark:text-slate-300">
                      Синхронизация через <span className="font-mono">BroadcastChannel</span> и{' '}
                      <span className="font-mono">localStorage</span> только между вкладками одного
                      браузера на одном устройстве.
                    </td>
                    <td className="py-3.5 print-text-muted text-slate-800 dark:text-slate-200">
                      Мгновенная рассылка состояния <span className="font-mono">unlocked_stage</span>{' '}
                      на все смартфоны зала через Supabase Realtime (Этап 2) или WebSocket/SSE
                      сервера в РФ (Этап 3) + резервный polling при нестабильной связи 4G.
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3.5 pr-4 print-text-dark font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      Хранение ответов и матриц
                    </td>
                    <td className="py-3.5 pr-4 print-text-muted text-slate-600 dark:text-slate-300">
                      Все данные, включая <span className="font-mono">answer_options</span> и
                      матрицы СЗИ/харденинга (<span className="font-mono">answer_details</span>),
                      живут локально в браузере; есть генератор 24 тестовых бейджей.
                    </td>
                    <td className="py-3.5 print-text-muted text-slate-800 dark:text-slate-200">
                      Единая таблица <span className="font-mono">participants</span> на сервере
                      (поля <span className="font-mono">answers</span>,{' '}
                      <span className="font-mono">answer_options</span>,{' '}
                      <span className="font-mono">answer_details</span> в JSONB). Генератор
                      тестового зала и кнопки полной очистки скрываются в боевой сборке.
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3.5 pr-4 print-text-dark font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      Доступ к админке и роли
                    </td>
                    <td className="py-3.5 pr-4 print-text-muted text-slate-600 dark:text-slate-300">
                      Вход по клиентскому паролю <span className="font-mono">2026</span>; все
                      разделы (управление сценой, сброс устройств, отчёты, очистка) доступны одной
                      роли.
                    </td>
                    <td className="py-3.5 print-text-muted text-slate-800 dark:text-slate-200">
                      Серверная авторизация и разделение ролей: <strong>Ведущий</strong>{' '}
                      (переключение этапов и проектор), <strong>Стойка регистрации</strong>{' '}
                      (только проверка и сброс Device Lock), <strong>Аналитик / Пресейл</strong>{' '}
                      (детальные отчёты и экспорт CRM).
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3.5 pr-4 print-text-dark font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      Интеграция с CRM и компаниями
                    </td>
                    <td className="py-3.5 pr-4 print-text-muted text-slate-600 dark:text-slate-300">
                      Ручное объединение гостей из одной компании в отчётах по списку токенов и
                      ручная выгрузка CSV-файлов.
                    </td>
                    <td className="py-3.5 print-text-muted text-slate-800 dark:text-slate-200">
                      Опциональная связка обезличенных токенов с регистрационной базой на стороне
                      организатора (строго вне публичного веб-приложения для соблюдения 152-ФЗ) и
                      автоматическое формирование PDF/презентаций по компании после мероприятия.
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3.5 pr-4 print-text-dark font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      Инфраструктура и 152-ФЗ
                    </td>
                    <td className="py-3.5 pr-4 print-text-muted text-slate-600 dark:text-slate-300">
                      Статический хостинг на GitHub Pages; сетевые запросы к БД не выполняются.
                    </td>
                    <td className="py-3.5 print-text-muted text-slate-800 dark:text-slate-200">
                      <strong>Этап 2:</strong> GitHub Pages + Supabase (облачный тест со
                      смартфонов коллег). <strong>Этап 3:</strong> перенос бэкенда и БД на
                      корпоративный российский контур без внешних зависимостей (шрифты и статика
                      раздаются локально), полное отсутствие персональных данных.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="print-surface print-break-avoid grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="print-subtle-bg rounded-2xl bg-white dark:bg-[#151f33] border border-slate-200 dark:border-slate-700/70 shadow-sm dark:shadow-none p-5">
              <p className="print-text-muted text-xs font-mono text-emerald-700 dark:text-emerald-400 mb-1">
                Этап 2 · Полевой тест
              </p>
              <h3 className="print-text-dark text-base font-bold text-slate-900 dark:text-slate-100 mb-1.5">
                GitHub Pages + Supabase
              </h3>
              <p className="print-text-muted text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Замена слоя хранения на <span className="font-mono">@supabase/supabase-js</span>,
                включение Realtime-подписки и проверка реального Device Lock с двух разных
                смартфонов, а также нагрузка одновременным голосованием коллег.
              </p>
            </div>
            <div className="print-subtle-bg rounded-2xl bg-white dark:bg-[#151f33] border border-slate-200 dark:border-slate-700/70 shadow-sm dark:shadow-none p-5">
              <p className="print-text-muted text-xs font-mono text-amber-700 dark:text-amber-400 mb-1">
                Этап 3 · Продакшен (РФ)
              </p>
              <h3 className="print-text-dark text-base font-bold text-slate-900 dark:text-slate-100 mb-1.5">
                Корпоративный контур и печать QR
              </h3>
              <p className="print-text-muted text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Генерация пула токенов под тираж бейджей, белый список на сервере, серверная
                авторизация ролей, журнал сбросов устройств и локальная раздача всех ресурсов
                (включая шрифты) из российского сервера.
              </p>
            </div>
          </div>
        </section>

        {/* Bottom CTA (screen only) */}
        <div className="no-print pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={onExitGuide}
            className="min-h-[44px] px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-sm dark:text-slate-200 inline-flex items-center gap-2 cursor-pointer transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Вернуться к игре</span>
          </button>

          <button
            type="button"
            onClick={handlePrintPdf}
            className="min-h-[44px] px-5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white dark:bg-emerald-500 dark:hover:bg-emerald-400 dark:text-slate-950 font-semibold text-sm inline-flex items-center gap-2 cursor-pointer transition-colors"
          >
            <Printer className="w-4 h-4" />
            <span>Скачать инструкцию в PDF</span>
          </button>
        </div>
      </main>
    </div>
  );
}
