import { render, screen, within } from '@testing-library/react';
import TimelineView from './TimelineView';
import type { Plan } from '../domain/planTypes';

describe('TimelineView', () => {
  const basePlan: Plan = {
    id: 'plan-1',
    name: 'Sprint 1',
    timeRange: {
      startDate: '2026-03-16',
      endDate: '2026-03-20',
    },
    planConfig: {
      workingDays: [1, 2, 3, 4, 5],
      hoursPerDay: 8,
      nonWorkingDates: [],
    },
    teamMembers: [
      { id: 'member-1', name: 'Krishna Khong' },
      { id: 'member-2', name: 'Minseo Choi' },
    ],
    tasks: [],
  };

  it('renders saved task blocks on the correct member row', () => {
    render(
      <TimelineView
        plan={{
          ...basePlan,
          tasks: [
            {
              id: 'task-1',
              title: 'Import Jira tasks',
              assigneeId: 'member-1',
              startDate: '2026-03-17',
              endDate: '2026-03-18',
            },
          ],
        }}
        onBack={() => {}}
        onOpenConfig={() => {}}
      />
    );

    const firstRow = screen.getByTestId('timeline-row-member-1');
    expect(within(firstRow).getByText('Import Jira tasks')).toBeInTheDocument();
    expect(screen.queryByText(/showing sample tasks/i)).not.toBeInTheDocument();
  });

  it('renders mock task blocks when no renderable saved tasks exist', () => {
    render(
      <TimelineView
        plan={basePlan}
        onBack={() => {}}
        onOpenConfig={() => {}}
      />
    );

    expect(screen.getByText(/showing sample tasks/i)).toBeInTheDocument();
    expect(screen.getByText('Define planning scope')).toBeInTheDocument();
  });

  it('does not render task blocks when the plan has no valid date range', () => {
    render(
      <TimelineView
        plan={{
          ...basePlan,
          timeRange: {
            startDate: '',
            endDate: '',
          },
          tasks: [
            {
              id: 'task-2',
              title: 'Should not show',
              assigneeId: 'member-1',
              startDate: '2026-03-17',
              endDate: '2026-03-18',
            },
          ],
        }}
        onBack={() => {}}
        onOpenConfig={() => {}}
      />
    );

    expect(screen.queryByText('Should not show')).not.toBeInTheDocument();
    expect(screen.queryByText(/showing sample tasks/i)).not.toBeInTheDocument();
  });

  it('visually distinguishes non-working days in the timeline grid', () => {
    render(
      <TimelineView
        plan={{
          ...basePlan,
          timeRange: {
            startDate: '2026-03-20',
            endDate: '2026-03-23',
          },
          planConfig: {
            ...basePlan.planConfig,
            nonWorkingDates: ['2026-03-23'],
          },
        }}
        onBack={() => {}}
        onOpenConfig={() => {}}
      />
    );

    expect(screen.getByTestId('timeline-date-header-2026-03-21')).toHaveAttribute('data-non-working-day', 'true');
    expect(screen.getByTestId('timeline-date-header-2026-03-23')).toHaveAttribute('data-non-working-day', 'true');
    expect(screen.getByTestId('timeline-lane-day-member-1-2026-03-21')).toHaveAttribute('data-non-working-day', 'true');
    expect(screen.getByTestId('timeline-lane-day-member-1-2026-03-23')).toHaveAttribute('data-non-working-day', 'true');
  });
});
