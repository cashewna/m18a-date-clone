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
  row: {
    display: 'grid',
    gridTemplateColumns: '240px minmax(320px, 1fr)',
    minHeight: '72px',
    borderBottom: '1px solid #dfe1e6',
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
    alignItems: 'center',
    padding: '16px',
    backgroundColor: '#fafbfc',
  },
  lanePlaceholder: {
    width: '100%',
    height: '40px',
    border: '1px dashed #c1c7d0',
    borderRadius: '8px',
    backgroundImage:
      'repeating-linear-gradient(90deg, #f4f5f7, #f4f5f7 48px, #fafbfc 48px, #fafbfc 96px)',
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
          Timeline rows now reflect the plan&apos;s team member list and reserve space for future timeline lanes.
        </p>

        <div style={timelineStyles.container}>
          {!hasSavedMembers && (
            <div style={timelineStyles.note}>
              Showing sample team members because this plan does not have saved members yet. These rows are for UI preview only and are not stored.
            </div>
          )}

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
                <div style={timelineStyles.lanePlaceholder} />
              </div>
            </div>
          ))}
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

export default TimelineView;
