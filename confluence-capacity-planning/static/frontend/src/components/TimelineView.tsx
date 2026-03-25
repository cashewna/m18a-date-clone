import type { CSSProperties } from 'react';
import Button from '@atlaskit/button/new';
import ButtonGroup from '@atlaskit/button/button-group';
import PageHeader from '@atlaskit/page-header';
import { Box, Stack, xcss } from '@atlaskit/primitives';
import {
  buildMockTaskBlocks,
  getDateColumns,
  getDisplayMembers,
  getVisibleTaskBlocks,
  groupTaskBlocksByAssignee,
} from '../domain/timelineDomain';
import type { Plan } from '../domain/planTypes';

const containerStyles = xcss({ padding: 'space.200' });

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
  dateHeaderCellNonWorking: {
    backgroundColor: '#ebecf0',
    color: '#44546f',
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
    position: 'relative',
    backgroundColor: '#fafbfc',
  },
  laneGrid: {
    display: 'grid',
    width: '100%',
  },
  laneDayCell: {
    minHeight: '100%',
    borderRight: '1px solid #ebecf0',
    backgroundColor: '#fafbfc',
  },
  laneDayCellNonWorking: {
    backgroundColor: '#f1f2f4',
  },
  laneSurface: {
    position: 'relative',
    width: '100%',
  },
  laneGridBackground: {
    position: 'absolute',
    inset: 0,
    display: 'grid',
    width: '100%',
  },
  taskStack: {
    position: 'relative',
    zIndex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    padding: '12px',
  },
  taskRow: {
    display: 'grid',
    width: '100%',
  },
  taskBlock: {
    display: 'flex',
    alignItems: 'center',
    minHeight: '32px',
    padding: '0 10px',
    borderRadius: '6px',
    color: '#ffffff',
    fontSize: '12px',
    fontWeight: 600,
    background: 'linear-gradient(135deg, #0c66e4 0%, #1d7afc 100%)',
    boxShadow: '0 1px 2px rgba(9, 30, 66, 0.2)',
    overflow: 'hidden',
    whiteSpace: 'nowrap',
    textOverflow: 'ellipsis',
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
} satisfies Record<string, CSSProperties>;

interface TimelineViewProps {
  plan: Plan | null;
  onBack: () => void;
  onOpenConfig: () => void;
}

function TimelineView({ plan, onBack, onOpenConfig }: TimelineViewProps) {
  if (!plan) return <p>No plan loaded.</p>;

  const hasSavedMembers = Array.isArray(plan.teamMembers) && plan.teamMembers.length > 0;
  const displayMembers = getDisplayMembers(plan.teamMembers);
  const dateColumns = getDateColumns(plan.timeRange, plan.planConfig);
  const hasDateColumns = dateColumns.length > 0;
  const dateGridColumns = hasDateColumns
    ? `repeat(${dateColumns.length}, ${DAY_COLUMN_WIDTH}px)`
    : `${DAY_COLUMN_WIDTH * 3}px`;
  const savedTaskBlocks = getVisibleTaskBlocks({
    tasks: plan.tasks,
    members: displayMembers,
    dateColumns,
  });
  const shouldShowMockTasks = hasDateColumns && savedTaskBlocks.length === 0;
  const displayTaskBlocks = shouldShowMockTasks
    ? buildMockTaskBlocks({
        members: displayMembers,
        dateColumns,
      })
    : savedTaskBlocks;
  const taskBlocksByAssignee = groupTaskBlocksByAssignee(displayTaskBlocks);

  const headerActions = (
    <ButtonGroup>
      <Button appearance="subtle" onClick={onOpenConfig}>
        ⚙ Plan Configuration
      </Button>
      <Button appearance="subtle" onClick={onBack}>
        ← Close Plan
      </Button>
    </ButtonGroup>
  );

  return (
    <Box xcss={containerStyles}>
      <Stack space="space.200">
        <PageHeader actions={headerActions}>
          {plan.name || 'Untitled Plan'}
        </PageHeader>

        <div style={timelineStyles.container}>
          {!hasSavedMembers && (
            <div style={timelineStyles.note}>
              Showing sample team members because this plan does not have saved members yet. These rows are for UI preview only and are not stored.
            </div>
          )}
          {shouldShowMockTasks && (
            <div style={timelineStyles.note}>
              Showing sample tasks because this plan does not have renderable saved tasks yet. These blocks are for UI preview only and are not stored.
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
                      <div
                        key={date.key}
                        data-testid={`timeline-date-header-${date.key}`}
                        data-non-working-day={date.isNonWorkingDay}
                        style={{
                          ...timelineStyles.dateHeaderCell,
                          ...(date.isNonWorkingDay ? timelineStyles.dateHeaderCellNonWorking : {}),
                        }}
                      >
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

              {displayMembers.map((member, index) => {
                const memberTaskBlocks = taskBlocksByAssignee[member.id] || [];

                return (
                  <div
                    key={member.id}
                    data-testid={`timeline-row-${member.id}`}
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
                            ...timelineStyles.laneSurface,
                            minHeight: `${Math.max(72, (memberTaskBlocks.length * 40) + 24)}px`,
                          }}
                        >
                          <div
                            style={{
                              ...timelineStyles.laneGridBackground,
                              gridTemplateColumns: dateGridColumns,
                            }}
                          >
                            {dateColumns.map((date) => (
                              <div
                                key={`${member.id}-${date.key}`}
                                data-testid={`timeline-lane-day-${member.id}-${date.key}`}
                                data-non-working-day={date.isNonWorkingDay}
                                style={{
                                  ...timelineStyles.laneDayCell,
                                  ...(date.isNonWorkingDay ? timelineStyles.laneDayCellNonWorking : {}),
                                }}
                              />
                            ))}
                          </div>
                          <div style={timelineStyles.taskStack}>
                            {memberTaskBlocks.map((taskBlock) => (
                              <div
                                key={taskBlock.id}
                                style={{
                                  ...timelineStyles.taskRow,
                                  gridTemplateColumns: dateGridColumns,
                                }}
                              >
                                <div
                                  style={{
                                    ...timelineStyles.taskBlock,
                                    gridColumn: `${taskBlock.startIndex + 1} / span ${taskBlock.spanDays}`,
                                  }}
                                >
                                  {taskBlock.title}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <div style={timelineStyles.laneEmptyState}>Timeline columns will appear here once the date range is configured.</div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </Stack>
    </Box>
  );
}

export default TimelineView;
