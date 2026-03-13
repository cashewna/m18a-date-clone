import { invoke } from '@forge/bridge';

// Invoke the resolver for requests to PLanService from the frontend
// can just call invoke directly from frontend; put error checks here?
export const planApi = {
  createPlan: (data) =>
    invoke('createPlan', data),

  getPlans: () =>
    invoke('getPlans'),

  getPlan: (planId) =>
    invoke('getPlan', { planId }),

  updatePlan: (planId, updates) =>
    invoke('updatePlan', { planId, updates }),

  deletePlan: (planId) =>
    invoke('deletePlan', { planId }),
};
