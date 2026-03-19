export interface DisplayMember {
  id: string;
  name: string;
}

export interface DateColumn {
  key: string;
  primaryLabel: string;
  secondaryLabel: string;
  isNonWorkingDay: boolean;
}

export type TaskBlockSource = 'saved' | 'mock';

export interface TaskBlock {
  id: string;
  title: string;
  assigneeId: string;
  startIndex: number;
  endIndex: number;
  spanDays: number;
  source: TaskBlockSource;
}

export type TaskBlockGroups = Record<string, TaskBlock[]>;
