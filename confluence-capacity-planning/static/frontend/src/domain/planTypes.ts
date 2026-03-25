export interface TimeRange {
  startDate?: string;
  endDate?: string;
}

export interface PlanConfig {
  workingDays?: number[];
  hoursPerDay?: number;
  nonWorkingDates?: string[];
}

export interface TeamMember {
  id?: string;
  name?: string;
  displayName?: string;
}

export type MemberInput = TeamMember | string;

export interface Task {
  id?: string;
  title?: string;
  assigneeId?: string;
  startDate?: string;
  endDate?: string;
}

export interface Plan {
  id?: string;
  name?: string;
  description?: string;
  timeRange?: TimeRange;
  planConfig?: PlanConfig;
  teamMembers?: MemberInput[];
  tasks?: Task[];
}
