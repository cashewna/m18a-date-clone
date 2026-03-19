import {
  buildMockTaskBlocks,
  getDateColumns,
  getVisibleTaskBlocks,
} from './timelineDomain';
import type { Task } from './planTypes';

describe('timelineDomain', () => {
  const members = [
    { id: 'member-1', name: 'Krishna Khong' },
    { id: 'member-2', name: 'Minseo Choi' },
  ];

  const timeRange = {
    startDate: '2026-03-16',
    endDate: '2026-03-20',
  };

  it('returns visible task spans for tasks inside the plan range', () => {
    const dateColumns = getDateColumns(timeRange);
    const tasks: Task[] = [
      {
        id: 'task-1',
        title: 'Import Jira tasks',
        assigneeId: 'member-1',
        startDate: '2026-03-17',
        endDate: '2026-03-18',
      },
    ];
    const taskBlocks = getVisibleTaskBlocks({
      tasks,
      members,
      dateColumns,
    });

    expect(taskBlocks).toEqual([
      expect.objectContaining({
        id: 'task-1',
        title: 'Import Jira tasks',
        assigneeId: 'member-1',
        startIndex: 1,
        endIndex: 2,
        spanDays: 2,
      }),
    ]);
  });

  it('clips tasks that partially overlap the visible date range', () => {
    const dateColumns = getDateColumns(timeRange);
    const taskBlocks = getVisibleTaskBlocks({
      tasks: [
        {
          id: 'task-2',
          title: 'Carry over planning',
          assigneeId: 'member-1',
          startDate: '2026-03-14',
          endDate: '2026-03-17',
        },
      ],
      members,
      dateColumns,
    });

    expect(taskBlocks).toEqual([
      expect.objectContaining({
        id: 'task-2',
        startIndex: 0,
        endIndex: 1,
        spanDays: 2,
      }),
    ]);
  });

  it('skips tasks with invalid dates or unknown members', () => {
    const dateColumns = getDateColumns(timeRange);
    const taskBlocks = getVisibleTaskBlocks({
      tasks: [
        {
          id: 'task-3',
          title: 'Invalid dates',
          assigneeId: 'member-1',
          startDate: '2026-03-20',
          endDate: '2026-03-18',
        },
        {
          id: 'task-4',
          title: 'Missing member',
          assigneeId: 'member-404',
          startDate: '2026-03-17',
          endDate: '2026-03-18',
        },
      ],
      members,
      dateColumns,
    });

    expect(taskBlocks).toEqual([]);
  });

  it('builds mock task blocks inside the visible range for current members', () => {
    const dateColumns = getDateColumns(timeRange);
    const taskBlocks = buildMockTaskBlocks({
      members,
      dateColumns,
    });

    expect(taskBlocks).toHaveLength(2);
    expect(taskBlocks[0]).toEqual(
      expect.objectContaining({
        assigneeId: 'member-1',
      })
    );
    expect(taskBlocks[1]).toEqual(
      expect.objectContaining({
        assigneeId: 'member-2',
      })
    );
    expect(taskBlocks.every((task) => task.startIndex >= 0)).toBe(true);
    expect(taskBlocks.every((task) => task.endIndex < dateColumns.length)).toBe(true);
  });

  it('marks weekends and configured non-working dates in the date columns', () => {
    const dateColumns = getDateColumns(
      {
        startDate: '2026-03-20',
        endDate: '2026-03-23',
      },
      {
        workingDays: [1, 2, 3, 4, 5],
        nonWorkingDates: ['2026-03-23'],
      }
    );

    expect(dateColumns).toEqual([
      expect.objectContaining({ key: '2026-03-20', isNonWorkingDay: false }),
      expect.objectContaining({ key: '2026-03-21', isNonWorkingDay: true }),
      expect.objectContaining({ key: '2026-03-22', isNonWorkingDay: true }),
      expect.objectContaining({ key: '2026-03-23', isNonWorkingDay: true }),
    ]);
  });
});
