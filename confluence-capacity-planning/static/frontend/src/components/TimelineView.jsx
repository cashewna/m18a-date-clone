import React from 'react';
import Button from '@atlaskit/button/new';
import ButtonGroup from '@atlaskit/button/button-group';

import PageHeader from '@atlaskit/page-header';
import { Box, Stack, xcss } from '@atlaskit/primitives';

const containerStyles = xcss({ padding: 'space.200' });

const mockTeamMembers = [
  { id: 'mock-1', name: 'Krishna Khong' },
  { id: 'mock-2', name: 'Minseo Choi' },
  { id: 'mock-3', name: 'Matthew Betts' },
  { id: 'mock-4', name: 'Joong Do Chiang' },
];

const MEMBER_COLUMN_WIDTH = 240;
const DAY_COLUMN_WIDTH = 96;

const timelineStyles = {
  container: {
    border: '1px solid #dfe1e6',
    borderRadius: '12px',
    overflow: 'hidden',
    backgroundColor: '#ffffff',
  },
  note: {
    backgroundColor: '#f7f8f9',
    color: '#44546f',
    fontSize: '14px',
    lineHeight: '20px',
    padding: '12px 16px',
    borderBottom: '1px solid #dfe1e6',
  },
  scrollArea: {
    overflowX: 'auto',
  },
  row: {
    display: 'grid',
    gridTemplateColumns: `${MEMBER_COLUMN_WIDTH}px auto`,
    minHeight: '72px',
    borderBottom: '1px solid #dfe1e6',
  },
  headerRow: {
    display: 'grid',
    gridTemplateColumns: `${MEMBER_COLUMN_WIDTH}px auto`,
    minHeight: '64px',
    borderBottom: '1px solid #dfe1e6',
    backgroundColor: '#f7f8f9',
  },
  headerMemberCell: {
    display: 'flex',
    alignItems: 'center',
    padding: '16px',
    fontSize: '12px',
    fontWeight: 700,
    letterSpacing: '0.04em',
    textTransform: 'uppercase',
    color: '#44546f',
    borderRight: '1px solid #dfe1e6',
  },
  datesRow: {
    display: 'grid',
  },
  dateHeaderCell: {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    gap: '2px',
    padding: '10px 12px',
    borderRight: '1px solid #dfe1e6',
    color: '#172b4d',
    backgroundColor: '#f7f8f9',
  },
  dateHeaderPrimary: {
    fontSize: '12px',
    fontWeight: 700,
    lineHeight: '16px',
  },
  dateHeaderSecondary: {
    fontSize: '11px',
    lineHeight: '16px',
    color: '#5e6c84',
  },
  memberCell: {
    display: 'flex',
    alignItems: 'center',
    padding: '16px',
    fontWeight: 600,
    color: '#172b4d',
    backgroundColor: '#ffffff',
    borderRight: '1px solid #dfe1e6',
  },
  laneCell: {
    display: 'flex',
    alignItems: 'stretch',
    backgroundColor: '#fafbfc',
  },
  laneGrid: {
    display: 'grid',
    minHeight: '72px',
    width: '100%',
  },
  laneDayCell: {
    minHeight: '72px',
    borderRight: '1px solid #ebecf0',
    backgroundColor: '#fafbfc',
  },
  laneEmptyState: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '72px',
    color: '#5e6c84',
    fontSize: '13px',
    lineHeight: '18px',
    backgroundColor: '#fafbfc',
  },
  helperText: {
    margin: 0,
    color: '#5e6c84',
    fontSize: '14px',
    lineHeight: '20px',
  },
};

function TimelineView({ plan, onBack, onOpenConfig }) {
  if (!plan) return <p>No plan loaded.</p>;

  // Use real team members when available; otherwise fall back to a local-only demo list
  // so the first timeline criterion can be reviewed without changing persisted plan data.
  const hasSavedMembers = Array.isArray(plan.teamMembers) && plan.teamMembers.length > 0;
  const displayMembers = (hasSavedMembers ? plan.teamMembers : mockTeamMembers).map((member, index) => ({
    id: member?.id || `member-${index + 1}`,
    name: getMemberName(member, index),
  }));
  const dateColumns = getDateColumns(plan.timeRange);
  const hasDateColumns = dateColumns.length > 0;
  const dateGridColumns = hasDateColumns
    ? `repeat(${dateColumns.length}, ${DAY_COLUMN_WIDTH}px)`
    : `${DAY_COLUMN_WIDTH * 3}px`;

  const headerActions = (
    <ButtonGroup>
      <Button appearance="subtle" onClick={onOpenConfig}>
        ⚙ Plan Configuration
      </Button>
      <Button appearance="subtle" onClick={onBack}>
        ← Close Plan
      </Button>
    </ButtonGroup>
  )

  return (
    <Box xcss={containerStyles}>
      <Stack space="space.200">
        <PageHeader actions={headerActions}>
          {plan.name}
        </PageHeader>

        <p style={timelineStyles.helperText}>
          Timeline rows now reflect the plan&apos;s team member list and the configured plan dates.
        </p>

        <div style={timelineStyles.container}>
          {!hasSavedMembers && (
            <div style={timelineStyles.note}>
              Showing sample team members because this plan does not have saved members yet. These rows are for UI preview only and are not stored.
            </div>
          )}

          <div style={timelineStyles.scrollArea}>
            <div style={{ minWidth: MEMBER_COLUMN_WIDTH + dateColumns.length * DAY_COLUMN_WIDTH }}>
              <div style={timelineStyles.headerRow}>
                <div style={timelineStyles.headerMemberCell}>Team member</div>
                <div
                  style={{
                    ...timelineStyles.datesRow,
                    gridTemplateColumns: dateGridColumns,
                  }}
                >
                  {hasDateColumns ? (
                    dateColumns.map((date) => (
                      <div key={date.key} style={timelineStyles.dateHeaderCell}>
                        <span style={timelineStyles.dateHeaderPrimary}>{date.primaryLabel}</span>
                        <span style={timelineStyles.dateHeaderSecondary}>{date.secondaryLabel}</span>
                      </div>
                    ))
                  ) : (
                    <div style={timelineStyles.note}>
                      Add a valid start and end date in plan configuration to generate timeline columns.
                    </div>
                  )}
                </div>
              </div>

              {displayMembers.map((member, index) => (
                <div
                  key={member.id}
                  style={{
                    ...timelineStyles.row,
                    borderBottom:
                      index === displayMembers.length - 1 ? 'none' : timelineStyles.row.borderBottom,
                  }}
                >
                  <div style={timelineStyles.memberCell}>{member.name}</div>
                  <div style={timelineStyles.laneCell}>
                    {hasDateColumns ? (
                      <div
                        style={{
                          ...timelineStyles.laneGrid,
                          gridTemplateColumns: dateGridColumns,
                        }}
                      >
                        {dateColumns.map((date) => (
                          <div key={`${member.id}-${date.key}`} style={timelineStyles.laneDayCell} />
                        ))}
                      </div>
                    ) : (
                      <div style={timelineStyles.laneEmptyState}>Timeline columns will appear here once the date range is configured.</div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Stack>
    </Box>
  );
}

function getMemberName(member, index) {
  if (typeof member === 'string' && member.trim()) {
    return member;
  }

  if (member && typeof member.name === 'string' && member.name.trim()) {
    return member.name;
  }

  if (member && typeof member.displayName === 'string' && member.displayName.trim()) {
    return member.displayName;
  }

  return `Member ${index + 1}`;
}

function getDateColumns(timeRange) {
  const start = parsePlanDate(timeRange?.startDate);
  const end = parsePlanDate(timeRange?.endDate);

  if (!start || !end || start > end) {
    return [];
  }

  const dates = [];
  const current = new Date(start);

  while (current <= end) {
    dates.push({
      key: formatPlanDateKey(current),
      primaryLabel: formatWeekdayAndDay(current),
      secondaryLabel: formatMonthYear(current),
    });
    current.setDate(current.getDate() + 1);
  }

  return dates;
}

function parsePlanDate(value) {
  if (!value || typeof value !== 'string') {
    return null;
  }

  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime()) ? null : date;
}

function formatPlanDateKey(date) {
  return date.toISOString().slice(0, 10);
}

function formatWeekdayAndDay(date) {
  return new Intl.DateTimeFormat('en-AU', {
    weekday: 'short',
    day: 'numeric',
  }).format(date);
}

function formatMonthYear(date) {
  return new Intl.DateTimeFormat('en-AU', {
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export default TimelineView;
