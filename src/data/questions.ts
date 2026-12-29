import type { MaturityInfo, Question, ScoreValue, StageInfo, UnlockedStage } from '../types';

export const MAX_TOTAL_SCORE = 20;
export const TOTAL_QUESTIONS = 10;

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
    description: 'Открыты этапы 1–3 (вопросы 1–7): добавлены SOC и тюнинг СЗИ.',
  },
  4: {
    short: 'Этап 4',
    title: 'Раунд 3 «Системная защита»',
    description: 'Открыты все 4 этапа (вопросы 1–10): добавлены VM, харденинг и Awareness.',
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
    subtitle: 'Скорость выявления атаки и реальная отдача от средств защиты',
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
      { letter: 'А', score: 0, label: 'Никак, узнаем по факту инцидента.' },
      { letter: 'Б', score: 1, label: 'Мониторим эпизодически силами своих специалистов.' },
      { letter: 'В', score: 2, label: 'Настроен непрерывный мониторинг внешних источников.' },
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
      { letter: 'А', score: 0, label: 'Инвентаризация периметра не проводилась давно.' },
      { letter: 'Б', score: 1, label: 'Ведем реестр вручную, проверяем раз в год.' },
      { letter: 'В', score: 2, label: 'Регулярно проводим автоматизированную разведку (EASM/TI).' },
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
      { letter: 'А', score: 0, label: 'Никогда не проводили.' },
      { letter: 'Б', score: 1, label: 'Только формальные сканирования для регуляторов.' },
      { letter: 'В', score: 2, label: 'Ежегодный полноценный пентест + Red Teaming.' },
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
      { letter: 'А', score: 0, label: 'Нет, ограничиваемся инструктажем при приеме.' },
      { letter: 'Б', score: 1, label: 'Проводили учебную рассылку 1–2 раза за все время.' },
      { letter: 'В', score: 2, label: 'Регулярные боевые симуляции фишинга с разбором ошибок.' },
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
      { letter: 'А', score: 0, label: 'Плоская сеть, из пользовательского сегмента виден ЦОД.' },
      { letter: 'Б', score: 1, label: 'Базовое разделение на VLAN без жесткой фильтрации.' },
      { letter: 'В', score: 2, label: 'Микросегментация и контроль трафика внутри ЦОД.' },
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
      { letter: 'А', score: 0, label: 'Смотрим логи постфактум, когда уже что-то сломалось.' },
      { letter: 'Б', score: 1, label: 'Свой штат ИБ работает 5/2 в рабочее время.' },
      { letter: 'В', score: 2, label: 'Круглосуточный мониторинг и реагирование 24/7 (SOC).' },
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
    prompt: 'В каком состоянии находятся ваши текущие средства защиты (NGFW, SIEM, EDR, WAF)?',
    options: [
      { letter: 'А', score: 0, label: 'Базовый минимум (антивирус + межсетевой экран).' },
      { letter: 'Б', score: 1, label: 'Куплены современные СЗИ, но работают «из коробки».' },
      { letter: 'В', score: 2, label: 'Полный стек СЗИ, регулярно обновляются политики и правила.' },
    ],
    risk: 'Ненастроенные СЗИ создают ложное чувство безопасности.',
    recommendation: 'Провести аудит эффективности СЗИ и план донастройки.',
  },
  {
    id: 'Q8',
    number: 8,
    stageId: 4,
    service: 'Управление уязвимостями (VM)',
    shortLabel: 'VM',
    prompt: 'Как выстроен процесс поиска и закрытия уязвимостей в ПО и ОС?',
    options: [
      { letter: 'А', score: 0, label: 'Обновляем критичные системы от случая к случаю.' },
      { letter: 'Б', score: 1, label: 'Сканер есть, но отчеты на тысячи страниц не разбираются.' },
      { letter: 'В', score: 2, label: 'Выстроен цикл VM с приоритизацией по рискам и SLA.' },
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
    prompt: 'Контролируете ли вы безопасные конфигурации (харденинг) ОС, СУБД и Active Directory?',
    options: [
      { letter: 'А', score: 0, label: 'Используются настройки по умолчанию.' },
      { letter: 'Б', score: 1, label: 'Есть базовые политики, но нет контроля отклонений.' },
      { letter: 'В', score: 2, label: 'Применяются эталонные профили (CIS/ФСТЭК) с автоконтролем.' },
    ],
    risk: 'Ошибки в правах AD позволяют стать администратором.',
    recommendation: 'Провести аудит конфигураций Active Directory и серверов.',
  },
  {
    id: 'Q10',
    number: 10,
    stageId: 4,
    service: 'Осведомленность (Awareness)',
    shortLabel: 'Awareness',
    prompt: 'Как организовано обучение сотрудников кибергигиене?',
    options: [
      { letter: 'А', score: 0, label: 'Формальная подпись в журнале или PDF-памятка.' },
      { letter: 'Б', score: 1, label: 'Раз в год проводим общий вебинар или тестирование.' },
      { letter: 'В', score: 2, label: 'Непрерывная программа обучения по итогам фишинга.' },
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
