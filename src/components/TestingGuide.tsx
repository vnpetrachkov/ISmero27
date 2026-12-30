import {
  ArrowLeft,
  Calculator,
  ExternalLink,
  MessageSquareText,
  Printer,
  Shield,
  SlidersHorizontal,
} from 'lucide-react';
import { BrandMark } from './BrandMark';
import { ThemeToggle } from './ThemeToggle';

interface TestingGuideProps {
  onExitGuide: () => void;
}

interface WalkthroughStep {
  action: string;
  result: string;
}

interface WalkthroughSection {
  id: string;
  number: string;
  title: string;
  role: 'Гость' | 'Ведущий' | 'Обе роли';
  summary: string;
  badgeHref?: string;
  badgeLabel?: string;
  steps: WalkthroughStep[];
  feedbackHint: string;
}

const WALKTHROUGH_SECTIONS: WalkthroughSection[] = [
  {
    id: 'guest-entry',
    number: '01',
    title: 'Первый вход и экран участника',
    role: 'Гость',
    summary:
      'Посмотрите, как гость конференции открывает игру со смартфона без регистрации и сбора персональных данных.',
    badgeHref: './?token=badge_demo_01',
    badgeLabel: 'Открыть пример гостя (?token=badge_demo_01)',
    steps: [
      {
        action: 'Откройте главную страницу приложения без параметров в адресе.',
        result:
          'Появится демо-режим (токен guest_demo) с понятной плашкой сверху. Никаких форм ФИО, телефона, почты или названия компании нет — это соответствует 152-ФЗ.',
      },
      {
        action: 'Перейдите по ссылке с параметром ?token=badge_demo_01 (имитация сканирования QR-кода на бейдже).',
        result:
          'Загружается отдельная сессия участника. В верхней шапке отображается прогресс (X / 10), переключатель светлой и тёмной темы и переход в пульт ведущего.',
      },
    ],
    feedbackHint:
      'Оцените, понятно ли новичку с первых секунд, что от него требуется и насколько удобно читать экран со смартфона.',
  },
  {
    id: 'stage-control',
    number: '02',
    title: 'Управление ходом игры со сцены',
    role: 'Обе роли',
    summary:
      'Ведущий управляет темпом конференции: участники отвечают не сразу на всё, а синхронно с выступлением.',
    steps: [
      {
        action: 'Откройте во второй вкладке того же браузера раздел «Админ» (#admin) и введите пароль 2026.',
        result:
          'Откроется пульт ведущего с пятью вкладками: «Сцена», «Статистика зала», «Устройства», «Отчёты» и «Экспорт CSV».',
      },
      {
        action: 'Расположите вкладку гостя и вкладку #admin рядом. На вкладке «Сцена» нажмите по очереди коды 0, 1, 2, 3, 4.',
        result:
          'На вкладке гостя без перезагрузки страницы закрываются или открываются этапы: код 0 прячет все вопросы за экраном ожидания, коды 1–4 постепенно открывают раунды, а будущие этапы остаются под замком.',
      },
    ],
    feedbackHint:
      'Посмотрите, комфортно ли ведущему переключать этапы со сцены и понятны ли подписи закрытых раундов на экране гостя.',
  },
  {
    id: 'questions-and-matrices',
    number: '03',
    title: 'Вопросы, ИБ-адвент (СЗИ), воркшоп VM и стенд фишинга',
    role: 'Гость',
    summary:
      'В сервисе предусмотрены не только базовые ответы 0/1/2, но и интерактивные механики для обсуждения со сцены.',
    steps: [
      {
        action: 'Пройдите вопросы этапов 1–4. В вопросах с 4 вариантами (Q1, Q3, Q4, Q6, Q8, Q10) сравните формулировки «В» и «Г».',
        result:
          'Оба варианта дают 2 из 2 баллов, но при наличии метки апсейла (например, Q3 без Red Teaming или Q8 «непрерывный контроль защищённости») выводится подсказка следующего шага развития.',
      },
      {
        action: 'В вопросе 7 («Внедрение и тюнинг СЗИ») заполните матрицу по 6 классам (NGFW, SIEM, EDR, WAF, DLP, PAM), покликайте карточки «ИБ-адвент» и отметьте блокеры в чекбокс-опросе.',
        result:
          'Балл Q7 рассчитывается автоматически по матрице. Клик по классу в «ИБ-адвенте» раскрывает его назначение, услуги тюнинга/аудита и квартальную скидку. Чекбоксы обстоятельств сохраняются отдельно (szi_blockers) и не влияют на балл зрелости.',
      },
      {
        action: 'В блоке триажа и гигиены (вопросы 8–9) пройдите сценарий разбора отчёта пентеста и заполните матрицу харденинга (ОС, AD, СУБД, Контейнеры) от повышения привилегий.',
        result:
          'Вопрос 8 связывает пентест Раунда 1 с приоритизацией по Exploitability и связкой VM+SOC, а вопрос 9 автоматически пересчитывает зрелость конфигураций 4 контуров.',
      },
      {
        action: 'В вопросе 10 («Осведомленность») оцените метрики устойчивости к социнженерии (Click Rate против Time-to-Report) и обратите внимание на баннер под вопросом.',
        result:
          'Участнику показывается анонс демо-стенда в зоне нетворкинга с интерактивной ИБ-игрой по фишингу и социальной инженерии (этот же анонс дублируется в итоговом отчёте).',
      },
    ],
    feedbackHint:
      'Проверьте формулировки воркшопа по триажу (Q8), скидки и описания в «ИБ-адвенте» (Q7), а также актуальность списка блокеров для вашей аудитории.',
  },
  {
    id: 'final-report',
    number: '04',
    title: 'Итоговый отчёт участника',
    role: 'Гость',
    summary:
      'После ответов на все 10 вопросов и открытия финала ведущим гость получает персональный разбор.',
    steps: [
      {
        action: 'Ответьте на все 10 вопросов во вкладке гостя, затем в #admin → «Сцена» нажмите «Код 5 · Финальный отчет».',
        result:
          'В списке этапов у гостя открывается «Итоговый отчет зрелости»: процент защищённости, уровень, радарная диаграмма на 10 осей, критические пробелы (0 б.), точки роста (1 б.), дорожная карта (30 / 90 / 180 дней) и рекомендации по каждому из 10 пунктов.',
      },
      {
        action: 'Нажмите кнопки «Скачать PDF» и «Копировать».',
        result:
          'Формируется развёрнутый 3-страничный PDF-отчёт формата A4 (резюме с радаром, разбор всех 10 направлений, дорожная карта 30/90/180 дней и подборки акций «ИБ-адвента»), а в буфер обмена копируется расширенная текстовая сводка.',
      },
    ],
    feedbackHint:
      'Обратите внимание, насколько убедительно выглядит отчёт для гостя и достаточны ли тексты рисков и рекомендаций.',
  },
  {
    id: 'device-lock',
    number: '05',
    title: 'Защита бейджа (Device Lock) и помощь на стойке',
    role: 'Ведущий',
    summary:
      'Один QR-бейдж закрепляется за одним смартфоном, чтобы никто не мог ответить за другого участника.',
    steps: [
      {
        action: 'В #admin откройте вкладку «Устройства» и нажмите иконку замка напротив токена badge_demo_01.',
        result:
          'Во вкладке гостя мгновенно появляется экран блокировки: бейдж уже активирован на другом устройстве, для переноса нужно обратиться на стойку регистрации.',
      },
      {
        action: 'В той же строке нажмите «Сбросить привязку».',
        result:
          'Привязка к старому устройству очищается, а все ранее данные ответы гостя остаются на месте. При возвращении во вкладку гостя сессия автоматически восстанавливается.',
      },
    ],
    feedbackHint:
      'Оцените, достаточно ли дружелюбно сформулировано сообщение о блокировке для гостя на площадке.',
  },
  {
    id: 'projector-stats',
    number: '06',
    title: 'Тестовый зал и экран для проектора',
    role: 'Ведущий',
    summary:
      'Чтобы сразу увидеть графики и аналитику как на реальной конференции, можно одной кнопкой наполнить зал.',
    steps: [
      {
        action: 'В #admin нажмите «Сгенерировать тестовый зал (24)» (есть на вкладках «Сцена», «Статистика зала» и «Экспорт CSV»).',
        result:
          'Создаются 24 обезличенных бейджа (badge_001 .. badge_024) с реалистичными ответами, включая варианты «В / Г» и детальные матрицы СЗИ и харденинга.',
      },
      {
        action: 'Перейдите на вкладку «Статистика зала», переключайте фильтры этапов и нажмите «Проектор».',
        result:
          'Появляются обезличенные сводные показатели (число бейджей, завершившие, средний индекс, распределение 0/1/2 б. в процентах) и график распределения голосов по блокерам внедрения СЗИ (Вопрос 7). Режим «Проектор» разворачивает всё на весь экран.',
      },
    ],
    feedbackHint:
      'Посмотрите, хорошо ли считываются проценты и цвета с расстояния (в тёмной и светлой теме) для вывода на большой экран.',
  },
  {
    id: 'presale-reports',
    number: '07',
    title: 'Отчёты для работы с клиентами и пресейла',
    role: 'Ведущий',
    summary:
      'Вкладка «Отчёты» в #admin собирает 4 готовых среза, которые помогают после конференции переходить к предметным переговорам.',
    steps: [
      {
        action: 'Откройте «По гостю» и выберите любой токен (или перейдите туда кликом по токену во вкладке «Устройства»).',
        result:
          'Показывается карточка конкретного участника: индекс, радар, все ответы, расшифровка СЗИ/харденинга, рекомендации и возможности апсейла. Можно скачать развёрнутый PDF или CSV и скопировать сводку.',
      },
      {
        action: 'Переключитесь на «По блокам и сервисам».',
        result:
          'Каждый сервис разбивается на 3 списка токенов по уровню зрелости (0 б. / 1 б. / 2 б.) с копированием списка и выгрузкой в CSV.',
      },
      {
        action: 'Откройте «По нескольким токенам», задайте название компании (например, «Компания А»), вставьте badge_001, badge_002, badge_003 и нажмите «Выбрать».',
        result:
          'Формируется сводный отчёт по компании: средний индекс, разброс ответов между коллегами (мин–макс %), таблица сравнения с индикатором расхождения Δ и список тем для совместного обсуждения.',
      },
      {
        action: 'Откройте «Спрос на сервисы».',
        result:
          'Доступны 5 коммерческих срезов: воронка зрелости, рейтинг самых болезненных направлений (0+1 б.), детализация спроса по каждому типу СЗИ и харденинга, пакетные связки кросс-продаж и апсейл среди зрелых клиентов (варианты «В/Г»).',
      },
    ],
    feedbackHint:
      'Уточните, каких именно срезов, группировок или полей не хватает отделу продаж и пресейла для дальнейшей работы.',
  },
  {
    id: 'export-and-reset',
    number: '08',
    title: 'Выгрузка CSV и повторный просмотр с нуля',
    role: 'Ведущий',
    summary:
      'После ознакомления можно проверить файл выгрузки для CRM и в один шаг очистить локальные данные.',
    steps: [
      {
        action: 'На вкладке «Экспорт CSV» нажмите «Скачать CSV».',
        result:
          'Скачивается таблица с колонками Token, Q1..Q10, Total_Score, Maturity_Level в кодировке UTF-8 (с BOM, поэтому кириллица корректно открывается в Microsoft Excel).',
      },
      {
        action: 'Когда захотите начать просмотр заново, нажмите красную кнопку «Сбросить данные» в верхней панели #admin (или «Очистить» на вкладке «Сцена»).',
        result:
          'Можно удалить только тестовый зал из 24 записей либо полностью очистить все пройденные ответы и вернуть игру на Этап 1 (или на код 0 — ожидание старта).',
      },
    ],
    feedbackHint:
      'Проверьте, удобен ли формат CSV для вашей CRM и нужно ли добавить дополнительные колонки.',
  },
];

export function TestingGuide({ onExitGuide }: TestingGuideProps) {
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
            className="flex items-center gap-2.5 text-sm font-semibold text-slate-800 hover:text-slate-950 dark:text-slate-200 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[44px]"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            <BrandMark className="w-5 h-5 shrink-0" />
            <span className="hidden sm:inline">Кибер-Чек-Ап</span>
          </button>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <ThemeToggle compact />
            <a
              href="#admin"
              className="text-xs sm:text-sm text-slate-600 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white transition-colors whitespace-nowrap min-h-[40px] inline-flex items-center px-2"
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
            Интерактивный чек-ап «Атакующий против Защитника» · Руководство пользователя
          </p>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Обзор сервиса и логика расчёта показателей
          </h1>
          <p className="text-xs text-slate-600 mt-1.5">
            Адрес: {currentUrl || 'GitHub Pages'} · Вход для ведущего (#admin), пароль: 2026 ·{' '}
            {new Date().toLocaleDateString('ru-RU', {
              day: '2-digit',
              month: 'long',
              year: 'numeric',
            })}
          </p>
        </div>

        {/* Hero section */}
        <section className="no-print space-y-4">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400 mb-1.5">
                Руководство для первого знакомства с сервисом
              </p>
              <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-950 dark:text-slate-50 leading-tight text-balance">
                Как работает «Кибер-Чек-Ап»
              </h1>
              <p className="mt-2.5 text-sm sm:text-[15px] text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
                Краткий маршрут по всем возможностям игры «Атакующий против Защитника»: что нажать,
                какой результат вы увидите и зачем нужен каждый показатель. Документ можно открыть
                прямо здесь или сохранить в PDF для обсуждения и обратной связи.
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
        </section>

        {/* Two roles overview + prototype note */}
        <section className="print-surface print-break-avoid rounded-2xl bg-white dark:bg-[#151f33] border border-slate-200 dark:border-slate-700/70 shadow-sm dark:shadow-none p-5 sm:p-6 space-y-4">
          <h2 className="print-text-dark text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
            С чего начать: две роли в сервисе
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="print-subtle-bg rounded-xl bg-slate-50 dark:bg-[#0f172a]/70 border border-slate-200 dark:border-slate-800 p-4 space-y-1.5">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-slate-100 print-text-dark">
                <Shield className="w-4 h-4 text-emerald-700 dark:text-emerald-400 no-print shrink-0" />
                <span>Роль 1 — Участник (гость на смартфоне)</span>
              </div>
              <p className="print-text-muted text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Открывает главную страницу (демо-токен <span className="font-mono">guest_demo</span>)
                или персональную ссылку с бейджа вида <span className="font-mono">?token=badge_demo_01</span>.
                Отвечает на вопросы по мере их открытия со сцены и получает персональный отчёт.
              </p>
            </div>

            <div className="print-subtle-bg rounded-xl bg-slate-50 dark:bg-[#0f172a]/70 border border-slate-200 dark:border-slate-800 p-4 space-y-1.5">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-slate-100 print-text-dark">
                <SlidersHorizontal className="w-4 h-4 text-emerald-700 dark:text-emerald-400 no-print shrink-0" />
                <span>Роль 2 — Ведущий / Организатор (#admin)</span>
              </div>
              <p className="print-text-muted text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Переходит по ссылке <span className="font-mono font-semibold text-emerald-700 dark:text-emerald-400">#admin</span>{' '}
                (пароль для ознакомления: <span className="font-mono font-semibold">2026</span>).
                Открывает этапы, выводит статистику на проектор, управляет устройствами и смотрит отчёты.
              </p>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-200 dark:border-slate-700/60 text-xs sm:text-sm text-slate-600 dark:text-slate-300 print-text-muted leading-relaxed">
            <span className="print-text-dark font-semibold text-amber-800 dark:text-amber-300">
              Как устроен текущий прототип (Этап 1):
            </span>{' '}
            чтобы вы могли свободно всё посмотреть без настройки серверов, данные сейчас хранятся
            локально в вашем браузере (<span className="font-mono">localStorage</span>). Поэтому
            синхронизация этапов мгновенно работает между вкладками <strong>одного браузера</strong>.
            Общая база между разными смартфонами подключится на следующих этапах (подробнее в Части 3).
          </div>
        </section>

        {/* Navigation links (keep #guide hash intact with scrollIntoView) */}
        <nav
          aria-label="Навигация по разделам руководства"
          className="no-print flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500 dark:text-slate-400 pb-2 border-b border-slate-200 dark:border-slate-800"
        >
          {(
            [
              ['walkthrough', 'Часть 1. Обзор действий и результатов'],
              ['formulas', 'Часть 2. Зачем и как считаются показатели'],
              ['matrix-rules', 'Матрицы СЗИ и харденинга'],
              ['reports-logic', 'Логика отчётов и аналитики'],
              ['target-changes', 'Часть 3. Как будет на мероприятии'],
              ['feedback', 'О чём дать обратную связь'],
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

        {/* PART 1: USER WALKTHROUGH */}
        <section id="walkthrough" className="space-y-5">
          <div>
            <h2 className="print-text-dark text-xl sm:text-2xl font-extrabold text-slate-950 dark:text-slate-50">
              Часть 1. Как посмотреть сервис: действия и результаты
            </h2>
            <p className="print-text-muted text-sm text-slate-500 dark:text-slate-400 mt-1">
              Пошаговый маршрут занимает 5–10 минут и показывает сервис глазами участника и ведущего.
            </p>
          </div>

          <div className="space-y-5">
            {WALKTHROUGH_SECTIONS.map((sec) => (
              <article
                key={sec.id}
                className="print-surface print-break-avoid rounded-2xl bg-white dark:bg-[#151f33] border border-slate-200 dark:border-slate-700/70 shadow-sm dark:shadow-none p-5 sm:p-6"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-4 pb-3 border-b border-slate-200 dark:border-slate-700/60">
                  <div>
                    <p className="print-text-muted text-xs font-mono text-emerald-700 dark:text-emerald-400 mb-0.5">
                      Шаг {sec.number} · {sec.role}
                    </p>
                    <h3 className="print-text-dark text-lg font-bold text-slate-900 dark:text-slate-100">
                      {sec.title}
                    </h3>
                    <p className="print-text-muted text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
                      {sec.summary}
                    </p>
                  </div>

                  {sec.badgeHref && (
                    <a
                      href={sec.badgeHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="no-print min-h-[38px] px-3 rounded-lg bg-slate-100 hover:bg-slate-200 text-emerald-700 dark:bg-slate-800 dark:hover:bg-slate-700 text-xs font-medium dark:text-emerald-300 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 self-start"
                    >
                      <span>{sec.badgeLabel}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>

                <div className="divide-y divide-slate-200 dark:divide-slate-800/80">
                  {sec.steps.map((step, idx) => (
                    <div key={idx} className="py-3.5 first:pt-1 last:pb-0 space-y-1.5">
                      <p className="print-text-dark text-sm text-slate-900 dark:text-slate-100 leading-relaxed">
                        <span className="font-semibold text-slate-700 dark:text-slate-300">
                          Действие:
                        </span>{' '}
                        {step.action}
                      </p>
                      <p className="print-text-muted text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                        <span className="print-text-dark font-semibold text-emerald-700 dark:text-emerald-400">
                          Что вы увидите:
                        </span>{' '}
                        {step.result}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="print-subtle-bg mt-4 rounded-xl bg-slate-50 dark:bg-[#0f172a]/70 border border-slate-200 dark:border-slate-800 px-3.5 py-2.5 text-xs text-slate-600 dark:text-slate-300">
                  <span className="print-text-dark font-semibold text-slate-900 dark:text-slate-100">
                    Для обратной связи:
                  </span>{' '}
                  {sec.feedbackHint}
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* PART 2: SCORING LOGIC, PURPOSE AND FORMULAS */}
        <section id="formulas" className="print-page-break space-y-6 pt-2">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Calculator className="w-5 h-5 text-emerald-700 dark:text-emerald-400 no-print" />
              <h2 className="print-text-dark text-xl sm:text-2xl font-extrabold text-slate-950 dark:text-slate-50">
                Часть 2. Логика показателей: зачем и как они считаются
              </h2>
            </div>
            <p className="print-text-muted text-sm text-slate-500 dark:text-slate-400">
              Эти пояснения фиксируют текущие бизнес-правила расчёта. Если на этапе обсуждения
              понадобится изменить пороги, веса или группировки — их можно точечно скорректировать.
            </p>
          </div>

          {/* 2.1 Base question scoring & Maturity Index */}
          <div className="print-surface print-break-avoid rounded-2xl bg-white dark:bg-[#151f33] border border-slate-200 dark:border-slate-700/70 shadow-sm dark:shadow-none p-5 sm:p-6 space-y-4">
            <h3 className="print-text-dark text-lg font-bold text-slate-900 dark:text-slate-100">
              1. Оценка ответов и общий Индекс защищённости
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-700/70 print-text-muted text-slate-500 dark:text-slate-400">
                    <th className="py-2 pr-4">Показатель</th>
                    <th className="py-2 pr-4">Зачем нужен</th>
                    <th className="py-2 pr-4">Как считается</th>
                    <th className="py-2">Что можно настроить</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800/80 align-top">
                  <tr>
                    <td className="py-3 pr-4 print-text-dark font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      Балл за вопрос
                    </td>
                    <td className="py-3 pr-4 print-text-muted text-slate-600 dark:text-slate-300">
                      Показать, у кого преимущество в конкретной практике: у атакующего или у защиты.
                    </td>
                    <td className="py-3 pr-4 font-mono text-xs print-text-dark text-emerald-700 dark:text-emerald-300">
                      А = 0 · Б = 1 · В = 2 · (Г = 2)
                    </td>
                    <td className="py-3 print-text-muted text-slate-600 dark:text-slate-300">
                      В 4-вариантных вопросах (Q1, Q3, Q4, Q6, Q8, Q10) «В» и «Г» оба дают 2 б., но
                      отдельные варианты помечаются как точка апсейла (например, регулярный пентест → Red Teaming или Q8 → непрерывный контроль защищённости).
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 print-text-dark font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      Total_Score
                    </td>
                    <td className="py-3 pr-4 print-text-muted text-slate-600 dark:text-slate-300">
                      Единая сумма баллов для простого сравнения уровней зрелости и выгрузки в CRM.
                    </td>
                    <td className="py-3 pr-4 font-mono text-xs print-text-dark text-emerald-700 dark:text-emerald-300">
                      Σ score(Q1..Q10), 0–20
                    </td>
                    <td className="py-3 print-text-muted text-slate-600 dark:text-slate-300">
                      Сейчас все 10 направлений имеют равный вес; при желании можно ввести коэффициенты важности.
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 print-text-dark font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      Индекс защищённости
                    </td>
                    <td className="py-3 pr-4 print-text-muted text-slate-600 dark:text-slate-300">
                      Понятный руководителю процент от максимума вместо «сырых» баллов.
                    </td>
                    <td className="py-3 pr-4 font-mono text-xs print-text-dark text-emerald-700 dark:text-emerald-300">
                      round((Total_Score / 20) × 100)%
                    </td>
                    <td className="py-3 print-text-muted text-slate-600 dark:text-slate-300">
                      Округляется до целого числа (например, 13 из 20 = 65%).
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 print-text-dark font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      Радарная диаграмма
                    </td>
                    <td className="py-3 pr-4 print-text-muted text-slate-600 dark:text-slate-300">
                      Мгновенно показывает перекосы и «провальные» направления на одном рисунке.
                    </td>
                    <td className="py-3 pr-4 font-mono text-xs print-text-dark text-emerald-700 dark:text-emerald-300">
                      0→14% · 1→56% · 2→100%
                    </td>
                    <td className="py-3 print-text-muted text-slate-600 dark:text-slate-300">
                      Смещение нуля до 14% радиуса нужно только для наглядности, чтобы точки с 0 б. не слипались в центре.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="pt-2">
              <p className="print-text-dark text-xs font-semibold text-slate-800 dark:text-slate-200 mb-2">
                Шкала уровней зрелости (Maturity_Level) — нужна для быстрой сегментации участников и тона рекомендаций:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs sm:text-sm">
                <div className="print-subtle-bg rounded-xl bg-red-500/5 dark:bg-[#0f172a]/70 border border-red-500/40 dark:border-red-500/35 p-3.5">
                  <p className="font-bold text-red-600 dark:text-red-500">Базовый уровень</p>
                  <p className="font-mono print-text-dark text-slate-800 dark:text-slate-200 mt-0.5 tabular-nums">
                    0–7 баллов (0%–35%)
                  </p>
                  <p className="print-text-muted text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Высокий риск взлома. Оффер: быстрый аудит, пентест, контроль утечек и пилот SOC.
                  </p>
                </div>
                <div className="print-subtle-bg rounded-xl bg-amber-500/5 dark:bg-[#0f172a]/70 border border-amber-500/40 dark:border-amber-500/35 p-3.5">
                  <p className="font-bold text-amber-700 dark:text-amber-500">Развивающийся уровень</p>
                  <p className="font-mono print-text-dark text-slate-800 dark:text-slate-200 mt-0.5 tabular-nums">
                    8–14 баллов (40%–70%)
                  </p>
                  <p className="print-text-muted text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Основа есть, но остаются слепые зоны. Оффер: тюнинг СЗИ, процессы VM и харденинг.
                  </p>
                </div>
                <div className="print-subtle-bg rounded-xl bg-emerald-500/5 dark:bg-[#0f172a]/70 border border-emerald-500/45 dark:border-emerald-500/35 p-3.5">
                  <p className="font-bold text-emerald-700 dark:text-emerald-500">Зрелая защита</p>
                  <p className="font-mono print-text-dark text-slate-800 dark:text-slate-200 mt-0.5 tabular-nums">
                    15–20 баллов (75%–100%)
                  </p>
                  <p className="print-text-muted text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Системный подход. Оффер: Red Teaming, регулярные учения и проверка реакции SOC.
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
              2. Авторасчёт для матриц СЗИ (Q7) и харденинга (Q9)
            </h3>

            <p className="print-text-muted text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              <strong>Зачем это нужно:</strong> один общий вопрос «есть ли у вас СЗИ» скрывает реальную
              картину — например, NGFW может быть хорошо настроен, а PAM и DLP вообще отсутствуют.
              Поэтому гость оценивает каждую позицию отдельно:{' '}
              <span className="font-mono">Нет / По умолч. = 0</span>,{' '}
              <span className="font-mono">Из коробки / Базовый = 1</span>,{' '}
              <span className="font-mono">Отлажен / CIS/ФСТЭК = 2</span>. Затем среднее{' '}
              <span className="font-mono">avg = Σ(оценок) / N_заполненных</span> автоматически
              сворачивается в балл вопроса для радарной диаграммы:
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs sm:text-sm font-mono tabular-nums">
              <div className="print-subtle-bg rounded-xl bg-slate-50 dark:bg-[#0f172a]/70 border border-slate-200 dark:border-slate-700/70 p-3.5">
                <p className="text-red-600 dark:text-red-500 font-bold">0 баллов</p>
                <p className="print-text-dark text-slate-900 dark:text-slate-100 mt-1">avg &lt; 0.70</p>
              </div>
              <div className="print-subtle-bg rounded-xl bg-slate-50 dark:bg-[#0f172a]/70 border border-slate-200 dark:border-slate-700/70 p-3.5">
                <p className="text-amber-700 dark:text-amber-500 font-bold">1 балл</p>
                <p className="print-text-dark text-slate-900 dark:text-slate-100 mt-1">0.70 ≤ avg &lt; 1.45</p>
              </div>
              <div className="print-subtle-bg rounded-xl bg-slate-50 dark:bg-[#0f172a]/70 border border-slate-200 dark:border-slate-700/70 p-3.5">
                <p className="text-emerald-700 dark:text-emerald-500 font-bold">2 балла</p>
                <p className="print-text-dark text-slate-900 dark:text-slate-100 mt-1">avg ≥ 1.45</p>
              </div>
            </div>

            <div className="print-subtle-bg rounded-xl bg-slate-50 dark:bg-[#0f172a]/60 border border-slate-200 dark:border-slate-800 p-4 text-xs sm:text-sm space-y-1.5">
              <p className="print-text-dark font-semibold text-slate-900 dark:text-slate-100">
                Наглядный пример для Q7 (6 классов СЗИ):
              </p>
              <p className="print-text-muted text-slate-600 dark:text-slate-300 font-mono text-xs">
                NGFW (Отлажен = 2) + SIEM (Из коробки = 1) + EDR (Из коробки = 1) + WAF (Нет = 0) +
                DLP (Нет = 0) + PAM (Нет = 0) = 4
              </p>
              <p className="print-text-muted text-slate-600 dark:text-slate-300 font-mono text-xs">
                avg = 4 / 6 = 0.67 &lt; 0.70 → итоговый балл Q7 = 0 (критический пробел)
              </p>
              <p className="print-text-muted text-xs text-slate-500 dark:text-slate-400">
                Если часть строк не заполнена, в расчёт попадают только отмеченные позиции. Пороги
                0.70 и 1.45 можно сделать строже или мягче — например, требовать не меньше 1.6 для
                оценки «2».
              </p>
            </div>
          </div>

          {/* 2.3 Reports, Hall Stats, Merged Company & Sales Analytics */}
          <div
            id="reports-logic"
            className="print-surface print-break-avoid rounded-2xl bg-white dark:bg-[#151f33] border border-slate-200 dark:border-slate-700/70 shadow-sm dark:shadow-none p-5 sm:p-6 space-y-4"
          >
            <h3 className="print-text-dark text-lg font-bold text-slate-900 dark:text-slate-100">
              3. Показатели для проектора, компаний и пресейла
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-700/70 print-text-muted text-slate-500 dark:text-slate-400">
                    <th className="py-2 pr-4">Показатель</th>
                    <th className="py-2 pr-4">Зачем нужен</th>
                    <th className="py-2">Формула / правило</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800/80 align-top">
                  <tr>
                    <td className="py-3 pr-4 print-text-dark font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      Доли 0 / 1 / 2 б. (проектор)
                    </td>
                    <td className="py-3 pr-4 print-text-muted text-slate-600 dark:text-slate-300">
                      Показать аудитории на сцене, как разделился зал по каждому вопросу.
                    </td>
                    <td className="py-3 font-mono text-xs print-text-dark text-emerald-700 dark:text-emerald-300">
                      p0 = round(c0/n×100); p1 = round(c1/n×100); p2 = max(0, 100−p0−p1)
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 print-text-dark font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      Средний индекс зала
                    </td>
                    <td className="py-3 pr-4 print-text-muted text-slate-600 dark:text-slate-300">
                      Быстро подвести итог зрелости всей конференции; пустые входы без ответов не занижают метрику.
                    </td>
                    <td className="py-3 font-mono text-xs print-text-dark text-emerald-700 dark:text-emerald-300">
                      round((mean(Total_Score) / 20) × 100)%, только для ответивших ≥1 раза
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 print-text-dark font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      Средний уровень этапа
                    </td>
                    <td className="py-3 pr-4 print-text-muted text-slate-600 dark:text-slate-300">
                      Сравнить сложность блоков 1–4, даже если в этапах разное число вопросов.
                    </td>
                    <td className="py-3 font-mono text-xs print-text-dark text-emerald-700 dark:text-emerald-300">
                      round(Σ(баллов этапа) / (N_ответов × 2) × 100)%
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 print-text-dark font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      Разброс внутри компании (Δ)
                    </td>
                    <td className="py-3 pr-4 print-text-muted text-slate-600 dark:text-slate-300">
                      Если двое коллег из одной компании ответили по-разному (Δ ≥ 1), это готовый повод для совместной встречи и аудита.
                    </td>
                    <td className="py-3 font-mono text-xs print-text-dark text-emerald-700 dark:text-emerald-300">
                      avgScore = mean(баллы); Δ = max − min
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 print-text-dark font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      Рейтинг спроса (0+1 б.)
                    </td>
                    <td className="py-3 pr-4 print-text-muted text-slate-600 dark:text-slate-300">
                      Помогает приоритизировать, какие сервисы активнее всего продвигать после мероприятия.
                    </td>
                    <td className="py-3 font-mono text-xs print-text-dark text-emerald-700 dark:text-emerald-300">
                      round((c0 + c1) / n × 100)%; при равенстве выше доля 0 б.
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 print-text-dark font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      Связки кросс-продаж
                    </td>
                    <td className="py-3 pr-4 print-text-muted text-slate-600 dark:text-slate-300">
                      Выявить участников, которым логично предложить сразу пакет из двух смежных сервисов.
                    </td>
                    <td className="py-3 font-mono text-xs print-text-dark text-emerald-700 dark:text-emerald-300">
                      score(A) ≤ 1 И score(B) ≤ 1 (среди ответивших на оба)
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 print-text-dark font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      Апсейл при 2 баллах
                    </td>
                    <td className="py-3 pr-4 print-text-muted text-slate-600 dark:text-slate-300">
                      Не терять зрелых клиентов: отделить тех, кто уже готов к следующему уровню (например, Red Teaming вместо обычного пентеста).
                    </td>
                    <td className="py-3 font-mono text-xs print-text-dark text-emerald-700 dark:text-emerald-300">
                      выбран вариант с заданным upsellNote («В» или «Г»)
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 print-text-dark font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      Блокеры СЗИ (Q7)
                    </td>
                    <td className="py-3 pr-4 print-text-muted text-slate-600 dark:text-slate-300">
                      Понять реальные причины (бюджет, нехватка рук, интеграция), чтобы точнее формировать коммерческое предложение. Не влияет на балл зрелости.
                    </td>
                    <td className="py-3 font-mono text-xs print-text-dark text-emerald-700 dark:text-emerald-300">
                      round(count(id) / N_заполнивших × 100)% (мультивыбор)
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* 2.4 Access Rules */}
          <div className="print-surface print-break-avoid rounded-2xl bg-white dark:bg-[#151f33] border border-slate-200 dark:border-slate-700/70 shadow-sm dark:shadow-none p-5 sm:p-6 space-y-3">
            <h3 className="print-text-dark text-lg font-bold text-slate-900 dark:text-slate-100">
              4. Правила доступа: Device Lock и открытие финала
            </h3>
            <ul className="space-y-2 text-xs sm:text-sm print-text-muted text-slate-600 dark:text-slate-300 list-disc pl-5 leading-relaxed">
              <li>
                <span className="print-text-dark font-semibold text-slate-900 dark:text-slate-100">Первый вход по токену:</span>{' '}
                устройству выдаётся случайный идентификатор (<span className="font-mono">app_device_id</span>),
                который закрепляется за этим бейджем. Повторный вход с того же телефона проходит свободно.
              </li>
              <li>
                <span className="print-text-dark font-semibold text-slate-900 dark:text-slate-100">Чужое устройство:</span>{' '}
                если токен уже занят другим <span className="font-mono">device_id</span>, доступ блокируется
                до сброса привязки на стойке регистрации.
              </li>
              <li>
                <span className="print-text-dark font-semibold text-slate-900 dark:text-slate-100">Сброс привязки:</span>{' '}
                очищает только <span className="font-mono">device_id</span>, все ответы гостя сохраняются
                и переносятся на новый смартфон.
              </li>
              <li>
                <span className="print-text-dark font-semibold text-slate-900 dark:text-slate-100">Открытие итогового отчёта:</span>{' '}
                отчёт становится виден гостю только при выполнении обоих условий — ведущий включил
                <span className="font-mono"> Код 5</span> <strong>и</strong> гость ответил на все 10 вопросов.
              </li>
            </ul>
          </div>
        </section>

        {/* PART 3: TARGET CHANGES FOR STAGE 2 & STAGE 3 */}
        <section id="target-changes" className="print-page-break space-y-5 pt-2">
          <div>
            <h2 className="print-text-dark text-xl sm:text-2xl font-extrabold text-slate-950 dark:text-slate-50">
              Часть 3. Как сервис будет работать на реальном мероприятии
            </h2>
            <p className="print-text-muted text-sm text-slate-500 dark:text-slate-400 mt-1">
              Сравнение текущего ознакомительного прототипа (Этап 1) с целевым вариантом для полевого
              теста со смартфонов (Этап 2) и самой конференции (Этап 3).
            </p>
          </div>

          <div className="print-surface print-break-avoid rounded-2xl bg-white dark:bg-[#151f33] border border-slate-200 dark:border-slate-700/70 shadow-sm dark:shadow-none p-5 sm:p-6">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-700/70 print-text-muted text-slate-500 dark:text-slate-400">
                    <th className="py-2.5 pr-4 whitespace-nowrap">Область</th>
                    <th className="py-2.5 pr-4">Сейчас (прототип в браузере)</th>
                    <th className="py-2.5">Целевой вариант (Этапы 2–3)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800/80 align-top">
                  <tr>
                    <td className="py-3.5 pr-4 print-text-dark font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      Регистрация по QR-бейджу
                    </td>
                    <td className="py-3.5 pr-4 print-text-muted text-slate-600 dark:text-slate-300">
                      Подходит любой <span className="font-mono">?token=...</span>; без параметра включается демо-режим.
                    </td>
                    <td className="py-3.5 print-text-muted text-slate-800 dark:text-slate-200">
                      Предгенерированные непредсказуемые QR-коды на бейджах и проверка токена по белому списку на сервере; демо-режим отключается.
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3.5 pr-4 print-text-dark font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      Проверка занятости токена и Device Lock
                    </td>
                    <td className="py-3.5 pr-4 print-text-muted text-slate-600 dark:text-slate-300">
                      Локальная проверка в браузере и кнопка симуляции чужого устройства в админке.
                    </td>
                    <td className="py-3.5 print-text-muted text-slate-800 dark:text-slate-200">
                      Атомарная серверная проверка в БД: два смартфона не займут один бейдж даже при одновременном сканировании. Сбросы логируются на стойке регистрации.
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3.5 pr-4 print-text-dark font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      Синхронизация этапов и зала
                    </td>
                    <td className="py-3.5 pr-4 print-text-muted text-slate-600 dark:text-slate-300">
                      Между вкладками одного браузера (<span className="font-mono">BroadcastChannel</span>).
                    </td>
                    <td className="py-3.5 print-text-muted text-slate-800 dark:text-slate-200">
                      Мгновенная рассылка на все смартфоны зала через Supabase Realtime (Этап 2) или WebSocket/SSE в корпоративном контуре РФ (Этап 3).
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3.5 pr-4 print-text-dark font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      Хранение ответов и матриц
                    </td>
                    <td className="py-3.5 pr-4 print-text-muted text-slate-600 dark:text-slate-300">
                      В памяти браузера (<span className="font-mono">localStorage</span>), с генератором 24 тестовых бейджей.
                    </td>
                    <td className="py-3.5 print-text-muted text-slate-800 dark:text-slate-200">
                      Общая база на сервере (ответы, варианты и матрицы в JSONB). Генератор тестового зала и массовый сброс скрываются в боевой версии.
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3.5 pr-4 print-text-dark font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      Доступ к админке и роли
                    </td>
                    <td className="py-3.5 pr-4 print-text-muted text-slate-600 dark:text-slate-300">
                      Единый пароль <span className="font-mono">2026</span> со всеми правами.
                    </td>
                    <td className="py-3.5 print-text-muted text-slate-800 dark:text-slate-200">
                      Серверная авторизация и разделение ролей: <strong>Ведущий</strong> (этапы и проектор),{' '}
                      <strong>Стойка регистрации</strong> (только Device Lock), <strong>Пресейл / Аналитик</strong> (отчёты и CRM).
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3.5 pr-4 print-text-dark font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      Инфраструктура и 152-ФЗ
                    </td>
                    <td className="py-3.5 pr-4 print-text-muted text-slate-600 dark:text-slate-300">
                      Статический прототип на GitHub Pages, без сетевых запросов к БД.
                    </td>
                    <td className="py-3.5 print-text-muted text-slate-800 dark:text-slate-200">
                      <strong>Этап 2:</strong> облачный тест на GitHub Pages + Supabase. <strong>Этап 3:</strong> перенос на российский контур без внешних зависимостей и по-прежнему без персональных данных.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* FEEDBACK CUES FOR INTERNAL STAKEHOLDERS */}
        <section
          id="feedback"
          className="print-surface print-break-avoid rounded-2xl bg-white dark:bg-[#151f33] border border-slate-200 dark:border-slate-700/70 shadow-sm dark:shadow-none p-5 sm:p-6 space-y-3"
        >
          <div className="flex items-center gap-2">
            <MessageSquareText className="w-5 h-5 text-emerald-700 dark:text-emerald-400 no-print shrink-0" />
            <h2 className="print-text-dark text-lg font-bold text-slate-900 dark:text-slate-100">
              О чём особенно полезно дать обратную связь
            </h2>
          </div>
          <ul className="space-y-2 text-xs sm:text-sm print-text-muted text-slate-600 dark:text-slate-300 list-disc pl-5 leading-relaxed">
            <li>
              <span className="print-text-dark font-semibold text-slate-900 dark:text-slate-100">Вопросы и варианты ответов:</span>{' '}
              точны ли формулировки, хватает ли 4-го варианта и всё ли понятно без пояснений ведущего.
            </li>
            <li>
              <span className="print-text-dark font-semibold text-slate-900 dark:text-slate-100">Матрицы СЗИ и харденинга:</span>{' '}
              нужно ли добавить/убрать какие-то классы систем или контуров.
            </li>
            <li>
              <span className="print-text-dark font-semibold text-slate-900 dark:text-slate-100">Пороги и веса расчётов:</span>{' '}
              подходят ли границы уровней (0–7 / 8–14 / 15–20) и пороги матриц (0.70 / 1.45), или какие-то направления стоит считать важнее других.
            </li>
            <li>
              <span className="print-text-dark font-semibold text-slate-900 dark:text-slate-100">Отчёты и работа с клиентами:</span>{' '}
              удобны ли срезы по гостю, блокам, компании и спросу; нужны ли дополнительные связки кросс-продаж или колонки в CSV.
            </li>
            <li>
              <span className="print-text-dark font-semibold text-slate-900 dark:text-slate-100">Визуальный вид:</span>{' '}
              насколько комфортно читать экраны со смартфона и выводить статистику на проектор в светлой и тёмной темах.
            </li>
          </ul>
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
            <span>Сохранить руководство в PDF</span>
          </button>
        </div>
      </main>
    </div>
  );
}
