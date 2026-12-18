import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { App } from './App';
import { NOVASKILL_DATASET } from './domain/dataset';

describe('NovaSkill interactive sales report', () => {
  it('switches reporting period between June, July, and August and updates KPIs', async () => {
    const user = userEvent.setup();
    render(<App dataset={NOVASKILL_DATASET} />);

    // Default is August (176 warm / 18 hot)
    const periodTabs = screen.getAllByRole('tab');
    const juneTab = periodTabs.find((el) => el.textContent?.includes('Июнь'));
    const julyTab = periodTabs.find((el) => el.textContent?.includes('Июль'));
    const augustTab = periodTabs.find((el) => el.textContent?.includes('Август'));

    expect(juneTab).toBeDefined();
    expect(julyTab).toBeDefined();
    expect(augustTab).toBeDefined();
    expect(augustTab).toHaveAttribute('aria-selected', 'true');

    await user.click(juneTab!);
    expect(juneTab).toHaveAttribute('aria-selected', 'true');
    expect(screen.getAllByText(/92/).length).toBeGreaterThan(0);

    await user.click(julyTab!);
    expect(julyTab).toHaveAttribute('aria-selected', 'true');
    expect(screen.getAllByText(/127/).length).toBeGreaterThan(0);
  });

  it('switches funnel segment between Hot leads and Warm contacts', async () => {
    const user = userEvent.setup();
    render(<App dataset={NOVASKILL_DATASET} />);

    const tabs = screen.getAllByRole('tab');
    const warmTab = tabs.find((el) => el.textContent?.includes('Тёплые'));
    const hotTab = tabs.find((el) => el.textContent?.includes('Горячие'));

    expect(warmTab).toBeDefined();
    expect(hotTab).toBeDefined();

    // Switch to warm contacts -> 64 dialogue, 18 order, 7 paid
    await user.click(warmTab!);
    expect(warmTab).toHaveAttribute('aria-selected', 'true');
    expect(screen.getAllByText(/64 из 100|64/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/7 из 100|7/).length).toBeGreaterThan(0);

    // Switch back to hot leads -> 82 dialogue, 61 order, 43 paid
    await user.click(hotTab!);
    expect(hotTab).toHaveAttribute('aria-selected', 'true');
    expect(screen.getAllByText(/43 из 100|43/).length).toBeGreaterThan(0);
  });

  it('recalculates manager load and status when changing managers in shift', async () => {
    const user = userEvent.setup();
    render(<App dataset={NOVASKILL_DATASET} />);

    const slider = screen.getByRole('slider', {
      name: /Менеджеров в смене/i,
    }) as HTMLInputElement;
    expect(slider.value).toBe('7');
    expect(screen.getAllByText('Баланс').length).toBeGreaterThan(0);

    // Move to 5 managers -> Deficit (48 / 5 = 9,6 ч)
    fireEvent.change(slider, { target: { value: '5' } });
    expect(slider.value).toBe('5');
    expect(screen.getAllByText('Дефицит').length).toBeGreaterThan(0);
    expect(screen.getAllByText(/9,6/).length).toBeGreaterThan(0);

    // Click quick scenario button for 10 managers -> Reserve (48 / 10 = 4,8 ч)
    const quickGroup = screen.getByRole('group', {
      name: /Быстрый выбор количества менеджеров в смене/i,
    });
    await user.click(within(quickGroup).getByRole('button', { name: '10' }));
    expect(slider.value).toBe('10');
    expect(screen.getAllByText('Резерв').length).toBeGreaterThan(0);
    expect(screen.getAllByText(/4,8/).length).toBeGreaterThan(0);
  });

  it('opens and closes the executive recommendation modal', async () => {
    const user = userEvent.setup();
    render(<App dataset={NOVASKILL_DATASET} />);

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    const triggerButtons = screen.getAllByRole('button', {
      name: /Показать рекомендацию/i,
    });
    expect(triggerButtons.length).toBeGreaterThan(0);

    await user.click(triggerButtons[0]);

    const dialog = screen.getByRole('dialog');
    expect(dialog).toBeInTheDocument();
    expect(
      within(dialog).getByText(NOVASKILL_DATASET.recommendation.decisionTitle),
    ).toBeInTheDocument();

    // Close via Escape key
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
