import {
  formatDecimalRu,
  getFunnelAnalytics,
  getFunnelPaidMultiplier,
} from '../../domain/calculations';
import type { FunnelSegmentId, ReportDataset } from '../../domain/types';
import {
  Badge,
  Card,
  SegmentedControl,
  type SegmentedOption,
} from '../ui/Primitives';

interface FunnelSectionProps {
  dataset: ReportDataset;
  selectedFunnel: FunnelSegmentId;
  onSelectFunnel: (id: FunnelSegmentId) => void;
}

export function FunnelSection({
  dataset,
  selectedFunnel,
  onSelectFunnel,
}: FunnelSectionProps) {
  const warmSegment = dataset.funnels.warm;
  const hotSegment = dataset.funnels.hot;
  const activeSegment = dataset.funnels[selectedFunnel];

  const steps = getFunnelAnalytics(activeSegment);
  const paidMultiplier = getFunnelPaidMultiplier(warmSegment, hotSegment);

  const warmLast = warmSegment.stages[warmSegment.stages.length - 1];
  const hotLast = hotSegment.stages[hotSegment.stages.length - 1];

  const funnelOptions: readonly SegmentedOption<FunnelSegmentId>[] = [
    {
      value: 'warm',
      label: 'Тёплые',
      badge: `${warmLast.per100}%`,
    },
    {
      value: 'hot',
      label: 'Горячие',
      badge: `${hotLast.per100}%`,
    },
  ];

  const comparisonPairs = hotSegment.stages
    .filter((stage) => stage.id !== 'incoming')
    .map((hotStage) => {
      const warmStage = warmSegment.stages.find((s) => s.id === hotStage.id);
      return {
        id: hotStage.id,
        label: hotStage.shortLabel,
        hotVal: hotStage.per100,
        warmVal: warmStage?.per100 ?? 0,
      };
    });

  const barColor = selectedFunnel === 'hot' ? 'bg-[#0070F3]' : 'bg-[#525252]';

  return (
    <section
      id="funnel"
      aria-label="Воронка продаж по типам входящих"
      className="h-full"
    >
      <Card className="flex h-full flex-col justify-between p-4 sm:p-5">
        <div>
          {/* Header row */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-[15px] font-semibold tracking-[-0.025em] text-[#171717]">
              Воронка (из 100)
            </h2>
            <SegmentedControl
              options={funnelOptions}
              value={selectedFunnel}
              onChange={onSelectFunnel}
              ariaLabel="Выбор сегмента воронки"
            />
          </div>

          {/* 4 compact horizontal bars */}
          <div className="mt-4 space-y-3">
            {steps.map((step, index) => {
              const stepConversionRounded = Math.round(
                step.conversionFromPreviousPct,
              );

              return (
                <div key={step.stage.id} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="truncate font-medium text-[#171717]">
                      {step.stage.label}
                    </span>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <span className="font-mono font-semibold text-[#171717] tabular-nums">
                        {step.stage.per100} из 100
                      </span>
                      {index > 0 && (
                        <span className="rounded border border-[#EAEAEA] bg-[#F5F5F5] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#666666] tabular-nums">
                          → {stepConversionRounded}%
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#F2F2F2]">
                    <div
                      className={`h-full rounded-full transition-[width] duration-300 ease-out ${barColor}`}
                      style={{ width: `${step.stage.per100}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Compact bottom comparison strip */}
        <div className="mt-4 border-t border-[#EAEAEA] pt-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-medium text-[#666666]">
              Горячие vs Тёплые
            </span>
            <Badge variant="green" className="font-mono tabular-nums">
              ×{formatDecimalRu(paidMultiplier, 1)} к оплате
            </Badge>
          </div>

          <div className="mt-2 grid grid-cols-3 gap-2">
            {comparisonPairs.map((pair) => (
              <div
                key={pair.id}
                className="rounded-lg border border-[#EAEAEA] bg-[#FAFAFA] px-2.5 py-1.5"
              >
                <div className="truncate text-[11px] text-[#888888]">
                  {pair.label}
                </div>
                <div className="mt-0.5 flex items-baseline gap-1 font-mono text-xs tabular-nums">
                  <span className="font-semibold text-[#171717]">
                    {pair.hotVal}
                  </span>
                  <span className="text-[10px] text-[#888888]">vs</span>
                  <span className="text-[#666666]">{pair.warmVal}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Card>
    </section>
  );
}
