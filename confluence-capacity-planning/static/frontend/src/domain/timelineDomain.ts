import type { MemberInput, PlanConfig, Task, TeamMember, TimeRange } from './planTypes';
import type { DateColumn, DisplayMember, TaskBlock, TaskBlockGroups } from './timelineTypes';

export const MOCK_TEAM_MEMBERS: ReadonlyArray<TeamMember> = [
  { id: 'mock-1', name: 'Krishna Khong' },
  { id: 'mock-2', name: 'Minseo Choi' },
  { id: 'mock-3', name: 'Matthew Betts' },
  { id: 'mock-4', name: 'Joong Do Chiang' },
  { id: 'mock-5', name: 'Charan Abarajithan' },
  { id: 'mock-6', name: 'Melina Salardini' },
];

const MOCK_TASK_TITLES: readonly string[] = [
  'Define planning scope',
  'Review team capacity',
  'Confirm sprint priorities',
  'Prepare project timeline',
];

export function getDisplayMembers(teamMembers?: ReadonlyArray<MemberInput> | null): DisplayMember[] {
  const sourceMembers = Array.isArray(teamMembers) && teamMembers.length > 0
    ? teamMembers
    : MOCK_TEAM_MEMBERS;

  return sourceMembers.map((member, index) => ({
    id: getMemberId(member, index),
    name: getMemberName(member, index),
  }));
}

export function getMemberName(member: MemberInput | null | undefined, index: number): string {
  if (typeof member === 'string' && member.trim()) {
    return member;
  }

  if (isTeamMember(member) && typeof member.name === 'string' && member.name.trim()) {
    return member.name;
  }

  if (isTeamMember(member) && typeof member.displayName === 'string' && member.displayName.trim()) {
    return member.displayName;
  }

  return `Member ${index + 1}`;
}

const DEFAULT_WORKING_DAYS = new Set([1, 2, 3, 4, 5]);

export function getDateColumns(timeRange?: TimeRange | null, planConfig?: PlanConfig | null): DateColumn[] {
  const start = parsePlanDate(timeRange?.startDate);
  const end = parsePlanDate(timeRange?.endDate);

  if (!start || !end || start > end) {
    return [];
  }

  const workingDays = getWorkingDaySet(planConfig?.workingDays);
  const nonWorkingDateKeys = getNonWorkingDateKeys(planConfig?.nonWorkingDates);
  const dates: DateColumn[] = [];
  const current = new Date(start);

  while (current <= end) {
    const key = formatPlanDateKey(current);

    dates.push({
      key,
      primaryLabel: formatWeekdayAndDay(current),
      secondaryLabel: formatMonthYear(current),
      isNonWorkingDay: !workingDays.has(current.getUTCDay()) || nonWorkingDateKeys.has(key),
    });
    current.setUTCDate(current.getUTCDate() + 1);
  }

  return dates;
}

interface VisibleTaskBlockInput {
  tasks?: ReadonlyArray<Task> | null;
  members?: ReadonlyArray<DisplayMember> | null;
  dateColumns?: ReadonlyArray<DateColumn> | null;
}

export function getVisibleTaskBlocks({
  tasks,
  members,
  dateColumns,
}: VisibleTaskBlockInput): TaskBlock[] {
  if (!Array.isArray(tasks) || !Array.isArray(members) || !Array.isArray(dateColumns) || dateColumns.length === 0) {
    return [];
  }

  const memberIds = new Set(members.map((member) => member.id));
  const dateIndexByKey = new Map(dateColumns.map((date, index) => [date.key, index]));
  const firstVisibleDate = parsePlanDate(dateColumns[0]?.key);
  const lastVisibleDate = parsePlanDate(dateColumns[dateColumns.length - 1]?.key);

  return tasks.reduce<TaskBlock[]>((visibleTasks, task, index) => {
    if (!task || typeof task.assigneeId !== 'string' || !memberIds.has(task.assigneeId)) {
      return visibleTasks;
    }

    const start = parsePlanDate(task.startDate);
    const end = parsePlanDate(task.endDate);

    if (!start || !end || start > end || !firstVisibleDate || !lastVisibleDate) {
      return visibleTasks;
    }

    const clippedStart = start < firstVisibleDate ? firstVisibleDate : start;
    const clippedEnd = end > lastVisibleDate ? lastVisibleDate : end;

    if (clippedStart > clippedEnd) {
      return visibleTasks;
    }

    const startIndex = dateIndexByKey.get(formatPlanDateKey(clippedStart));
    const endIndex = dateIndexByKey.get(formatPlanDateKey(clippedEnd));

    if (startIndex === undefined || endIndex === undefined) {
      return visibleTasks;
    }

    visibleTasks.push({
      id: task.id || `task-${index + 1}`,
      title: getTaskTitle(task, index),
      assigneeId: task.assigneeId,
      startIndex,
      endIndex,
      spanDays: endIndex - startIndex + 1,
      source: 'saved',
    });

    return visibleTasks;
  }, []);
}

interface MockTaskBlockInput {
  members?: ReadonlyArray<DisplayMember> | null;
  dateColumns?: ReadonlyArray<DateColumn> | null;
}

export function buildMockTaskBlocks({ members, dateColumns }: MockTaskBlockInput): TaskBlock[] {
  if (!Array.isArray(members) || !Array.isArray(dateColumns) || dateColumns.length === 0) {
    return [];
  }

  return members.slice(0, Math.min(members.length, MOCK_TASK_TITLES.length)).map((member, index) => {
    const startIndex = Math.min(index, Math.max(dateColumns.length - 1, 0));
    const spanDays = Math.min(2, dateColumns.length - startIndex) || 1;
    const title = MOCK_TASK_TITLES[index] ?? `Task ${index + 1}`;

    return {
      id: `mock-task-${index + 1}`,
      title,
      assigneeId: member.id,
      startIndex,
      endIndex: startIndex + spanDays - 1,
      spanDays,
      source: 'mock',
    };
  });
}

export function groupTaskBlocksByAssignee(taskBlocks?: ReadonlyArray<TaskBlock> | null): TaskBlockGroups {
  return (taskBlocks || []).reduce<TaskBlockGroups>((groups, taskBlock) => {
    if (!groups[taskBlock.assigneeId]) {
      groups[taskBlock.assigneeId] = [];
    }

    groups[taskBlock.assigneeId].push(taskBlock);
    return groups;
  }, {});
}

function getTaskTitle(task: Task | null | undefined, index: number): string {
  if (task && typeof task.title === 'string' && task.title.trim()) {
    return task.title;
  }

  return `Task ${index + 1}`;
}

function getMemberId(member: MemberInput | null | undefined, index: number): string {
  if (isTeamMember(member) && typeof member.id === 'string' && member.id.trim()) {
    return member.id;
  }

  return `member-${index + 1}`;
}

function isTeamMember(member: MemberInput | null | undefined): member is TeamMember {
  return typeof member === 'object' && member !== null;
}

function parsePlanDate(value?: string | null): Date | null {
  if (!value || typeof value !== 'string') {
    return null;
  }

  const date = new Date(`${value}T00:00:00Z`);
  return Number.isNaN(date.getTime()) ? null : date;
}

function getWorkingDaySet(workingDays?: number[] | null): Set<number> {
  if (!Array.isArray(workingDays) || workingDays.length === 0) {
    return new Set(DEFAULT_WORKING_DAYS);
  }

  return new Set(workingDays);
}

function getNonWorkingDateKeys(nonWorkingDates?: string[] | null): Set<string> {
  if (!Array.isArray(nonWorkingDates) || nonWorkingDates.length === 0) {
    return new Set();
  }

  return nonWorkingDates.reduce<Set<string>>((dateKeys, dateValue) => {
    const parsedDate = parsePlanDate(dateValue);

    if (parsedDate) {
      dateKeys.add(formatPlanDateKey(parsedDate));
    }

    return dateKeys;
  }, new Set());
}

function formatPlanDateKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function formatWeekdayAndDay(date: Date): string {
  return new Intl.DateTimeFormat('en-AU', {
    weekday: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

function formatMonthYear(date: Date): string {
  return new Intl.DateTimeFormat('en-AU', {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}
