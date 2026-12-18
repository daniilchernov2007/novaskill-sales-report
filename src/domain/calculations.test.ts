import { describe, expect, it } from 'vitest';
import {
  computeBaselineStaffingPlan,
  evaluateShiftScenario,
  formatDurationMinutes,
  getFunnelAnalytics,
  getFunnelPaidMultiplier,
  getPeriodAnalytics,
} from './calculations';
import { NOVASKILL_DATASET } from './dataset';

describe('formatDurationMinutes', () => {
  it('formats hours and remaining minutes', () => {
    expect(formatDurationMinutes(520)).toBe('8 ч 40 мин');
  });

  it('formats minutes only when under an hour', () => {
    expect(formatDurationMinutes(45)).toBe('45 мин');
    expect(formatDurationMinutes(0)).toBe('0 мин');
  });

  it('formats exact hours without trailing minutes', () => {
    expect(formatDurationMinutes(120)).toBe('2 ч');
  });
});

describe('getPeriodAnalytics', () => {
  it('returns 0% growth for baseline June period', () => {
    const june = getPeriodAnalytics(NOVASKILL_DATASET, 'june');

    expect(june.record.id).toBe('june');
    expect(june.warmGrowthVsBaselinePct).toBe(0);
    expect(june.hotGrowthVsBaselinePct).toBe(0);
    expect(june.warmPerHotRatio).toBeCloseTo(92 / 9, 4);
    expect(june.estimatedDailyUsefulHours).toBeCloseTo((48 * 92) / 176, 4);
    expect(june.peakMultiplierVsSelected).toBeCloseTo(690 / 92, 4);
  });

  it('computes intermediate growth and scaled daily load for July', () => {
    const july = getPeriodAnalytics(NOVASKILL_DATASET, 'july');

    expect(july.record.id).toBe('july');
    expect(july.warmGrowthVsBaselinePct).toBeCloseTo(((127 - 92) / 92) * 100, 2);
    expect(july.hotGrowthVsBaselinePct).toBeCloseTo(((14 - 9) / 9) * 100, 2);
    expect(july.warmPerHotRatio).toBeCloseTo(127 / 14, 4);
    expect(july.estimatedDailyUsefulHours).toBeCloseTo((48 * 127) / 176, 4);
    expect(july.estimatedDailyUsefulHours).toBeGreaterThan(25);
    expect(july.estimatedDailyUsefulHours).toBeLessThan(48);
  });

  it('computes August growth (+91.3% warm, +100% hot), ~9.78 ratio, and 48h daily load', () => {
    const august = getPeriodAnalytics(NOVASKILL_DATASET, 'august');

    expect(august.record.id).toBe('august');
    expect(august.warmGrowthVsBaselinePct).toBeCloseTo(91.3, 1);
    expect(august.hotGrowthVsBaselinePct).toBeCloseTo(100, 5);
    expect(august.warmPerHotRatio).toBeCloseTo(9.78, 2);
    expect(august.estimatedDailyUsefulHours).toBeCloseTo(48, 5);
    expect(august.peakMultiplierVsSelected).toBeCloseTo(690 / 176, 4);
  });
});

describe('getFunnelAnalytics & getFunnelPaidMultiplier', () => {
  it('computes warm funnel stages (100->64->18->7) and step drop-offs summing to 100%', () => {
    const warmSteps = getFunnelAnalytics(NOVASKILL_DATASET.funnels.warm);

    expect(warmSteps.map((s) => s.stage.per100)).toEqual([100, 64, 18, 7]);
    expect(warmSteps.map((s) => s.conversionFromStartPct)).toEqual([100, 64, 18, 7]);

    expect(warmSteps[0].conversionFromPreviousPct).toBe(100);
    expect(warmSteps[0].dropOffFromPreviousPct).toBe(0);

    expect(warmSteps[1].conversionFromPreviousPct).toBeCloseTo(64, 4);
    expect(warmSteps[1].dropOffFromPreviousPct).toBeCloseTo(36, 4);

    expect(warmSteps[2].conversionFromPreviousPct).toBeCloseTo((18 / 64) * 100, 4);
    expect(warmSteps[3].conversionFromPreviousPct).toBeCloseTo((7 / 18) * 100, 4);

    for (const step of warmSteps) {
      expect(step.conversionFromPreviousPct + step.dropOffFromPreviousPct).toBeCloseTo(100, 6);
    }

    const cumulativeLoss =
      (100 - 64) + (64 - 18) + (18 - 7) + warmSteps[warmSteps.length - 1].conversionFromStartPct;
    expect(cumulativeLoss).toBe(100);
  });

  it('computes hot funnel stages (100->82->61->43) and step drop-offs summing to 100%', () => {
    const hotSteps = getFunnelAnalytics(NOVASKILL_DATASET.funnels.hot);

    expect(hotSteps.map((s) => s.stage.per100)).toEqual([100, 82, 61, 43]);
    expect(hotSteps.map((s) => s.conversionFromStartPct)).toEqual([100, 82, 61, 43]);

    expect(hotSteps[1].conversionFromPreviousPct).toBeCloseTo(82, 4);
    expect(hotSteps[1].dropOffFromPreviousPct).toBeCloseTo(18, 4);

    expect(hotSteps[2].conversionFromPreviousPct).toBeCloseTo((61 / 82) * 100, 4);
    expect(hotSteps[3].conversionFromPreviousPct).toBeCloseTo((43 / 61) * 100, 4);

    for (const step of hotSteps) {
      expect(step.conversionFromPreviousPct + step.dropOffFromPreviousPct).toBeCloseTo(100, 6);
    }

    const cumulativeLoss =
      (100 - 82) + (82 - 61) + (61 - 43) + hotSteps[hotSteps.length - 1].conversionFromStartPct;
    expect(cumulativeLoss).toBe(100);
  });

  it('calculates paid conversion multiplier (~6.14x hot vs warm)', () => {
    const multiplier = getFunnelPaidMultiplier(
      NOVASKILL_DATASET.funnels.warm,
      NOVASKILL_DATASET.funnels.hot,
    );

    expect(multiplier).toBeCloseTo(43 / 7, 5);
    expect(multiplier).toBeCloseTo(6.14, 2);
  });
});

describe('computeBaselineStaffingPlan', () => {
  it('computes exact and rounded headcount metrics for 48h/day workload', () => {
    const plan = computeBaselineStaffingPlan(NOVASKILL_DATASET.staffingAssumptions);

    expect(plan.weeklyUsefulHours).toBe(336);
    expect(plan.requiredPerShiftExact).toBeCloseTo(48 / 7, 4);
    expect(plan.requiredPerShiftCeil).toBe(7);
    expect(plan.headcountSixOneExact).toBe(8);
    expect(plan.headcountSixOneCeil).toBe(8);
    expect(plan.headcountFiveTwoExact).toBeCloseTo(9.6, 4);
    expect(plan.headcountFiveTwoCeil).toBe(10);
    expect(plan.headcountWithReserveCeil).toBe(12);
    expect(plan.reserveAddedCount).toBe(2);
  });
});

describe('evaluateShiftScenario', () => {
  const assumptions = NOVASKILL_DATASET.staffingAssumptions;

  it.each([4, 5, 6])(
    'marks %i managers per shift as deficit with utilization > 100%% and negative slack',
    (managers) => {
      const result = evaluateShiftScenario(managers, assumptions);

      expect(result.managersInShift).toBe(managers);
      expect(result.status).toBe('deficit');
      expect(result.utilizationPct).toBeGreaterThan(100);
      expect(result.slackHours).toBeLessThan(0);
      expect(result.hoursPerManager).toBeGreaterThan(assumptions.usefulHoursPerManagerShift);
    },
  );

  it.each([7, 8])(
    'marks %i managers per shift as balance with utilization between 80%% and 100%% and non-negative slack',
    (managers) => {
      const result = evaluateShiftScenario(managers, assumptions);

      expect(result.managersInShift).toBe(managers);
      expect(result.status).toBe('balance');
      expect(result.utilizationPct).toBeGreaterThanOrEqual(80);
      expect(result.utilizationPct).toBeLessThanOrEqual(100);
      expect(result.slackHours).toBeGreaterThanOrEqual(0);
    },
  );

  it.each([9, 10, 12])(
    'marks %i managers per shift as reserve with utilization < 80%% and positive slack',
    (managers) => {
      const result = evaluateShiftScenario(managers, assumptions);

      expect(result.managersInShift).toBe(managers);
      expect(result.status).toBe('reserve');
      expect(result.utilizationPct).toBeLessThan(80);
      expect(result.slackHours).toBeGreaterThan(0);
    },
  );

  it('scales implied rosters for 5/2 and reserve monotonically with shift size', () => {
    const scenarios = [4, 5, 6, 7, 8, 9, 10, 12].map((count) =>
      evaluateShiftScenario(count, assumptions),
    );

    const baselineSeven = evaluateShiftScenario(7, assumptions);
    expect(baselineSeven.impliedRosterFiveTwo).toBe(10);
    expect(baselineSeven.impliedRosterWithReserve).toBe(12);
    expect(baselineSeven.impliedRosterSixOne).toBe(9);

    for (let i = 0; i < scenarios.length; i += 1) {
      const current = scenarios[i];
      expect(current.impliedRosterFiveTwo).toBe(Math.ceil((current.managersInShift * 7) / 5));
      expect(current.impliedRosterWithReserve).toBe(
        Math.ceil(current.impliedRosterFiveTwo * (1 + assumptions.reserveBufferRatio)),
      );
      expect(current.impliedRosterWithReserve).toBeGreaterThan(current.impliedRosterFiveTwo);

      if (i > 0) {
        const previous = scenarios[i - 1];
        expect(current.impliedRosterFiveTwo).toBeGreaterThanOrEqual(previous.impliedRosterFiveTwo);
        expect(current.impliedRosterWithReserve).toBeGreaterThanOrEqual(
          previous.impliedRosterWithReserve,
        );
      }
    }
  });
});
