import {
  computeBaselineStaffingPlan,
  evaluateShiftScenario,
  formatDecimalRu,
} from '../../domain/calculations';
import type { ReportDataset, ShiftStatus } from '../../domain/types';
import { Badge, type BadgeVariant, Card } from '../ui/Primitives';

interface StaffingSimulatorSectionProps {
  dataset: ReportDataset;
  managersInShift: number;
  onChangeManagersInShift: (n: number) => void;
  sectionId?: string;
}

const STATUS_BADGE_VARIANT: Record<ShiftStatus, BadgeVariant> = {
  deficit: 'red',
  balance: 'green',
  reserve: 'amber',
};

const STATUS_BAR_COLOR: Record<ShiftStatus, string> = {
  deficit: 'bg-[#E5484D]',
  balance: 'bg-[#067A46]',
  reserve: 'bg-[#D97706]',
};

export function StaffingSimulatorSection({
  dataset,
  managersInShift,
  onChangeManagersInShift,
  sectionId = 'staffing-simulator',
}: StaffingSimulatorSectionProps) {
  const assumptions = dataset.staffingAssumptions;
  const scenario = evaluateShiftScenario(managersInShift, assumptions);
  const baseline = computeBaselineStaffingPlan(assumptions);

  const minShift = assumptions.minShiftScenario;
  const maxShift = assumptions.maxShiftScenario;
  const scenarioValues = Array.from(
    { length: maxShift - minShift + 1 },
    (_, idx) => minShift + idx,
  );

  const sliderProgressPct =
    maxShift > minShift
      ? ((scenario.managersInShift - minShift) / (maxShift - minShift)) * 100
      : 0;

  const gaugeMaxPct = 150;
  const gaugeFillPct = Math.min(100, (scenario.utilizationPct / gaugeMaxPct) * 100);
  const capacityMarkerPct = (100 / gaugeMaxPct) * 100;

  const statusVariant = STATUS_BADGE_VARIANT[scenario.status];
  const reservePct = Math.round(assumptions.reserveBufferRatio * 100);
  const slackSign = scenario.slackHours >= 0 ? '+' : '−';
  const slackFormatted = `${slackSign}${formatDecimalRu(Math.abs(scenario.slackHours), 1)} ч`;

  return (
    <section
      id={sectionId}
      aria-label="Калькулятор смены и расчёт штата"
      className="h-full"
    >
      <Card className="flex h-full flex-col justify-between p-4 sm:p-5">
        <div>
          {/* Header row */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-[15px] font-semibold tracking-[-0.025em] text-[#171717]">
              Симулятор смены и расчёт штата
            </h2>
            <Badge variant={statusVariant}>{scenario.statusLabel}</Badge>
          </div>

          {/* Interactive control block */}
          <div className="mt-3.5 rounded-lg border border-[#EAEAEA] bg-[#FAFAFA] p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-baseline gap-2">
                <span className="text-xs text-[#666666]">
                  Менеджеров в смене
                </span>
                <span className="font-mono text-2xl font-semibold tracking-[-0.025em] text-[#171717] tabular-nums">
                  {scenario.managersInShift}
                </span>
              </div>

              <div
                className="flex flex-wrap items-center gap-1"
                role="group"
                aria-label="Быстрый выбор количества менеджеров в смене"
              >
                {scenarioValues.map((count) => {
                  const active = count === scenario.managersInShift;
                  return (
                    <button
                      key={count}
                      type="button"
                      onClick={() => onChangeManagersInShift(count)}
                      aria-pressed={active}
                      className={`inline-flex h-7 min-w-[28px] cursor-pointer items-center justify-center rounded-md border px-1.5 font-mono text-xs font-medium transition-colors duration-150 tabular-nums focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#171717] ${
                        active
                          ? 'border-[#171717] bg-[#171717] text-white'
                          : 'border-[#EAEAEA] bg-white text-[#666666] hover:border-[#D4D4D4] hover:text-[#171717]'
                      }`}
                    >
                      {count}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-2.5 flex items-center">
              <input
                type="range"
                min={minShift}
                max={maxShift}
                step={1}
                value={scenario.managersInShift}
                onChange={(e) => onChangeManagersInShift(Number(e.target.value))}
                aria-label="Менеджеров в смене"
                className="vercel-slider h-1 w-full rounded-full"
                style={{
                  background: `linear-gradient(to right, #171717 0%, #171717 ${sliderProgressPct}%, #E5E5E5 ${sliderProgressPct}%, #E5E5E5 100%)`,
                }}
              />
            </div>
          </div>

          {/* 3-metric live readout */}
          <div className="mt-3 grid grid-cols-3 gap-2.5">
            <div className="rounded-lg border border-[#EAEAEA] bg-white px-2.5 py-2">
              <div className="truncate text-[11px] text-[#888888]">
                Нагрузка / чел
              </div>
              <div className="mt-0.5 font-mono text-[15px] font-semibold text-[#171717] tabular-nums">
                {formatDecimalRu(scenario.hoursPerManager, 1)} ч
              </div>
              <div className="mt-0.5 font-mono text-[10px] text-[#888888] tabular-nums">
                норма {assumptions.usefulHoursPerManagerShift} ч
              </div>
            </div>

            <div className="rounded-lg border border-[#EAEAEA] bg-white px-2.5 py-2">
              <div className="truncate text-[11px] text-[#888888]">
                Загрузка смены
              </div>
              <div className="mt-0.5 font-mono text-[15px] font-semibold text-[#171717] tabular-nums">
                {Math.round(scenario.utilizationPct)}%
              </div>
              <div className="relative mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#F2F2F2]">
                <div
                  className={`h-full rounded-full transition-[width] duration-300 ease-out ${STATUS_BAR_COLOR[scenario.status]}`}
                  style={{ width: `${gaugeFillPct}%` }}
                />
                <div
                  className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-[#171717]"
                  style={{ left: `${capacityMarkerPct}%` }}
                  title="100% нормы"
                />
              </div>
            </div>

            <div className="rounded-lg border border-[#EAEAEA] bg-white px-2.5 py-2">
              <div className="truncate text-[11px] text-[#888888]">
                {scenario.slackHours >= 0 ? 'Запас' : 'Дефицит'}
              </div>
              <div
                className={`mt-0.5 font-mono text-[15px] font-semibold tabular-nums ${
                  scenario.slackHours >= 0 ? 'text-[#067A46]' : 'text-[#CB2129]'
                }`}
              >
                {slackFormatted}
              </div>
              <div className="mt-0.5 font-mono text-[10px] text-[#888888] tabular-nums">
                из {scenario.totalShiftCapacityHours} ч
              </div>
            </div>
          </div>

          <p className="mt-2.5 truncate text-xs text-[#666666]" title={scenario.statusSummary}>
            {scenario.statusSummary}
          </p>
        </div>

        {/* Baseline headcount footer */}
        <div className="mt-3 grid grid-cols-3 gap-2 border-t border-[#EAEAEA] pt-3">
          <div>
            <div className="truncate text-[11px] text-[#888888]">
              Потребность в смене
            </div>
            <div className="mt-0.5 font-mono text-xs font-semibold text-[#171717] tabular-nums">
              {baseline.requiredPerShiftCeil} чел.
            </div>
            <div className="font-mono text-[10px] text-[#888888] tabular-nums">
              {assumptions.sixOneShiftsPerWeek}/1: {baseline.headcountSixOneCeil} чел.
            </div>
          </div>

          <div>
            <div className="truncate text-[11px] text-[#888888]">
              Базовый штат {assumptions.fiveTwoShiftsPerWeek}/2
            </div>
            <div className="mt-0.5 font-mono text-xs font-semibold text-[#171717] tabular-nums">
              {baseline.headcountFiveTwoCeil} чел.
            </div>
            <div className="font-mono text-[10px] text-[#888888] tabular-nums">
              {formatDecimalRu(baseline.headcountFiveTwoExact, 1)} расч.
            </div>
          </div>

          <div>
            <div className="truncate text-[11px] text-[#888888]">
              С резервом (+{reservePct}%)
            </div>
            <div className="mt-0.5 font-mono text-xs font-semibold text-[#171717] tabular-nums">
              {baseline.headcountWithReserveCeil} чел.
            </div>
            <div className="truncate text-[10px] text-[#888888]">
              отпуска и пики
            </div>
          </div>
        </div>
      </Card>
    </section>
  );
}
