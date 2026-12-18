import type { ReportDataset } from './types';

export const NOVASKILL_DATASET: ReportDataset = {
  companyName: 'NovaSkill',
  reportTitle: 'Переход на собственный отдел продаж',
  observationPeriod: 'Июнь–август 2026',
  dataSources: ['CRM', 'Телефония', 'Платформа курса'],
  monthlyFlow: [
    {
      id: 'june',
      label: 'Июнь 2026',
      shortLabel: 'Июнь',
      monthIndex: 0,
      warmContactsPerDay: 92,
      hotLeadsPerDay: 9,
    },
    {
      id: 'july',
      label: 'Июль 2026',
      shortLabel: 'Июль',
      monthIndex: 1,
      warmContactsPerDay: 127,
      hotLeadsPerDay: 14,
    },
    {
      id: 'august',
      label: 'Август 2026',
      shortLabel: 'Август',
      monthIndex: 2,
      warmContactsPerDay: 176,
      hotLeadsPerDay: 18,
    },
  ],
  launchPeaks: {
    averageWarmContacts: 420,
    maxWarmContacts: 690,
    maxHotLeads: 86,
    peakDurationDays: 2,
  },
  timeProfile: {
    eveningSharePct: 64,
    eveningWindowLabel: '18:30–22:30',
    operatingDaysPerWeek: 7,
  },
  outsource: {
    headcount: 12,
    avgManagersInShift: 9.2,
    callAttemptsPerManagerPerDay: 96,
    messagesPerManagerPerDay: 118,
    phoneMinutesPerDay: 128,
    recordedActivityHoursPerDay: 6.2,
  },
  sla: {
    medianFirstTouchMinutes: 520, // 8 ч 40 мин
    answeredWithin15MinPct: 6,
    answeredWithin3WorkHoursPct: 34,
    botOnlyFirstReplyPct: 65,
  },
  funnels: {
    warm: {
      id: 'warm',
      label: 'Тёплые контакты',
      shortLabel: 'Тёплые',
      description: 'Входящие лиды после вебинаров и автоворонок. Требуют прогрева и быстрого выхода на диалог.',
      stages: [
        { id: 'incoming', label: 'Входящие контакты', shortLabel: 'Контакты', per100: 100 },
        { id: 'dialogue', label: 'Начали диалог', shortLabel: 'Диалог', per100: 64 },
        { id: 'order', label: 'Оформили заказ / внесли оплату', shortLabel: 'Заказ', per100: 18 },
        { id: 'paid', label: 'Полностью оплатили за 14 дней', shortLabel: 'Оплата', per100: 7 },
      ],
    },
    hot: {
      id: 'hot',
      label: 'Горячие заявки',
      shortLabel: 'Горячие',
      description: 'Лиды с явным намерением купить программу. Критически чувствительны к скорости первого касания.',
      stages: [
        { id: 'incoming', label: 'Горячие заявки', shortLabel: 'Заявки', per100: 100 },
        { id: 'dialogue', label: 'Начали диалог', shortLabel: 'Диалог', per100: 82 },
        { id: 'order', label: 'Оформили заказ / внесли оплату', shortLabel: 'Заказ', per100: 61 },
        { id: 'paid', label: 'Полностью оплатили за 14 дней', shortLabel: 'Оплата', per100: 43 },
      ],
    },
  },
  staffingAssumptions: {
    dailyUsefulHoursRequired: 48,
    usefulHoursPerManagerShift: 7,
    operatingDaysPerWeek: 7,
    sixOneShiftsPerWeek: 6,
    fiveTwoShiftsPerWeek: 5,
    reserveBufferRatio: 0.2,
    minShiftScenario: 4,
    maxShiftScenario: 12,
    defaultShiftScenario: 7,
    balanceMinUtilizationPct: 80,
  },
  recommendation: {
    decisionTitle: 'Переходить на собственный отдел поэтапно — с фокусом на вечерний прайм-тайм',
    decisionBadge: 'Рекомендация: Гибридный переход → In-house',
    shortSummary:
      'Собственный штат из 10 базовых менеджеров (12 с резервом на отпуска, болезни и пики) сопоставим по численности с текущим аутсорсом (12 чел.), но позволяет перестроить смены под вечернее окно 18:30–22:30, где приходит 64% обращений, и кратно сократить провал скорости ответа (сейчас 8 ч 40 мин).',
    reasons: [
      {
        title: 'Спрос удвоился за 3 месяца, но SLA аутсорса деградировал',
        detail:
          'Поток вырос с 92 до 176 тёплых контактов и с 9 до 18 горячих заявок в день, при этом только 6% получают ответ за 15 минут, а 65% сообщений встречает бот.',
      },
      {
        title: 'Горячие заявки конвертируются в оплату в 6,1× лучше тёплых',
        detail:
          '43 оплаты из 100 горячих заявок против 7 из 100 тёплых. Каждая задержка первого касания в вечерний прайм-тайм напрямую бьёт по выручке.',
      },
      {
        title: 'Штат не нужно раздувать — нужно изменить режим смен',
        detail:
          'Для 48 полезных часов в день при норме 7 ч/смену достаточно 7 человек в смене (10 в штате 5/2 или 12 с резервом +20%). Аутсорс уже держит 12 человек, но не закрывает вечерний пик.',
      },
    ],
    phases: [
      {
        phase: 'Этап 1',
        timeline: 'Недели 1–3',
        title: 'Запуск собственного ядра на горячие заявки и вечер',
        actions: [
          'Нанять 5–6 менеджеров и тимлида на сменный график с обязательным перекрытием 18:30–22:30.',
          'Перевести 100% горячих заявок (18/день) в собственный отдел с целевым SLA ≤ 15 минут.',
          'Аутсорс временно оставить на дожиме тёплой базы днём.',
        ],
      },
      {
        phase: 'Этап 2',
        timeline: 'Недели 4–8',
        title: 'Выход на полную базовую мощность (10–12 менеджеров)',
        actions: [
          'Довести команду до 10 базовых + 2 резервных менеджеров (покрывает 7/0, отпуска и болезни).',
          'Забрать весь регулярный поток тёплых и горячих контактов в CRM под единые скрипты и контроль качества.',
        ],
      },
      {
        phase: 'Этап 3',
        timeline: 'На постоянной основе',
        title: 'Гибкий контур под 2-дневные пики живых запусков',
        actions: [
          'На пики 420–690 контактов/день не держать избыточный постоянный штат: использовать перекрёстные смены резерва + партнёрский пул на первичную квалификацию.',
        ],
      },
    ],
  },
};
