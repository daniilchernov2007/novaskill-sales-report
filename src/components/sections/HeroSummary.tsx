import { ArrowRight, SlidersHorizontal } from 'lucide-react';
import {
  computeBaselineStaffingPlan,
  formatDurationMinutes,
  getPeriodAnalytics,
} from '../../domain/calculations';
import type { ReportDataset } from '../../domain/types';
import { Badge, Button, Card } from '../ui/Primitives';

export interface HeroSummaryProps {
  dataset: ReportDataset;
  onOpenRecommendation: () => void;
  onJumpToSimulator: () => void;
}

export function HeroSummary({
  dataset,
  onOpenRecommendation,
  onJumpToSimulator,
}: HeroSummaryProps) {
  const baselineMonth = dataset.monthlyFlow[0];
  const latestMonth = dataset.monthlyFlow[dataset.monthlyFlow.length - 1];
  const latestAnalytics = getPeriodAnalytics(dataset, latestMonth.id);
  const staffingPlan = computeBaselineStaffingPlan(dataset.staffingAssumptions);

  const warmGrowthRounded = Math.round(latestAnalytics.warmGrowthVsBaselinePct);
  const reservePct = Math.round(dataset.staffingAssumptions.reserveBufferRatio * 100);

  return (
    <header className="space-y-3">
      {/* Ultra-compact sticky-ready top header row */}
      <div className="sticky top-2 z-20 flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-[#EAEAEA] bg-white/95 px-3.5 py-2.5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] backdrop-blur sm:px-4">
        <div className="flex min-w-0 flex-wrap items-center gap-2 text-xs sm:text-[13px]">
          <span className="inline-flex items-center gap-2 font-semibold tracking-[-0.025em] text-[#171717]">
            <svg
              width="14"
              height="14"
              viewBox="0 0 16 16"
              fill="none"
              aria-hidden="true"
              className="shrink-0 text-[#171717]"
            >
              <path d="M8 1.5L15 14H1L8 1.5Z" fill="currentColor" />
            </svg>
            <span>{dataset.companyName}</span>
          </span>
          <span aria-hidden="true" className="text-[#D4D4D4]">
            /
          </span>
          <span className="truncate font-medium text-[#666666]">
            Отчёт по отделу продаж
          </span>
          <Badge variant="neutral" className="font-mono tabular-nums">
            {dataset.observationPeriod}
          </Badge>
        </div>

        <Button
          variant="primary"
          size="sm"
          onClick={onOpenRecommendation}
          className="shrink-0"
        >
          <span>Показать рекомендацию</span>
        </Button>
      </div>

      {/* Compact Executive Verdict Strip */}
      <Card className="p-4 sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="blue">{dataset.recommendation.decisionBadge}</Badge>
            </div>
            <h1 className="text-lg font-semibold leading-snug tracking-[-0.03em] text-[#171717] sm:text-xl">
              {dataset.recommendation.decisionTitle}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2 lg:shrink-0">
            <Button
              variant="primary"
              size="sm"
              onClick={onOpenRecommendation}
            >
              <span>Показать рекомендацию</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={onJumpToSimulator}
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#666666]" aria-hidden="true" />
              <span>Калькулятор штата</span>
            </Button>
          </div>
        </div>

        {/* 4-column ultra-compact KPI strip */}
        <div className="mt-3.5 grid grid-cols-2 gap-3 border-t border-[#EAEAEA] pt-3.5 lg:grid-cols-4">
          {/* 1. Flow (August) */}
          <div className="min-w-0 rounded-lg border border-[#EAEAEA] bg-[#FAFAFA] p-3">
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <span className="text-[11px] font-medium text-[#666666]">
                Поток ({latestMonth.label.toLowerCase()})
              </span>
              <Badge variant="green" className="font-mono tabular-nums">
                +{warmGrowthRounded}%
              </Badge>
            </div>
            <div className="mt-1.5 font-mono text-lg font-semibold tracking-[-0.025em] text-[#171717] tabular-nums sm:text-xl">
              {latestMonth.warmContactsPerDay}/д
            </div>
            <div className="mt-0.5 truncate font-mono text-[11px] text-[#888888] tabular-nums">
              {baselineMonth.warmContactsPerDay} → {latestMonth.warmContactsPerDay} тёплых ·{' '}
              {latestMonth.hotLeadsPerDay} горячих
            </div>
          </div>

          {/* 2. Median response */}
          <div className="min-w-0 rounded-lg border border-[#EAEAEA] bg-[#FAFAFA] p-3">
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <span className="text-[11px] font-medium text-[#666666]">
                Медиана ответа
              </span>
              <Badge variant="red" className="font-mono tabular-nums">
                {dataset.sla.answeredWithin15MinPct}% за 15м
              </Badge>
            </div>
            <div className="mt-1.5 font-mono text-lg font-semibold tracking-[-0.025em] text-[#171717] tabular-nums sm:text-xl">
              {formatDurationMinutes(dataset.sla.medianFirstTouchMinutes)}
            </div>
            <div className="mt-0.5 truncate font-mono text-[11px] text-[#888888] tabular-nums">
              {dataset.sla.botOnlyFirstReplyPct}% отбивает бот
            </div>
          </div>

          {/* 3. Evening peak */}
          <div className="min-w-0 rounded-lg border border-[#EAEAEA] bg-[#FAFAFA] p-3">
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <span className="text-[11px] font-medium text-[#666666]">
                Вечерний пик
              </span>
              <Badge variant="amber" className="font-mono tabular-nums">
                {dataset.timeProfile.eveningWindowLabel}
              </Badge>
            </div>
            <div className="mt-1.5 font-mono text-lg font-semibold tracking-[-0.025em] text-[#171717] tabular-nums sm:text-xl">
              {dataset.timeProfile.eveningSharePct}%
            </div>
            <div className="mt-0.5 truncate font-mono text-[11px] text-[#888888] tabular-nums">
              работа {dataset.timeProfile.operatingDaysPerWeek} д/нед · пики{' '}
              {dataset.launchPeaks.peakDurationDays} дн
            </div>
          </div>

          {/* 4. Target staffing */}
          <div className="min-w-0 rounded-lg border border-[#EAEAEA] bg-[#FAFAFA] p-3">
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <span className="text-[11px] font-medium text-[#666666]">
                Целевой штат
              </span>
              <Badge variant="blue" className="font-mono tabular-nums">
                {staffingPlan.requiredPerShiftCeil} в смене
              </Badge>
            </div>
            <div className="mt-1.5 font-mono text-lg font-semibold tracking-[-0.025em] text-[#171717] tabular-nums sm:text-xl">
              {staffingPlan.headcountFiveTwoCeil} → {staffingPlan.headcountWithReserveCeil}{' '}
              чел.
            </div>
            <div className="mt-0.5 truncate font-mono text-[11px] text-[#888888] tabular-nums">
              5/2 базово · +{reservePct}% резерв
            </div>
          </div>
        </div>
      </Card>
    </header>
  );
}
