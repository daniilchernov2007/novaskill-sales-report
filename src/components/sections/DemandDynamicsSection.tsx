import {
  formatDecimalRu,
  getPeriodAnalytics,
} from '../../domain/calculations';
import type { PeriodId, ReportDataset } from '../../domain/types';
import { Badge, Card, SegmentedControl } from '../ui/Primitives';

export interface DemandDynamicsSectionProps {
  dataset: ReportDataset;
  selectedPeriod: PeriodId;
  onSelectPeriod: (p: PeriodId) => void;
}

function parseEveningWindowHours(label: string): { startHour: number; endHour: number } {
  const match = label.match(/(\d{1,2}):(\d{2})\s*[–-]\s*(\d{1,2}):(\d{2})/);
  if (!match) {
    return { startHour: 18.5, endHour: 22.5 };
  }
  const startHour = Number(match[1]) + Number(match[2]) / 60;
  const endHour = Number(match[3]) + Number(match[4]) / 60;
  return { startHour, endHour };
}

export function DemandDynamicsSection({
  dataset,
  selectedPeriod,
  onSelectPeriod,
}: DemandDynamicsSectionProps) {
  const analytics = getPeriodAnalytics(dataset, selectedPeriod);

  const periodOptions = dataset.monthlyFlow.map((item) => ({
    value: item.id,
    label: item.label,
  }));

  const maxWarmVolume = Math.max(
    ...dataset.monthlyFlow.map((item) => item.warmContactsPerDay),
    1,
  );
  const maxHotVolume = Math.max(
    ...dataset.monthlyFlow.map((item) => item.hotLeadsPerDay),
    1,
  );

  const warmGrowthRounded = Math.round(analytics.warmGrowthVsBaselinePct);
  const hotGrowthRounded = Math.round(analytics.hotGrowthVsBaselinePct);

  const { startHour, endHour } = parseEveningWindowHours(
    dataset.timeProfile.eveningWindowLabel,
  );
  const windowLeftPct = (startHour / 24) * 100;
  const windowWidthPct = Math.max(((endHour - startHour) / 24) * 100, 4);

  return (
    <Card className="flex h-full flex-col justify-between p-4 sm:p-5">
      <div>
        {/* Header row */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <h2 className="text-sm font-semibold tracking-[-0.025em] text-[#171717] sm:text-[15px]">
            Динамика спроса
          </h2>
          <SegmentedControl
            options={periodOptions}
            value={selectedPeriod}
            onChange={onSelectPeriod}
            ariaLabel="Выбор периода динамики спроса"
          />
        </div>

        {/* Compact 3-stat row */}
        <div className="mt-3.5 grid grid-cols-3 gap-2">
          <div className="min-w-0 rounded-lg border border-[#EAEAEA] bg-[#FAFAFA] p-2.5">
            <div className="truncate text-[11px] font-medium text-[#666666]">
              Тёплые/день
            </div>
            <div className="mt-1 flex flex-wrap items-baseline gap-1.5">
              <span className="font-mono text-base font-semibold tracking-[-0.025em] text-[#171717] tabular-nums sm:text-lg">
                {analytics.record.warmContactsPerDay}
              </span>
              <Badge
                variant={warmGrowthRounded > 0 ? 'green' : 'neutral'}
                className="font-mono tabular-nums"
              >
                {warmGrowthRounded === 0 ? 'База' : `+${warmGrowthRounded}%`}
              </Badge>
            </div>
          </div>

          <div className="min-w-0 rounded-lg border border-[#EAEAEA] bg-[#FAFAFA] p-2.5">
            <div className="truncate text-[11px] font-medium text-[#666666]">
              Горячие/день
            </div>
            <div className="mt-1 flex flex-wrap items-baseline gap-1.5">
              <span className="font-mono text-base font-semibold tracking-[-0.025em] text-[#171717] tabular-nums sm:text-lg">
                {analytics.record.hotLeadsPerDay}
              </span>
              <Badge
                variant={hotGrowthRounded > 0 ? 'green' : 'neutral'}
                className="font-mono tabular-nums"
              >
                {hotGrowthRounded === 0 ? 'База' : `+${hotGrowthRounded}%`}
              </Badge>
            </div>
          </div>

          <div className="min-w-0 rounded-lg border border-[#EAEAEA] bg-[#FAFAFA] p-2.5">
            <div className="truncate text-[11px] font-medium text-[#666666]">
              Нагрузка
            </div>
            <div className="mt-1 font-mono text-base font-semibold tracking-[-0.025em] text-[#171717] tabular-nums sm:text-lg">
              {formatDecimalRu(analytics.estimatedDailyUsefulHours, 1)} ч/д
            </div>
            <div className="mt-0.5 truncate font-mono text-[10px] text-[#888888] tabular-nums">
              1 горячая на {formatDecimalRu(analytics.warmPerHotRatio, 1)} тёплых
            </div>
          </div>
        </div>

        {/* Compact clickable column chart */}
        <div className="mt-4">
          <div className="mb-2 flex items-center justify-between text-[11px] text-[#888888]">
            <span>Клик по месяцу меняет срез</span>
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-xs bg-[#171717]" />
                <span>Тёплые</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-xs bg-[#0070F3]" />
                <span>Горячие</span>
              </span>
            </div>
          </div>

          <div
            className="grid h-32 grid-cols-3 gap-2.5"
            role="group"
            aria-label="Сравнение тёплых контактов и горячих заявок по месяцам"
          >
            {dataset.monthlyFlow.map((item) => {
              const isSelected = item.id === selectedPeriod;
              const warmHeightPct = Math.max(
                Math.round((item.warmContactsPerDay / maxWarmVolume) * 100),
                12,
              );
              const hotHeightPct = Math.max(
                Math.round((item.hotLeadsPerDay / maxHotVolume) * 76),
                12,
              );

              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => onSelectPeriod(item.id)}
                  className={`group flex h-full cursor-pointer flex-col justify-end rounded-lg border px-2 pt-2 pb-1.5 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#171717] ${
                    isSelected
                      ? 'border-[#171717] bg-[#FAFAFA]'
                      : 'border-[#EAEAEA] bg-white hover:border-[#D4D4D4] hover:bg-[#FAFAFA]/60'
                  }`}
                >
                  <div className="flex min-h-0 w-full flex-1 items-end justify-center gap-2 border-b border-[#EAEAEA] pb-1.5">
                    {/* Warm bar */}
                    <div className="flex h-full w-7 flex-col items-center justify-end gap-1 sm:w-8">
                      <span
                        className={`font-mono text-[11px] font-semibold leading-none tabular-nums ${
                          isSelected ? 'text-[#171717]' : 'text-[#666666]'
                        }`}
                      >
                        {item.warmContactsPerDay}
                      </span>
                      <div className="flex w-full flex-1 items-end">
                        <div
                          style={{ height: `${warmHeightPct}%` }}
                          className={`w-full rounded-t-sm transition-all duration-200 ${
                            isSelected
                              ? 'bg-[#171717]'
                              : 'bg-[#E5E5E5] group-hover:bg-[#D4D4D4]'
                          }`}
                        />
                      </div>
                    </div>

                    {/* Hot bar */}
                    <div className="flex h-full w-7 flex-col items-center justify-end gap-1 sm:w-8">
                      <span
                        className={`font-mono text-[11px] font-semibold leading-none tabular-nums ${
                          isSelected ? 'text-[#0070F3]' : 'text-[#888888]'
                        }`}
                      >
                        {item.hotLeadsPerDay}
                      </span>
                      <div className="flex w-full flex-1 items-end">
                        <div
                          style={{ height: `${hotHeightPct}%` }}
                          className={`w-full rounded-t-sm transition-all duration-200 ${
                            isSelected
                              ? 'bg-[#0070F3]'
                              : 'bg-[#E5E5E5] group-hover:bg-[#D4D4D4]'
                          }`}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="mt-1.5 flex w-full items-center justify-between text-[11px]">
                    <span
                      className={`font-medium ${
                        isSelected ? 'text-[#171717]' : 'text-[#666666]'
                      }`}
                    >
                      {item.label}
                    </span>
                    <span className="font-mono text-[10px] text-[#888888] tabular-nums">
                      {item.shortLabel}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Compact bottom bar: 24h evening profile + launch peak chips */}
      <div className="mt-3 space-y-2.5 border-t border-[#EAEAEA] pt-3">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="text-[#666666]">
              Вечерний пик{' '}
              <span className="font-mono font-medium text-[#171717] tabular-nums">
                {dataset.timeProfile.eveningWindowLabel}
              </span>
            </span>
            <span className="font-mono font-semibold text-[#171717] tabular-nums">
              {dataset.timeProfile.eveningSharePct}%
            </span>
          </div>

          <div
            className="relative mt-1.5 h-2 w-full overflow-hidden rounded-full border border-[#EAEAEA] bg-[#F5F5F5]"
            role="img"
            aria-label={`${dataset.timeProfile.eveningSharePct}% суточного спроса приходится на интервал ${dataset.timeProfile.eveningWindowLabel}`}
          >
            <div
              style={{
                left: `${windowLeftPct}%`,
                width: `${windowWidthPct}%`,
              }}
              className="absolute inset-y-0 rounded-full bg-[#F59E0B]"
            />
          </div>

          <div className="mt-1 flex justify-between font-mono text-[10px] text-[#888888] tabular-nums">
            <span>00:00</span>
            <span>06:00</span>
            <span>12:00</span>
            <span>18:00</span>
            <span>24:00</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px] text-[#666666] tabular-nums">
          <span className="rounded-md border border-[#EAEAEA] bg-[#FAFAFA] px-2 py-0.5 text-[#171717]">
            Запуск: ~{dataset.launchPeaks.averageWarmContacts}/д
          </span>
          <span className="rounded-md border border-[#EAEAEA] bg-[#FAFAFA] px-2 py-0.5 text-[#171717]">
            Пик: {dataset.launchPeaks.maxWarmContacts} тёплых /{' '}
            {dataset.launchPeaks.maxHotLeads} горячих
          </span>
          <span className="rounded-md border border-[#EAEAEA] bg-[#FAFAFA] px-2 py-0.5">
            {dataset.launchPeaks.peakDurationDays} дня
          </span>
          <span className="rounded-md border border-[#EAEAEA] bg-[#FAFAFA] px-2 py-0.5">
            {dataset.timeProfile.operatingDaysPerWeek}/0
          </span>
        </div>
      </div>
    </Card>
  );
}
