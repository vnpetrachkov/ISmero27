import type {
  DetailStatus,
  MaturityInfo,
  Question,
  ScoreValue,
  StageInfo,
  SziAdventCard,
  SziBlockerOption,
  UnlockedStage,
} from '../types';

export const AWARENESS_STAND_ANNOUNCEMENT =
  'Демо-стенд в зоне нетворкинга: проверьте свою бдительность в нашей интерактивной ИБ-игре по фишингу и социальной инженерии!';

export const SZI_BLOCKER_OPTIONS: SziBlockerOption[] = [
  { id: 'budget', label: 'Нет бюджета на закупку' },
  { id: 'no_hands', label: 'Купили, но не хватает рук на настройку и тюнинг' },
  { id: 'justify_budget', label: 'Сложно обосновать бюджет руководству' },
  { id: 'integration', label: 'Сложность интеграции в текущую инфраструктуру' },
  { id: 'all_done', label: 'Всё закуплено и настроено', exclusive: true },
];

export const SZI_ADVENT_CARDS: SziAdventCard[] = [
  {
    id: 'ngfw',
    title: 'NGFW',
    shortHint: 'Межсетевой экран',
    purpose:
      'Контролирует трафик на границе и между сегментами сети, отсекает вредоносную активность на уровне приложений (L7) и предотвращает горизонтальное продвижение.',
    tuningServices:
      'Аудит правил и избыточных разрешений, включение IPS/SSL-инспекции без деградации каналов, настройка сегментации и профилей угроз под ваши сервисы.',
    promo: 'Квартальная скидка 15% на аудит правил и оптимизацию политик NGFW.',
  },
  {
    id: 'siem',
    title: 'SIEM',
    shortHint: 'Корреляция событий',
    purpose:
      'Собирает журналы безопасности со всей инфраструктуры, выявляет сложные цепочки атак в реальном времени и даёт доказательную базу для расследования инцидентов.',
    tuningServices:
      'Ревизия источников логов, чистка ложноположительных алертов, разработка боевых правил корреляции под MITRE ATT&CK и проверка покрытия критичных систем.',
    promo: 'Квартальная скидка 20% на аудит эффективности SIEM и пакет правил корреляции.',
  },
  {
    id: 'edr',
    title: 'EDR',
    shortHint: 'Защита хостов',
    purpose:
      'Фиксирует подозрительное поведение процессов на рабочих станциях и серверах, позволяет оперативно изолировать заражённый хост и остановить шифровальщик.',
    tuningServices:
      'Проверка полноты покрытия парка агентами, настройка политик реагирования и исключений, проведение тестовых симуляций атак для проверки срабатывания.',
    promo: 'Квартальная скидка 15% на тюнинг политик EDR и проверку покрытия хостов.',
  },
  {
    id: 'waf',
    title: 'WAF',
    shortHint: 'Защита веб и API',
    purpose:
      'Блокирует эксплуатацию веб-уязвимостей (OWASP Top 10), защищает публичные API от ботов, перебора учётных записей и кражи данных.',
    tuningServices:
      'Перевод из режима мониторинга в блокировку без влияния на бизнес-трафик, разбор ложных срабатываний, инвентаризация и защита теневых API-эндпоинтов.',
    promo: 'Квартальная скидка 20% на вывод WAF в боевой режим блокировки и настройку правил API.',
  },
  {
    id: 'dlp',
    title: 'DLP',
    shortHint: 'Защита от утечек',
    purpose:
      'Выявляет и предотвращает несанкционированный вынос конфиденциальных документов, клиентских баз и коммерческой тайны через почту, мессенджеры и съёмные носители.',
    tuningServices:
      'Классификация критичных данных, настройка точных политик и словарей без «информационного шума», оптимизация процессов разбора инцидентов с ИБ и HR.',
    promo: 'Квартальная скидка 15% на аудит политик DLP и настройку сценариев контроля утечек.',
  },
  {
    id: 'pam',
    title: 'PAM',
    shortHint: 'Привилегированный доступ',
    purpose:
      'Защищает учётные записи администраторов и подрядчиков: скрывает пароли, разделяет права, записывает сессии и исключает неконтролируемый доступ к критичным узлам.',
    tuningServices:
      'Инвентаризация привилегированных учёток, интеграция с AD и критичными СУБД, настройка ролевой модели (RBAC) и сценариев контроля работы подрядчиков.',
    promo: 'Квартальная скидка 15% на аудит привилегированного доступа и расширение контура PAM.',
  },
];

export const MAX_TOTAL_SCORE = 20;
export const TOTAL_QUESTIONS = 10;

export const DETAIL_STATUS_SCORE: Record<DetailStatus, ScoreValue> = {
  absent: 0,
  box: 1,
  tuned: 2,
};

export const STAGE_LABELS: Record<UnlockedStage, { short: string; title: string; description: string }> = {
  0: {
    short: 'Ожидание',
    title: 'Ожидание старта',
    description: 'Этапы закрыты. Участники видят приветственный экран и ждут команды ведущего.',
  },
  1: {
    short: 'Этап 1',
    title: 'Раунд 1 «Разведка и взлом периметра»',
    description: 'Открыты вопросы 1–4: утечки, OSINT, пентест и фишинг.',
  },
  2: {
    short: 'Этап 2',
    title: 'Спецблок «Архитектура и защита ЦОД»',
    description: 'Открыты этапы 1–2 (вопросы 1–5): добавлен вопрос по сегментации ЦОД.',
  },
  3: {
    short: 'Этап 3',
    title: 'Раунд 2 «Обнаружение и отпор»',
    description: 'Открыты этапы 1–3 (вопросы 1–7): добавлены SOC и детальная матрица СЗИ.',
  },
  4: {
    short: 'Этап 4',
    title: 'Раунд 3 «Системная защита»',
    description: 'Открыты все 4 этапа (вопросы 1–10): добавлены VM, детальный харденинг и Awareness.',
  },
  5: {
    short: 'Финал',
    title: 'Финальный отчет',
    description: 'Участникам, ответившим на все 10 вопросов, открывается итоговый индекс и рекомендации.',
  },
};

export const STAGES: StageInfo[] = [
  {
    id: 1,
    kicker: 'Раунд 1',
    title: 'Разведка и взлом периметра',
    subtitle: 'Как атакующий находит точку входа снаружи компании',
    questionIds: ['Q1', 'Q2', 'Q3', 'Q4'],
  },
  {
    id: 2,
    kicker: 'Спецблок',
    title: 'Архитектура и защита ЦОД',
    subtitle: 'Насколько легко злоумышленнику продвинуться к критичным системам',
    questionIds: ['Q5'],
  },
  {
    id: 3,
    kicker: 'Раунд 2',
    title: 'Обнаружение и отпор',
    subtitle: 'Скорость выявления атаки и реальная отдача от каждого типа СЗИ',
    questionIds: ['Q6', 'Q7'],
  },
  {
    id: 4,
    kicker: 'Раунд 3',
    title: 'Системная защита',
    subtitle: 'Процессы гигиены инфраструктуры и зрелость команды',
    questionIds: ['Q8', 'Q9', 'Q10'],
  },
];

export const QUESTIONS: Question[] = [
  {
    id: 'Q1',
    number: 1,
    stageId: 1,
    service: 'Анализ внешних утечек',
    shortLabel: 'Утечки',
    prompt: 'Как вы контролируете появление учетных записей и данных компании в даркнете и базах утечек?',
    options: [
      { key: 'none', letter: 'А', score: 0, label: 'Никак, узнаем по факту инцидента.' },
      { key: 'adhoc', letter: 'Б', score: 1, label: 'Проверяем эпизодически силами своих специалистов.' },
      {
        key: 'continuous',
        letter: 'В',
        score: 2,
        label: 'Настроен непрерывный мониторинг внешних источников.',
        upsellNote: 'Подключить автоматический сброс скомпрометированных паролей и takedown',
      },
      {
        key: 'continuous_auto',
        letter: 'Г',
        score: 2,
        label: 'Непрерывный мониторинг + автоматическая отработка (сброс паролей, блокировка доменов).',
      },
    ],
    risk: 'Вход по скомпрометированным паролям без взлома.',
    recommendation: 'Заказать разовый мониторинг утечек и закрыть активные учетки.',
  },
  {
    id: 'Q2',
    number: 2,
    stageId: 1,
    service: 'Разведка (OSINT / TI)',
    shortLabel: 'OSINT / TI',
    prompt: 'Оцениваете ли вы свой внешний цифровой след глазами злоумышленника (забытые поддомены, порты, сервисы)?',
    options: [
      { key: 'none', letter: 'А', score: 0, label: 'Инвентаризация периметра не проводилась давно.' },
      { key: 'manual', letter: 'Б', score: 1, label: 'Ведем реестр вручную, проверяем раз в год.' },
      { key: 'easm', letter: 'В', score: 2, label: 'Регулярно проводим автоматизированную разведку (EASM/TI).' },
    ],
    risk: '«Теневые» активы — легкая точка входа.',
    recommendation: 'Провести внешнюю разведку периметра и инвентаризацию активов.',
  },
  {
    id: 'Q3',
    number: 3,
    stageId: 1,
    service: 'Пентест',
    shortLabel: 'Пентест',
    prompt: 'Как часто вы проверяете реальную устойчивость инфраструктуры к взлому?',
    options: [
      { key: 'none', letter: 'А', score: 0, label: 'Никогда не проводили.' },
      { key: 'formal', letter: 'Б', score: 1, label: 'Только формальные сканирования для регуляторов или разовый тест.' },
      {
        key: 'pentest_only',
        letter: 'В',
        score: 2,
        label: 'Регулярный (ежегодный) полноценный пентест без Red Teaming.',
        upsellNote: 'Следующий шаг зрелости — Red Teaming и проверка реакции SOC',
      },
      { key: 'pentest_redteam', letter: 'Г', score: 2, label: 'Регулярный пентест + Red Teaming (боевые учения).' },
    ],
    risk: 'Наличие СЗИ не гарантирует защиту от цепочек атак.',
    recommendation: 'Провести целевой пентест с получением дорожной карты.',
  },
  {
    id: 'Q4',
    number: 4,
    stageId: 1,
    service: 'Социнженерия (Фишинг)',
    shortLabel: 'Фишинг',
    prompt: 'Проверяете ли вы реальную устойчивость сотрудников к целевым фишинговым атакам?',
    options: [
      { key: 'none', letter: 'А', score: 0, label: 'Нет, ограничиваемся инструктажем при приеме.' },
      { key: 'rare', letter: 'Б', score: 1, label: 'Проводили учебную рассылку 1–2 раза за все время.' },
      {
        key: 'regular_basic',
        letter: 'В',
        score: 2,
        label: 'Регулярные массовые фишинговые рассылки без целевых сценариев.',
        upsellNote: 'Переход на целевой spear-phishing с индивидуальным разбором',
      },
      { key: 'regular_spear', letter: 'Г', score: 2, label: 'Регулярные боевые симуляции (включая целевой фишинг) с разбором ошибок.' },
    ],
    risk: 'Человеческий фактор обходит технические СЗИ.',
    recommendation: 'Запустить пилотную фишинговую проверку.',
  },
  {
    id: 'Q5',
    number: 5,
    stageId: 2,
    service: 'Защита ЦОД',
    shortLabel: 'Защита ЦОД',
    prompt: 'Насколько сегментирована ваша внутренняя сеть и инфраструктура ЦОД?',
    options: [
      { key: 'flat', letter: 'А', score: 0, label: 'Плоская сеть, из пользовательского сегмента виден ЦОД.' },
      { key: 'vlan', letter: 'Б', score: 1, label: 'Базовое разделение на VLAN без жесткой фильтрации.' },
      { key: 'microseg', letter: 'В', score: 2, label: 'Микросегментация и контроль трафика внутри ЦОД.' },
    ],
    risk: 'Пробив одну станцию, хакер дойдет до баз данных.',
    recommendation: 'Провести аудит архитектуры ЦОД и спроектировать сегментацию.',
  },
  {
    id: 'Q6',
    number: 6,
    stageId: 3,
    service: 'Мониторинг (SOC)',
    shortLabel: 'SOC 24/7',
    prompt: 'Кто и как быстро реагирует на инциденты ИБ в вашей инфраструктуре?',
    options: [
      { key: 'postfactum', letter: 'А', score: 0, label: 'Смотрим логи постфактум, когда уже что-то сломалось.' },
      { key: 'business_hours', letter: 'Б', score: 1, label: 'Свой штат ИБ работает 5/2 в рабочее время.' },
      {
        key: 'soc_monitor',
        letter: 'В',
        score: 2,
        label: 'Круглосуточный мониторинг 24/7 (коммерческий SOC, уведомления без активной блокировки).',
        upsellNote: 'Усилить активным реагированием (MDR / SOAR / сценарии локализации)',
      },
      { key: 'soc_active', letter: 'Г', score: 2, label: 'Свой или гибридный SOC 24/7 с активным реагированием и локализацией (MDR/SOAR).' },
    ],
    risk: 'Основные атаки и шифрование происходят ночью и в выходные.',
    recommendation: 'Подключить пилотный мониторинг SOC.',
  },
  {
    id: 'Q7',
    number: 7,
    stageId: 3,
    service: 'Внедрение и тюнинг СЗИ',
    shortLabel: 'Тюнинг СЗИ',
    prompt: 'Отметьте состояние каждого типа средств защиты в вашей инфраструктуре (итоговый балл рассчитается автоматически):',
    options: [
      { key: 'minimal', letter: 'А', score: 0, label: 'Базовый минимум (большинство СЗИ отсутствуют).' },
      { key: 'box', letter: 'Б', score: 1, label: 'Часть СЗИ внедрена, но работает «из коробки».' },
      { key: 'tuned', letter: 'В', score: 2, label: 'Полный стек СЗИ, регулярно обновляются политики и правила.' },
    ],
    detailMatrix: {
      title: 'Статус по каждому типу СЗИ',
      subtitle: 'Укажите реальное состояние для каждого класса защиты — даже если части решений еще нет.',
      labels: {
        absent: 'Нет',
        box: 'Из коробки',
        tuned: 'Отлажен',
      },
      items: [
        { id: 'ngfw', label: 'NGFW', shortHint: 'Межсетевой экран' },
        { id: 'siem', label: 'SIEM', shortHint: 'Корреляция событий' },
        { id: 'edr', label: 'EDR', shortHint: 'Защита хостов' },
        { id: 'waf', label: 'WAF', shortHint: 'Защита веб и API' },
        { id: 'dlp', label: 'DLP', shortHint: 'Защита от утечек' },
        { id: 'pam', label: 'PAM', shortHint: 'Привилегированный доступ' },
      ],
    },
    risk: 'Отсутствующие или ненастроенные СЗИ создают слепые зоны и ложное чувство безопасности.',
    recommendation: 'Провести аудит эффективности СЗИ, закрыть недостающие классы и составить план тюнинга.',
  },
  {
    id: 'Q8',
    number: 8,
    stageId: 4,
    service: 'Управление уязвимостями (VM)',
    shortLabel: 'VM',
    prompt: 'После пентеста у вас на руках отчёт с десятками критичных уязвимостей и ошибок прав. Как ваша команда выстраивает работу дальше?',
    options: [
      { key: 'adhoc', letter: 'А', score: 0, label: 'Передаём отчёт в ИТ-отдел и ждём, когда появятся окна на установку патчей.' },
      { key: 'scanner_no_triage', letter: 'Б', score: 1, label: 'Патчим всё подряд по оценке CVSS, но упираемся в запреты бизнеса и долгий поиск владельцев систем.' },
      {
        key: 'exploitability_triage',
        letter: 'В',
        score: 2,
        label: 'Приоритизируем по реальной эксплуатируемости (Exploitability), имеем реестр владельцев активов и формально принимаем остаточные риски.',
      },
      {
        key: 'continuous_vm',
        letter: 'Г',
        score: 2,
        label: 'Непрерывный цикл VM с автоматической верификацией устранения и тесной связкой с харденингом и SOC.',
        upsellNote: 'выход на уровень непрерывного контроля защищённости',
      },
    ],
    risk: 'Эксплуатация известных уязвимостей — самый массовый вектор.',
    recommendation: 'Выстроить процесс приоритизации уязвимостей.',
  },
  {
    id: 'Q9',
    number: 9,
    stageId: 4,
    service: 'Харденинг инфраструктуры',
    shortLabel: 'Харденинг',
    prompt: 'Оцените контроль безопасных конфигураций по основным уровням инфраструктуры (итоговый балл рассчитается автоматически):',
    options: [
      { key: 'default', letter: 'А', score: 0, label: 'Используются настройки по умолчанию.' },
      { key: 'basic', letter: 'Б', score: 1, label: 'Есть базовые политики, но нет контроля отклонений.' },
      { key: 'cis', letter: 'В', score: 2, label: 'Применяются эталонные профили (CIS/ФСТЭК) с автоконтролем.' },
    ],
    detailMatrix: {
      title: 'Детализация по контурам инфраструктуры',
      subtitle: 'Насколько защищены базовые конфигурации ваших систем от повышения привилегий (как в сценарии разбора пентеста)?',
      labels: {
        absent: 'По умолч.',
        box: 'Базовый',
        tuned: 'CIS/ФСТЭК',
      },
      items: [
        { id: 'os', label: 'ОС', shortHint: 'Linux / Windows' },
        { id: 'ad', label: 'Active Directory', shortHint: 'Домен и права' },
        { id: 'db', label: 'СУБД', shortHint: 'Базы данных' },
        { id: 'k8s', label: 'Контейнеры', shortHint: 'Docker / K8s' },
      ],
    },
    risk: 'Ошибки в правах AD и конфигурациях по умолчанию позволяют быстро стать администратором.',
    recommendation: 'Провести аудит конфигураций Active Directory, ОС, СУБД и контейнеров.',
  },
  {
    id: 'Q10',
    number: 10,
    stageId: 4,
    service: 'Осведомленность (Awareness)',
    shortLabel: 'Awareness',
    prompt: 'По какой метрике вы оцениваете реальную устойчивость сотрудников к социнженерии?',
    options: [
      { key: 'formal', letter: 'А', score: 0, label: 'Никак, ограничиваемся формальным инструктажем при приёме на работу.' },
      { key: 'click_rate', letter: 'Б', score: 1, label: 'Смотрим только на снижение процента кликов после учебных фишинговых рассылок.' },
      {
        key: 'time_to_report',
        letter: 'В',
        score: 2,
        label: 'Не верим в «процент кликов» — замеряем долю сотрудников, которые сами сообщают о подозрительных письмах в SOC, и скорость реакции (Time-to-Report).',
      },
      {
        key: 'continuous_vectors',
        letter: 'Г',
        score: 2,
        label: 'Непрерывное обучение с тестированием нестандартных векторов (мессенджеры, звонки, дипфейки) и автоматической реакцией на репорты.',
      },
    ],
    risk: 'Необученные сотрудники не сообщают об инцидентах.',
    recommendation: 'Запустить интерактивную платформу обучения сотрудников.',
  },
];

export const QUESTIONS_BY_ID: Record<string, Question> = Object.fromEntries(
  QUESTIONS.map((q) => [q.id, q]),
);

export function getQuestionsForStage(stageId: 1 | 2 | 3 | 4): Question[] {
  return QUESTIONS.filter((q) => q.stageId === stageId);
}

/**
 * Computes overall 0/1/2 maturity score from per-item detail matrix statuses.
 */
export function computeMatrixScore(
  question: Question,
  details: Record<string, DetailStatus>,
): ScoreValue {
  const items = question.detailMatrix?.items ?? [];
  if (items.length === 0) return 0;

  let sum = 0;
  let filled = 0;
  items.forEach((item) => {
    const status = details[item.id];
    if (status) {
      sum += DETAIL_STATUS_SCORE[status];
      filled++;
    }
  });

  if (filled === 0) return 0;
  const avg = sum / filled;
  if (avg < 0.7) return 0;
  if (avg < 1.45) return 1;
  return 2;
}

export function formatMatrixSummary(
  question: Question,
  details?: Record<string, DetailStatus>,
): string | null {
  if (!question.detailMatrix || !details) return null;
  const { items, labels } = question.detailMatrix;
  const absent = items.filter((i) => details[i.id] === 'absent').map((i) => i.label);
  const box = items.filter((i) => details[i.id] === 'box').map((i) => i.label);
  const tuned = items.filter((i) => details[i.id] === 'tuned').map((i) => i.label);
  const parts: string[] = [];
  if (absent.length > 0) parts.push(`${labels.absent}: ${absent.join(', ')}`);
  if (box.length > 0) parts.push(`${labels.box}: ${box.join(', ')}`);
  if (tuned.length > 0) parts.push(`${labels.tuned}: ${tuned.join(', ')}`);
  return parts.length > 0 ? parts.join(' · ') : null;
}

export function calculateTotalScore(answers: Record<string, ScoreValue>): number {
  return QUESTIONS.reduce((sum, q) => {
    const val = answers[q.id];
    return typeof val === 'number' ? sum + val : sum;
  }, 0);
}

export function getSecurityIndexPercent(totalScore: number): number {
  return Math.round((totalScore / MAX_TOTAL_SCORE) * 100);
}

export function getMaturityLevel(totalScore: number): MaturityInfo {
  if (totalScore <= 7) {
    return {
      key: 'basic',
      label: 'Базовый уровень',
      description: 'Высокий риск успешной атаки. Необходимо в первую очередь закрыть критические пробелы на периметре и внутри сети.',
      colorHex: '#ef4444',
      minScore: 0,
      maxScore: 7,
    };
  }
  if (totalScore <= 14) {
    return {
      key: 'developing',
      label: 'Развивающийся уровень',
      description: 'Базовые механизмы защиты уже работают, однако остаются слепые зоны, которыми воспользуется подготовленный атакующий.',
      colorHex: '#f59e0b',
      minScore: 8,
      maxScore: 14,
    };
  }
  return {
    key: 'mature',
    label: 'Зрелая защита',
    description: 'Системный подход к ИБ и контролируемая архитектура. Поддерживайте цикл проверок и регулярный пересмотр правил реагирования.',
    colorHex: '#10b981',
    minScore: 15,
    maxScore: 20,
  };
}
