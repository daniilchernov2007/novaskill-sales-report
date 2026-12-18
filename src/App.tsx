import { useMemo, useState } from 'react';
import { NOVASKILL_DATASET } from './domain/dataset';
import { evaluateShiftScenario } from './domain/calculations';
import type { FunnelSegmentId, PeriodId, ReportDataset } from './domain/types';
import { HeroSummary } from './components/sections/HeroSummary';
import { DemandDynamicsSection } from './components/sections/DemandDynamicsSection';
import { OutsourceAuditSection } from './components/sections/OutsourceAuditSection';
import { FunnelSection } from './components/sections/FunnelSection';
import { StaffingSimulatorSection } from './components/sections/StaffingSimulatorSection';
import { RecommendationSection } from './components/sections/RecommendationSection';
import { RecommendationModal } from './components/sections/RecommendationModal';

const SIMULATOR_SECTION_ID = 'staffing-simulator';

export function App({ dataset = NOVASKILL_DATASET }: { dataset?: ReportDataset }) {
  const defaultPeriod = dataset.monthlyFlow[dataset.monthlyFlow.length - 1].id;

  const [selectedPeriod, setSelectedPeriod] = useState<PeriodId>(defaultPeriod);
  const [selectedFunnel, setSelectedFunnel] = useState<FunnelSegmentId>('hot');
  const [managersInShift, setManagersInShift] = useState<number>(
    dataset.staffingAssumptions.defaultShiftScenario,
  );
  const [isRecommendationOpen, setIsRecommendationOpen] = useState(false);

  const currentScenario = useMemo(
    () => evaluateShiftScenario(managersInShift, dataset.staffingAssumptions),
    [managersInShift, dataset.staffingAssumptions],
  );

  const handleJumpToSimulator = () => {
    const el = document.getElementById(SIMULATOR_SECTION_ID);
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#171717]">
      <div className="mx-auto max-w-6xl px-3.5 pb-10 pt-3 sm:px-6 lg:px-8">
        <HeroSummary
          dataset={dataset}
          onOpenRecommendation={() => setIsRecommendationOpen(true)}
          onJumpToSimulator={handleJumpToSimulator}
        />

        <main className="mt-4 space-y-4">
          {/* Row 1: Demand Dynamics (7 cols) + Outsource & SLA Audit (5 cols) */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <DemandDynamicsSection
                dataset={dataset}
                selectedPeriod={selectedPeriod}
                onSelectPeriod={setSelectedPeriod}
              />
            </div>
            <div className="lg:col-span-5">
              <OutsourceAuditSection dataset={dataset} />
            </div>
          </div>

          {/* Row 2: Interactive Funnel (5 cols) + Staffing Simulator (7 cols) */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <FunnelSection
                dataset={dataset}
                selectedFunnel={selectedFunnel}
                onSelectFunnel={setSelectedFunnel}
              />
            </div>
            <div className="lg:col-span-7">
              <StaffingSimulatorSection
                dataset={dataset}
                managersInShift={managersInShift}
                onChangeManagersInShift={setManagersInShift}
                sectionId={SIMULATOR_SECTION_ID}
              />
            </div>
          </div>

          {/* Row 3: Compact 3-phase transition roadmap */}
          <RecommendationSection
            dataset={dataset}
            onOpenModal={() => setIsRecommendationOpen(true)}
          />
        </main>

        <footer className="mt-6 flex flex-col gap-1 border-t border-[#EAEAEA] pt-4 text-[11px] text-[#888888] sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="font-medium text-[#171717]">{dataset.companyName}</span>
            {' · '}
            <span>Управленческий дашборд</span>
          </div>
          <div className="font-mono">
            {dataset.observationPeriod} · {dataset.dataSources.join(' · ')}
          </div>
        </footer>
      </div>

      <RecommendationModal
        isOpen={isRecommendationOpen}
        onClose={() => setIsRecommendationOpen(false)}
        dataset={dataset}
        currentScenario={currentScenario}
      />
    </div>
  );
}
