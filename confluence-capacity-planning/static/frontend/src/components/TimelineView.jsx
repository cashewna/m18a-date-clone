import React from 'react';
import Button from '@atlaskit/button/new';
import ButtonGroup from '@atlaskit/button/button-group';

import PageHeader from '@atlaskit/page-header';
import { Box, Stack, xcss } from '@atlaskit/primitives';

const containerStyles = xcss({ padding: 'space.200' });

// Stub timeline view, with 'configure plan' / 'create or load plan' navigation buttons, and dumps plan data
function TimelineView({ plan, onBack, onOpenConfig }) {
  if (!plan) return <p>No plan loaded.</p>;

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

        <p>Plan data:</p>
        <pre style={{ fontSize: '12px', whiteSpace: 'pre-wrap' }}>
          {JSON.stringify(plan, null, 2)}
        </pre>
      </Stack>
    </Box>
  );
}

export default TimelineView;
