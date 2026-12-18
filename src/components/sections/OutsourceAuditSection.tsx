import {
  formatDecimalRu,
  formatDurationMinutes,
} from '../../domain/calculations';
import type { ReportDataset } from '../../domain/types';
import { Badge, Card } from '../ui/Primitives';

export interface OutsourceAuditSectionProps {
  dataset: ReportDataset;
}

export function OutsourceAuditSection({ dataset }: OutsourceAuditSectionProps) {
  const { outsource, sla, timeProfile, staffingAssumptions } = dataset;

  const nominalHours =
    outsource.avgManagersInShift * outsource.recordedActivityHoursPerDay;
  const requiredDailyHours = staffingAssumptions.dailyUsefulHoursRequired;

  const outsourceTiles = [
    {
      label: 'Штат',
      value: String(outsource.headcount),
    },
    {
      label: 'В смене',
      value: formatDecimalRu(outsource.avgManagersInShift, 1),
    },
    {
      label: 'Активность',
      value: `${formatDecimalRu(outsource.recordedActivityHoursPerDay, 1)} ч`,
    },
    {
      label: 'Звонков/д',
      value: String(outsource.callAttemptsPerManagerPerDay),
    },
    {
      label: 'Сообщений/д',
      value: String(outsource.messagesPerManagerPerDay),
    },
    {
      label: 'Телефон',
      value: `${outsource.phoneMinutesPerDay} мин`,
    },
  ] as const;

  const slaBars = [
    {
      label: 'Ответ за 15 мин',
      pct: sla.answeredWithin15MinPct,
      barColor: 'bg-[#E5484D]',
      valueColor: 'text-[#CB2129]',
    },
    {
      label: 'Ответ за 3 рабочих часа',
      pct: sla.answeredWithin3WorkHoursPct,
      barColor: 'bg-[#F59E0B]',
      valueColor: 'text-[#A35200]',
    },
    {
      label: 'Сначала отвечает бот',
      pct: sla.botOnlyFirstReplyPct,
      barColor: 'bg-[#171717]',
      valueColor: 'text-[#171717]',
    },
  ] as const;

  return (
    <Card className="flex h-full flex-col justify-between p-4 sm:p-5">
      <div>
        {/* Header row */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold tracking-[-0.025em] text-[#171717] sm:text-[15px]">
            Текущий аутсорс и SLA
          </h2>
          <Badge variant="red">Провал скорости</Badge>
        </div>

        {/* Compact 2x3 mini-grid */}
        <div className="mt-3.5 grid grid-cols-2 gap-2 sm:grid-cols-3">
          {outsourceTiles.map((tile) => (
            <div
              key={tile.label}
              className="min-w-0 rounded-lg border border-[#EAEAEA] bg-[#FAFAFA] p-2.5"
            >
              <div className="truncate text-[11px] font-medium text-[#666666]">
                {tile.label}
              </div>
              <div className="mt-1 font-mono text-sm font-semibold tracking-[-0.025em] text-[#171717] tabular-nums sm:text-base">
                {tile.value}
              </div>
            </div>
          ))}
        </div>

        {/* Compact SLA bottleneck block */}
        <div className="mt-3.5 space-y-2.5">
          <div className="flex items-center justify-between gap-2 rounded-lg border border-[#FFD0D3] bg-[#FFF0F1]/70 px-3 py-2">
            <span className="text-xs font-medium text-[#171717]">
              Медиана 1-го касания
            </span>
            <span className="font-mono text-sm font-bold tracking-[-0.02em] text-[#CB2129] tabular-nums sm:text-base">
              {formatDurationMinutes(sla.medianFirstTouchMinutes)}
            </span>
          </div>

          <div className="space-y-2">
            {slaBars.map((item) => (
              <div key={item.label} className="space-y-1">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-[#666666]">{item.label}</span>
                  <span
                    className={`font-mono font-semibold tabular-nums ${item.valueColor}`}
                  >
                    {item.pct}%
                  </span>
                </div>
                <div
                  className="h-1.5 w-full overflow-hidden rounded-full bg-[#F5F5F5]"
                  role="progressbar"
                  aria-valuenow={item.pct}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={item.label}
                >
                  <div
                    style={{ width: `${item.pct}%` }}
                    className={`h-full rounded-full ${item.barColor} transition-all duration-300`}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* One-line paradox footer */}
      <p className="mt-3 border-t border-[#EAEAEA] pt-2.5 text-xs leading-relaxed text-[#666666]">
        Номинально{' '}
        <span className="font-mono font-semibold text-[#171717] tabular-nums">
          ~{formatDecimalRu(nominalHours, 0)} ч/д
        </span>{' '}
        (&gt;{' '}
        <span className="font-mono font-semibold text-[#171717] tabular-nums">
          {requiredDailyHours} ч/д
        </span>
        ), но смены не попадают в вечерний пик{' '}
        <span className="font-mono font-medium text-[#171717] tabular-nums">
          {timeProfile.eveningWindowLabel}
        </span>{' '}
        (
        <span className="font-mono tabular-nums">{timeProfile.eveningSharePct}%</span>{' '}
        спроса).
      </p>
    </Card>
  );
}
