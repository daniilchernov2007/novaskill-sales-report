import { ArrowUpRight } from 'lucide-react';
import type { ReportDataset } from '../../domain/types';
import { Badge, Button, Card } from '../ui/Primitives';

interface RecommendationSectionProps {
  dataset: ReportDataset;
  onOpenModal: () => void;
}

export function RecommendationSection({
  dataset,
  onOpenModal,
}: RecommendationSectionProps) {
  const { recommendation } = dataset;

  return (
    <section id="recommendation" aria-label="Рекомендация и план перехода">
      <Card className="p-4 sm:p-5">
        {/* Header row */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-[15px] font-semibold tracking-[-0.025em] text-[#171717]">
              План перехода на свой отдел
            </h2>
            <Badge variant="neutral">{recommendation.decisionBadge}</Badge>
          </div>

          <Button onClick={onOpenModal} variant="primary" size="sm">
            <span>Показать рекомендацию</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
        </div>

        {/* 3-column compact roadmap grid */}
        <div className="mt-3.5 grid grid-cols-1 gap-3 md:grid-cols-3">
          {recommendation.phases.map((phase) => (
            <div
              key={phase.phase}
              className="rounded-lg border border-[#EAEAEA] bg-[#FAFAFA] p-3"
            >
              <div className="flex items-center justify-between gap-2">
                <Badge variant="neutral">{phase.phase}</Badge>
                <span className="font-mono text-[11px] font-medium text-[#888888] tabular-nums">
                  {phase.timeline}
                </span>
              </div>

              <h3 className="mt-2 text-[13px] font-semibold tracking-[-0.015em] text-[#171717]">
                {phase.title}
              </h3>

              <ul className="mt-2 space-y-1.5">
                {phase.actions.map((action) => (
                  <li
                    key={action}
                    className="flex items-start gap-2 text-xs leading-snug text-[#666666]"
                  >
                    <span
                      className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#888888]"
                      aria-hidden="true"
                    />
                    <span>{action}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Card>
    </section>
  );
}
