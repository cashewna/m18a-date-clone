import React, { useEffect, useState } from 'react';
import { planApi } from '../api/planApi';
import PageHeader from '@atlaskit/page-header';
import { token } from '@atlaskit/tokens';
import { MenuGroup, ButtonItem, HeadingItem, Section } from '@atlaskit/menu';

const RECENT_PLANS_MIN_TOTAL = 3; // minimum number of existing plans before showing the "Recent" section
const RECENT_PLANS_DISPLAY = 1; // number of recents to show

const menuContainerStyles = {
  backgroundColor: token('elevation.surface.overlay'),
  boxShadow: token('elevation.shadow.overlay'),
  borderRadius: token('border.radius', '3px'),
  marginBlock: token('space.050', '4px'),
  marginInline: 'auto',
  minWidth: '320px',
  maxWidth: '320px',
};

function CreateOrLoadView({ onCreateNew, onPlanSelected }) {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // get list of existing plans on mount
  useEffect(() => {
    planApi.getPlans()
      .then((result) => {
        setPlans(result || []);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Failed to load plans:', err);
        setError(err.message || 'Failed to load plans');
        setLoading(false);
      });
  }, []);

  // get full details of selected plan
  const handleSelectPlan = async (planSummary) => {
    const fullPlan = await planApi.getPlan(planSummary.id);
    onPlanSelected(fullPlan);
  };

  return (
    <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <PageHeader size="xlarge">Capacity Planning Timeline</PageHeader>

      {/* menu for creating/loading plans */}
      <div style={menuContainerStyles}>
        <MenuGroup maxHeight={500}>
          <Section>
          <ButtonItem onClick={onCreateNew}>
            + Create New Plan
          </ButtonItem>
        </Section>

        {/* Recently accessed plans */}
        {!loading && plans.filter((p) => p.accessedAt).length >= RECENT_PLANS_MIN_TOTAL && (
          <Section title="Recent" hasSeparator>
            {[...plans]
              .filter((p) => p.accessedAt)
              .sort((a, b) => b.accessedAt.localeCompare(a.accessedAt))
              .slice(0, RECENT_PLANS_DISPLAY)
              .map((p) => (
                <ButtonItem key={`recent-${p.id}`} description={p.description} onClick={() => handleSelectPlan(p)}>
                  {p.name}
                </ButtonItem>
              ))}
          </Section>
        )}

        {/* All Plans */}
        {!loading && plans.length > 0 && (
          <>
            <Section>
              <HeadingItem>All Plans</HeadingItem>
            </Section>
            <Section isScrollable>
              {plans.map((p) => (
                <ButtonItem key={p.id} description={p.description} onClick={() => handleSelectPlan(p)}>
                  {p.name}
                </ButtonItem>
              ))}
            </Section>
          </>
        )}

        {loading && (
          <Section>
            <HeadingItem>Loading plans...</HeadingItem>
          </Section>
        )}
        </MenuGroup>
      </div>

      {error && <p style={{ color: 'red' }}>Error: {error}</p>}
    </div>
  );
}

export default CreateOrLoadView;
