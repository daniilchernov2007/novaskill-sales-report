import { useEffect } from 'react';
import { Check, X } from 'lucide-react';
import { formatDecimalRu } from '../../domain/calculations';
import type {
  ReportDataset,
  ShiftScenarioResult,
  ShiftStatus,
} from '../../domain/types';
import { Badge, type BadgeVariant, Button } from '../ui/Primitives';

interface RecommendationModalProps {
  isOpen: boolean;
  onClose: () => void;
  dataset: ReportDataset;
  currentScenario: ShiftScenarioResult;
}

const STATUS_BADGE_VARIANT: Record<ShiftStatus, BadgeVariant> = {
  deficit: 'red',
  balance: 'green',
  reserve: 'amber',
};

export function RecommendationModal({
  isOpen,
  onClose,
  dataset,
  currentScenario,
}: RecommendationModalProps) {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  const { recommendation, staffingAssumptions } = dataset;
  const reservePct = Math.round(staffingAssumptions.reserveBufferRatio * 100);
  const scenarioVariant = STATUS_BADGE_VARIANT[currentScenario.status];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-3 backdrop-blur-[2px] sm:p-6"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="recommendation-modal-title"
        onClick={(event) => event.stopPropagation()}
        className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-[#EAEAEA] bg-white shadow-[0_20px_50px_-12px_rgba(0,0,0,0.22)]"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#EAEAEA] bg-[#FAFAFA] px-4 py-3.5 sm:px-5">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="blue">{recommendation.decisionBadge}</Badge>
              <span className="text-[11px] font-medium text-[#888888]">
                {dataset.companyName} · {dataset.observationPeriod}
              </span>
            </div>
            <h2
              id="recommendation-modal-title"
              className="mt-1.5 text-base font-semibold tracking-[-0.025em] text-[#171717] sm:text-lg"
            >
              {recommendation.decisionTitle}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть"
            className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-md border border-[#EAEAEA] bg-white text-[#666666] transition-colors hover:bg-[#F5F5F5] hover:text-[#171717] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#171717]"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4 sm:px-5">
          <p className="text-[13px] leading-relaxed text-[#666666]">
            {recommendation.shortSummary}
          </p>

          {/* Current simulated scenario callout */}
          <div className="rounded-lg border border-[#EAEAEA] bg-[#FAFAFA] p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-medium text-[#171717]">
                Текущий сценарий симулятора
              </span>
              <Badge variant={scenarioVariant}>
                {currentScenario.statusLabel}
              </Badge>
            </div>

            <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
              <div className="rounded-md border border-[#EAEAEA] bg-white px-2.5 py-2">
                <div className="text-[11px] text-[#888888]">В смене</div>
                <div className="mt-0.5 font-mono text-sm font-semibold text-[#171717] tabular-nums">
                  {currentScenario.managersInShift} чел.
                </div>
              </div>
              <div className="rounded-md border border-[#EAEAEA] bg-white px-2.5 py-2">
                <div className="text-[11px] text-[#888888]">Нагрузка</div>
                <div className="mt-0.5 font-mono text-sm font-semibold text-[#171717] tabular-nums">
                  {formatDecimalRu(currentScenario.hoursPerManager, 1)} ч/чел
                </div>
              </div>
              <div className="rounded-md border border-[#EAEAEA] bg-white px-2.5 py-2">
                <div className="text-[11px] text-[#888888]">Загрузка</div>
                <div className="mt-0.5 font-mono text-sm font-semibold text-[#171717] tabular-nums">
                  {Math.round(currentScenario.utilizationPct)}%
                </div>
              </div>
              <div className="rounded-md border border-[#EAEAEA] bg-white px-2.5 py-2">
                <div className="text-[11px] text-[#888888]">
                  Штат {staffingAssumptions.fiveTwoShiftsPerWeek}/2 (+{reservePct}%)
                </div>
                <div className="mt-0.5 font-mono text-sm font-semibold text-[#171717] tabular-nums">
                  {currentScenario.impliedRosterFiveTwo} /{' '}
                  {currentScenario.impliedRosterWithReserve}
                </div>
              </div>
            </div>

            <p className="mt-2 text-xs text-[#666666]">
              {currentScenario.statusSummary}
            </p>
          </div>

          {/* 3 concise reasons */}
          <div>
            <h3 className="text-xs font-medium text-[#888888]">
              Ключевые аргументы
            </h3>
            <div className="mt-2 space-y-2">
              {recommendation.reasons.map((reason) => (
                <div
                  key={reason.title}
                  className="flex items-start gap-2.5 rounded-lg border border-[#EAEAEA] bg-white p-2.5"
                >
                  <span className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#ECFDF3] text-[#067A46]">
                    <Check className="h-2.5 w-2.5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[#171717]">
                      {reason.title}
                    </div>
                    <p className="mt-0.5 text-xs leading-snug text-[#666666]">
                      {reason.detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Compact 3-phase summary */}
          <div>
            <h3 className="text-xs font-medium text-[#888888]">
              Этапы перехода
            </h3>
            <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
              {recommendation.phases.map((phase) => (
                <div
                  key={phase.phase}
                  className="rounded-lg border border-[#EAEAEA] bg-[#FAFAFA] p-2.5"
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[11px] font-semibold text-[#171717]">
                      {phase.phase}
                    </span>
                    <span className="font-mono text-[10px] text-[#888888] tabular-nums">
                      {phase.timeline}
                    </span>
                  </div>
                  <div className="mt-1 text-xs font-semibold text-[#171717]">
                    {phase.title}
                  </div>
                  <p className="mt-1 text-[11px] leading-snug text-[#666666]">
                    {phase.actions[0]}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end border-t border-[#EAEAEA] bg-[#FAFAFA] px-4 py-3 sm:px-5">
          <Button onClick={onClose} variant="primary" size="sm">
            Закрыть
          </Button>
        </div>
      </div>
    </div>
  );
}
