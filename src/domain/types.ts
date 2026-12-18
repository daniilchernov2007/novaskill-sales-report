export type PeriodId = 'june' | 'july' | 'august';

export type FunnelSegmentId = 'warm' | 'hot';

export type ShiftStatus = 'deficit' | 'balance' | 'reserve';

export interface MonthlyFlowRecord {
  id: PeriodId;
  label: string;
  shortLabel: string;
  monthIndex: number;
  warmContactsPerDay: number;
  hotLeadsPerDay: number;
}

export interface LaunchPeaks {
  averageWarmContacts: number;
  maxWarmContacts: number;
  maxHotLeads: number;
  peakDurationDays: number;
}

export interface TimeProfile {
  eveningSharePct: number;
  eveningWindowLabel: string;
  operatingDaysPerWeek: number;
}

export interface OutsourceMetrics {
  headcount: number;
  avgManagersInShift: number;
  callAttemptsPerManagerPerDay: number;
  messagesPerManagerPerDay: number;
  phoneMinutesPerDay: number;
  recordedActivityHoursPerDay: number;
}

export interface SlaMetrics {
  medianFirstTouchMinutes: number;
  answeredWithin15MinPct: number;
  answeredWithin3WorkHoursPct: number;
  botOnlyFirstReplyPct: number;
}

export interface FunnelStage {
  id: 'incoming' | 'dialogue' | 'order' | 'paid';
  label: string;
  shortLabel: string;
  per100: number;
}

export interface FunnelSegment {
  id: FunnelSegmentId;
  label: string;
  shortLabel: string;
  description: string;
  stages: readonly FunnelStage[];
}

export interface StaffingAssumptions {
  dailyUsefulHoursRequired: number;
  usefulHoursPerManagerShift: number;
  operatingDaysPerWeek: number;
  sixOneShiftsPerWeek: number;
  fiveTwoShiftsPerWeek: number;
  reserveBufferRatio: number;
  minShiftScenario: number;
  maxShiftScenario: number;
  defaultShiftScenario: number;
  balanceMinUtilizationPct: number;
}

export interface ExecutiveRecommendation {
  decisionTitle: string;
  decisionBadge: string;
  shortSummary: string;
  reasons: readonly {
    title: string;
    detail: string;
  }[];
  phases: readonly {
    phase: string;
    timeline: string;
    title: string;
    actions: readonly string[];
  }[];
}

export interface ReportDataset {
  companyName: string;
  reportTitle: string;
  observationPeriod: string;
  dataSources: readonly string[];
  monthlyFlow: readonly MonthlyFlowRecord[];
  launchPeaks: LaunchPeaks;
  timeProfile: TimeProfile;
  outsource: OutsourceMetrics;
  sla: SlaMetrics;
  funnels: Record<FunnelSegmentId, FunnelSegment>;
  staffingAssumptions: StaffingAssumptions;
  recommendation: ExecutiveRecommendation;
}

export interface PeriodAnalytics {
  record: MonthlyFlowRecord;
  warmGrowthVsBaselinePct: number;
  hotGrowthVsBaselinePct: number;
  warmPerHotRatio: number;
  hotShareOfWarmPct: number;
  estimatedDailyUsefulHours: number;
  peakMultiplierVsSelected: number;
}

export interface FunnelStepAnalytics {
  stage: FunnelStage;
  conversionFromPreviousPct: number;
  dropOffFromPreviousPct: number;
  conversionFromStartPct: number;
}

export interface BaselineStaffingPlan {
  weeklyUsefulHours: number;
  requiredPerShiftExact: number;
  requiredPerShiftCeil: number;
  headcountSixOneExact: number;
  headcountSixOneCeil: number;
  headcountFiveTwoExact: number;
  headcountFiveTwoCeil: number;
  headcountWithReserveCeil: number;
  reserveAddedCount: number;
}

export interface ShiftScenarioResult {
  managersInShift: number;
  hoursPerManager: number;
  totalShiftCapacityHours: number;
  utilizationPct: number;
  slackHours: number;
  status: ShiftStatus;
  statusLabel: string;
  statusSummary: string;
  impliedRosterFiveTwo: number;
  impliedRosterWithReserve: number;
  impliedRosterSixOne: number;
}
