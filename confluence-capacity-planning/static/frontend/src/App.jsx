import React, { useState } from 'react';
import CreateOrLoadView from './components/CreateOrLoadView.jsx';
import PlanConfigurationView from './components/PlanConfigurationView.jsx';
import TimelineView from './components/TimelineView.jsx';

function App() {
  const [view, setView] = useState('home'); // "home" | "configure" | "timeline"
  const [activePlan, setActivePlan] = useState(null); // currently selected plan

  const handlePlanCreated = (plan) => {
    setActivePlan(plan);
    setView('timeline');
  };

  const handlePlanSelected = (plan) => {
    setActivePlan(plan);
    setView('timeline');
  };

  const handleCreateNew = () => {
    setActivePlan(null);
    setView('configure');
  };

  const handleBack = () => {
    setActivePlan(null);
    setView('home');
  };
  
  const handleOpenConfig = () => {
    setView('configure');
  };

  const handlePlanDeleted = () => {
    setActivePlan(null);
    setView('home');
  };

  const handleConfigCancel = () => {
    if (activePlan) {
      setView('timeline');
    } else {
      setView('home');
    }
  };

  if (view === 'configure') {
    return (
      <PlanConfigurationView
        plan={activePlan}
        onPlanSaved={handlePlanCreated}
        onPlanDeleted={handlePlanDeleted}
        onBack={handleConfigCancel}
      />
    );
  }

  if (view === 'timeline') {
    return (
      <TimelineView
        plan={activePlan}
        onBack={handleBack}
        onOpenConfig={handleOpenConfig}
      />
    );
  }

  return (
    <CreateOrLoadView
      onCreateNew={handleCreateNew}
      onPlanSelected={handlePlanSelected}
    />
  );
}

export default App;
