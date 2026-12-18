import type {
  BaselineStaffingPlan,
  FunnelSegment,
  FunnelStepAnalytics,
  MonthlyFlowRecord,
  PeriodAnalytics,
  PeriodId,
  ReportDataset,
  ShiftScenarioResult,
  ShiftStatus,
  StaffingAssumptions,
} from './types';

export function formatDurationMinutes(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours === 0) return `${minutes} мин`;
  if (minutes === 0) return `${hours} ч`;
  return `${hours} ч ${minutes} мин`;
}

export function formatDecimalRu(value: number, digits = 1): string {
  return value.toLocaleString('ru-RU', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

export function getPeriodAnalytics(
  dataset: ReportDataset,
  periodId: PeriodId,
): PeriodAnalytics {
  const baseline = dataset.monthlyFlow[0];
  const latest = dataset.monthlyFlow[dataset.monthlyFlow.length - 1];
  const record: MonthlyFlowRecord =
    dataset.monthlyFlow.find((item) => item.id === periodId) ?? latest;

  const warmGrowthVsBaselinePct =
    ((record.warmContactsPerDay - baseline.warmContactsPerDay) /
      baseline.warmContactsPerDay) *
    100;

  const hotGrowthVsBaselinePct =
    ((record.hotLeadsPerDay - baseline.hotLeadsPerDay) / baseline.hotLeadsPerDay) * 100;

  const warmPerHotRatio = record.warmContactsPerDay / record.hotLeadsPerDay;
  const hotShareOfWarmPct = (record.hotLeadsPerDay / record.warmContactsPerDay) * 100;

  // Scale daily useful hours proportionally to the selected month's warm contact volume vs August baseline
  const volumeRatio = record.warmContactsPerDay / latest.warmContactsPerDay;
  const estimatedDailyUsefulHours =
    dataset.staffingAssumptions.dailyUsefulHoursRequired * volumeRatio;

  const peakMultiplierVsSelected =
    dataset.launchPeaks.maxWarmContacts / record.warmContactsPerDay;

  return {
    record,
    warmGrowthVsBaselinePct,
    hotGrowthVsBaselinePct,
    warmPerHotRatio,
    hotShareOfWarmPct,
    estimatedDailyUsefulHours,
    peakMultiplierVsSelected,
  };
}

export function getFunnelAnalytics(segment: FunnelSegment): FunnelStepAnalytics[] {
  return segment.stages.map((stage, index) => {
    const prev = index === 0 ? stage : segment.stages[index - 1];
    const conversionFromPreviousPct =
      index === 0 ? 100 : (stage.per100 / prev.per100) * 100;
    const dropOffFromPreviousPct = index === 0 ? 0 : 100 - conversionFromPreviousPct;

    return {
      stage,
      conversionFromPreviousPct,
      dropOffFromPreviousPct,
      conversionFromStartPct: stage.per100,
    };
  });
}

export function getFunnelPaidMultiplier(
  warmSegment: FunnelSegment,
  hotSegment: FunnelSegment,
): number {
  const warmPaid = warmSegment.stages[warmSegment.stages.length - 1].per100;
  const hotPaid = hotSegment.stages[hotSegment.stages.length - 1].per100;
  return hotPaid / warmPaid;
}

export function computeBaselineStaffingPlan(
  assumptions: StaffingAssumptions,
): BaselineStaffingPlan {
  const weeklyUsefulHours =
    assumptions.dailyUsefulHoursRequired * assumptions.operatingDaysPerWeek;

  const requiredPerShiftExact =
    assumptions.dailyUsefulHoursRequired / assumptions.usefulHoursPerManagerShift;
  const requiredPerShiftCeil = Math.ceil(requiredPerShiftExact);

  const headcountSixOneExact =
    weeklyUsefulHours /
    (assumptions.usefulHoursPerManagerShift * assumptions.sixOneShiftsPerWeek);
  const headcountSixOneCeil = Math.ceil(headcountSixOneExact);

  const headcountFiveTwoExact =
    weeklyUsefulHours /
    (assumptions.usefulHoursPerManagerShift * assumptions.fiveTwoShiftsPerWeek);
  const headcountFiveTwoCeil = Math.ceil(headcountFiveTwoExact);

  const headcountWithReserveCeil = Math.ceil(
    headcountFiveTwoCeil * (1 + assumptions.reserveBufferRatio),
  );
  const reserveAddedCount = headcountWithReserveCeil - headcountFiveTwoCeil;

  return {
    weeklyUsefulHours,
    requiredPerShiftExact,
    requiredPerShiftCeil,
    headcountSixOneExact,
    headcountSixOneCeil,
    headcountFiveTwoExact,
    headcountFiveTwoCeil,
    headcountWithReserveCeil,
    reserveAddedCount,
  };
}

export function evaluateShiftScenario(
  managersInShift: number,
  assumptions: StaffingAssumptions,
): ShiftScenarioResult {
  const safeManagers = Math.max(1, Math.round(managersInShift));
  const hoursPerManager = assumptions.dailyUsefulHoursRequired / safeManagers;
  const totalShiftCapacityHours = safeManagers * assumptions.usefulHoursPerManagerShift;
  const utilizationPct =
    (assumptions.dailyUsefulHoursRequired / totalShiftCapacityHours) * 100;
  const slackHours = totalShiftCapacityHours - assumptions.dailyUsefulHoursRequired;

  let status: ShiftStatus;
  let statusLabel: string;
  let statusSummary: string;

  if (hoursPerManager > assumptions.usefulHoursPerManagerShift) {
    status = 'deficit';
    statusLabel = 'Дефицит';
    statusSummary = `Не хватает ${formatDecimalRu(Math.abs(slackHours), 1)} ч/день — очередь и задержка первого касания будут расти.`;
  } else if (utilizationPct >= assumptions.balanceMinUtilizationPct) {
    status = 'balance';
    statusLabel = 'Баланс';
    statusSummary = `Поток 48 ч/день закрывается в рамках нормы ${assumptions.usefulHoursPerManagerShift} ч на менеджера с небольшим запасом.`;
  } else {
    status = 'reserve';
    statusLabel = 'Резерв';
    statusSummary = `Есть +${formatDecimalRu(slackHours, 1)} ч/день свободной ёмкости под вечерние всплески и 2-дневные пики запусков.`;
  }

  const impliedRosterSixOne = Math.ceil(
    (safeManagers * assumptions.operatingDaysPerWeek) / assumptions.sixOneShiftsPerWeek,
  );
  const impliedRosterFiveTwo = Math.ceil(
    (safeManagers * assumptions.operatingDaysPerWeek) / assumptions.fiveTwoShiftsPerWeek,
  );
  const impliedRosterWithReserve = Math.ceil(
    impliedRosterFiveTwo * (1 + assumptions.reserveBufferRatio),
  );

  return {
    managersInShift: safeManagers,
    hoursPerManager,
    totalShiftCapacityHours,
    utilizationPct,
    slackHours,
    status,
    statusLabel,
    statusSummary,
    impliedRosterFiveTwo,
    impliedRosterWithReserve,
    impliedRosterSixOne,
  };
}
